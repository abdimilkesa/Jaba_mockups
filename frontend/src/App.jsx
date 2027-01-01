import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AdminPage from './pages/AdminPage.jsx';
import { api } from './utils/api.js';

// --- INLINE SVG ICON HELPER (no extra dependency needed) ---
function SvgIcon({ name, className = 'h-4 w-4' }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></>,
    sun: <><circle cx="12" cy="12" r="5" /><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" /></>,
    moon: <><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    x: <><path d="M18 6 6 18M6 6l12 12" /></>,
    chevronDown: <><path d="m6 9 6 6 6-6" /></>,
    chevronRight: <><path d="m9 18 6-6-6-6" /></>,
    arrowRight: <><path d="M5 12h14m-6-6 6 6-6 6" /></>,
    arrowLeft: <><path d="M19 12H5m6 6-6-6 6-6" /></>,
    arrowUpRight: <><path d="M7 17 17 7M7 7h10v10" /></>,
    download: <><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 21h14" /></>,
    sparkles: <><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z" /></>,
    check: <><path d="M20 6 9 17l-5-5" /></>,
    maximize: <><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" /></>,
    mail: <><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></>,
    mapPin: <><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>,
    clock: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
    globe: <><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" /></>,
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {paths[name] || paths.sparkles}
    </svg>
  );
}

// --- CURATED DATA ---
const MOCKUP_CATEGORIES = [
  {
    id: 'packaging',
    name: 'Packaging',
    slug: 'packaging',
    shortDesc: 'Bottles, jars, boxes, pouches, cans, tubes & candles.',
    description:
      'Ultra-sharp product packaging mockups crafted in real studio lighting. Present your skincare, beverage, food, and retail branding with effortless realism.',
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1000&q=80',
    count: 42,
    subcategories: [
      { id: 'bottles', name: 'Bottles', count: 9, image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=80' },
      { id: 'jars', name: 'Jars', count: 7, image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=700&q=80' },
      { id: 'boxes', name: 'Boxes', count: 8, image: 'https://images.unsplash.com/photo-1586880244406-556ebe35f282?auto=format&fit=crop&w=700&q=80' },
      { id: 'bags-pouches', name: 'Bags & Pouches', count: 6, image: 'https://images.unsplash.com/photo-1597484661643-2f5fef640dd1?auto=format&fit=crop&w=700&q=80' },
      { id: 'cans', name: 'Cans', count: 4, image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=700&q=80' },
      { id: 'tubes', name: 'Tubes', count: 4, image: 'https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=700&q=80' },
      { id: 'candles', name: 'Candles', count: 4, image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=700&q=80' },
    ],
  },
  {
    id: 'jabaa-urban',
    name: 'JABAA Urban',
    slug: 'jabaa-urban',
    shortDesc: 'Billboards, banners, posters, flags, signboards & A-stands.',
    description:
      'Outdoor advertising and street-level urban branding mockups captured in authentic architectural environments around the city.',
    image: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=1000&q=80',
    count: 36,
    subcategories: [
      { id: 'billboards', name: 'Billboards', count: 6, image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=700&q=80' },
      { id: 'banners', name: 'Banners', count: 5, image: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=700&q=80' },
      { id: 'posters', name: 'Posters', count: 7, image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=700&q=80' },
      { id: 'flags', name: 'Flags', count: 3, image: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=700&q=80' },
      { id: 'signboards', name: 'Signboards', count: 5, image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=700&q=80' },
      { id: 'stickers', name: 'Stickers', count: 4, image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=700&q=80' },
      { id: 'a-stands', name: 'A-stands', count: 3, image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=700&q=80' },
      { id: 'displays', name: 'Displays', count: 3, image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=700&q=80' },
    ],
  },
  {
    id: 'jabaa-simple',
    name: 'JABAA Simple',
    slug: 'jabaa-simple',
    shortDesc: 'Minimal and photo-based creative mockup compositions.',
    description:
      'Clean, daylight-driven editorial scenes with soft natural shadows. Designed for portfolios that let typography and color breathe.',
    image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1000&q=80',
    count: 24,
    subcategories: [
      { id: 'photo-based', name: 'Photo-based Compositions', count: 14, image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=700&q=80' },
      { id: 'minimal-creative', name: 'Minimal Creative Compositions', count: 10, image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=700&q=80' },
    ],
  },
  {
    id: 'scene-creator-kit',
    name: 'Scene Creator Kit',
    slug: 'scene-creator-kit',
    shortDesc: 'Individual reusable 3D podiums, plants, props & textures.',
    description:
      'Build custom compositions with isolated, high-resolution creative elements. Mix and match podiums, botanical shadows, geometric blocks, and studio textures.',
    image: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1000&q=80',
    count: 58,
    isIsolated: true,
    subcategories: [
      { id: '3d-podiums', name: '3D Podiums', count: 12, image: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=700&q=80' },
      { id: 'plants', name: 'Plants', count: 10, image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=700&q=80' },
      { id: 'geometric-objects', name: 'Geometric Objects', count: 12, image: 'https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead?auto=format&fit=crop&w=700&q=80' },
      { id: 'decorative-props', name: 'Decorative Props', count: 11, image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=700&q=80' },
      { id: 'background-textures', name: 'Background Textures', count: 8, image: 'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=700&q=80' },
      { id: 'other-elements', name: 'Other Scene Elements', count: 5, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80' },
    ],
  },
  {
    id: 'jabaa-templates',
    name: 'JABAA Templates',
    slug: 'jabaa-templates',
    shortDesc: 'Ready-made presentation decks, brand guidelines & social kits.',
    description:
      'Dynamically managed presentation templates and design systems crafted by JABAA. Fully layered and ready to customize for client handoffs.',
    image: 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=1000&q=80',
    count: 29,
    subcategories: [
      { id: 'presentation-decks', name: 'Presentation Decks', count: 8, image: 'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=700&q=80' },
      { id: 'brand-guidelines', name: 'Brand Guidelines', count: 7, image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=700&q=80' },
      { id: 'social-media-kits', name: 'Social Media Kits', count: 8, image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=700&q=80' },
      { id: 'packaging-dielines', name: 'Packaging Dielines', count: 6, image: 'https://images.unsplash.com/photo-1586880244406-556ebe35f282?auto=format&fit=crop&w=700&q=80' },
    ],
  },
];

const MOCKUP_ITEMS = [
  {
    id: 'mk-01',
    title: 'Amber Glass Botanical Bottle Set',
    categoryId: 'packaging',
    categoryName: 'Packaging',
    subcategoryId: 'bottles',
    subcategoryName: 'Bottles',
    downloads: 4280,
    date: '2026-12-18',
    popular: true,
    tags: ['Skincare', 'Amber Glass', 'Dropper', 'Studio Light', 'Minimal'],
    description:
      'High-resolution studio mockup of two amber glass dropper bottles resting on raw travertine stone. Features smart objects for crisp label placement, adjustable shadow intensity, and customizable background tint.',
    image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=1200&q=80',
    ],
    files: [
      { format: 'PSD', size: '148 MB', label: 'Layered Smart Object PSD' },
      { format: 'PNG', size: '18 MB', label: 'High-Res Transparent PNG' },
      { format: 'ZIP', size: '162 MB', label: 'Complete Studio Bundle' },
    ],
  },
  {
    id: 'mk-02',
    title: 'Matte Cosmetic Cream Jar',
    categoryId: 'packaging',
    categoryName: 'Packaging',
    subcategoryId: 'jars',
    subcategoryName: 'Jars',
    downloads: 3120,
    date: '2026-12-12',
    popular: true,
    tags: ['Cosmetics', 'Cream Jar', 'Matte Finish', 'Clean'],
    description:
      'Minimalist matte ceramic cream jar mockup shot at a 45-degree editorial angle. Includes separate lid and base color controls plus crisp foil stamping layer styles.',
    image: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=1200&q=80',
    ],
    files: [
      { format: 'PSD', size: '94 MB', label: 'Editable PSD Mockup' },
      { format: 'PNG', size: '12 MB', label: 'Isolated PNG Preview' },
    ],
  },
  {
    id: 'mk-03',
    title: 'Metro Concrete Billboard Display',
    categoryId: 'jabaa-urban',
    categoryName: 'JABAA Urban',
    subcategoryId: 'billboards',
    subcategoryName: 'Billboards',
    downloads: 5190,
    date: '2026-12-20',
    popular: true,
    tags: ['Outdoor', 'Billboard', 'City', 'Advertising', 'Large Format'],
    description:
      'Authentic urban street billboard framed by modern concrete architecture. Ideal for bold typographic campaigns, festival announcements, and brand launches.',
    image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=1200&q=80',
    ],
    files: [
      { format: 'PSD', size: '210 MB', label: '4K Layered PSD File' },
      { format: 'ZIP', size: '215 MB', label: 'Full Urban Pack' },
    ],
  },
  {
    id: 'mk-04',
    title: 'Glued Street Poster Wall Grid',
    categoryId: 'jabaa-urban',
    categoryName: 'JABAA Urban',
    subcategoryId: 'posters',
    subcategoryName: 'Posters',
    downloads: 3890,
    date: '2026-11-30',
    popular: true,
    tags: ['Street Poster', 'Wheatpaste', 'Grunge', 'Editorial'],
    description:
      'Realistic wheatpaste street poster mockup with subtle paper wrinkles, natural sunlight falloff, and independent smart objects for each poster slot.',
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1000&q=80',
    gallery: ['https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1200&q=80'],
    files: [
      { format: 'PSD', size: '132 MB', label: 'Smart Object PSD' },
      { format: 'PNG', size: '24 MB', label: 'High-Res PNG' },
    ],
  },
  {
    id: 'mk-05',
    title: 'Daylight Linen Editorial Flatlay',
    categoryId: 'jabaa-simple',
    categoryName: 'JABAA Simple',
    subcategoryId: 'photo-based',
    subcategoryName: 'Photo-based Compositions',
    downloads: 2740,
    date: '2026-12-08',
    popular: false,
    tags: ['Minimal', 'Flatlay', 'Linen', 'Sunlight', 'Stationery'],
    description:
      'Calm, photo-based flatlay composition featuring organic linen texture and soft morning window shadows. Perfect for refined brand identity case studies.',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=80',
    gallery: ['https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80'],
    files: [
      { format: 'PSD', size: '88 MB', label: 'Editable Flatlay PSD' },
      { format: 'PNG', size: '14 MB', label: 'Background PNG' },
    ],
  },
  {
    id: 'mk-06',
    title: 'Sculpted Concrete Arch Podium',
    categoryId: 'scene-creator-kit',
    categoryName: 'Scene Creator Kit',
    subcategoryId: '3d-podiums',
    subcategoryName: '3D Podiums',
    downloads: 4610,
    date: '2026-12-22',
    popular: true,
    isIsolated: true,
    tags: ['3D Podium', 'Concrete', 'Isolated', 'Transparent PNG'],
    description:
      'Individual isolated 3D concrete arch podium rendered at 5000x5000px with soft directional shadows. Drop directly into any product presentation or scene builder.',
    image: 'https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1000&q=80',
    gallery: ['https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=1200&q=80'],
    files: [
      { format: 'PNG', size: '22 MB', label: 'Transparent Isolated PNG' },
      { format: 'PSD', size: '64 MB', label: 'PSD with Shadow Layer' },
      { format: 'ZIP', size: '84 MB', label: '3-Angle Asset Pack' },
    ],
  },
  {
    id: 'mk-07',
    title: 'Minimal Monstera Studio Plant',
    categoryId: 'scene-creator-kit',
    categoryName: 'Scene Creator Kit',
    subcategoryId: 'plants',
    subcategoryName: 'Plants',
    downloads: 2980,
    date: '2026-12-05',
    popular: false,
    isIsolated: true,
    tags: ['Plant', 'Botanical', 'Isolated', 'Prop'],
    description:
      'Cleanly masked studio botanical plant prop for layering depth and natural warmth into flatlays and 3D packaging scenes.',
    image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=1000&q=80',
    gallery: ['https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=1200&q=80'],
    files: [
      { format: 'PNG', size: '16 MB', label: 'Transparent PNG' },
      { format: 'PSD', size: '42 MB', label: 'Layered PSD' },
    ],
  },
  {
    id: 'mk-08',
    title: 'Brushed Geometric Sphere & Cube',
    categoryId: 'scene-creator-kit',
    categoryName: 'Scene Creator Kit',
    subcategoryId: 'geometric-objects',
    subcategoryName: 'Geometric Objects',
    downloads: 2450,
    date: '2026-11-28',
    popular: false,
    isIsolated: true,
    tags: ['Geometric', '3D', 'Abstract', 'Prop'],
    description:
      'Set of modular matte-plaster geometric objects designed to balance composition weight in custom mockup scenes.',
    image: 'https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead?auto=format&fit=crop&w=1000&q=80',
    gallery: ['https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead?auto=format&fit=crop&w=1200&q=80'],
    files: [
      { format: 'PNG', size: '19 MB', label: 'Transparent PNG Set' },
      { format: 'ZIP', size: '56 MB', label: 'Complete Geometry ZIP' },
    ],
  },
  {
    id: 'mk-09',
    title: 'Modern Brand Guidelines System',
    categoryId: 'jabaa-templates',
    categoryName: 'JABAA Templates',
    subcategoryId: 'brand-guidelines',
    subcategoryName: 'Brand Guidelines',
    downloads: 3640,
    date: '2026-12-19',
    popular: true,
    tags: ['Brand Book', 'Guidelines', 'Identity', 'Editorial'],
    description:
      'A 28-page modular brand guidelines template covering logo clearspace, typography scales, color palettes, photography direction, and grid usage.',
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1000&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&w=1200&q=80',
    ],
    files: [
      { format: 'ZIP', size: '78 MB', label: 'Full Template Package' },
      { format: 'PSD', size: '120 MB', label: 'Layered PSD Spreads' },
    ],
  },
  {
    id: 'mk-10',
    title: 'Creative Agency Social Media Kit',
    categoryId: 'jabaa-templates',
    categoryName: 'JABAA Templates',
    subcategoryId: 'social-media-kits',
    subcategoryName: 'Social Media Kits',
    downloads: 2890,
    date: '2026-12-14',
    popular: false,
    tags: ['Social Media', 'Instagram', 'Carousel', 'Template'],
    description:
      '32 cohesive social post and story templates tailored for graphic design studios, product launches, and creative portfolio showcases.',
    image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=1000&q=80',
    gallery: ['https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=1200&q=80'],
    files: [
      { format: 'PSD', size: '95 MB', label: 'Editable PSD Kit' },
      { format: 'PNG', size: '28 MB', label: 'Exported Preview PNGs' },
      { format: 'ZIP', size: '112 MB', label: 'All Formats ZIP' },
    ],
  },
  {
    id: 'mk-11',
    title: 'Artisan Soy Candle Vessel Mockup',
    categoryId: 'packaging',
    categoryName: 'Packaging',
    subcategoryId: 'candles',
    subcategoryName: 'Candles',
    downloads: 1920,
    date: '2026-11-22',
    popular: false,
    tags: ['Candle', 'Homeware', 'Glass', 'Warm Light'],
    description:
      'Minimal glass candle vessel mockup with soft studio shadows and customizable wax and label colors.',
    image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1000&q=80',
    gallery: ['https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1200&q=80'],
    files: [
      { format: 'PSD', size: '86 MB', label: 'Layered PSD File' },
      { format: 'PNG', size: '11 MB', label: 'High-Res PNG' },
    ],
  },
  {
    id: 'mk-12',
    title: 'Craft Beverage Aluminum Can Duo',
    categoryId: 'packaging',
    categoryName: 'Packaging',
    subcategoryId: 'cans',
    subcategoryName: 'Cans',
    downloads: 2310,
    date: '2026-12-01',
    popular: false,
    tags: ['Beverage', 'Can', 'Condensation', '330ml'],
    description:
      'Sharp 330ml aluminum can duo mockup featuring optional water droplets and metallic rim highlights.',
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=1000&q=80',
    gallery: ['https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=1200&q=80'],
    files: [
      { format: 'PSD', size: '104 MB', label: 'Editable PSD' },
      { format: 'ZIP', size: '118 MB', label: 'Complete Bundle ZIP' },
    ],
  },
];

const STUDIO_PROJECTS = [
  {
    id: 'st-01',
    title: 'Kaffa Roasters — Origin Identity',
    type: 'Branding & Logos',
    year: '2026',
    client: 'Kaffa Specialty Coffee',
    featured: true,
    downloads: 1840,
    description:
      'A complete visual identity system celebrating high-altitude Ethiopian coffee heritage. We crafted a bold geometric wordmark, tactile earth-toned stationery, and minimalist packaging architecture rooted in storytelling.',
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1597484661643-2f5fef640dd1?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1586880244406-556ebe35f282?auto=format&fit=crop&w=1400&q=80',
    ],
    files: [
      { format: 'ZIP', size: '84 MB', label: 'Identity Case Study Pack' },
      { format: 'PNG', size: '16 MB', label: 'High-Res Brand Sheets' },
    ],
  },
  {
    id: 'st-02',
    title: 'Form & Void Exhibition Series',
    type: 'Posters',
    year: '2026',
    client: 'Addis Contemporary Art Space',
    featured: true,
    downloads: 2420,
    description:
      'A series of six large-format Swiss-inspired exhibition posters exploring brutalist architecture, negative space, and kinetic typography.',
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=1400&q=80',
    ],
    files: [
      { format: 'PSD', size: '112 MB', label: 'Print-Ready Poster PSD' },
      { format: 'PNG', size: '24 MB', label: 'Gallery Preview PNGs' },
    ],
  },
  {
    id: 'st-03',
    title: 'Monolith Architecture Monograph',
    type: 'Books',
    year: '2026',
    client: 'Monolith Studio',
    featured: true,
    downloads: 1560,
    description:
      'Editorial art direction and layout design for a 220-page hardcover architectural monograph focusing on daylight, raw stone, and serene civic spaces.',
    image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=1400&q=80',
      'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1400&q=80',
    ],
    files: [{ format: 'ZIP', size: '96 MB', label: 'Selected Spreads ZIP' }],
  },
  {
    id: 'st-04',
    title: 'Solis Atelier Stationery Suite',
    type: 'Stationery',
    year: '2026',
    client: 'Solis Interiors',
    featured: false,
    downloads: 1290,
    description:
      'Refined blind-debossed letterheads, envelopes, folders, and studio compliment slips designed on 100% recycled cotton paper stock.',
    image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=80',
    gallery: ['https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1400&q=80'],
    files: [
      { format: 'PSD', size: '68 MB', label: 'Stationery Mockup PSD' },
      { format: 'PNG', size: '12 MB', label: 'Clean Preview PNG' },
    ],
  },
  {
    id: 'st-05',
    title: 'Nile Acoustic Festival Campaign',
    type: 'Flyers',
    year: '2026',
    client: 'Nile Sounds Collective',
    featured: false,
    downloads: 980,
    description:
      'Vibrant print flyers and digital event collateral combining expressive display typography with warm duotone photography.',
    image: 'https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1200&q=80',
    gallery: ['https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1400&q=80'],
    files: [
      { format: 'PNG', size: '18 MB', label: 'Flyer Set PNG' },
      { format: 'ZIP', size: '54 MB', label: 'Print Files ZIP' },
    ],
  },
  {
    id: 'st-06',
    title: 'Verve Urban Signage System',
    type: 'Outdoor Signs',
    year: '2026',
    client: 'Verve District',
    featured: false,
    downloads: 1120,
    description:
      'Wayfinding pylons, projecting storefront blade signs, and architectural street plaques engineered for high legibility day and night.',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
    gallery: ['https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80'],
    files: [{ format: 'ZIP', size: '72 MB', label: 'Wayfinding Drawings ZIP' }],
  },
];

const STUDIO_TYPES = [
  'All',
  'Branding & Logos',
  'Posters',
  'Flyers',
  'Brochures',
  'Business Cards',
  'Books',
  'Stationery',
  'Outdoor Signs',
];

const DEFAULT_LINKS = {
  Telegram: 'https://t.me/',
  Instagram: 'https://www.instagram.com/',
  Facebook: 'https://www.facebook.com/',
  TikTok: 'https://www.tiktok.com/',
};

const DEFAULT_CATEGORIES = ['Logo', 'Branding', 'Business Card', 'Packaging', 'T-shirt', 'Poster & Banner', 'Social Media'];

export default function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [hash, setHash] = useState(() => window.location.hash.slice(1));
  const [route, setRoute] = useState({ page: 'home' });
  const [mockupsDropdownOpen, setMockupsDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [lightboxImage, setLightboxImage] = useState(null);
  const [toast, setToast] = useState(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  // Admin backend state
  const [allMockups, setAllMockups] = useState([]);
  const [backendCategories, setBackendCategories] = useState(DEFAULT_CATEGORIES);
  const [links, setLinks] = useState(DEFAULT_LINKS);

  // Filters
  const [studioType, setStudioType] = useState('All');
  const [studioSearch, setStudioSearch] = useState('');
  const [studioSort, setStudioSort] = useState('newest');
  const [mockupSearch, setMockupSearch] = useState('');
  const [mockupFormatFilter, setMockupFormatFilter] = useState('All');
  const [mockupSort, setMockupSort] = useState('popular');
  const [mockupSubFilter, setMockupSubFilter] = useState('all');

  // Contact form
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [contactErrors, setContactErrors] = useState({});
  const [detailImg, setDetailImg] = useState(null);

  const dropdownRef = useRef(null);

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash.slice(1));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const reloadCatalog = useCallback(async () => {
    try {
      const [configRes, mockupsRes] = await Promise.all([
        api.getConfig(),
        api.getMockups({ sort: 'Latest' }),
      ]);
      if (configRes.links) setLinks(configRes.links);
      if (configRes.categories) setBackendCategories(configRes.categories);
      setAllMockups(mockupsRes.items || []);
    } catch {
      // ignore offline backend errors
    }
  }, []);

  useEffect(() => {
    reloadCatalog();
  }, [reloadCatalog]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3400);
  };

  const navigate = (nextRoute) => {
    if (window.location.hash === '#admin') window.location.hash = '';
    setRoute(nextRoute);
    setMockupsDropdownOpen(false);
    setMobileMenuOpen(false);
    setSearchOpen(false);
    if (nextRoute.page === 'mockup-category') {
      setMockupSubFilter(nextRoute.subcategoryId || 'all');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMockupsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const t = {
    bg: darkMode ? 'bg-[#0A0A0A]' : 'bg-[#FFFFFF]',
    surface: darkMode ? 'bg-[#161616]' : 'bg-[#F5F5F7]',
    surfaceElevated: darkMode ? 'bg-[#1F1F1F]' : 'bg-[#FFFFFF]',
    text: darkMode ? 'text-[#FAFAFA]' : 'text-[#111111]',
    textMuted: darkMode ? 'text-[#A3A3A3]' : 'text-[#52525B]',
    border: darkMode ? 'border-[#262626]' : 'border-[#E5E5E7]',
    accentBg: darkMode ? 'bg-[#FACC15]' : 'bg-[#22C55E]',
    accentBgHover: darkMode ? 'hover:bg-[#EAB308]' : 'hover:bg-[#16A34A]',
    accentText: darkMode ? 'text-[#FACC15]' : 'text-[#16A34A]',
    accentOn: darkMode ? 'text-[#0A0A0A]' : 'text-[#FFFFFF]',
    accentBorder: darkMode ? 'border-[#FACC15]' : 'border-[#22C55E]',
    accentSoft: darkMode ? 'bg-[#FACC15]/10 text-[#FACC15]' : 'bg-[#22C55E]/10 text-[#15803D]',
  };

  // Merge live backend mockups with curated showcase items so Admin changes appear on the main website
  const combinedMockups = useMemo(() => {
    const mappedBackend = allMockups
      .filter((m) => (m.status || 'Published') === 'Published')
      .map((m) => {
        const matchedCat =
          MOCKUP_CATEGORIES.find(
            (c) =>
              c.name.toLowerCase() === (m.cat || '').toLowerCase() ||
              c.id === (m.cat || '').toLowerCase()
          ) || MOCKUP_CATEGORIES[0];
        return {
          id: `live-${m.id}`,
          backendId: m.id,
          title: m.title,
          categoryId: matchedCat.id,
          categoryName: m.cat || matchedCat.name,
          subcategoryId: matchedCat.subcategories[0]?.id || 'bottles',
          subcategoryName: m.tags || matchedCat.subcategories[0]?.name || m.cat || 'General',
          downloads: m.downloads || 0,
          date: m.date || new Date().toISOString().slice(0, 10),
          popular: Boolean(m.premium) || (m.downloads || 0) > 10,
          isIsolated: matchedCat.id === 'scene-creator-kit',
          tags: (m.tags || m.cat || 'Mockup')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          description:
            m.description ||
            `High-resolution ${m.cat || 'digital'} mockup created and published from the JABAA Admin Dashboard.`,
          image: m.img || matchedCat.image,
          gallery: [m.img || matchedCat.image, ...(Array.isArray(m.gallery) ? m.gallery : [])].filter(Boolean),
          files: (m.formats && m.formats.length ? m.formats : ['PNG', 'PSD']).map((fmt) => ({
            format: fmt,
            size: fmt === 'PSD' ? '120 MB' : '16 MB',
            label: fmt === 'PSD' ? 'Editable Smart Object PSD' : 'High-Res Preview PNG',
          })),
        };
      });
    return [...mappedBackend, ...MOCKUP_ITEMS];
  }, [allMockups]);

  const globalResults = (() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { projects: [], mockups: [], categories: [] };
    return {
      projects: STUDIO_PROJECTS.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.type.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      ),
      mockups: combinedMockups.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.categoryName.toLowerCase().includes(q) ||
          m.subcategoryName.toLowerCase().includes(q) ||
          m.tags.some((tag) => tag.toLowerCase().includes(q))
      ),
      categories: MOCKUP_CATEGORIES.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.shortDesc.toLowerCase().includes(q) ||
          c.subcategories.some((s) => s.name.toLowerCase().includes(q))
      ),
    };
  })();

  const totalSearchMatches =
    globalResults.projects.length + globalResults.mockups.length + globalResults.categories.length;

  const handleSimulatedDownload = (label, format) => {
    showToast(`Demo preview — download simulated (${label} · ${format})`);
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }
    setNewsletterEmail('');
    showToast('Welcome to JABAA CREATIVITY! You are subscribed to studio drops.');
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!contactForm.name.trim()) errs.name = 'Name is required';
    if (!contactForm.email.trim() || !contactForm.email.includes('@')) errs.email = 'Valid email is required';
    if (!contactForm.subject.trim()) errs.subject = 'Subject is required';
    if (!contactForm.message.trim()) errs.message = 'Message is required';
    setContactErrors(errs);
    if (Object.keys(errs).length === 0) {
      try {
        await api.submitContact({
          name: contactForm.name,
          email: contactForm.email,
          msg: `${contactForm.subject}: ${contactForm.message}`,
        });
      } catch {
        // fallback toast even if backend is offline
      }
      setContactForm({ name: '', email: '', subject: '', message: '' });
      showToast('Message sent! Our studio team will respond within 24 hours.');
    }
  };

  const Badge = ({ children, active = false }) => (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium tracking-wide transition-colors ${
        active ? `${t.accentBg} ${t.accentOn}` : `${t.surface} ${t.textMuted} border ${t.border}`
      }`}
    >
      {children}
    </span>
  );

  const CheckeredPreview = ({ children, className = '' }) => (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        backgroundImage: darkMode
          ? 'linear-gradient(45deg, #1b1b1b 25%, transparent 25%), linear-gradient(-45deg, #1b1b1b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1b1b1b 75%), linear-gradient(-45deg, transparent 75%, #1b1b1b 75%)'
          : 'linear-gradient(45deg, #ebebee 25%, transparent 25%), linear-gradient(-45deg, #ebebee 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ebebee 75%), linear-gradient(-45deg, transparent 75%, #ebebee 75%)',
        backgroundSize: '20px 20px',
        backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
        backgroundColor: darkMode ? '#121212' : '#f8f8fa',
      }}
    >
      {children}
    </div>
  );

  const filteredStudio = STUDIO_PROJECTS.filter((p) => {
    const matchType = studioType === 'All' || p.type === studioType;
    const q = studioSearch.trim().toLowerCase();
    const matchQ = !q || p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    return matchType && matchQ;
  }).sort((a, b) => {
    if (studioSort === 'popular') return b.downloads - a.downloads;
    if (studioSort === 'alpha') return a.title.localeCompare(b.title);
    return 0;
  });

  const activeCategory = MOCKUP_CATEGORIES.find((c) => c.id === route.categoryId) || MOCKUP_CATEGORIES[0];
  const activeMockup = combinedMockups.find((m) => m.id === route.mockupId) || combinedMockups[0];
  const activeProject = STUDIO_PROJECTS.find((p) => p.id === route.projectId) || STUDIO_PROJECTS[0];

  if (hash === 'admin') {
    return (
      <AdminPage
        theme={darkMode ? 'dark' : 'light'}
        onToggleTheme={() => setDarkMode((p) => !p)}
        allMockups={allMockups}
        categories={backendCategories}
        links={links}
        onDataChanged={reloadCatalog}
      />
    );
  }

  const currentProjectImg = detailImg && activeProject.gallery.includes(detailImg) ? detailImg : activeProject.gallery[0];
  const currentMockupImg = detailImg && activeMockup.gallery.includes(detailImg) ? detailImg : activeMockup.gallery[0];

  const filteredMockups = combinedMockups.filter((m) => {
    const matchFormat = mockupFormatFilter === 'All' || m.files.some((f) => f.format === mockupFormatFilter);
    const q = mockupSearch.trim().toLowerCase();
    const matchQ =
      !q ||
      m.title.toLowerCase().includes(q) ||
      m.subcategoryName.toLowerCase().includes(q) ||
      m.tags.some((tag) => tag.toLowerCase().includes(q));
    return matchFormat && matchQ;
  }).sort((a, b) => {
    if (mockupSort === 'popular') return b.downloads - a.downloads;
    if (mockupSort === 'newest') return b.date.localeCompare(a.date);
    return a.title.localeCompare(b.title);
  });

  const itemsInCategory = combinedMockups.filter((m) => {
    if (m.categoryId !== activeCategory.id) return false;
    return mockupSubFilter === 'all' || m.subcategoryId === mockupSubFilter;
  });

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-300 ${t.bg} ${t.text}`}>
      {/* NAVBAR */}
      <header
        className={`sticky top-0 z-50 border-b backdrop-blur-xl transition-colors duration-300 ${
          darkMode ? 'border-[#262626] bg-[#0A0A0A]/85' : 'border-[#E5E5E7] bg-[#FFFFFF]/85'
        }`}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <button onClick={() => navigate({ page: 'home' })} className="group flex items-center gap-3 text-left focus:outline-none">
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg font-black transition-transform duration-300 group-hover:scale-105 ${t.accentBg} ${t.accentOn}`}>
              J
            </div>
            <div className="leading-tight">
              <div className="text-sm font-black uppercase tracking-[0.18em]">JABAA</div>
              <div className={`text-[10px] font-medium uppercase tracking-[0.22em] ${t.textMuted}`}>Creativity</div>
            </div>
          </button>

          <nav className="hidden items-center gap-8 md:flex">
            <button onClick={() => navigate({ page: 'home' })} className={`text-sm font-medium transition-colors ${route.page === 'home' ? t.accentText : t.textMuted}`}>
              Home
            </button>
            <button
              onClick={() => navigate({ page: 'studio' })}
              className={`text-sm font-medium transition-colors ${route.page === 'studio' || route.page === 'studio-detail' ? t.accentText : t.textMuted}`}
            >
              JABAA Studio
            </button>

            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => setMockupsDropdownOpen(true)}
              onMouseLeave={() => setMockupsDropdownOpen(false)}
            >
              <button
                onClick={() => navigate({ page: 'mockups' })}
                className={`flex items-center gap-1.5 py-2 text-sm font-medium transition-colors ${route.page.startsWith('mockup') ? t.accentText : t.textMuted}`}
              >
                Mockups
                <SvgIcon name="chevronDown" className={`h-4 w-4 transition-transform duration-200 ${mockupsDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {mockupsDropdownOpen && (
                <div className="absolute left-1/2 top-full w-[580px] -translate-x-1/2 pt-2">
                  <div className={`rounded-2xl border p-4 shadow-2xl ${t.surfaceElevated} ${t.border}`}>
                    <div className="mb-3 flex items-center justify-between px-2">
                      <span className={`text-xs font-semibold uppercase tracking-widest ${t.textMuted}`}>All Mockup Categories</span>
                      <button onClick={() => navigate({ page: 'mockups' })} className={`flex items-center gap-1 text-xs font-semibold hover:underline ${t.accentText}`}>
                        View All <SvgIcon name="arrowRight" className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {MOCKUP_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => navigate({ page: 'mockup-category', categoryId: cat.id })}
                          className={`group flex items-center gap-3.5 rounded-xl p-2 text-left transition-colors ${darkMode ? 'hover:bg-[#262626]' : 'hover:bg-[#F5F5F7]'}`}
                        >
                          <img src={cat.image} alt={cat.name} className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-semibold">{cat.name}</span>
                              <span className={`text-[11px] font-medium ${t.textMuted}`}>{cat.count} items</span>
                            </div>
                            <p className={`truncate text-xs ${t.textMuted}`}>{cat.shortDesc}</p>
                          </div>
                          <SvgIcon name="chevronRight" className={`h-4 w-4 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100 ${t.accentText}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button onClick={() => navigate({ page: 'about' })} className={`text-sm font-medium transition-colors ${route.page === 'about' ? t.accentText : t.textMuted}`}>
              About
            </button>
            <button onClick={() => navigate({ page: 'contact' })} className={`text-sm font-medium transition-colors ${route.page === 'contact' ? t.accentText : t.textMuted}`}>
              Contact
            </button>
            <a href="#admin" className={`text-sm font-medium transition-colors ${t.textMuted} hover:opacity-80`}>
              Admin
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="#admin"
              className={`hidden items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors sm:inline-flex ${t.border} ${t.accentSoft}`}
            >
              Admin Dashboard →
            </a>
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Global Search"
              className={`flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${t.border} ${darkMode ? 'hover:bg-[#1F1F1F]' : 'hover:bg-[#F5F5F7]'}`}
            >
              <SvgIcon name="search" className="h-4 w-4" />
            </button>
            <button
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label="Toggle Light/Dark Theme"
              className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all ${t.border} ${darkMode ? 'text-[#FACC15] hover:bg-[#1F1F1F]' : 'text-[#111111] hover:bg-[#F5F5F7]'}`}
            >
              <SvgIcon name={darkMode ? 'sun' : 'moon'} className="h-4 w-4" />
            </button>
            <button
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className={`flex h-10 w-10 items-center justify-center rounded-full border md:hidden ${t.border}`}
            >
              <SvgIcon name={mobileMenuOpen ? 'x' : 'menu'} className="h-5 w-5" />
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className={`border-t px-4 py-6 md:hidden ${t.bg} ${t.border}`}>
            <div className="flex flex-col gap-2">
              {[
                { label: 'Home', page: 'home' },
                { label: 'JABAA Studio', page: 'studio' },
                { label: 'All Mockups', page: 'mockups' },
              ].map((item) => (
                <button
                  key={item.page}
                  onClick={() => navigate({ page: item.page })}
                  className={`rounded-xl px-4 py-3 text-left text-base font-semibold transition-colors ${route.page === item.page ? t.accentSoft : t.text}`}
                >
                  {item.label}
                </button>
              ))}
              <div className="my-2 pl-4">
                <div className={`mb-2 text-[11px] font-bold uppercase tracking-widest ${t.textMuted}`}>Mockup Categories</div>
                <div className="flex flex-col gap-1 border-l border-current/10 pl-3">
                  {MOCKUP_CATEGORIES.map((cat) => (
                    <button key={cat.id} onClick={() => navigate({ page: 'mockup-category', categoryId: cat.id })} className={`py-2 text-left text-sm font-medium ${t.textMuted}`}>
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={() => navigate({ page: 'about' })} className="rounded-xl px-4 py-3 text-left text-base font-semibold">About</button>
              <button onClick={() => navigate({ page: 'contact' })} className="rounded-xl px-4 py-3 text-left text-base font-semibold">Contact</button>
              <a href="#admin" className="rounded-xl px-4 py-3 text-left text-base font-semibold">Admin</a>
            </div>
          </div>
        )}
      </header>

      {/* MAIN CONTENT */}
      <main>
        {route.page === 'home' && (
          <div>
            {/* Hero */}
            <section className="mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 lg:px-8 lg:pt-20">
              <div className="grid items-center gap-12 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <div className={`mb-6 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ${t.accentSoft}`}>
                    <SvgIcon name="sparkles" className="h-3.5 w-3.5" />
                    Original Design Studio &amp; Mockup Platform
                  </div>
                  <h1 className="text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                    Where Creativity Meets <span className={t.accentText}>Visual Excellence.</span>
                  </h1>
                  <p className={`mt-6 max-w-xl text-base leading-relaxed sm:text-lg ${t.textMuted}`}>
                    Discover original graphic design projects and professional mockup resources created to bring creative ideas to life.
                  </p>
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button onClick={() => navigate({ page: 'mockups' })} className={`inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold shadow-lg transition-all ${t.accentBg} ${t.accentBgHover} ${t.accentOn}`}>
                      Explore Mockups <SvgIcon name="arrowRight" className="h-4 w-4" />
                    </button>
                    <button onClick={() => navigate({ page: 'studio' })} className={`inline-flex items-center gap-2 rounded-full border px-7 py-3.5 text-sm font-bold transition-colors ${t.border}`}>
                      Explore Our Studio
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-12 gap-4 lg:col-span-6">
                  <div className="col-span-7 space-y-4">
                    <button onClick={() => navigate({ page: 'mockup-detail', mockupId: 'mk-01' })} className="group relative block aspect-[4/5] w-full overflow-hidden rounded-3xl">
                      <img src="https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=80" alt="Packaging Mockup" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <span className="absolute bottom-4 left-4 text-xs font-semibold text-white">Packaging · Bottles</span>
                    </button>
                  </div>
                  <div className="col-span-5 flex flex-col gap-4 pt-8">
                    <button onClick={() => navigate({ page: 'mockup-detail', mockupId: 'mk-06' })} className="group relative block aspect-square w-full overflow-hidden rounded-3xl">
                      <img src="https://images.unsplash.com/photo-1615529182904-14819c35db37?auto=format&fit=crop&w=700&q=80" alt="3D Podium" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    </button>
                    <button onClick={() => navigate({ page: 'studio-detail', projectId: 'st-01' })} className="group relative block aspect-[4/5] w-full overflow-hidden rounded-3xl">
                      <img src="https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=700&q=80" alt="Studio Identity" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                      <span className="absolute bottom-4 left-4 text-xs font-semibold text-white">JABAA Studio</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Featured Studio Projects */}
            <section className={`border-y py-20 ${t.surface} ${t.border}`}>
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <p className={`text-xs font-bold uppercase tracking-[0.2em] ${t.accentText}`}>Independent Portfolio</p>
                    <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Featured Creative Projects</h2>
                  </div>
                  <button onClick={() => navigate({ page: 'studio' })} className={`inline-flex items-center gap-1.5 text-sm font-bold hover:underline ${t.accentText}`}>
                    View All Studio Work <SvgIcon name="arrowUpRight" className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid gap-8 md:grid-cols-3">
                  {STUDIO_PROJECTS.filter((p) => p.featured).map((project) => (
                    <button key={project.id} onClick={() => { setDetailImg(null); navigate({ page: 'studio-detail', projectId: project.id }); }} className="group text-left">
                      <div className="aspect-[4/3] overflow-hidden rounded-3xl">
                        <img src={project.image} alt={project.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-2">
                        <span className={`text-xs font-semibold uppercase tracking-wider ${t.textMuted}`}>{project.type}</span>
                        <span className={`flex items-center gap-1 text-xs font-semibold ${t.accentText}`}>View Project <SvgIcon name="arrowRight" className="h-3.5 w-3.5" /></span>
                      </div>
                      <h3 className="mt-1.5 text-lg font-bold tracking-tight group-hover:opacity-80">{project.title}</h3>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Explore Categories */}
            <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
              <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className={`text-xs font-bold uppercase tracking-[0.2em] ${t.accentText}`}>Digital Mockup Library</p>
                  <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Explore Mockup Categories</h2>
                </div>
                <button onClick={() => navigate({ page: 'mockups' })} className={`inline-flex items-center gap-1.5 text-sm font-bold hover:underline ${t.accentText}`}>
                  Browse All 5 Categories <SvgIcon name="arrowRight" className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {MOCKUP_CATEGORIES.map((cat, idx) => (
                  <button
                    key={cat.id}
                    onClick={() => navigate({ page: 'mockup-category', categoryId: cat.id })}
                    className={`group flex flex-col overflow-hidden rounded-3xl border text-left transition-all hover:-translate-y-1 hover:shadow-xl ${t.surfaceElevated} ${t.border} ${idx === 0 ? 'lg:col-span-2' : ''}`}
                  >
                    <div className={`relative w-full overflow-hidden ${idx === 0 ? 'aspect-[21/9]' : 'aspect-[4/3]'}`}>
                      <img src={cat.image} alt={cat.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      <div className="absolute right-4 top-4 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">{cat.count} resources</div>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="text-xl font-bold tracking-tight">{cat.name}</h3>
                      <p className={`mt-2 flex-1 text-sm leading-relaxed ${t.textMuted}`}>{cat.shortDesc}</p>
                      <div className={`mt-5 inline-flex items-center gap-1.5 text-sm font-bold ${t.accentText}`}>
                        Explore Category <SvgIcon name="arrowRight" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Popular Mockups */}
            <section className={`border-y py-20 ${t.surface} ${t.border}`}>
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-12">
                  <p className={`text-xs font-bold uppercase tracking-[0.2em] ${t.accentText}`}>Trending Assets</p>
                  <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Popular Mockups</h2>
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {combinedMockups.filter((m) => m.popular).slice(0, 4).map((item) => (
                    <button key={item.id} onClick={() => { setDetailImg(null); navigate({ page: 'mockup-detail', mockupId: item.id }); }} className={`group flex flex-col overflow-hidden rounded-3xl border text-left transition-all hover:shadow-lg ${t.surfaceElevated} ${t.border}`}>
                      <div className="aspect-[4/3] overflow-hidden">
                        <img src={item.image} alt={item.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <div className={`text-[11px] font-semibold uppercase tracking-wider ${t.textMuted}`}>{item.categoryName} · {item.subcategoryName}</div>
                        <h3 className="mt-1.5 text-base font-bold leading-snug">{item.title}</h3>
                        <div className="mt-4 flex items-center justify-between border-t border-current/10 pt-3">
                          <span className={`flex items-center gap-1 text-xs font-medium ${t.textMuted}`}><SvgIcon name="download" className="h-3.5 w-3.5" /> {item.downloads.toLocaleString()}</span>
                          <span className={`text-xs font-bold ${t.accentText}`}>View Details</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Scene Creator Kit */}
            <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
              <div className="grid items-center gap-12 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <Badge active>Isolated Elements</Badge>
                  <h2 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">Scene Creator Kit</h2>
                  <p className={`mt-4 text-base leading-relaxed ${t.textMuted}`}>
                    Individual reusable studio objects crafted to help designers build custom compositions. Combine 3D podiums, botanical plants, geometric forms, and studio textures with crisp transparent backgrounds.
                  </p>
                  <ul className="mt-6 space-y-2.5 text-sm font-medium">
                    {['3D Concrete & Plaster Podiums', 'Isolated Botanical Plants', 'Geometric Sculptural Props', 'High-Res Background Textures'].map((point) => (
                      <li key={point} className="flex items-center gap-2.5">
                        <span className={`flex h-5 w-5 items-center justify-center rounded-full ${t.accentSoft}`}><SvgIcon name="check" className="h-3 w-3" /></span>
                        {point}
                      </li>
                    ))}
                  </ul>
                  <button onClick={() => navigate({ page: 'mockup-category', categoryId: 'scene-creator-kit' })} className={`mt-8 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold shadow-lg transition-all ${t.accentBg} ${t.accentBgHover} ${t.accentOn}`}>
                    Explore Scene Creator Kit <SvgIcon name="arrowRight" className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4 lg:col-span-7">
                  {MOCKUP_ITEMS.filter((m) => m.categoryId === 'scene-creator-kit').map((asset) => (
                    <button key={asset.id} onClick={() => { setDetailImg(null); navigate({ page: 'mockup-detail', mockupId: asset.id }); }} className={`group overflow-hidden rounded-3xl border text-left ${t.border}`}>
                      <CheckeredPreview className="aspect-square p-4">
                        <img src={asset.image} alt={asset.title} className="h-full w-full rounded-2xl object-cover shadow-md transition-transform duration-500 group-hover:scale-105" />
                      </CheckeredPreview>
                      <div className={`p-3.5 ${t.surfaceElevated}`}>
                        <div className={`text-[10px] font-bold uppercase tracking-wider ${t.accentText}`}>{asset.subcategoryName}</div>
                        <div className="truncate text-sm font-bold">{asset.title}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* About */}
            <section className={`border-t py-20 ${t.surface} ${t.border}`}>
              <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
                <div className="lg:col-span-6">
                  <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1000&q=80" alt="JABAA Studio" className="aspect-[16/10] w-full rounded-3xl object-cover" />
                </div>
                <div className="lg:col-span-6">
                  <p className={`text-xs font-bold uppercase tracking-[0.2em] ${t.accentText}`}>About JABAA</p>
                  <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Crafted by designers, built for visual storytellers.</h2>
                  <p className={`mt-4 text-base leading-relaxed ${t.textMuted}`}>
                    JABAA CREATIVITY is an independent graphic design studio and digital mockup platform. Every project, template, and mockup is carefully art-directed, photographed, and layered in-house so you can present your work with authentic agency polish.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-4">
                    <button onClick={() => navigate({ page: 'about' })} className={`rounded-full px-6 py-3 text-sm font-bold ${t.accentBg} ${t.accentBgHover} ${t.accentOn}`}>Read Our Story</button>
                    <button onClick={() => navigate({ page: 'studio' })} className={`rounded-full border px-6 py-3 text-sm font-bold ${t.border}`}>Explore Projects</button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {route.page === 'studio' && (
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <Badge active>Independent Portfolio</Badge>
              <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">JABAA Studio</h1>
              <p className={`mt-4 text-lg leading-relaxed ${t.textMuted}`}>
                Our independent archive of original graphic design work—spanning branding, editorial monographs, posters, packaging systems, and outdoor signage.
              </p>
            </div>
            <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className={`flex max-w-md flex-1 items-center gap-2.5 rounded-full border px-4 py-2.5 ${t.border} ${t.surface}`}>
                <SvgIcon name="search" className={`h-4 w-4 ${t.textMuted}`} />
                <input type="text" value={studioSearch} onChange={(e) => setStudioSearch(e.target.value)} placeholder="Search studio projects..." className="w-full bg-transparent text-sm outline-none" />
              </div>
              <select value={studioSort} onChange={(e) => setStudioSort(e.target.value)} className={`rounded-full border px-4 py-2.5 text-sm font-medium outline-none ${t.border} ${t.surface}`}>
                <option value="newest">Sort: Newest</option>
                <option value="popular">Sort: Most Downloaded</option>
                <option value="alpha">Sort: A–Z</option>
              </select>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {STUDIO_TYPES.map((type) => (
                <button key={type} onClick={() => setStudioType(type)} className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${studioType === type ? `${t.accentBg} ${t.accentOn}` : `${t.surface} ${t.textMuted} border ${t.border}`}`}>
                  {type}
                </button>
              ))}
            </div>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {filteredStudio.map((project) => (
                <button key={project.id} onClick={() => { setDetailImg(null); navigate({ page: 'studio-detail', projectId: project.id }); }} className="group text-left">
                  <div className="aspect-[4/3] overflow-hidden rounded-3xl">
                    <img src={project.image} alt={project.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className={`text-xs font-semibold uppercase tracking-wider ${t.accentText}`}>{project.type}</span>
                    <span className={`text-xs ${t.textMuted}`}>{project.year}</span>
                  </div>
                  <h3 className="mt-1 text-lg font-bold">{project.title}</h3>
                  <p className={`mt-1 line-clamp-2 text-sm ${t.textMuted}`}>{project.description}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {route.page === 'studio-detail' && (
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <button onClick={() => navigate({ page: 'studio' })} className={`mb-8 inline-flex items-center gap-2 text-sm font-semibold ${t.textMuted}`}>
              <SvgIcon name="arrowLeft" className="h-4 w-4" /> Back to JABAA Studio
            </button>
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="group relative aspect-[16/11] overflow-hidden rounded-3xl">
                  <img src={currentProjectImg} alt={activeProject.title} className="h-full w-full object-cover" />
                  <button onClick={() => setLightboxImage(currentProjectImg)} className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-black/70 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md">
                    <SvgIcon name="maximize" className="h-3.5 w-3.5" /> Fullscreen
                  </button>
                </div>
                {activeProject.gallery.length > 1 && (
                  <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                    {activeProject.gallery.map((img, i) => (
                      <button key={i} onClick={() => setDetailImg(img)} className={`shrink-0 overflow-hidden rounded-xl border-2 ${currentProjectImg === img ? t.accentBorder : 'border-transparent opacity-60'}`}>
                        <img src={img} alt="thumb" className="h-20 w-28 object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="lg:col-span-4">
                <Badge active>{activeProject.type}</Badge>
                <h1 className="mt-4 text-3xl font-black tracking-tight">{activeProject.title}</h1>
                <p className={`mt-2 text-sm font-medium ${t.textMuted}`}>Client: {activeProject.client} · {activeProject.year}</p>
                <p className={`mt-6 text-sm leading-relaxed ${t.textMuted}`}>{activeProject.description}</p>
                <div className={`mt-8 rounded-3xl border p-6 ${t.surface} ${t.border}`}>
                  <h3 className="text-sm font-bold uppercase tracking-wider">Available Downloads</h3>
                  <div className="mt-4 space-y-3">
                    {activeProject.files.map((file) => (
                      <div key={file.format} className={`flex items-center justify-between rounded-2xl border p-3.5 ${t.surfaceElevated} ${t.border}`}>
                        <div>
                          <div className="text-sm font-bold">{file.format}</div>
                          <div className={`text-xs ${t.textMuted}`}>{file.label} · {file.size}</div>
                        </div>
                        <button onClick={() => handleSimulatedDownload(activeProject.title, file.format)} className={`flex h-9 w-9 items-center justify-center rounded-full ${t.accentBg} ${t.accentOn}`}>
                          <SvgIcon name="download" className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {route.page === 'mockups' && (
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <Badge active>5 Parent Categories</Badge>
              <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">All Mockups</h1>
              <p className={`mt-4 text-lg leading-relaxed ${t.textMuted}`}>
                Explore Packaging, JABAA Urban, JABAA Simple, Scene Creator Kit, and JABAA Templates—all crafted for high-resolution agency presentations.
              </p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {MOCKUP_CATEGORIES.map((cat) => (
                <button key={cat.id} onClick={() => navigate({ page: 'mockup-category', categoryId: cat.id })} className={`group overflow-hidden rounded-3xl border text-left transition-all hover:-translate-y-1 hover:shadow-xl ${t.surfaceElevated} ${t.border}`}>
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img src={cat.image} alt={cat.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <span className="absolute right-4 top-4 rounded-full bg-black/70 px-3 py-1 text-xs font-semibold text-white">{cat.count} items</span>
                  </div>
                  <div className="p-6">
                    <h2 className="text-xl font-bold">{cat.name}</h2>
                    <p className={`mt-2 text-sm ${t.textMuted}`}>{cat.shortDesc}</p>
                    <div className={`mt-4 inline-flex items-center gap-1.5 text-sm font-bold ${t.accentText}`}>Explore {cat.name} <SvgIcon name="arrowRight" className="h-4 w-4" /></div>
                  </div>
                </button>
              ))}
            </div>

            <div className={`mt-20 border-t pt-16 ${t.border}`}>
              <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                <div>
                  <h2 className="text-2xl font-black tracking-tight sm:text-3xl">Browse All Resources</h2>
                  <p className={`mt-1 text-sm ${t.textMuted}`}>Filter across every category, format, and keyword.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <div className={`flex items-center gap-2 rounded-full border px-4 py-2 ${t.border} ${t.surface}`}>
                    <SvgIcon name="search" className={`h-4 w-4 ${t.textMuted}`} />
                    <input type="text" value={mockupSearch} onChange={(e) => setMockupSearch(e.target.value)} placeholder="Search mockups..." className="w-40 bg-transparent text-sm outline-none sm:w-52" />
                  </div>
                  <select value={mockupFormatFilter} onChange={(e) => setMockupFormatFilter(e.target.value)} className={`rounded-full border px-4 py-2 text-sm font-medium outline-none ${t.border} ${t.surface}`}>
                    <option value="All">All Formats</option>
                    <option value="PSD">PSD</option>
                    <option value="PNG">PNG</option>
                    <option value="ZIP">ZIP</option>
                  </select>
                  <select value={mockupSort} onChange={(e) => setMockupSort(e.target.value)} className={`rounded-full border px-4 py-2 text-sm font-medium outline-none ${t.border} ${t.surface}`}>
                    <option value="popular">Most Downloaded</option>
                    <option value="newest">Newest</option>
                    <option value="alpha">A–Z</option>
                  </select>
                </div>
              </div>
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {filteredMockups.map((item) => (
                  <button key={item.id} onClick={() => { setDetailImg(null); navigate({ page: 'mockup-detail', mockupId: item.id }); }} className={`group flex flex-col overflow-hidden rounded-3xl border text-left transition-all hover:shadow-lg ${t.surfaceElevated} ${t.border}`}>
                    {item.isIsolated ? (
                      <CheckeredPreview className="aspect-[4/3] p-3">
                        <img src={item.image} alt={item.title} className="h-full w-full rounded-xl object-cover transition-transform duration-500 group-hover:scale-105" />
                      </CheckeredPreview>
                    ) : (
                      <div className="aspect-[4/3] overflow-hidden">
                        <img src={item.image} alt={item.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col p-5">
                      <div className={`text-[10px] font-bold uppercase tracking-wider ${t.accentText}`}>{item.categoryName} · {item.subcategoryName}</div>
                      <h3 className="mt-1 text-base font-bold leading-snug">{item.title}</h3>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {item.files.map((f) => (
                          <span key={f.format} className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${t.surface} ${t.textMuted}`}>{f.format}</span>
                        ))}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {route.page === 'mockup-category' && (
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className={`mb-8 flex flex-wrap items-center gap-2 text-xs font-medium ${t.textMuted}`}>
              <button onClick={() => navigate({ page: 'mockups' })} className="hover:underline">Mockups</button>
              <SvgIcon name="chevronRight" className="h-3.5 w-3.5" />
              <button onClick={() => setMockupSubFilter('all')} className={mockupSubFilter === 'all' ? t.text : 'hover:underline'}>{activeCategory.name}</button>
            </div>
            <div className="max-w-3xl">
              <h1 className="text-4xl font-black tracking-tight sm:text-5xl">{activeCategory.name}</h1>
              <p className={`mt-4 text-base leading-relaxed sm:text-lg ${t.textMuted}`}>{activeCategory.description}</p>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {activeCategory.subcategories.map((sub) => {
                const active = mockupSubFilter === sub.id;
                return (
                  <button key={sub.id} onClick={() => setMockupSubFilter(active ? 'all' : sub.id)} className={`group overflow-hidden rounded-2xl border text-left transition-all ${active ? t.accentBorder : t.border} ${t.surfaceElevated}`}>
                    <div className="aspect-[4/3] overflow-hidden">
                      <img src={sub.image} alt={sub.name} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    </div>
                    <div className="p-3">
                      <div className="truncate text-sm font-bold">{sub.name}</div>
                      <div className={`text-[11px] ${t.textMuted}`}>{sub.count} items</div>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {itemsInCategory.map((item) => (
                <button key={item.id} onClick={() => { setDetailImg(null); navigate({ page: 'mockup-detail', mockupId: item.id }); }} className={`group flex flex-col overflow-hidden rounded-3xl border text-left transition-all hover:shadow-xl ${t.surfaceElevated} ${t.border}`}>
                  <div className="aspect-[4/3] overflow-hidden">
                    <img src={item.image} alt={item.title} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div className="p-5">
                    <div className={`text-xs font-semibold ${t.accentText}`}>{item.subcategoryName}</div>
                    <h3 className="mt-1 text-lg font-bold">{item.title}</h3>
                    <div className="mt-4 flex items-center justify-between text-xs">
                      <span className={t.textMuted}>{item.downloads.toLocaleString()} downloads</span>
                      <span className="font-bold">View Details →</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {route.page === 'mockup-detail' && (
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className={`mb-8 flex flex-wrap items-center gap-2 text-xs font-medium ${t.textMuted}`}>
              <button onClick={() => navigate({ page: 'mockups' })} className="hover:underline">Mockups</button>
              <SvgIcon name="chevronRight" className="h-3.5 w-3.5" />
              <button onClick={() => navigate({ page: 'mockup-category', categoryId: activeMockup.categoryId })} className="hover:underline">{activeMockup.categoryName}</button>
              <SvgIcon name="chevronRight" className="h-3.5 w-3.5" />
              <span className={t.accentText}>{activeMockup.subcategoryName}</span>
            </div>
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border">
                  {activeMockup.isIsolated ? (
                    <CheckeredPreview className="h-full w-full p-6">
                      <img src={currentMockupImg} alt={activeMockup.title} className="h-full w-full rounded-2xl object-cover shadow-lg" />
                    </CheckeredPreview>
                  ) : (
                    <img src={currentMockupImg} alt={activeMockup.title} className="h-full w-full object-cover" />
                  )}
                  <button onClick={() => setLightboxImage(currentMockupImg)} className="absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-black/75 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md">
                    <SvgIcon name="maximize" className="h-3.5 w-3.5" /> Lightbox View
                  </button>
                </div>
                {activeMockup.gallery.length > 1 && (
                  <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                    {activeMockup.gallery.map((img, i) => (
                      <button key={i} onClick={() => setDetailImg(img)} className={`shrink-0 overflow-hidden rounded-xl border-2 ${currentMockupImg === img ? t.accentBorder : 'border-transparent opacity-60'}`}>
                        <img src={img} alt="thumb" className="h-20 w-28 object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="lg:col-span-5">
                <div className="flex flex-wrap gap-2">
                  <Badge active>{activeMockup.categoryName}</Badge>
                  <Badge>{activeMockup.subcategoryName}</Badge>
                </div>
                <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">{activeMockup.title}</h1>
                <p className={`mt-4 text-sm leading-relaxed sm:text-base ${t.textMuted}`}>{activeMockup.description}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {activeMockup.tags.map((tag) => (
                    <span key={tag} className={`rounded-full border px-3 py-1 text-xs font-medium ${t.border} ${t.textMuted}`}>#{tag}</span>
                  ))}
                </div>
                <div className={`mt-8 rounded-3xl border p-6 ${t.surface} ${t.border}`}>
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-bold uppercase tracking-wider">Download Resources</h3>
                    <span className={`text-xs ${t.textMuted}`}>{activeMockup.downloads.toLocaleString()} downloads</span>
                  </div>
                  <div className="space-y-3">
                    {activeMockup.files.map((file) => (
                      <div key={file.format} className={`flex items-center justify-between rounded-2xl border p-4 ${t.surfaceElevated} ${t.border}`}>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black">{file.format}</span>
                            <span className={`text-xs ${t.textMuted}`}>· {file.size}</span>
                          </div>
                          <div className={`text-xs ${t.textMuted}`}>{file.label}</div>
                        </div>
                        <button onClick={() => handleSimulatedDownload(activeMockup.title, file.format)} className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold ${t.accentBg} ${t.accentBgHover} ${t.accentOn}`}>
                          <SvgIcon name="download" className="h-3.5 w-3.5" /> Download
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {route.page === 'about' && (
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <Badge active>About JABAA CREATIVITY</Badge>
              <h1 className="mt-5 text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                Design rooted in craft, clarity, and timeless form.
              </h1>
              <p className={`mt-6 text-lg leading-relaxed ${t.textMuted}`}>
                We are a graphic design studio and digital mockup resource platform helping brands and independent designers present their creative work with confidence.
              </p>
            </div>
            <div className="mt-14 aspect-[21/9] overflow-hidden rounded-3xl">
              <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80" alt="Studio Workspace" className="h-full w-full object-cover" />
            </div>
            <div className="mt-16 grid gap-8 md:grid-cols-3">
              {[
                { title: 'Brand Identity & Print', desc: 'Original visual identities, logos, typography systems, editorial books, posters, and tactile stationery crafted in JABAA Studio.' },
                { title: 'Studio-Lit Mockups', desc: 'Hand-directed packaging, urban billboard, and minimal daylight mockups structured with clean smart objects for instant customization.' },
                { title: 'Modular Creative Kits', desc: 'Individual isolated 3D podiums, botanical props, textures, and presentation templates built to elevate client handoffs.' },
              ].map((cap) => (
                <div key={cap.title} className={`rounded-3xl border p-8 ${t.surface} ${t.border}`}>
                  <h3 className="text-xl font-bold">{cap.title}</h3>
                  <p className={`mt-3 text-sm leading-relaxed ${t.textMuted}`}>{cap.desc}</p>
                </div>
              ))}
            </div>
            <div className={`mt-16 rounded-3xl border p-10 text-center sm:p-14 ${t.surfaceElevated} ${t.border}`}>
              <h2 className="text-3xl font-black tracking-tight">Ready to collaborate?</h2>
              <p className={`mx-auto mt-3 max-w-xl text-sm sm:text-base ${t.textMuted}`}>
                Reach out for custom graphic design commissions, brand identities, or mockup inquiries.
              </p>
              <button onClick={() => navigate({ page: 'contact' })} className={`mt-7 inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold shadow-lg ${t.accentBg} ${t.accentBgHover} ${t.accentOn}`}>
                Contact Our Studio <SvgIcon name="arrowRight" className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {route.page === 'contact' && (
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <Badge active>Get in Touch</Badge>
                <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">Contact Us</h1>
                <p className={`mt-4 text-base leading-relaxed ${t.textMuted}`}>
                  Have a project in mind, need a custom mockup set, or want to collaborate with JABAA Studio? Send us a message.
                </p>
                <div className="mt-10 space-y-6">
                  {[
                    { icon: 'mail', label: 'Email', value: 'studio@jabaacreativity.com' },
                    { icon: 'mapPin', label: 'Studio Location', value: 'Jimma & Addis Ababa, Ethiopia' },
                    { icon: 'clock', label: 'Studio Hours', value: 'Mon – Fri · 9:00 AM – 6:00 PM EAT' },
                  ].map(({ icon, label, value }) => (
                    <div key={label} className="flex items-start gap-4">
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${t.accentSoft}`}>
                        <SvgIcon name={icon} className="h-5 w-5" />
                      </div>
                      <div>
                        <div className={`text-xs font-bold uppercase tracking-wider ${t.textMuted}`}>{label}</div>
                        <div className="mt-0.5 text-sm font-semibold">{value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-7">
                <form onSubmit={handleContactSubmit} className={`rounded-3xl border p-8 sm:p-10 ${t.surface} ${t.border}`}>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-xs font-bold uppercase tracking-wider">Name</label>
                      <input type="text" value={contactForm.name} onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })} className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${t.surfaceElevated} ${t.border}`} placeholder="Your full name" />
                      {contactErrors.name && <p className="mt-1 text-xs text-red-500">{contactErrors.name}</p>}
                    </div>
                    <div>
                      <label className="mb-2 block text-xs font-bold uppercase tracking-wider">Email</label>
                      <input type="email" value={contactForm.email} onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })} className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${t.surfaceElevated} ${t.border}`} placeholder="you@example.com" />
                      {contactErrors.email && <p className="mt-1 text-xs text-red-500">{contactErrors.email}</p>}
                    </div>
                  </div>
                  <div className="mt-5">
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider">Subject</label>
                    <input type="text" value={contactForm.subject} onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })} className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${t.surfaceElevated} ${t.border}`} placeholder="Branding inquiry / Mockup support" />
                    {contactErrors.subject && <p className="mt-1 text-xs text-red-500">{contactErrors.subject}</p>}
                  </div>
                  <div className="mt-5">
                    <label className="mb-2 block text-xs font-bold uppercase tracking-wider">Message</label>
                    <textarea rows={5} value={contactForm.message} onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })} className={`w-full resize-none rounded-xl border px-4 py-3 text-sm outline-none ${t.surfaceElevated} ${t.border}`} placeholder="Tell us about your project..." />
                    {contactErrors.message && <p className="mt-1 text-xs text-red-500">{contactErrors.message}</p>}
                  </div>
                  <button type="submit" className={`mt-7 w-full rounded-full py-3.5 text-sm font-bold shadow-lg ${t.accentBg} ${t.accentBgHover} ${t.accentOn}`}>
                    Send Message
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className={`border-t ${t.border} ${t.bg}`}>
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className={`flex flex-col items-start justify-between gap-8 rounded-3xl border p-8 sm:p-12 lg:flex-row lg:items-center ${t.surface} ${t.border}`}>
            <div className="max-w-lg">
              <h3 className="text-2xl font-black tracking-tight sm:text-3xl">Fresh mockups &amp; studio releases, straight to your inbox.</h3>
              <p className={`mt-2 text-sm ${t.textMuted}`}>No spam. Just curated digital assets and behind-the-scenes case studies.</p>
            </div>
            <form onSubmit={handleNewsletterSubmit} className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
              <input type="email" value={newsletterEmail} onChange={(e) => setNewsletterEmail(e.target.value)} placeholder="Enter your email" className={`flex-1 rounded-full border px-5 py-3 text-sm outline-none ${t.surfaceElevated} ${t.border}`} />
              <button type="submit" className={`shrink-0 rounded-full px-7 py-3 text-sm font-bold ${t.accentBg} ${t.accentBgHover} ${t.accentOn}`}>Subscribe</button>
            </form>
          </div>

          <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2.5">
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg font-black ${t.accentBg} ${t.accentOn}`}>J</div>
                <span className="text-sm font-black uppercase tracking-[0.16em]">JABAA CREATIVITY</span>
              </div>
              <p className={`mt-4 text-sm leading-relaxed ${t.textMuted}`}>
                Independent graphic design studio and digital mockup resource platform built for modern visual excellence.
              </p>
            </div>
            <div>
              <h4 className="mb-4 text-xs font-bold uppercase tracking-widest">Navigation</h4>
              <ul className={`space-y-2.5 text-sm ${t.textMuted}`}>
                <li><button onClick={() => navigate({ page: 'home' })} className="hover:underline">Home</button></li>
                <li><button onClick={() => navigate({ page: 'studio' })} className="hover:underline">JABAA Studio</button></li>
                <li><button onClick={() => navigate({ page: 'mockups' })} className="hover:underline">All Mockups</button></li>
                <li><button onClick={() => navigate({ page: 'about' })} className="hover:underline">About</button></li>
                <li><button onClick={() => navigate({ page: 'contact' })} className="hover:underline">Contact</button></li>
              </ul>
            </div>
            <div>
              <h4 className="mb-4 text-xs font-bold uppercase tracking-widest">Mockup Categories</h4>
              <ul className={`space-y-2.5 text-sm ${t.textMuted}`}>
                {MOCKUP_CATEGORIES.map((cat) => (
                  <li key={cat.id}>
                    <button onClick={() => navigate({ page: 'mockup-category', categoryId: cat.id })} className="hover:underline">{cat.name}</button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="mb-4 text-xs font-bold uppercase tracking-widest">Connect</h4>
              <p className={`text-sm ${t.textMuted}`}>studio@jabaacreativity.com</p>
              <p className={`mt-1 text-sm ${t.textMuted}`}>Jimma &amp; Addis Ababa, Ethiopia</p>
              <div className="mt-5 flex gap-3">
                <a href="#admin" className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold ${t.border}`}>
                  Admin Dashboard →
                </a>
              </div>
            </div>
          </div>

          <div className={`mt-14 flex flex-col items-center justify-between gap-4 border-t pt-8 text-xs sm:flex-row ${t.border} ${t.textMuted}`}>
            <span>© 2027 JABAA CREATIVITY. All rights reserved.</span>
            <span>JABAA Studio &amp; Mockup Platform</span>
          </div>
        </div>
      </footer>

      {/* SEARCH OVERLAY */}
      {searchOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/60 p-4 pt-16 backdrop-blur-sm sm:pt-24">
          <div className={`w-full max-w-2xl overflow-hidden rounded-3xl border shadow-2xl ${t.surfaceElevated} ${t.border}`}>
            <div className={`flex items-center gap-3 border-b px-5 py-4 ${t.border}`}>
              <SvgIcon name="search" className={`h-5 w-5 shrink-0 ${t.accentText}`} />
              <input type="text" autoFocus value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search mockups, studio projects, templates, 3D podiums..." className="w-full bg-transparent text-base outline-none" />
              <button onClick={() => setSearchOpen(false)} className="rounded-full p-1.5">
                <SvgIcon name="x" className="h-5 w-5" />
              </button>
            </div>
            <div className="max-h-[65vh] overflow-y-auto p-5">
              {!searchQuery.trim() ? (
                <div className="flex flex-wrap gap-2">
                  {['Packaging', 'Billboard', '3D Podium', 'Brand Guidelines', 'Bottle', 'Poster'].map((term) => (
                    <button key={term} onClick={() => setSearchQuery(term)} className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${t.border}`}>{term}</button>
                  ))}
                </div>
              ) : totalSearchMatches === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-base font-semibold">No results found for “{searchQuery}”</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {globalResults.mockups.map((item) => (
                    <button key={item.id} onClick={() => { setDetailImg(null); navigate({ page: 'mockup-detail', mockupId: item.id }); }} className={`flex w-full items-center gap-3 rounded-xl p-2 text-left ${darkMode ? 'hover:bg-[#262626]' : 'hover:bg-[#F5F5F7]'}`}>
                      <img src={item.image} alt={item.title} className="h-11 w-11 rounded-lg object-cover" />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold">{item.title}</div>
                        <div className={`text-xs ${t.textMuted}`}>{item.categoryName} · {item.subcategoryName}</div>
                      </div>
                      <span className={`text-xs font-semibold ${t.accentText}`}>View</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* LIGHTBOX */}
      {lightboxImage && (
        <div onClick={() => setLightboxImage(null)} className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm">
          <button onClick={() => setLightboxImage(null)} className="absolute right-6 top-6 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20">
            <SvgIcon name="x" className="h-6 w-6" />
          </button>
          <img src={lightboxImage} alt="Fullscreen preview" className="max-h-[88vh] max-w-full rounded-2xl object-contain" />
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-[130] flex items-center gap-2.5 rounded-full border border-white/10 bg-[#111111] px-5 py-3 text-xs font-semibold text-white shadow-2xl">
          <span className={`h-2 w-2 rounded-full ${toast.type === 'error' ? 'bg-red-400' : darkMode ? 'bg-[#FACC15]' : 'bg-[#22C55E]'}`} />
          {toast.message}
        </div>
      )}
    </div>
  );
}
