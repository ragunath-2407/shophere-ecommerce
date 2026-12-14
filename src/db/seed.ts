import { count, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { categories, productImages, products, reviews } from './schema.ts';

interface SeedCategory {
  slug: string;
  name: string;
  description: string;
  iconName: string;
}

interface SeedProduct {
  sku: string;
  name: string;
  slug: string;
  description: string;
  categorySlug: string;
  brand: string;
  price: number;
  discountPercent: number;
  stock: number;
  rating: number;
  reviewCount: number;
  imageUrl: string;
  gallery: string[];
  specs: Record<string, string>;
  isTrending: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  isDeal: boolean;
}

export const SEED_CATEGORIES: SeedCategory[] = [
  { slug: 'electronics', name: 'Electronics', description: 'Acoustic systems, smart audio, and precision hardware.', iconName: 'Headphones' },
  { slug: 'smartphones', name: 'Smartphones', description: 'Flagship 5G handsets and mobile photography.', iconName: 'Smartphone' },
  { slug: 'laptops', name: 'Laptops', description: 'Ultrabooks, creator workstations, and portable power.', iconName: 'Laptop' },
  { slug: 'computers-accessories', name: 'Computers and Accessories', description: 'Mechanical keyboards, monitors, docks, and storage.', iconName: 'Monitor' },
  { slug: 'mens-fashion', name: "Men's Fashion", description: 'Tailored outerwear, knitwear, and everyday staples.', iconName: 'Shirt' },
  { slug: 'womens-fashion', name: "Women's Fashion", description: 'Structured silhouettes, fine fabrics, and evening layers.', iconName: 'Sparkles' },
  { slug: 'kids-fashion', name: "Kids' Fashion", description: 'Durable organic cotton basics and weather-ready gear.', iconName: 'Smile' },
  { slug: 'footwear', name: 'Footwear', description: 'Engineered running shoes, sneakers, and leather boots.', iconName: 'Footprints' },
  { slug: 'watches', name: 'Watches', description: 'Automatic chronographs, minimalist field watches, and straps.', iconName: 'Watch' },
  { slug: 'home-appliances', name: 'Home Appliances', description: 'Air purifiers, climate care, and smart home systems.', iconName: 'Wind' },
  { slug: 'furniture', name: 'Furniture', description: 'Solid oak seating, ergonomic desks, and lighting.', iconName: 'Armchair' },
  { slug: 'beauty-personal-care', name: 'Beauty and Personal Care', description: 'Botanical serums, grooming kits, and daily skincare.', iconName: 'Droplets' },
  { slug: 'sports-fitness', name: 'Sports and Fitness', description: 'Adjustable weights, recovery tools, and studio gear.', iconName: 'Dumbbell' },
  { slug: 'books', name: 'Books', description: 'Design monographs, engineering classics, and fiction.', iconName: 'BookOpen' },
  { slug: 'gaming-accessories', name: 'Gaming Accessories', description: 'Low-latency controllers, headsets, and precision mice.', iconName: 'Gamepad2' },
  { slug: 'kitchen-products', name: 'Kitchen Products', description: 'Espresso brewers, cast-iron cookware, and chef knives.', iconName: 'Utensils' },
  { slug: 'toys-games', name: 'Toys and Games', description: 'Architectural wooden blocks, strategy boards, and STEM kits.', iconName: 'Puzzle' },
];

export const SEED_PRODUCTS: SeedProduct[] = [
  {
    sku: 'SH-EL-001',
    name: 'Aethel Studio ANC Wireless Headphones',
    slug: 'aethel-studio-anc-wireless-headphones',
    description:
      'Flagship over-ear acoustic headphones crafted with anodized aluminum yokes, memory-foam lambskin earcups, and adaptive hybrid active noise cancellation delivering 48 hours of lossless playback.',
    categorySlug: 'electronics',
    brand: 'Aethel Audio',
    price: 24999,
    discountPercent: 18,
    stock: 28,
    rating: 4.9,
    reviewCount: 342,
    imageUrl: '/src/assets/images/product_wireless_headphones_1797258374559.jpg',
    gallery: [
      '/src/assets/images/product_wireless_headphones_1797258374559.jpg',
      'svg://headphones-detail',
      'svg://headphones-case',
    ],
    specs: {
      Driver: '45mm Beryllium Dynamic',
      Battery: '48 Hours ANC On',
      Connectivity: 'Bluetooth 5.4 / USB-C Lossless',
      Weight: '268g',
    },
    isTrending: true,
    isBestSeller: true,
    isNewArrival: false,
    isDeal: true,
  },
  {
    sku: 'SH-PH-002',
    name: 'Veloce Titanium 5G Flagship Phone',
    slug: 'veloce-titanium-5g-flagship-phone',
    description:
      'Grade-5 brushed titanium chassis housing a 6.7-inch LTPO AMOLED 120Hz display, triple 50MP optical-stabilized camera array, and all-day silicon-carbon battery.',
    categorySlug: 'smartphones',
    brand: 'Veloce Mobile',
    price: 79999,
    discountPercent: 10,
    stock: 19,
    rating: 4.8,
    reviewCount: 518,
    imageUrl: '/src/assets/images/product_flagship_smartphone_1797258376032.jpg',
    gallery: [
      '/src/assets/images/product_flagship_smartphone_1797258376032.jpg',
      'svg://smartphone-camera',
      'svg://smartphone-charger',
    ],
    specs: {
      Display: '6.7" 120Hz LTPO AMOLED',
      Storage: '256GB UFS 4.0',
      Camera: '50MP Main + 50MP Tele + 48MP Ultra',
      Charging: '65W Wired / 30W MagCharge',
    },
    isTrending: true,
    isBestSeller: true,
    isNewArrival: true,
    isDeal: false,
  },
  {
    sku: 'SH-LP-003',
    name: 'Krono Creator Pro 14 Ultrabook',
    slug: 'krono-creator-pro-14-ultrabook',
    description:
      'CNC-milled unibody aluminum laptop engineered for software architects and video editors, featuring a calibrated 3K 120Hz reference panel, 32GB unified memory, and 1TB NVMe storage.',
    categorySlug: 'laptops',
    brand: 'Krono Systems',
    price: 124900,
    discountPercent: 12,
    stock: 14,
    rating: 4.9,
    reviewCount: 184,
    imageUrl: '/src/assets/images/product_ultrabook_laptop_1797258376409.jpg',
    gallery: [
      '/src/assets/images/product_ultrabook_laptop_1797258376409.jpg',
      'svg://laptop-ports',
      'svg://laptop-keyboard',
    ],
    specs: {
      Processor: '12-Core Performance Silicon',
      Memory: '32GB LPDDR5X',
      Storage: '1TB PCIe Gen4 SSD',
      Display: '14.2" 3024x1964 100% DCI-P3',
    },
    isTrending: true,
    isBestSeller: false,
    isNewArrival: true,
    isDeal: true,
  },
  {
    sku: 'SH-WT-004',
    name: 'Alpine Meridian Automatic Chronograph',
    slug: 'alpine-meridian-automatic-chronograph',
    description:
      'Precision mechanical chronograph featuring a deep midnight-navy sunray dial, sapphire exhibition caseback, 100m water resistance, and solid 316L brushed steel bracelet.',
    categorySlug: 'watches',
    brand: 'Alpine Horology',
    price: 38500,
    discountPercent: 15,
    stock: 11,
    rating: 4.9,
    reviewCount: 96,
    imageUrl: '/src/assets/images/product_mechanical_watch_1797258376323.jpg',
    gallery: [
      '/src/assets/images/product_mechanical_watch_1797258376323.jpg',
      'svg://watch-dial',
      'svg://watch-box',
    ],
    specs: {
      Movement: 'Automatic Calibre 28,800 vph',
      Case: '41mm 316L Stainless Steel',
      Crystal: 'Domed Anti-Reflective Sapphire',
      PowerReserve: '62 Hours',
    },
    isTrending: true,
    isBestSeller: true,
    isNewArrival: false,
    isDeal: true,
  },
  {
    sku: 'SH-FW-005',
    name: 'Aspire AeroKnit Distance Runners',
    slug: 'aspire-aeroknit-distance-runners',
    description:
      'Dual-density nitrogen-infused midsole paired with breathable zoned-knit upper for responsive daily mileage and crisp lateral stability.',
    categorySlug: 'footwear',
    brand: 'Aspire Athletics',
    price: 8999,
    discountPercent: 22,
    stock: 42,
    rating: 4.7,
    reviewCount: 279,
    imageUrl: '/src/assets/images/product_running_sneakers_1797258376501.jpg',
    gallery: [
      '/src/assets/images/product_running_sneakers_1797258376501.jpg',
      'svg://sneaker-sole',
      'svg://sneaker-profile',
    ],
    specs: {
      Midsole: 'NitroFoam Dual-Density',
      Drop: '8mm Heel-to-Toe',
      Upper: 'Seamless AeroKnit Mesh',
      Weight: '242g (UK 9)',
    },
    isTrending: true,
    isBestSeller: true,
    isNewArrival: true,
    isDeal: true,
  },
  {
    sku: 'SH-CA-006',
    name: 'Keycraft Tactile 75% Aluminum Keyboard',
    slug: 'keycraft-tactile-75-aluminum-keyboard',
    description:
      'Gasket-mounted CNC aluminum mechanical keyboard with hot-swappable tactile switches, PBT double-shot keycaps, and tri-mode wireless connectivity.',
    categorySlug: 'computers-accessories',
    brand: 'Keycraft',
    price: 11499,
    discountPercent: 14,
    stock: 34,
    rating: 4.8,
    reviewCount: 162,
    imageUrl: 'svg://keyboard',
    gallery: ['svg://keyboard', 'svg://keyboard-switches'],
    specs: {
      Layout: '75% Compact (84 Keys)',
      Mount: 'Poron Gasket Mount',
      Battery: '4000mAh Li-Po',
      Connectivity: '2.4GHz / BT 5.1 / USB-C',
    },
    isTrending: true,
    isBestSeller: true,
    isNewArrival: false,
    isDeal: true,
  },
  {
    sku: 'SH-MF-007',
    name: 'Nordic Loom Merino Overshirt Jacket',
    slug: 'nordic-loom-merino-overshirt-jacket',
    description:
      'Structured midweight Australian merino wool blend overshirt tailored with horn buttons, concealed chest pockets, and breathable twill lining.',
    categorySlug: 'mens-fashion',
    brand: 'Nordic Loom',
    price: 6499,
    discountPercent: 20,
    stock: 25,
    rating: 4.6,
    reviewCount: 84,
    imageUrl: 'svg://jacket',
    gallery: ['svg://jacket'],
    specs: {
      Material: '80% Merino Wool, 20% Recycled Nylon',
      Fit: 'Modern Tailored',
      Care: 'Dry Clean or Gentle Wool Wash',
    },
    isTrending: false,
    isBestSeller: true,
    isNewArrival: true,
    isDeal: true,
  },
  {
    sku: 'SH-WF-008',
    name: 'Atelier Aura Pleated Silk Midi Dress',
    slug: 'atelier-aura-pleated-silk-midi-dress',
    description:
      'Fluid mulberry-silk blend midi silhouette with knife-pleated drape, adjustable waist tie, and breathable satin slip lining.',
    categorySlug: 'womens-fashion',
    brand: 'Atelier Aura',
    price: 7899,
    discountPercent: 15,
    stock: 20,
    rating: 4.8,
    reviewCount: 112,
    imageUrl: 'svg://dress',
    gallery: ['svg://dress'],
    specs: {
      Fabric: 'Mulberry Silk Crepe de Chine',
      Length: 'Midi (118cm)',
      Lining: '100% Viscose Satin',
    },
    isTrending: true,
    isBestSeller: false,
    isNewArrival: true,
    isDeal: false,
  },
  {
    sku: 'SH-KF-009',
    name: 'Little Harbor Organic Quilted Bomber',
    slug: 'little-harbor-organic-quilted-bomber',
    description:
      'Soft GOTS-certified organic cotton quilted jacket built for active days with ribbed storm cuffs and nickel-free snap closures.',
    categorySlug: 'kids-fashion',
    brand: 'Little Harbor',
    price: 2499,
    discountPercent: 10,
    stock: 38,
    rating: 4.7,
    reviewCount: 54,
    imageUrl: 'svg://kids-jacket',
    gallery: ['svg://kids-jacket'],
    specs: {
      Material: '100% Organic Cotton Fleece',
      AgeRange: '4–12 Years',
      Closure: 'YKK Easy-Zip + Snaps',
    },
    isTrending: false,
    isBestSeller: false,
    isNewArrival: true,
    isDeal: false,
  },
  {
    sku: 'SH-HA-010',
    name: 'BreezePure HEPA-13 Tower Air Purifier',
    slug: 'breezepure-hepa-13-tower-air-purifier',
    description:
      'Whisper-quiet 360-degree medical-grade HEPA-13 filtration with laser PM2.5 air quality telemetry and activated carbon odor absorption.',
    categorySlug: 'home-appliances',
    brand: 'BreezePure',
    price: 16999,
    discountPercent: 24,
    stock: 16,
    rating: 4.8,
    reviewCount: 205,
    imageUrl: 'svg://purifier',
    gallery: ['svg://purifier'],
    specs: {
      Coverage: 'Up to 650 sq. ft.',
      CADR: '420 m³/h',
      NoiseFloor: '21 dB Sleep Mode',
    },
    isTrending: false,
    isBestSeller: true,
    isNewArrival: false,
    isDeal: true,
  },
  {
    sku: 'SH-FN-011',
    name: 'Fjord Studio Solid Oak Lounge Chair',
    slug: 'fjord-studio-solid-oak-lounge-chair',
    description:
      'Architectural solid white-oak frame paired with boucle wool cushions, ergonomic pitch, and mortise-and-tenon joinery.',
    categorySlug: 'furniture',
    brand: 'Fjord Studio',
    price: 32500,
    discountPercent: 10,
    stock: 8,
    rating: 4.9,
    reviewCount: 47,
    imageUrl: 'svg://chair',
    gallery: ['svg://chair'],
    specs: {
      Frame: 'Kiln-Dried European White Oak',
      Upholstery: 'Belgian Wool Boucle',
      Dimensions: '74 x 78 x 76 cm',
    },
    isTrending: true,
    isBestSeller: false,
    isNewArrival: true,
    isDeal: false,
  },
  {
    sku: 'SH-BP-012',
    name: 'Botanica Reserve Vitamin C + Niacinamide Serum',
    slug: 'botanica-reserve-vitamin-c-serum',
    description:
      'Cold-pressed stabilized 15% L-ascorbic acid paired with 5% niacinamide and ferulic antioxidants in UV-protective amber glass.',
    categorySlug: 'beauty-personal-care',
    brand: 'Botanica Reserve',
    price: 2199,
    discountPercent: 15,
    stock: 64,
    rating: 4.7,
    reviewCount: 319,
    imageUrl: 'svg://serum',
    gallery: ['svg://serum'],
    specs: {
      Volume: '30 ml / 1.0 fl oz',
      KeyActives: '15% Vitamin C, 5% Niacinamide',
      SkinType: 'All Skin Types, Dermatologist Tested',
    },
    isTrending: false,
    isBestSeller: true,
    isNewArrival: false,
    isDeal: true,
  },
  {
    sku: 'SH-SF-013',
    name: 'IronCore Quick-Lock Adjustable Dumbbell Pair',
    slug: 'ironcore-adjustable-dumbbell-pair',
    description:
      'Space-saving steel selectorized dumbbells transitioning smoothly from 2.5 kg to 24 kg per hand in 12 increments.',
    categorySlug: 'sports-fitness',
    brand: 'IronCore',
    price: 18499,
    discountPercent: 18,
    stock: 15,
    rating: 4.8,
    reviewCount: 141,
    imageUrl: 'svg://dumbbell',
    gallery: ['svg://dumbbell'],
    specs: {
      WeightRange: '2.5 kg – 24 kg per Dumbbell',
      Handle: 'Knurled Chrome Alloy',
      Tray: 'Reinforced Docking Cradles Included',
    },
    isTrending: false,
    isBestSeller: true,
    isNewArrival: false,
    isDeal: true,
  },
  {
    sku: 'SH-BK-014',
    name: 'Designing Systems: Architecture for Scale (Hardcover)',
    slug: 'designing-systems-architecture-hardcover',
    description:
      'Illustrated cloth-bound technical monograph exploring distributed state, latency budgets, and human-centered interface engineering.',
    categorySlug: 'books',
    brand: 'Monograph Press',
    price: 1899,
    discountPercent: 10,
    stock: 52,
    rating: 4.9,
    reviewCount: 230,
    imageUrl: 'svg://book',
    gallery: ['svg://book'],
    specs: {
      Format: 'Hardcover, 448 Pages',
      Paper: '120gsm Archival Matte',
      Edition: '2026 Revised Second Edition',
    },
    isTrending: false,
    isBestSeller: true,
    isNewArrival: true,
    isDeal: false,
  },
  {
    sku: 'SH-GA-015',
    name: 'PulsePro Hall-Effect Wireless Controller',
    slug: 'pulsepro-hall-effect-wireless-controller',
    description:
      'Zero-drift Hall-effect magnetic thumbsticks, micro-switch mechanical triggers, and 1000Hz ultra-low-latency 2.4GHz wireless dongle.',
    categorySlug: 'gaming-accessories',
    brand: 'PulsePro',
    price: 5999,
    discountPercent: 17,
    stock: 31,
    rating: 4.8,
    reviewCount: 194,
    imageUrl: 'svg://gamepad',
    gallery: ['svg://gamepad'],
    specs: {
      Sticks: 'Zero-Drift Hall Effect',
      PollingRate: '1000Hz Wired & 2.4GHz',
      Compatibility: 'PC, Steam Deck, Switch, Mobile',
    },
    isTrending: true,
    isBestSeller: true,
    isNewArrival: true,
    isDeal: true,
  },
  {
    sku: 'SH-KT-016',
    name: 'BaristaCraft PID Dual-Boiler Espresso Machine',
    slug: 'baristacraft-pid-espresso-machine',
    description:
      'Brushed stainless steel 58mm commercial portafilter espresso station with PID thermal stability, pre-infusion profiling, and cool-touch steam wand.',
    categorySlug: 'kitchen-products',
    brand: 'BaristaCraft',
    price: 44999,
    discountPercent: 12,
    stock: 9,
    rating: 4.9,
    reviewCount: 88,
    imageUrl: 'svg://espresso',
    gallery: ['svg://espresso'],
    specs: {
      Portafilter: '58mm Commercial Stainless',
      Pressure: '9-Bar OPV Regulated',
      WaterTank: '2.2L Removable Filtered',
    },
    isTrending: true,
    isBestSeller: false,
    isNewArrival: true,
    isDeal: false,
  },
  {
    sku: 'SH-TG-017',
    name: 'Archiblock Modular Beechwood Construction Set',
    slug: 'archiblock-modular-beechwood-set',
    description:
      '120-piece precision-milled European beechwood architectural building set finished with non-toxic water-based dyes and cotton storage tote.',
    categorySlug: 'toys-games',
    brand: 'Archiblock',
    price: 3499,
    discountPercent: 15,
    stock: 46,
    rating: 4.8,
    reviewCount: 109,
    imageUrl: 'svg://blocks',
    gallery: ['svg://blocks'],
    specs: {
      Pieces: '120 Precision Blocks',
      Material: 'FSC Certified Beechwood',
      RecommendedAge: '3+ Years',
    },
    isTrending: false,
    isBestSeller: false,
    isNewArrival: true,
    isDeal: true,
  },
  {
    sku: 'SH-EL-018',
    name: 'Aethel Pulse Portable Hi-Fi Bluetooth Speaker',
    slug: 'aethel-pulse-portable-speaker',
    description:
      'IP67 weatherproof acoustic cylinder featuring dual passive radiators, 360-degree dispersion, and 24-hour USB-C powerbank output.',
    categorySlug: 'electronics',
    brand: 'Aethel Audio',
    price: 9499,
    discountPercent: 21,
    stock: 37,
    rating: 4.7,
    reviewCount: 155,
    imageUrl: 'svg://speaker',
    gallery: ['svg://speaker'],
    specs: {
      Output: '40W RMS Class-D',
      Protection: 'IP67 Dust & Waterproof',
      Battery: '24 Hours Playback',
    },
    isTrending: false,
    isBestSeller: true,
    isNewArrival: false,
    isDeal: true,
  },
  {
    sku: 'SH-CA-019',
    name: 'Krono Thunderbolt 4 Studio Hub (12-in-1)',
    slug: 'krono-thunderbolt-4-studio-hub',
    description:
      'Machined space-gray aluminum workstation dock delivering 98W host charging, dual 4K 60Hz display output, 2.5Gb Ethernet, and UHS-II SD card reader.',
    categorySlug: 'computers-accessories',
    brand: 'Krono Systems',
    price: 14999,
    discountPercent: 10,
    stock: 22,
    rating: 4.7,
    reviewCount: 73,
    imageUrl: 'svg://dock',
    gallery: ['svg://dock'],
    specs: {
      HostDelivery: '98W Power Delivery',
      Bandwidth: '40Gbps Thunderbolt 4',
      Ports: '12 Expansion Ports',
    },
    isTrending: false,
    isBestSeller: false,
    isNewArrival: true,
    isDeal: false,
  },
  {
    sku: 'SH-KT-020',
    name: 'Damascus 8-Inch Forged Chef Knife',
    slug: 'damascus-forged-chef-knife',
    description:
      '67-layer VG-10 Damascus steel blade balanced with an ergonomic walnut octagonal handle for effortless prep precision.',
    categorySlug: 'kitchen-products',
    brand: 'BaristaCraft',
    price: 5499,
    discountPercent: 20,
    stock: 27,
    rating: 4.9,
    reviewCount: 134,
    imageUrl: 'svg://knife',
    gallery: ['svg://knife'],
    specs: {
      Steel: '67-Layer VG-10 Core (61 HRC)',
      BladeLength: '203mm / 8 Inches',
      Handle: 'Stabilized Black Walnut',
    },
    isTrending: false,
    isBestSeller: true,
    isNewArrival: false,
    isDeal: true,
  },
];

const SAMPLE_REVIEWS = [
  {
    authorName: 'Rohan Deshmukh',
    rating: 5,
    title: 'Refined build quality and spotless delivery',
    comment: 'Arrived well-packaged the next afternoon. Materials feel genuinely premium and perform exactly as specified.',
    isVerifiedPurchase: true,
  },
  {
    authorName: 'Ananya Krishnan',
    rating: 5,
    title: 'Worth every rupee',
    comment: 'Clean design, reliable everyday performance, and seamless ordering experience on SHOPHERE.',
    isVerifiedPurchase: true,
  },
  {
    authorName: 'Vikramjit Singh',
    rating: 4,
    title: 'Strong value and thoughtful details',
    comment: 'Very happy with the craftsmanship and finish. Would easily recommend to anyone comparing flagship alternatives.',
    isVerifiedPurchase: true,
  },
];

let seedPromise: Promise<void> | null = null;

export async function ensureCatalogSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    const existingCats = await db.select({ value: count() }).from(categories);
    if ((existingCats[0]?.value ?? 0) >= SEED_CATEGORIES.length) {
      const existingProds = await db.select({ value: count() }).from(products);
      if ((existingProds[0]?.value ?? 0) > 0) return;
    }

    const categoryMap = new Map<string, number>();

    for (const cat of SEED_CATEGORIES) {
      const inserted = await db
        .insert(categories)
        .values(cat)
        .onConflictDoUpdate({
          target: categories.slug,
          set: { name: cat.name, description: cat.description, iconName: cat.iconName },
        })
        .returning({ id: categories.id, slug: categories.slug });
      categoryMap.set(inserted[0].slug, inserted[0].id);
    }

    for (const item of SEED_PRODUCTS) {
      const categoryId = categoryMap.get(item.categorySlug);
      if (!categoryId) continue;

      const existing = await db
        .select({ id: products.id })
        .from(products)
        .where(eq(products.sku, item.sku))
        .limit(1);

      if (existing[0]) continue;

      const [created] = await db
        .insert(products)
        .values({
          sku: item.sku,
          name: item.name,
          slug: item.slug,
          description: item.description,
          categoryId,
          brand: item.brand,
          price: item.price,
          discountPercent: item.discountPercent,
          stock: item.stock,
          rating: item.rating,
          reviewCount: item.reviewCount,
          imageUrl: item.imageUrl,
          specs: item.specs,
          isTrending: item.isTrending,
          isBestSeller: item.isBestSeller,
          isNewArrival: item.isNewArrival,
          isDeal: item.isDeal,
        })
        .returning({ id: products.id });

      if (item.gallery.length > 0) {
        await db.insert(productImages).values(
          item.gallery.map((url, idx) => ({
            productId: created.id,
            imageUrl: url,
            altText: `${item.name} view ${idx + 1}`,
            sortOrder: idx,
          })),
        );
      }

      await db.insert(reviews).values(
        SAMPLE_REVIEWS.map((rev) => ({
          productId: created.id,
          authorName: rev.authorName,
          rating: rev.rating,
          title: rev.title,
          comment: rev.comment,
          isVerifiedPurchase: rev.isVerifiedPurchase,
        })),
      );
    }
  })().catch((err) => {
    seedPromise = null;
    throw err;
  });

  return seedPromise;
}
