import { RFE_SPRAY_GUN_PRICE } from './equipment';

export interface ComparisonSpec {
  label: string;
  rfe: string;
  competitor: string;
  /** True when the RFE figure is the stronger one. */
  rfeWins?: boolean;
}

export interface Comparison {
  slug: string;
  category: 'Machine' | 'Gun' | 'Hose';
  title: string;
  headline: string;
  summary: string;
  rfe: {
    name: string;
    model: string;
    price: number;
    image: string;
    imageAlt: string;
  };
  competitor: {
    name: string;
    brand: string;
    model: string;
    price: number;
    image: string;
    imageAlt: string;
    sourceUrl: string;
  };
  savings: number;
  savingsPercent: number;
  specs: ComparisonSpec[];
  rfeAdvantages: string[];
  competitorNotes: string[];
}

const money = (value: number) =>
  value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

export const formatPrice = money;

export const COMPARISONS: Comparison[] = [
  {
    slug: 'rfe-air-machine-vs-graco-a-25',
    category: 'Machine',
    title: 'RFE Air Machine vs Graco A-25',
    headline: 'Same job class. $13,470 less.',
    summary:
      'The Graco Reactor A-25 is the air-driven proportioner most contractors start on. The RFE Air Machine covers the same entry-level work — new builds, rim joists, touch-ups and small commercial jobs — at roughly a third of the price.',
    rfe: {
      name: 'RFE Air Machine',
      model: 'RFE-AIR',
      price: 7500,
      image: '/assets/compare/rfe-rh500.jpg',
      imageAlt: 'RFE Foam Equipment air-driven spray foam proportioner with control panel and pressure gauges',
    },
    competitor: {
      name: 'Graco A-25 With Data Trak & Wheels',
      brand: 'Graco',
      model: '262614',
      price: 20970,
      image: '/assets/compare/graco-a25.jpg',
      imageAlt: 'Graco A-25 spray foam proportioner with Data Trak and wheels',
      sourceUrl: 'https://christianfab.com/graco-a-25-with-data-trak-wheels/',
    },
    savings: 13470,
    savingsPercent: 64,
    specs: [
      { label: 'Price', rfe: '$7,500', competitor: '$20,970', rfeWins: true },
      { label: 'Drive', rfe: 'Air-driven', competitor: 'Air-driven' },
      { label: 'Max output', rfe: 'Up to 25 lb/min', competitor: '25 lb/min' },
      { label: 'Max fluid pressure', rfe: '2,000 PSI', competitor: '2,000 PSI' },
      { label: 'Heater', rfe: '6 kW', competitor: '6 kW' },
      { label: 'Max hose length', rfe: '210 ft', competitor: '210 ft' },
      { label: 'Max fluid temperature', rfe: '190°F', competitor: '190°F' },
      { label: 'Power', rfe: '230V, 1-ph or 3-ph', competitor: '1-ph 40A or 3-ph 32A, 230V' },
      { label: 'Machine weight', rfe: 'Under 250 lb', competitor: '250 lb' },
      { label: 'Support', rfe: 'Family-owned, direct', competitor: 'Dealer network' },
    ],
    rfeAdvantages: [
      'Save $13,470 up front — money that stays in the business instead of the equipment loan.',
      'Built for the same output class: 25 lb/min, 2,000 PSI, 210 ft of heated hose.',
      'Buy direct from the people who build and service the machine. No dealer markup.',
      'Parts and seal kits stocked and shipped the same day, not special-ordered.',
    ],
    competitorNotes: [
      'Graco Reactor A-25, machine only (SKU 262614). Hose and gun sold separately.',
      'ES2614 package adds a 50 ft heated hose and 10 ft whip.',
      'Air consumption listed at 28 scfm at 100 PSI.',
    ],
  },
  {
    slug: 'rh500-vs-graco-reactor-3-h-30-pro',
    category: 'Machine',
    title: 'RFE RH500 vs Graco Reactor 3 H-30 PRO',
    headline: 'Hydraulic output for less than half.',
    summary:
      'The Reactor 3 H-30 PRO is Graco’s connected hydraulic platform — touchscreen, auto pressure balancing, independent hose heat. The RH500 brings the same hydraulic output class to the job for $23,371 less.',
    rfe: {
      name: 'RFE RH500 Hydraulic Machine',
      model: 'RH500-HYD',
      price: 18999,
      image: '/assets/compare/rfe-rh500.jpg',
      imageAlt: 'RFE RH500 hydraulic proportioner with touchscreen control panel and dual pressure gauges',
    },
    competitor: {
      name: 'Graco Reactor 3 H-30 PRO',
      brand: 'Graco',
      model: '27R355',
      price: 42370,
      image: '/assets/compare/graco-reactor-3-h30.jpg',
      imageAlt: 'Graco Reactor 3 H-30 PRO hydraulic spray foam proportioner',
      sourceUrl: 'https://christianfab.com/graco-reactor-3-h-30-pro/',
    },
    savings: 23371,
    savingsPercent: 55,
    specs: [
      { label: 'Price', rfe: '$18,999', competitor: '$42,370', rfeWins: true },
      { label: 'Drive', rfe: 'Hydraulic 1:1', competitor: 'Direct-drive hydraulic' },
      { label: 'Max output', rfe: '45 lb/min', competitor: '30 lb/min class' },
      { label: 'Max working pressure', rfe: '3,000 PSI', competitor: '2,000 PSI class' },
      { label: 'Max heated hose', rfe: '310 ft', competitor: 'Requires Xcelerator hose' },
      { label: 'Controls', rfe: 'Industrial touchscreen', competitor: 'Touchscreen, Reactor Connect app' },
      { label: 'Pressure control', rfe: 'Dual mechanical gauges', competitor: 'Auto pressure balancing' },
      { label: 'Hose heat', rfe: 'Independent A/B heat', competitor: 'Independent hose heating' },
      { label: 'Service access', rfe: 'Side-mounted pumps, no teardown', competitor: 'Direct drive, no belt or flywheel' },
      { label: 'Connectivity extras', rfe: 'Not required to run', competitor: 'Cellular updates, job logs, gateway I/O' },
    ],
    rfeAdvantages: [
      '$23,371 back in your pocket — more than half off the Reactor 3 price.',
      'Higher stated output: 45 lb/min against the H-30’s 30 lb/min class.',
      '310 ft of heated hose supported, so long pulls don’t force a second machine.',
      'Pumps sit on the side for service. No full rig teardown to change a seal.',
    ],
    competitorNotes: [
      'Reactor 3 H-30 PRO, SKU 27R355, listed at $42,370.',
      'Connects to Core electric transfer pumps and Xcelerator heated hoses — both sold separately.',
      'Elite models add electronic pressure control and app-based adjustment.',
    ],
  },
  {
    slug: 'rfe-gun-vs-graco-fusion-fx',
    category: 'Gun',
    title: 'RFE Air-Purge Gun vs Graco Fusion FX',
    headline: `A serviceable spray foam gun for ${money(RFE_SPRAY_GUN_PRICE)}.`,
    summary:
      'The Fusion FX is Graco’s newest gun: light, dual-mode, with a quick-swap chamber. It also costs $4,150 before a single cartridge. The RFE air-purge gun does the daily work for under a thousand dollars.',
    rfe: {
      name: 'RFE Air-Purge Spray Gun',
      model: 'RFE-APG-01',
      price: RFE_SPRAY_GUN_PRICE,
      image: '/assets/aistudio/branded_gun_0a67063b.png',
      imageAlt: 'RFE Foam Equipment black air-purge spray gun with stainless trigger and shutoff manifold',
    },
    competitor: {
      name: 'Graco Fusion FX Gun with Round Mix Chambers',
      brand: 'Graco',
      model: 'FX9001',
      price: 4150,
      image: '/assets/compare/graco-fusion-fx.jpg',
      imageAlt: 'Graco Fusion FX spray foam gun with round mix chambers',
      sourceUrl: 'https://christianfab.com/graco-fusion-fx-gun-with-round-mix-chambers/',
    },
    savings: 4150 - RFE_SPRAY_GUN_PRICE,
    savingsPercent: Math.round(100 * (1 - RFE_SPRAY_GUN_PRICE / 4150)),
    specs: [
      { label: 'Price', rfe: money(RFE_SPRAY_GUN_PRICE), competitor: '$4,150', rfeWins: true },
      { label: 'Purge type', rfe: 'Air purge', competitor: 'QuickFlex: air purge or ClearShot' },
      { label: 'Max fluid pressure', rfe: '3,500 PSI', competitor: 'Fusion-rated' },
      { label: 'Air inlet', rfe: '80–125 PSI', competitor: 'Shop air' },
      { label: 'Body', rfe: 'Hard-anodized billet', competitor: 'Compact Fusion body' },
      { label: 'Weight', rfe: 'Balanced full-day grip', competitor: '30%+ lighter than Fusion PC' },
      { label: 'Rebuild time', rfe: 'Under 10 minutes', competitor: 'ProConnect cartridge' },
      { label: 'Included chambers', rfe: 'Standard round chamber', competitor: 'FX37RD, FX42RD, FX47RD' },
      { label: 'Consumables', rfe: 'No cartridges to stock', competitor: 'ClearShot cartridges in CS mode' },
    ],
    rfeAdvantages: [
      `Save ${money(4150 - RFE_SPRAY_GUN_PRICE)} per gun at purchase.`,
      'Air purge clears the chamber without solvent and without buying cartridges.',
      'Side seal blocks come off fast, so a rebuild happens on the tailgate, not in the shop.',
      'Hard-anodized billet body and a stainless trigger built for gloved hands.',
    ],
    competitorNotes: [
      'Fusion FX, SKU FX9001, listed at $4,150.',
      'Ships with FX37RD, FX42RD and FX47RD chambers plus one spare cartridge.',
      'ClearShot mode needs fluid cartridges stocked on every job.',
    ],
  },
  {
    slug: 'rfe-gun-vs-carlisle-st1',
    category: 'Gun',
    title: 'RFE Air-Purge Gun vs Carlisle ST1',
    headline: 'Three-quarters off the gun in your hand.',
    summary:
      'The Carlisle (Binks) ST1 is a well-regarded gun with a coated body and a balanced handle. At $3,800 with the accessory kit, it costs more than four times the RFE air-purge gun.',
    rfe: {
      name: 'RFE Air-Purge Spray Gun',
      model: 'RFE-APG-01',
      price: RFE_SPRAY_GUN_PRICE,
      image: '/assets/aistudio/branded_gun_0a67063b.png',
      imageAlt: 'RFE Foam Equipment black air-purge spray gun with stainless trigger and shutoff manifold',
    },
    competitor: {
      name: 'Carlisle ST1 Spray Gun w/accessories',
      brand: 'Binks',
      model: 'ST1 kit',
      price: 3800,
      image: '/assets/compare/carlisle-st1.jpg',
      imageAlt: 'Carlisle ST1 spray foam gun with accessory kit',
      sourceUrl: 'https://christianfab.com/carlisle-st1-spray-gun-w-accessories/',
    },
    savings: 3800 - RFE_SPRAY_GUN_PRICE,
    savingsPercent: Math.round(100 * (1 - RFE_SPRAY_GUN_PRICE / 3800)),
    specs: [
      { label: 'Price', rfe: money(RFE_SPRAY_GUN_PRICE), competitor: '$3,800', rfeWins: true },
      { label: 'Purge type', rfe: 'Air purge', competitor: 'Air purge' },
      { label: 'Max fluid pressure', rfe: '3,500 PSI', competitor: 'ST1 rated' },
      { label: 'Body finish', rfe: 'Hard-anodized billet', competitor: 'Ultra Onyx coated' },
      { label: 'Pattern control', rfe: 'Round mix chamber', competitor: 'Swappable tips and chamber' },
      { label: 'Crossover protection', rfe: 'Check-valved air passage', competitor: 'Check valve in air passage' },
      { label: 'Rebuild', rfe: 'Under 10 minutes', competitor: 'Side seal service' },
      { label: 'Kit contents', rfe: 'Gun, ready to spray', competitor: 'Gun with accessory kit' },
    ],
    rfeAdvantages: [
      `Save ${money(3800 - RFE_SPRAY_GUN_PRICE)} against the ST1 accessory kit.`,
      'Same air-purge approach, so there’s no solvent and no cartridge inventory.',
      'Quick-disconnect side seals mean a field rebuild instead of a trip back to the shop.',
      'One gun price, no kit upsell.',
    ],
    competitorNotes: [
      'Carlisle Fluid Technologies ST1 with accessory kit, sold under the Binks brand at $3,800.',
      'Chamber size (B/01, D/02, C/15) is chosen at order.',
      'Ultra Onyx coating and a higher-performance side seal are the headline features.',
    ],
  },
  {
    slug: 'rfe-hose-vs-graco-xcelerator',
    category: 'Hose',
    title: 'RFE 100 ft Heated Hose vs Graco Xcelerator',
    headline: '$1,950 a hundred feet. Not $9,560.',
    summary:
      'Graco’s Xcelerator 100 ft internal heated hose is a premium whip: independent A and B heat, RTD sensor, Xtreme-Wrap. It also lists at $9,560, and it won’t run on a Reactor 1 or Reactor 2. The RFE 100 ft heated hose does the same length for $1,950.',
    rfe: {
      name: 'RFE 100 ft Heated Hose',
      model: 'RFE-HH-100',
      price: 1950,
      image: '/assets/compare/graco-xcelerator-hose.png',
      imageAlt: 'Coiled 100 ft internally heated spray foam hose assembly',
    },
    competitor: {
      name: 'Graco Xcelerator 100 ft Internal Heated Hose',
      brand: 'Graco',
      model: '25P538',
      price: 9560,
      image: '/assets/compare/graco-xcelerator-hose.png',
      imageAlt: 'Graco Xcelerator 100 ft internal heated hose with RTD sensor and Xtreme-Wrap',
      sourceUrl:
        'https://christianfab.com/graco-xcelerator-100-ft-internal-heated-hose-with-3-8-in-inside-diameter-3500-psi-rtd-sensor-xtreme-wrap/',
    },
    savings: 7610,
    savingsPercent: 80,
    specs: [
      { label: 'Price per 100 ft', rfe: '$1,950', competitor: '$9,560', rfeWins: true },
      { label: 'Length', rfe: '100 ft', competitor: '100 ft' },
      { label: 'Inside diameter', rfe: '3/8 in', competitor: '3/8 in' },
      { label: 'Pressure rating', rfe: '3,500 PSI', competitor: '3,500 PSI' },
      { label: 'Heating', rfe: 'Internal heated element', competitor: 'Internal heated element' },
      { label: 'Temperature sensing', rfe: 'Hose sensor', competitor: 'RTD sensor' },
      { label: 'A/B heat control', rfe: 'Paired to the machine', competitor: 'Fully independent A and B' },
      { label: 'Machine compatibility', rfe: 'RFE machines', competitor: 'Not compatible with Reactor 1 or 2' },
      { label: 'Cost of 300 ft', rfe: '$5,850', competitor: '$28,680', rfeWins: true },
    ],
    rfeAdvantages: [
      'Save $7,610 on every hundred feet — nearly 80% less.',
      'A 300 ft run costs $5,850 instead of $28,680.',
      'Same 3/8 in bore and 3,500 PSI rating as the Xcelerator.',
      'No lock-in: it runs on the machine you already own.',
    ],
    competitorNotes: [
      'Xcelerator internal heated hose, SKU 25P538, 100 ft, listed at $9,560.',
      'Graco states it is not compatible with Reactor 1 or Reactor 2 machines.',
      'Also sold in 50 ft lengths; external-heat versions are a separate option.',
    ],
  },
];

export function getComparison(slug: string): Comparison | undefined {
  return COMPARISONS.find((item) => item.slug === slug);
}

export const COMPARISON_TOTALS = {
  rfe: COMPARISONS.reduce((sum, item) => sum + item.rfe.price, 0),
  competitor: COMPARISONS.reduce((sum, item) => sum + item.competitor.price, 0),
};
