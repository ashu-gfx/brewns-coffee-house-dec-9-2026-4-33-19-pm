export interface CoffeeItem {
  id: string;
  index: string;
  name: string;
  subtitle: string;
  price: number;
  category: 'COFFEE' | 'NON-COFFEE' | 'SIGNATURE DRINKS' | 'FOOD' | 'WHOLE BEAN';
  volume: string;
  description: string;
  notes: string[];
  snapshotKey: 'espresso' | 'latte' | 'iced_matcha' | 'cinnamon_roll' | 'iced_latte' | 'slow_roast' | 'matcha_tiramisu';
  featuredInGrid?: boolean;
  customizable?: boolean;
}

export interface StoreLocation {
  id: string;
  street: string;
  city: string;
  neighborhood: string;
  hours: string;
  phone: string;
  waitTime: string;
}

export const HERO_FEATURED_ITEMS = [
  {
    id: 'slow-roast',
    kicker: 'TAP TO VIEW',
    title: 'SLOW ROAST',
    price: 18.0,
    specs: ['340 G', 'WHOLE BEAN', 'COPENHAGEN'],
    focusTarget: 'bag' as const,
  },
  {
    id: 'house-latte',
    kicker: 'FEATURED',
    title: 'HOUSE LATTE',
    price: 4.5,
    specs: ['250 ML', 'BREWED DAILY', 'TO GO'],
    focusTarget: 'cup' as const,
  },
];

export const MENU_ITEMS: CoffeeItem[] = [
  {
    id: 'espresso',
    index: '01',
    name: 'ESPRESSO',
    subtitle: 'DOUBLE SHOT · COPENHAGEN ROAST',
    price: 3.0,
    category: 'COFFEE',
    volume: '60 ML',
    description:
      'Syrupy double extraction pulled from our Copenhagen Slow Roast blend with dark caramel sweetness and velvety crema.',
    notes: ['CARAMEL', 'COCOA NIB', 'ROASTED ALMOND'],
    snapshotKey: 'espresso',
    featuredInGrid: true,
    customizable: true,
  },
  {
    id: 'latte',
    index: '02',
    name: 'LATTE',
    subtitle: 'STEAMED MILK · DOUBLE ESPRESSO',
    price: 4.5,
    category: 'COFFEE',
    volume: '250 ML',
    description:
      'Balanced double ristretto folded into micro-textured organic milk or barista oat milk, poured fresh to order.',
    notes: ['BROWN SUGAR', 'TOASTED HAZELNUT', 'SILKY MILK'],
    snapshotKey: 'latte',
    featuredInGrid: true,
    customizable: true,
  },
  {
    id: 'iced-matcha',
    index: '03',
    name: 'ICED MATCHA',
    subtitle: 'UJI CEREMONIAL · OAT MILK',
    price: 5.5,
    category: 'NON-COFFEE',
    volume: '350 ML',
    description:
      'First-harvest stone-milled Uji matcha whisked to order over crystal ice and chilled barista oat milk.',
    notes: ['UMAMI', 'SWEET CREAM', 'SPRING LEAF'],
    snapshotKey: 'iced_matcha',
    featuredInGrid: true,
    customizable: true,
  },
  {
    id: 'cinnamon-roll',
    index: '04',
    name: 'CINNAMON ROLL',
    subtitle: 'CARDAMOM BRIOCHE · VANILLA GLAZE',
    price: 4.5,
    category: 'FOOD',
    volume: '140 G',
    description:
      'Hand-braided laminated brioche swirled with Ceylon cinnamon, freshly cracked cardamom, and cultured vanilla bean glaze.',
    notes: ['CEYLON CINNAMON', 'BROWN BUTTER', 'VANILLA BEAN'],
    snapshotKey: 'cinnamon_roll',
    featuredInGrid: true,
    customizable: false,
  },
  {
    id: 'iced-latte',
    index: '05',
    name: 'ICED LATTE',
    subtitle: 'COLD EXTRACTION · DOUBLE SHOT',
    price: 5.0,
    category: 'SIGNATURE DRINKS',
    volume: '350 ML',
    description:
      'Signature cold espresso poured through chilled milk and slow-melting clear ice for crisp caramel clarity.',
    notes: ['TOFFEE', 'DARK CHOCOLATE', 'CLEAN FINISH'],
    snapshotKey: 'iced_latte',
    featuredInGrid: false,
    customizable: true,
  },
  {
    id: 'slow-roast',
    index: '06',
    name: 'SLOW ROAST',
    subtitle: 'WHOLE BEAN · ROASTED IN COPENHAGEN',
    price: 18.0,
    category: 'WHOLE BEAN',
    volume: '340 G',
    description:
      'Craft roasted in small batches. Designed for clean sweetness, balanced acidity and a smooth finish.',
    notes: ['CARAMEL', 'BROWN SUGAR', 'ROASTED ALMOND'],
    snapshotKey: 'slow_roast',
    featuredInGrid: false,
    customizable: false,
  },
  {
    id: 'matcha-tiramisu',
    index: '07',
    name: 'MATCHA TIRAMISU',
    subtitle: 'MASCARPONE · CEREMONIAL DUST',
    price: 6.5,
    category: 'FOOD',
    volume: '160 G',
    description:
      'Espresso-brushed sponge layered with whipped mascarpone cream and finished with bittersweet Uji matcha powder.',
    notes: ['MASCARPONE', 'BITTERSWEET MATCHA', 'ESPRESSO'],
    snapshotKey: 'matcha_tiramisu',
    featuredInGrid: false,
    customizable: false,
  },
];

export const LOCATIONS: StoreLocation[] = [
  {
    id: 'coffee-street',
    street: '139 COFFEE STREET',
    city: 'SAN FRANCISCO, CA',
    neighborhood: 'SOMA FLAGSHIP & ROASTERY',
    hours: '07:00 - 21:00',
    phone: '(415) 123-4567',
    waitTime: '4 MIN',
  },
  {
    id: 'valencia-street',
    street: '318 VALENCIA STREET',
    city: 'SAN FRANCISCO, CA',
    neighborhood: 'MISSION EXPRESS BAR',
    hours: '07:00 - 21:00',
    phone: '(415) 123-4589',
    waitTime: '6 MIN',
  },
  {
    id: 'columbus-avenue',
    street: '56 COLUMBUS AVENUE',
    city: 'SAN FRANCISCO, CA',
    neighborhood: 'NORTH BEACH CORNER',
    hours: '07:00 - 21:00',
    phone: '(415) 123-4592',
    waitTime: '5 MIN',
  },
];
