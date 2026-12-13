import React, { useState } from 'react';
import { ArrowUpRight, Check, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { CoffeeItem, LOCATIONS, MENU_ITEMS, StoreLocation } from '../data/coffeeData';
import { StudioSnapshotMap } from '../three/studioSnapshots';

export interface CartEntry {
  key: string;
  item: CoffeeItem;
  size: '250 ML' | '350 ML';
  milk: 'OAT' | 'WHOLE' | 'ALMOND';
  temp: 'HOT' | 'ICED';
  qty: number;
  unitPrice: number;
}

interface OrderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  snapshots: StudioSnapshotMap | null;
  cart: CartEntry[];
  onAddToCart: (entry: Omit<CartEntry, 'key' | 'qty'>) => void;
  onUpdateQty: (key: string, delta: number) => void;
  onClearCart: () => void;
  selectedLocation: StoreLocation;
  onSelectLocation: (loc: StoreLocation) => void;
  initialSelectedItem?: CoffeeItem | null;
}

const CATEGORIES = ['ALL', 'COFFEE', 'NON-COFFEE', 'SIGNATURE DRINKS', 'FOOD', 'WHOLE BEAN'] as const;

export const OrderDrawer: React.FC<OrderDrawerProps> = ({
  isOpen,
  onClose,
  snapshots,
  cart,
  onAddToCart,
  onUpdateQty,
  onClearCart,
  selectedLocation,
  onSelectLocation,
  initialSelectedItem,
}) => {
  const [activeCategory, setActiveCategory] = useState<(typeof CATEGORIES)[number]>('ALL');
  const [focusedItem, setFocusedItem] = useState<CoffeeItem | null>(initialSelectedItem || null);
  const [size, setSize] = useState<'250 ML' | '350 ML'>('250 ML');
  const [milk, setMilk] = useState<'OAT' | 'WHOLE' | 'ALMOND'>('OAT');
  const [temp, setTemp] = useState<'HOT' | 'ICED'>('HOT');
  const [pickupWindow, setPickupWindow] = useState<'NOW' | '15 MIN' | '30 MIN'>('NOW');
  const [viewMode, setViewMode] = useState<'BROWSE' | 'CART' | 'CONFIRMED'>('BROWSE');
  const [orderNumber, setOrderNumber] = useState<string>('0043');

  React.useEffect(() => {
    if (initialSelectedItem) {
      setFocusedItem(initialSelectedItem);
      setTemp(initialSelectedItem.id.includes('iced') ? 'ICED' : 'HOT');
      setViewMode('BROWSE');
    }
  }, [initialSelectedItem]);

  if (!isOpen) return null;

  const filteredItems =
    activeCategory === 'ALL'
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === activeCategory);

  const totalCount = cart.reduce((acc, c) => acc + c.qty, 0);
  const subtotal = cart.reduce((acc, c) => acc + c.unitPrice * c.qty, 0);

  const handleAddFocused = (item: CoffeeItem) => {
    const upcharge = item.customizable && size === '350 ML' ? 0.75 : 0;
    onAddToCart({
      item,
      size: item.customizable ? size : '250 ML',
      milk: item.customizable ? milk : 'OAT',
      temp: item.customizable ? temp : 'HOT',
      unitPrice: item.price + upcharge,
    });
    setFocusedItem(null);
  };

  const handlePlaceOrder = () => {
    if (cart.length === 0) return;
    const randomNum = String(Math.floor(43 + Math.random() * 900)).padStart(4, '0');
    setOrderNumber(randomNum);
    setViewMode('CONFIRMED');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-label="Order ahead and full menu"
    >
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 w-full max-w-[540px] h-full bg-[#EFEFEF] text-[#14110F] flex flex-col shadow-2xl border-l border-black/10">
        {/* Top Drawer Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-black/10 bg-[#EFEFEF]">
          <div className="flex items-center gap-4">
            <span className="font-display text-2xl tracking-tight lowercase">brewns</span>
            <span className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#6B645C]">
              / ORDER AHEAD
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'CART' ? 'BROWSE' : 'CART')}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#14110F] text-white font-mono-tech text-[10px] uppercase tracking-[0.06em] cursor-pointer hover:bg-[#3A2416] transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>BAG ({totalCount})</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="w-9 h-9 flex items-center justify-center border border-black/15 hover:bg-black/5 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Pickup Store Selector Strip */}
        <div className="px-6 py-3 bg-[#E5E3DD] border-b border-black/10 flex flex-wrap items-center justify-between gap-2">
          <div className="font-mono-tech text-[10px] uppercase tracking-[0.06em] text-[#5C564F]">
            PICKUP:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {LOCATIONS.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => onSelectLocation(loc)}
                className={`px-2 py-1 font-mono-tech text-[10px] uppercase tracking-[0.04em] transition-colors cursor-pointer ${
                  selectedLocation.id === loc.id
                    ? 'bg-[#14110F] text-white'
                    : 'bg-white/60 text-[#3F3A35] hover:bg-white'
                }`}
              >
                {loc.street.split(' ').slice(0, 2).join(' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {viewMode === 'CONFIRMED' ? (
            <div className="flex flex-col items-center text-center py-6">
              <div className="w-10 h-10 bg-[#14110F] text-white flex items-center justify-center mb-4">
                <Check className="w-5 h-5" />
              </div>
              <h3 className="font-display text-3xl uppercase tracking-tight mb-2">
                POURING TO MEET YOU.
              </h3>
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.05em] text-[#5C564F] mb-6 max-w-xs">
                YOUR ORDER IS SCHEDULED FOR {selectedLocation.street} ({pickupWindow === 'NOW' ? selectedLocation.waitTime : pickupWindow}).
              </p>

              {/* Live Thermal Confirmation Receipt */}
              <div className="w-full max-w-[300px] bg-[#F4F2EC] border border-black/10 p-5 text-left shadow-md mb-6">
                <div className="text-center font-mono-tech text-[10px] uppercase tracking-[0.12em] font-semibold pb-3 border-b border-dashed border-[#B5AFA5]">
                  BREWNS COFFEE HOUSE · #{orderNumber}
                </div>
                <div className="py-3 space-y-2 border-b border-dashed border-[#B5AFA5]">
                  {cart.map((c) => (
                    <div key={c.key} className="font-mono-tech text-[10px] uppercase flex justify-between gap-2">
                      <span>
                        {c.qty}x {c.item.name}
                        {c.item.customizable ? ` (${c.size} · ${c.milk})` : ''}
                      </span>
                      <span>${(c.unitPrice * c.qty).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-3 flex justify-between font-mono-tech text-[11px] font-semibold uppercase">
                  <span>PAID · PICKUP {pickupWindow}</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onClearCart();
                  setViewMode('BROWSE');
                  onClose();
                }}
                className="px-6 py-3 bg-[#14110F] text-white font-mono-tech text-[11px] uppercase tracking-[0.08em] cursor-pointer hover:bg-[#3A2416] transition-colors"
              >
                DONE
              </button>
            </div>
          ) : viewMode === 'CART' ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl uppercase">YOUR ORDER BAG</h3>
                <button
                  type="button"
                  onClick={() => setViewMode('BROWSE')}
                  className="font-mono-tech text-[10px] uppercase underline underline-offset-4 cursor-pointer"
                >
                  + ADD MORE ITEMS
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="py-16 text-center border border-dashed border-black/20">
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.06em] text-[#6B645C] mb-4">
                    YOUR BAG IS EMPTY.
                  </p>
                  <button
                    type="button"
                    onClick={() => setViewMode('BROWSE')}
                    className="px-4 py-2 bg-[#14110F] text-white font-mono-tech text-[10px] uppercase tracking-[0.08em] cursor-pointer"
                  >
                    EXPLORE MENU
                  </button>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-black/10 border-t border-b border-black/10">
                    {cart.map((entry) => (
                      <div key={entry.key} className="py-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-14 bg-[#E4E3DF] flex items-center justify-center shrink-0">
                            {snapshots && (
                              <img
                                src={snapshots[entry.item.snapshotKey]}
                                alt={entry.item.name}
                                className="w-12 h-12 object-contain"
                                referrerPolicy="no-referrer"
                              />
                            )}
                          </div>
                          <div>
                            <div className="font-mono-tech text-[11px] font-semibold uppercase">
                              {entry.item.name}
                            </div>
                            {entry.item.customizable ? (
                              <div className="font-mono-tech text-[10px] text-[#6B645C] uppercase">
                                {entry.size} · {entry.milk} · {entry.temp}
                              </div>
                            ) : (
                              <div className="font-mono-tech text-[10px] text-[#6B645C] uppercase">
                                {entry.item.volume}
                              </div>
                            )}
                            <div className="font-mono-tech text-[10px] mt-0.5">
                              ${(entry.unitPrice * entry.qty).toFixed(2)}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center border border-black/15 bg-white">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(entry.key, -1)}
                            aria-label="Decrease quantity"
                            className="w-8 h-8 flex items-center justify-center hover:bg-black/5 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center font-mono-tech text-[11px]">
                            {entry.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(entry.key, 1)}
                            aria-label="Increase quantity"
                            className="w-8 h-8 flex items-center justify-center hover:bg-black/5 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Pickup Timing */}
                  <div>
                    <div className="font-mono-tech text-[10px] uppercase tracking-[0.06em] text-[#6B645C] mb-2">
                      PICKUP TIMING · {selectedLocation.street}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(['NOW', '15 MIN', '30 MIN'] as const).map((win) => (
                        <button
                          key={win}
                          type="button"
                          onClick={() => setPickupWindow(win)}
                          className={`py-2 font-mono-tech text-[10px] uppercase tracking-[0.05em] border cursor-pointer transition-colors ${
                            pickupWindow === win
                              ? 'bg-[#14110F] text-white border-[#14110F]'
                              : 'bg-white border-black/15 text-[#14110F] hover:border-black/40'
                          }`}
                        >
                          {win === 'NOW' ? `NOW (${selectedLocation.waitTime})` : `IN ${win}`}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : focusedItem ? (
            /* Item Customization Detail View */
            <div className="space-y-6">
              <button
                type="button"
                onClick={() => setFocusedItem(null)}
                className="font-mono-tech text-[10px] uppercase tracking-[0.08em] text-[#5C564F] hover:text-[#14110F] underline underline-offset-4 cursor-pointer"
              >
                ← BACK TO FULL MENU
              </button>

              <div className="bg-[#E6E5E1] border border-black/10 p-6 flex items-center justify-center h-[240px]">
                {snapshots && (
                  <img
                    src={snapshots[focusedItem.snapshotKey]}
                    alt={focusedItem.name}
                    className="h-[200px] w-auto object-contain"
                    referrerPolicy="no-referrer"
                  />
                )}
              </div>

              <div>
                <div className="flex items-baseline justify-between">
                  <h3 className="font-display text-3xl uppercase">{focusedItem.name}</h3>
                  <span className="font-mono-tech text-base font-semibold">
                    ${(focusedItem.price + (focusedItem.customizable && size === '350 ML' ? 0.75 : 0)).toFixed(2)}
                  </span>
                </div>
                <p className="font-mono-tech text-[10px] uppercase tracking-[0.06em] text-[#6B645C] mt-1">
                  {focusedItem.subtitle} · {focusedItem.volume}
                </p>
                <p className="font-mono-tech text-[11px] leading-relaxed uppercase text-[#2E2A26] mt-4">
                  {focusedItem.description}
                </p>
                <div className="mt-3 font-mono-tech text-[10px] uppercase text-[#6B645C]">
                  NOTES: {focusedItem.notes.join(' · ')}
                </div>
              </div>

              {focusedItem.customizable && (
                <div className="space-y-4 pt-2 border-t border-black/10">
                  <div>
                    <div className="font-mono-tech text-[10px] uppercase text-[#6B645C] mb-2">
                      SIZE
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {(['250 ML', '350 ML'] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSize(s)}
                          className={`py-2 font-mono-tech text-[10px] uppercase border cursor-pointer ${
                            size === s
                              ? 'bg-[#14110F] text-white border-[#14110F]'
                              : 'bg-white border-black/15'
                          }`}
                        >
                          {s} {s === '350 ML' ? '(+$0.75)' : ''}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="font-mono-tech text-[10px] uppercase text-[#6B645C] mb-2">
                      MILK
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(['OAT', 'WHOLE', 'ALMOND'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setMilk(m)}
                          className={`py-2 font-mono-tech text-[10px] uppercase border cursor-pointer ${
                            milk === m
                              ? 'bg-[#14110F] text-white border-[#14110F]'
                              : 'bg-white border-black/15'
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="font-mono-tech text-[10px] uppercase text-[#6B645C] mb-2">
                      TEMPERATURE
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {(['HOT', 'ICED'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTemp(t)}
                          className={`py-2 font-mono-tech text-[10px] uppercase border cursor-pointer ${
                            temp === t
                              ? 'bg-[#14110F] text-white border-[#14110F]'
                              : 'bg-white border-black/15'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => handleAddFocused(focusedItem)}
                className="w-full py-3.5 bg-[#14110F] hover:bg-[#3A2416] text-white font-mono-tech text-[11px] uppercase tracking-[0.08em] flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>ADD TO ORDER</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            /* Menu Catalog List */
            <div className="space-y-5">
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-2.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.05em] transition-colors cursor-pointer ${
                      activeCategory === cat
                        ? 'bg-[#14110F] text-white'
                        : 'bg-[#E4E3DF] text-[#3F3A35] hover:bg-[#D8D6D0]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#E6E5E1] border border-black/10 p-3.5 flex flex-col justify-between group"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setFocusedItem(item);
                        setTemp(item.id.includes('iced') ? 'ICED' : 'HOT');
                      }}
                      className="text-left cursor-pointer"
                    >
                      <div className="flex justify-between items-center font-mono-tech text-[10px] text-[#6B645C] mb-2">
                        <span>{item.index}</span>
                        <span>{item.volume}</span>
                      </div>
                      <div className="h-[130px] flex items-center justify-center mb-3">
                        {snapshots && (
                          <img
                            src={snapshots[item.snapshotKey]}
                            alt={item.name}
                            className="h-[118px] w-auto object-contain group-hover:scale-105 transition-transform duration-200"
                            referrerPolicy="no-referrer"
                          />
                        )}
                      </div>
                    </button>

                    <div className="flex items-center justify-between pt-2 border-t border-black/10">
                      <div>
                        <div className="font-mono-tech text-[11px] font-medium uppercase">
                          {item.name}
                        </div>
                        <div className="font-mono-tech text-[10px] text-[#5C564F]">
                          ${item.price.toFixed(2)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onAddToCart({
                            item,
                            size: '250 ML',
                            milk: 'OAT',
                            temp: item.id.includes('iced') ? 'ICED' : 'HOT',
                            unitPrice: item.price,
                          })
                        }
                        className="px-2.5 py-1.5 bg-[#14110F] hover:bg-[#3A2416] text-white font-mono-tech text-[10px] uppercase tracking-[0.04em] cursor-pointer transition-colors"
                      >
                        + ADD
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Bottom Checkout Footer */}
        {viewMode !== 'CONFIRMED' && cart.length > 0 && (
          <div className="p-6 bg-[#E6E5E1] border-t border-black/10 flex items-center justify-between gap-4">
            <div>
              <div className="font-mono-tech text-[10px] uppercase text-[#6B645C]">
                SUBTOTAL ({totalCount} ITEMS)
              </div>
              <div className="font-mono-tech text-lg font-semibold">
                ${subtotal.toFixed(2)}
              </div>
            </div>
            {viewMode === 'BROWSE' ? (
              <button
                type="button"
                onClick={() => setViewMode('CART')}
                className="px-5 py-3 bg-[#14110F] hover:bg-[#3A2416] text-white font-mono-tech text-[11px] uppercase tracking-[0.08em] inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <span>REVIEW ORDER</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePlaceOrder}
                className="px-5 py-3 bg-[#14110F] hover:bg-[#3A2416] text-white font-mono-tech text-[11px] uppercase tracking-[0.08em] inline-flex items-center gap-2 cursor-pointer transition-colors"
              >
                <span>PLACE ORDER AHEAD</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
