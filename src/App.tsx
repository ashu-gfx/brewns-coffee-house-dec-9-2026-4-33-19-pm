import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowUpRight, ChevronLeft, ChevronRight, Menu, ShoppingBag, X } from 'lucide-react';
import {
  CoffeeItem,
  HERO_FEATURED_ITEMS,
  LOCATIONS,
  MENU_ITEMS,
  StoreLocation,
} from './data/coffeeData';
import { generateStudioSnapshots, StudioSnapshotMap } from './three/studioSnapshots';
import { Hero3DCanvas } from './components/Hero3DCanvas';
import { Philosophy3DCanvas } from './components/Philosophy3DCanvas';
import { LocationsClock } from './components/LocationsClock';
import { ReceiptPrinter } from './components/ReceiptPrinter';
import { CartEntry, OrderDrawer } from './components/OrderDrawer';
import { InfoModal, InfoModalContent } from './components/InfoModal';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [snapshots, setSnapshots] = useState<StudioSnapshotMap | null>(null);
  const [heroFocusIndex, setHeroFocusIndex] = useState(0); // 0 = Slow Roast Bag, 1 = House Latte Cup
  const [isLightNav, setIsLightNav] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [clockScrollAngle, setClockScrollAngle] = useState(0);

  // Order Ahead & Drawer State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerInitialItem, setDrawerInitialItem] = useState<CoffeeItem | null>(null);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<StoreLocation>(LOCATIONS[0]);
  const [infoModal, setInfoModal] = useState<InfoModalContent | null>(null);

  // Refs for GSAP & WebGL Scroll Choreography
  const rootRef = useRef<HTMLDivElement>(null);
  const heroScrollRef = useRef(0);
  const philosophyScrollRef = useRef(0);
  const receiptRef = useRef<HTMLDivElement>(null);
  const menuSectionRef = useRef<HTMLElement>(null);
  const locationsSectionWrapRef = useRef<HTMLDivElement>(null);
  const philosophySectionRef = useRef<HTMLElement>(null);

  // Generate Three.js studio product & tabletop snapshots once on mount
  useEffect(() => {
    const generated = generateStudioSnapshots();
    setSnapshots(generated);
  }, []);

  // Initialize Lenis smooth scrolling + GSAP ScrollTrigger choreography
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: !prefersReduced,
    });

    lenis.on('scroll', ScrollTrigger.update);
    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      if (!prefersReduced) {
        // 1. Hero Entrance Stagger
        gsap.from('.hero-stagger', {
          y: 28,
          opacity: 0,
          duration: 0.9,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });

        // 2. Hero Scroll Parallax
        ScrollTrigger.create({
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
          onUpdate: (self) => {
            heroScrollRef.current = self.progress;
          },
        });

        // 3. Menu Cards Stagger Reveal
        gsap.from('.menu-card', {
          y: 36,
          opacity: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#menu',
            start: 'top 76%',
            once: true,
          },
        });

        // 4. Clock Section Scroll Sweep
        ScrollTrigger.create({
          trigger: '#locations',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
          onUpdate: (self) => {
            setClockScrollAngle(self.progress * 180);
          },
        });

        // 5. Philosophy 3D Cup & Beans Scrub
        ScrollTrigger.create({
          trigger: '#philosophy',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
          onUpdate: (self) => {
            philosophyScrollRef.current = self.progress;
          },
        });

        // 6. Thermal Receipt Extrusion Animation (sliding down out of slot)
        if (receiptRef.current) {
          gsap.fromTo(
            receiptRef.current,
            { yPercent: -68 },
            {
              yPercent: 0,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: '#order-ahead',
                start: 'top 75%',
                end: 'center center',
                scrub: 0.8,
              },
            },
          );
        }
      }

      // Adaptive Navbar Light/Dark Theme Detection across Light Sections (#menu + #locations)
      ScrollTrigger.create({
        trigger: '#menu',
        start: 'top 64px',
        endTrigger: '#locations',
        end: 'bottom 64px',
        onEnter: () => setIsLightNav(true),
        onLeave: () => setIsLightNav(false),
        onEnterBack: () => setIsLightNav(true),
        onLeaveBack: () => setIsLightNav(false),
      });
    }, rootRef);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
    };
  }, [snapshots]);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.querySelector(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openOrderDrawer = (item?: CoffeeItem) => {
    setMobileMenuOpen(false);
    setDrawerInitialItem(item || null);
    setDrawerOpen(true);
  };

  const handleAddToCart = (entry: Omit<CartEntry, 'key' | 'qty'>) => {
    const key = `${entry.item.id}-${entry.size}-${entry.milk}-${entry.temp}`;
    setCart((prev) => {
      const existing = prev.find((c) => c.key === key);
      if (existing) {
        return prev.map((c) => (c.key === key ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { ...entry, key, qty: 1 }];
    });
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.key === key ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0),
    );
  };

  const openStoryModal = (section: 'story' | 'sourcing' | 'subscriptions' | 'merch' | 'gifts' | 'legal') => {
    setMobileMenuOpen(false);
    const modals: Record<typeof section, InfoModalContent> = {
      story: {
        kicker: '// OUR STORY',
        title: 'CRAFTED FOR SAN FRANCISCO MORNINGS.',
        body: [
          'BREWNS BEGAN WITH ONE SIMPLE OBSERVATION: GREAT COFFEE SHOULDN’T REQUIRE AN HOUR-LONG RITUAL OR A COMPROMISE ON SPEED.',
          'WE ROAST SMALL-BATCH WASHED AND HONEY-PROCESSED LOTS IN COPENHAGEN AND POUR THEM ACROSS THREE SAN FRANCISCO BARS TIMED TO YOUR COMMUTE.',
        ],
        specs: [
          { label: 'FOUNDED', value: '2021 · SOMA' },
          { label: 'ROASTERY', value: 'COPENHAGEN, DK' },
          { label: 'LOCATIONS', value: '3 SF BARS' },
        ],
        ctaLabel: 'ORDER AHEAD',
        onCta: () => openOrderDrawer(),
      },
      sourcing: {
        kicker: '// COFFEE & SOURCING',
        title: 'SMALL BATCHES. CLEAN SWEETNESS.',
        body: [
          'OUR FLAGSHIP SLOW ROAST BLEND PAIRS HIGH-ALTITUDE COLOMBIAN CATURRA WITH NATURAL ETHIOPIAN HEIRLOOM LOTS.',
          'ROASTED ON A GENTLE CONVECTIVE CURVE TO UNLOCK CARAMEL, BROWN SUGAR, AND ROASTED ALMOND CLARITY WITHOUT BITTERNESS.',
        ],
        specs: [
          { label: 'WEIGHT', value: '340 G WHOLE BEAN' },
          { label: 'ELEVATION', value: '1,750 - 2,050 M' },
          { label: 'PROFILE', value: 'MEDIUM-LIGHT' },
        ],
        ctaLabel: 'SHOP SLOW ROAST ($18.00)',
        onCta: () => openOrderDrawer(MENU_ITEMS.find((i) => i.id === 'slow-roast')),
      },
      subscriptions: {
        kicker: '// SUBSCRIPTIONS',
        title: 'FRESH ROAST ON YOUR SCHEDULE.',
        body: [
          'RECEIVE 340G BAGS OF COPENHAGEN SLOW ROAST DELIVERED BI-WEEKLY OR MONTHLY, ROASTED WITHIN 48 HOURS OF DISPATCH.',
          'PAUSE, SKIP, OR SWAP ROASTS ANYTIME AT OUR SAN FRANCISCO BARS OR ONLINE.',
        ],
        specs: [
          { label: 'CADENCE', value: '2 OR 4 WEEKS' },
          { label: 'PER BAG', value: '$16.00 (SAVE 11%)' },
          { label: 'SHIPPING', value: 'COMPLIMENTARY' },
        ],
        ctaLabel: 'ADD SLOW ROAST BAG',
        onCta: () => openOrderDrawer(MENU_ITEMS.find((i) => i.id === 'slow-roast')),
      },
      merch: {
        kicker: '// MERCH & GOODS',
        title: 'MINIMAL OBJECTS FOR DAILY RITUALS.',
        body: [
          'HEAVYWEIGHT STONEWARE ESPRESSO CUPS, DOUBLE-WALL MATTE TUMBLERS, AND ORGANIC COTTON CANVAS TOTES STAMPED WITH THE BREWNS WORDMARK.',
          'AVAILABLE IN-STORE AT 139 COFFEE STREET AND 318 VALENCIA STREET.',
        ],
        ctaLabel: 'EXPLORE FULL MENU',
        onCta: () => openOrderDrawer(),
      },
      gifts: {
        kicker: '// GIFT CARDS',
        title: 'SHARE A CUP TIMED TO THEM.',
        body: [
          'DIGITAL AND PHYSICAL GIFT CARDS REDEEMABLE ACROSS ALL THREE SAN FRANCISCO BREWNS BARS AND ONLINE ORDER AHEAD.',
          'AVAILABLE IN $25, $50, AND $100 DENOMINATIONS WITH ZERO EXPIRATION.',
        ],
        ctaLabel: 'ORDER FOR A FRIEND',
        onCta: () => openOrderDrawer(),
      },
      legal: {
        kicker: '// PRIVACY & TERMS',
        title: 'TRANSPARENCY & GUEST PRIVACY.',
        body: [
          'BREWNS COFFEE HOUSE COLLECTS ONLY THE MINIMUM ORDER DETAILS NEEDED TO PREPARE YOUR PICKUP ON TIME.',
          'WE NEVER SELL GUEST DATA OR RUN THIRD-PARTY AD TRACKERS. FOR QUESTIONS CONTACT HELLO@BREWNS.COM.',
        ],
      },
    };
    setInfoModal(modals[section]);
  };

  const activeFeatured = HERO_FEATURED_ITEMS[heroFocusIndex];
  const featuredMenuGrid = MENU_ITEMS.filter((i) => i.featuredInGrid);
  const totalCartCount = cart.reduce((acc, c) => acc + c.qty, 0);

  return (
    <div ref={rootRef} className="relative min-h-screen bg-[#0E0704] text-white">
      {/* FIXED TOP NAVIGATION BAR (3-Zone Contract, Adaptive Dark/Light) */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 border-b ${
          isLightNav
            ? 'bg-[#EFEFEF]/95 text-[#14110F] border-black/10'
            : 'bg-[#0E0704]/80 text-white border-white/[0.08]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 h-14 flex items-center justify-between gap-8">
          {/* Zone 1 / Left Nav Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-6 font-mono-tech text-[11px] tracking-[0.06em] uppercase">
            <button
              type="button"
              onClick={() => openOrderDrawer(MENU_ITEMS.find((i) => i.id === 'slow-roast'))}
              className="hover:opacity-65 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              SHOP
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('#menu')}
              className="hover:opacity-65 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              MENU
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('#philosophy')}
              className="hover:opacity-65 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              OUR STORY
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('#locations')}
              className="hover:opacity-65 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              LOCATIONS
            </button>
          </nav>

          {/* Center Brand Wordmark (Left on mobile) */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('#hero');
            }}
            className="font-display text-[26px] md:text-[28px] tracking-tight lowercase leading-none whitespace-nowrap shrink-0"
          >
            brewns
          </a>

          {/* Right Primary Action + Mobile Menu Trigger */}
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => openOrderDrawer()}
              className="hidden md:inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.06em] hover:opacity-75 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>
                ORDER ONLINE{totalCartCount > 0 ? ` (${totalCartCount})` : ''}
              </span>
              <span
                className={`w-4 h-4 flex items-center justify-center ${
                  isLightNav ? 'bg-[#14110F] text-white' : 'bg-white text-[#14110F]'
                }`}
              >
                <ArrowUpRight className="w-3 h-3" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => openOrderDrawer()}
              aria-label="Open order bag"
              className="md:hidden inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              {totalCartCount > 0 && <span>({totalCartCount})</span>}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden w-9 h-9 flex items-center justify-center cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 bg-[#0E0704] text-white pt-20 pb-10 px-6 flex flex-col justify-between md:hidden">
          <div className="space-y-6">
            {[
              { label: 'SHOP', action: () => openOrderDrawer(MENU_ITEMS.find((i) => i.id === 'slow-roast')) },
              { label: 'MENU', action: () => scrollToSection('#menu') },
              { label: 'OUR STORY', action: () => scrollToSection('#philosophy') },
              { label: 'LOCATIONS', action: () => scrollToSection('#locations') },
              { label: 'ORDER ONLINE', action: () => openOrderDrawer() },
            ].map((nav) => (
              <button
                key={nav.label}
                type="button"
                onClick={nav.action}
                className="block w-full text-left font-display text-4xl uppercase tracking-tight hover:text-[#DFB995] cursor-pointer"
              >
                {nav.label}
              </button>
            ))}
          </div>

          <div className="border-t border-white/15 pt-6 font-mono-tech text-[11px] uppercase space-y-2 text-[#9A8E85]">
            <div>OPEN DAILY · 07:00 - 21:00</div>
            <div>139 COFFEE STREET, SAN FRANCISCO, CA</div>
          </div>
        </div>
      )}

      {/* SECTION 1: HERO */}
      <section
        id="hero"
        className="relative min-h-screen bg-espresso-radial text-white pt-20 pb-8 md:pb-10 px-5 md:px-10 flex flex-col justify-between overflow-hidden"
      >
        {/* Top-Right Featured Interactive Product Spec Card (matching video 00:00 -> 00:01) */}
        <div className="max-w-[1440px] w-full mx-auto flex justify-end pt-2 md:pt-4 relative z-20">
          <div className="bg-[#23140C]/80 border border-white/15 px-3.5 py-2.5 w-[240px] sm:w-[272px] shadow-xl">
            <div className="flex items-center justify-between font-mono-tech text-[9.5px] tracking-[0.08em] uppercase text-[#A4968A] mb-1">
              <span>{activeFeatured.kicker}</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setHeroFocusIndex((i) => (i === 0 ? 1 : 0))}
                  aria-label="Previous featured item"
                  className="hover:text-white cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-[9px]">{heroFocusIndex + 1}/2</span>
                <button
                  type="button"
                  onClick={() => setHeroFocusIndex((i) => (i === 0 ? 1 : 0))}
                  aria-label="Next featured item"
                  className="hover:text-white cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const targetId = heroFocusIndex === 0 ? 'slow-roast' : 'latte';
                openOrderDrawer(MENU_ITEMS.find((m) => m.id === targetId));
              }}
              className="w-full text-left group cursor-pointer"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display text-lg uppercase tracking-wide text-white group-hover:text-[#DFB995] transition-colors">
                  {activeFeatured.title}
                </span>
                <span className="font-mono-tech text-[11px] text-[#EFECE6]">
                  ${activeFeatured.price.toFixed(2)}
                </span>
              </div>
              <div className="font-mono-tech text-[9.5px] uppercase tracking-[0.04em] text-[#A4968A] mt-0.5 flex items-center gap-1.5">
                {activeFeatured.specs.map((sp, idx) => (
                  <React.Fragment key={sp}>
                    <span>{sp}</span>
                    {idx < activeFeatured.specs.length - 1 && (
                      <span aria-hidden="true">·</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </button>
          </div>
        </div>

        {/* Center Hero Split: Left Copy + Right Interactive 3D Cup & Slow Roast Bag */}
        <div className="max-w-[1440px] w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-4 lg:gap-0 my-2">
          {/* Left Headline & CTA */}
          <div className="lg:col-span-5 relative z-20 pt-2 lg:pt-0">
            <p className="hero-stagger font-mono-tech text-[10.5px] uppercase tracking-[0.08em] text-[#9A8E85] mb-3.5">
              // SPECIALTY COFFEE HOUSE
            </p>

            <h1 className="hero-stagger font-display text-[clamp(3.3rem,6.4vw,5.6rem)] uppercase leading-[0.89] tracking-[-0.015em] text-white">
              COFFEE
              <br />
              FOR YOUR
              <br />
              <span className="font-serif-italic lowercase font-normal tracking-normal text-[clamp(3.3rem,6.4vw,5.6rem)] inline-block mt-0.5">
                moment
              </span>
            </h1>

            <p className="hero-stagger font-mono-tech text-[11px] leading-[1.6] uppercase tracking-[0.04em] text-[#C8C0B8] max-w-[310px] mt-6 mb-7">
              CAREFULLY SOURCED BEANS AND THOUGHTFULLY BREWED TO BRING OUT THE BEST IN EVERY CUP.
            </p>

            <button
              type="button"
              onClick={() => scrollToSection('#menu')}
              className="hero-stagger group inline-flex items-center gap-3 font-mono-tech text-[11px] uppercase tracking-[0.08em] text-white hover:text-[#DFB995] transition-colors cursor-pointer"
            >
              <span className="underline underline-offset-4">EXPLORE MENU</span>
              <span className="w-5 h-5 bg-white text-[#14110F] group-hover:bg-[#DFB995] flex items-center justify-center transition-colors">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>

          {/* Right Live 3D Three.js Stage */}
          <div className="lg:col-span-7 relative h-[380px] sm:h-[480px] lg:h-[580px] w-full z-10">
            <Hero3DCanvas
              focusTarget={activeFeatured.focusTarget}
              onSelectObject={(target) => setHeroFocusIndex(target === 'bag' ? 0 : 1)}
              scrollProgressRef={heroScrollRef}
            />
          </div>
        </div>

        {/* Hero Bottom Metadata Row */}
        <div className="max-w-[1440px] w-full mx-auto relative z-20 flex flex-wrap items-end justify-between gap-6 pt-2">
          <div className="flex flex-wrap gap-8 sm:gap-12 font-mono-tech text-[10.5px] uppercase tracking-[0.05em] leading-[1.5]">
            <div>
              <div className="text-[#8C827A]">OPEN DAILY</div>
              <div className="text-[#EAE6E1]">07:00 - 21:00</div>
            </div>
            <div>
              <div className="text-[#EAE6E1]">{selectedLocation.street}</div>
              <div className="text-[#8C827A]">{selectedLocation.city}</div>
            </div>
            <div className="hidden sm:block">
              <a
                href="#footer"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('#footer');
                }}
                className="block text-[#EAE6E1] hover:text-[#DFB995] transition-colors"
              >
                INSTAGRAM
              </a>
              <a
                href="#footer"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('#footer');
                }}
                className="block text-[#8C827A] hover:text-[#DFB995] transition-colors"
              >
                TIKTOK
              </a>
            </div>
          </div>

          <div className="hidden lg:block font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#8C827A]">
            DRAG 3D OBJECTS · CLICK TO INSPECT
          </div>
        </div>
      </section>

      {/* SECTION 2: FAVORITES MADE DAILY (MENU GRID) */}
      <section
        id="menu"
        ref={menuSectionRef}
        className="relative bg-[#EFEFEF] text-[#14110F] pt-16 pb-16 md:pt-24 md:pb-20 px-5 md:px-10 overflow-hidden"
      >
        {/* Subtle Organic Brush Curve Background */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.04]"
          viewBox="0 0 1440 800"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M-80 650 C 320 200, 680 740, 1080 120 C 1220 -80, 1460 280, 1520 50"
            stroke="#14110F"
            strokeWidth="140"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative z-10 max-w-[1440px] mx-auto">
          {/* Header Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-10 md:mb-12">
            <div className="lg:col-span-5">
              <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.08em] text-[#5C5650] mb-3">
                // OUR MENU
              </p>
              <h2 className="font-display text-[clamp(3rem,5.2vw,4.7rem)] uppercase leading-[0.88] tracking-[-0.015em]">
                FAVORITES
                <br />
                MADE
                <br />
                DAILY
              </h2>
            </div>

            <div className="lg:col-span-4">
              <p className="font-mono-tech text-[11px] leading-[1.6] uppercase tracking-[0.04em] text-[#4E4842] max-w-[300px]">
                QUALITY INGREDIENTS, CAREFULLY PREPARED. SIMPLE, BALANCED AND MADE TO ENJOY.
              </p>
            </div>

            <div className="lg:col-span-3 lg:text-right">
              <button
                type="button"
                onClick={() => openOrderDrawer()}
                className="inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.06em] text-[#14110F] hover:opacity-70 transition-opacity cursor-pointer"
              >
                <span className="underline underline-offset-4">VIEW FULL MENU</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 4-Column Product Grid (01 Espresso, 02 Latte, 03 Iced Matcha, 04 Cinnamon Roll) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {featuredMenuGrid.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openOrderDrawer(item)}
                className="menu-card group text-left bg-[#E5E4E0] border border-black/[0.08] hover:border-black/25 transition-colors duration-200 p-4 flex flex-col justify-between aspect-[4/4.2] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14110F]"
              >
                <div className="flex items-center justify-between font-mono-tech text-[10.5px] text-[#6B645C]">
                  <span>{item.index}</span>
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[#14110F] inline-flex items-center gap-1">
                    ORDER <ArrowUpRight className="w-3 h-3" />
                  </span>
                </div>

                <div className="flex-1 flex items-center justify-center py-2 overflow-hidden">
                  {snapshots ? (
                    <img
                      src={snapshots[item.snapshotKey]}
                      alt={item.name}
                      className="w-[74%] h-[74%] object-contain group-hover:scale-[1.06] transition-transform duration-300 ease-out"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-black/5" />
                  )}
                </div>

                <div className="flex items-baseline justify-between pt-2 font-mono-tech text-[11px] uppercase tracking-[0.04em]">
                  <span className="font-medium text-[#14110F]">{item.name}</span>
                  <span className="text-[#4E4842]">${item.price.toFixed(2)}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: OUR LOCATIONS & LIVE ANALOG CLOCK */}
      <div ref={locationsSectionWrapRef}>
        <LocationsClock
          icedLatteImage={snapshots?.iced_latte || ''}
          scrollAngle={clockScrollAngle}
          selectedLocationId={selectedLocation.id}
          onSelectLocation={(loc) => setSelectedLocation(loc)}
        />
      </div>

      {/* SECTION 4: PHILOSOPHY — FLOATING BEANS & TRANSITIONING CUP */}
      <section
        id="philosophy"
        ref={philosophySectionRef}
        className="relative min-h-[120vh] md:min-h-[135vh] bg-philosophy-radial text-white py-16 md:py-24 px-5 md:px-10 flex flex-col justify-between overflow-hidden"
      >
        {/* Live Three.js Instanced Coffee Beans + Rising brewns Cup */}
        <Philosophy3DCanvas scrollProgressRef={philosophyScrollRef} />

        {/* Top Headline */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto pt-4 md:pt-8">
          <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.08em] text-[#9A8E85] mb-3.5">
            // OUR PHILOSOPHY
          </p>
          <h2 className="font-display text-[clamp(2.55rem,5.2vw,4.65rem)] uppercase leading-[0.91] tracking-[-0.01em] max-w-[780px] text-white">
            THE CITY NEVER STOPS.
            <br />
            YOUR COFFEE SHOULDN&apos;T
            <br />
            SLOW YOU DOWN.
          </h2>
        </div>

        {/* Bottom Editorial Paragraph (aligned right beside the rising 3D cup) */}
        <div className="relative z-10 max-w-[1440px] w-full mx-auto grid grid-cols-1 md:grid-cols-12 items-end gap-8 pt-40 md:pt-20 pb-4">
          <div className="hidden md:block md:col-span-6" />
          <div className="md:col-span-6 flex flex-col md:items-end">
            <div className="max-w-[400px]">
              <p className="font-mono-tech text-[11px] leading-[1.68] uppercase tracking-[0.04em] text-[#EAE6E1] mb-6">
                STAY FOR CONVERSATION OR LEAVE WITH THE CUP IN YOUR HAND - BOTH WORK. NEITHER TAKES ANY EFFORT. NOTHING HERE IS RUSHED, AND NOTHING KEEPS YOU LONGER THAN YOU MEANT TO STAY.
              </p>

              <div className="flex items-center justify-between pt-4 border-t border-white/15 font-mono-tech text-[10px] uppercase tracking-[0.06em] text-[#9A8E85]">
                <span>OPEN DAILY · 07:00 - 21:00</span>
                <span>250 ML · BREWED DAILY</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: ORDER AHEAD RECEIPT PRINTER ("COFFEE FOR RIGHT NOW.") */}
      <ReceiptPrinter
        tableImage={snapshots?.overhead_table || ''}
        icedMatchaImage={snapshots?.iced_matcha || ''}
        receiptRef={receiptRef}
        onOrderNow={() => openOrderDrawer(MENU_ITEMS.find((i) => i.id === 'iced-matcha'))}
      />

      {/* SECTION 6: FOOTER */}
      <footer
        id="footer"
        className="relative bg-[#0B0603] text-white pt-16 pb-10 px-5 md:px-10 border-t border-white/[0.08] overflow-hidden"
      >
        {/* Ultra-subtle background brush curve */}
        <svg
          className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.035]"
          viewBox="0 0 1440 600"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M220 640 C 520 120, 880 540, 1260 -40"
            stroke="#FFFFFF"
            strokeWidth="120"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative z-10 max-w-[1440px] mx-auto">
          {/* Top 5-Column Directory */}
          <div className="grid grid-cols-2 md:grid-cols-12 gap-10 pb-14 border-b border-white/10">
            <div className="col-span-2 md:col-span-4">
              <div className="font-display text-4xl lowercase tracking-tight mb-3">
                brewns
              </div>
              <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.05em] text-[#8C827A] max-w-[180px] leading-relaxed">
                COFFEE FOR EVERY KIND OF DAY.
              </p>
            </div>

            <div className="col-span-1 md:col-span-2">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#7D746D] mb-4">
                SHOP
              </div>
              <ul className="space-y-2.5 font-mono-tech text-[11px] uppercase tracking-[0.04em]">
                <li>
                  <button
                    type="button"
                    onClick={() => openOrderDrawer(MENU_ITEMS.find((i) => i.id === 'slow-roast'))}
                    className="hover:text-[#DFB995] transition-colors cursor-pointer"
                  >
                    COFFEE
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openStoryModal('subscriptions')}
                    className="hover:text-[#DFB995] transition-colors cursor-pointer"
                  >
                    SUBSCRIPTIONS
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openStoryModal('merch')}
                    className="hover:text-[#DFB995] transition-colors cursor-pointer"
                  >
                    MERCH
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openStoryModal('gifts')}
                    className="hover:text-[#DFB995] transition-colors cursor-pointer"
                  >
                    GIFT CARDS
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-1 md:col-span-2">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#7D746D] mb-4">
                MENU
              </div>
              <ul className="space-y-2.5 font-mono-tech text-[11px] uppercase tracking-[0.04em]">
                <li>
                  <button
                    type="button"
                    onClick={() => openOrderDrawer(MENU_ITEMS.find((i) => i.id === 'espresso'))}
                    className="hover:text-[#DFB995] transition-colors cursor-pointer"
                  >
                    COFFEE
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openOrderDrawer(MENU_ITEMS.find((i) => i.id === 'iced-matcha'))}
                    className="hover:text-[#DFB995] transition-colors cursor-pointer"
                  >
                    NON-COFFEE
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openOrderDrawer(MENU_ITEMS.find((i) => i.id === 'iced-latte'))}
                    className="hover:text-[#DFB995] transition-colors cursor-pointer"
                  >
                    SIGNATURE DRINKS
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openOrderDrawer(MENU_ITEMS.find((i) => i.id === 'cinnamon-roll'))}
                    className="hover:text-[#DFB995] transition-colors cursor-pointer"
                  >
                    FOOD
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-1 md:col-span-2">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#7D746D] mb-4">
                ABOUT US
              </div>
              <ul className="space-y-2.5 font-mono-tech text-[11px] uppercase tracking-[0.04em]">
                <li>
                  <button
                    type="button"
                    onClick={() => openStoryModal('story')}
                    className="hover:text-[#DFB995] transition-colors cursor-pointer"
                  >
                    OUR STORY
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openStoryModal('sourcing')}
                    className="hover:text-[#DFB995] transition-colors cursor-pointer"
                  >
                    COFFEE &amp; SOURCING
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('#philosophy')}
                    className="hover:text-[#DFB995] transition-colors cursor-pointer"
                  >
                    JOURNAL
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openStoryModal('story')}
                    className="hover:text-[#DFB995] transition-colors cursor-pointer"
                  >
                    CAREERS
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-1 md:col-span-2">
              <div className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#7D746D] mb-4">
                CONTACT
              </div>
              <ul className="space-y-2.5 font-mono-tech text-[11px] uppercase tracking-[0.04em]">
                <li>
                  <a
                    href="mailto:hello@brewns.com"
                    className="hover:text-[#DFB995] transition-colors break-all"
                  >
                    HELLO@BREWNS.COM
                  </a>
                </li>
                <li className="text-[#C8C0B8]">(415) 123-4567</li>
              </ul>
            </div>
          </div>

          {/* Middle Locations Strip */}
          <div className="py-10 border-b border-white/10 grid grid-cols-1 md:grid-cols-12 gap-6 items-start font-mono-tech text-[10.5px] uppercase tracking-[0.05em]">
            <div className="md:col-span-4 text-[#7D746D]">// OUR LOCATIONS</div>
            <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
              {LOCATIONS.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    setSelectedLocation(loc);
                    scrollToSection('#locations');
                  }}
                  className="text-left hover:text-[#DFB995] transition-colors cursor-pointer"
                >
                  <div className="text-white">{loc.street}</div>
                  <div className="text-[#8C827A]">{loc.city}</div>
                </button>
              ))}
            </div>
            <div className="md:col-span-2 md:text-right">
              <div className="text-[#8C827A]">OPEN DAILY</div>
              <div className="text-white">07:00 - 21:00</div>
            </div>
          </div>

          {/* Bottom Legal Row */}
          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono-tech text-[10px] uppercase tracking-[0.05em] text-[#7D746D]">
            <div>© 2026 BREWNS COFFEE HOUSE.</div>
            <div>INSTAGRAM &amp; TIKTOK</div>
            <button
              type="button"
              onClick={() => openStoryModal('legal')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              PRIVACY POLICY / TERMS OF USE
            </button>
          </div>
        </div>
      </footer>

      {/* Interactive Order Ahead & Full Menu Drawer */}
      <OrderDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        snapshots={snapshots}
        cart={cart}
        onAddToCart={handleAddToCart}
        onUpdateQty={handleUpdateQty}
        onClearCart={() => setCart([])}
        selectedLocation={selectedLocation}
        onSelectLocation={setSelectedLocation}
        initialSelectedItem={drawerInitialItem}
      />

      {/* Editorial Story / Sourcing / Info Modal */}
      <InfoModal content={infoModal} onClose={() => setInfoModal(null)} />
    </div>
  );
}
