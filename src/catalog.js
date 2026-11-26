const img = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`;

export const cities = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Hyderabad',
  'Sialkot',
];

export const categories = [
  {
    slug: 'electronics',
    name: 'Electronic Devices',
    subs: [
      { slug: 'mobiles', name: 'Mobiles' },
      { slug: 'laptops', name: 'Laptops' },
      { slug: 'cameras', name: 'Cameras' },
      { slug: 'audio', name: 'Headphones & Buds' },
      { slug: 'watches', name: 'Smart Watches' },
      { slug: 'accessories', name: 'Accessories' },
    ],
  },
  {
    slug: 'fashion-women',
    name: "Women's Fashion",
    subs: [
      { slug: 'unstitched', name: 'Unstitched' },
      { slug: 'kurtas-w', name: 'Kurtas' },
      { slug: 'hijabs', name: 'Hijabs & Scarves' },
      { slug: 'bags-w', name: 'Bags' },
    ],
  },
  {
    slug: 'fashion-men',
    name: "Men's Fashion",
    subs: [
      { slug: 'kurtas-m', name: 'Kurtas' },
      { slug: 'tracksuits', name: 'Tracksuits' },
      { slug: 'shoes-m', name: 'Shoes' },
    ],
  },
  {
    slug: 'home',
    name: 'Home & Lifestyle',
    subs: [
      { slug: 'kitchen', name: 'Kitchen' },
      { slug: 'cookware', name: 'Cookware' },
      { slug: 'storage', name: 'Storage' },
    ],
  },
  {
    slug: 'sports',
    name: 'Sports & Outdoor',
    subs: [
      { slug: 'racket', name: 'Racket Sports' },
      { slug: 'fitness', name: 'Fitness' },
    ],
  },
  {
    slug: 'beauty',
    name: 'Health & Beauty',
    subs: [
      { slug: 'makeup', name: 'Makeup' },
      { slug: 'skin', name: 'Skin Care' },
      { slug: 'hair', name: 'Hair Care' },
    ],
  },
  {
    slug: 'groceries',
    name: 'Groceries & Pets',
    subs: [
      { slug: 'rice', name: 'Rice & Flour' },
      { slug: 'oil', name: 'Cooking Oil' },
      { slug: 'tea', name: 'Tea & Drinks' },
      { slug: 'pantry', name: 'Pantry' },
    ],
  },
  {
    slug: 'kids',
    name: 'Mother & Baby',
    subs: [
      { slug: 'toys', name: 'Toys & Learning' },
      { slug: 'care', name: 'Baby care' },
    ],
  },
];

const sellers = [
  {
    id: 's1',
    userId: 'u-s1',
    slug: 'technest',
    name: 'TechNest',
    owner: 'Hassan Raza',
    city: 'Karachi',
    mall: true,
    positive: 96,
    shipOnTime: 98,
    followers: 18420,
    joined: '2019-04-12',
    responseRate: 97,
    banner: img('photo-1518770660439-4636190af475'),
    logo: img('photo-1511707171634-5f897ff02aa9'),
    description:
      'Phones, audio and chargers packed in Karachi. Mall listings carry a 12-month replacement window on sealed units.',
    status: 'active',
  },
  {
    id: 's2',
    userId: 'u-s2',
    slug: 'libas-house',
    name: 'Libas House',
    owner: 'Sara Iqbal',
    city: 'Lahore',
    mall: false,
    positive: 94,
    shipOnTime: 91,
    followers: 22110,
    joined: '2018-11-02',
    responseRate: 95,
    banner: img('photo-1445205170230-053b83016050'),
    logo: img('photo-1617137968427-85924c800a22'),
    description:
      'Unstitched lawn, ready kurtas and everyday bags stitched and stocked in Lahore. Exchange within 7 days if unworn.',
    status: 'active',
  },
  {
    id: 's3',
    userId: 'u-s3',
    slug: 'ghar-saya',
    name: 'Ghar Saya',
    owner: 'Usman Tariq',
    city: 'Islamabad',
    mall: false,
    positive: 93,
    shipOnTime: 90,
    followers: 9640,
    joined: '2020-06-18',
    responseRate: 92,
    banner: img('photo-1556911220-bff31c812dba'),
    logo: img('photo-1556909114-f6e7ad7d3136'),
    description:
      'Kitchen tools, storage and a small sports shelf. Orders leave Islamabad the next working day.',
    status: 'active',
  },
  {
    id: 's4',
    userId: 'u-s4',
    slug: 'glow-bar',
    name: 'Glow Bar',
    owner: 'Mina Shah',
    city: 'Karachi',
    mall: true,
    positive: 97,
    shipOnTime: 96,
    followers: 31004,
    joined: '2017-09-01',
    responseRate: 99,
    banner: img('photo-1596462502278-27bfdc403348'),
    logo: img('photo-1586495777744-4413f21062fa'),
    description:
      'Makeup and skin care with batch dates printed on the box. Mall store, sealed on dispatch.',
    status: 'active',
  },
  {
    id: 's5',
    userId: 'u-s5',
    slug: 'freshbasket',
    name: 'FreshBasket',
    owner: 'Bilal Mehmood',
    city: 'Faisalabad',
    mall: false,
    positive: 95,
    shipOnTime: 94,
    followers: 7422,
    joined: '2021-02-09',
    responseRate: 93,
    banner: img('photo-1542838132-92c53300491e'),
    logo: img('photo-1586201375761-83865001e31c'),
    description:
      'Rice, oil, tea and pantry staples. Best before dates are listed on every grocery page.',
    status: 'active',
  },
];

const raw = [
  ['p01', 's1', 'electronics', 'mobiles', 'Nova X1 5G, 8GB RAM', 'Nova', 184999, 214999, 'photo-1511707171634-5f897ff02aa9', 'mall flash', 'Glacier, Black, Silver', '128GB, 256GB|20000, 512GB|45000'],
  ['p02', 's1', 'electronics', 'audio', 'Nova Buds Air, touch control, 24h case', 'Nova', 3499, 8999, 'photo-1590658268037-6bf12165a8df', 'flash ship', 'Black, White', ''],
  ['p03', 's1', 'electronics', 'watches', 'Pulse Watch S3, heart rate and calls', 'Pulse', 8999, 15999, 'photo-1579586337278-3befd40fd17a', 'mall', 'Black, Silver', ''],
  ['p04', 's1', 'electronics', 'laptops', 'AeroBook 14, 16GB RAM, 512GB SSD', 'Aero', 164999, 194999, 'photo-1496181133206-80ce9b88a853', 'mall ship', 'Grey', ''],
  ['p05', 's1', 'electronics', 'cameras', 'Indoor Cam 2MP, pan, night colour, two-way talk', 'Lumen', 5499, 9999, 'photo-1557597774-9d273605dfa9', 'flash', '', ''],
  ['p06', 's1', 'electronics', 'audio', 'BassCan wireless headphones, 30h play', 'BassCan', 4299, 10999, 'photo-1505740420928-5e560c06d30e', '', 'Black, Blue', ''],
  ['p07', 's1', 'electronics', 'accessories', 'Glass armor screen guard, pack of 3', 'Nova', 499, 1499, 'photo-1511707171634-5f897ff02aa9', 'flash', '', ''],
  ['p08', 's1', 'electronics', 'accessories', '20W USB-C wall charger with cable', 'Nova', 1299, 2499, 'photo-1583863788434-e58a36330cf0', 'ship', '', ''],
  ['p09', 's2', 'fashion-women', 'unstitched', 'Summer lawn 3-piece, digital print, unstitched', 'Libas', 4490, 6990, 'photo-1610030469983-98e550d6193c', '', '', ''],
  ['p10', 's2', 'fashion-women', 'kurtas-w', 'Ready cotton kurta for women, straight cut', 'Libas', 2490, 4590, 'photo-1583391733956-3750e0ff4e8b', 'flash', 'White, Blush, Navy', 'S, M, L, XL'],
  ['p11', 's2', 'fashion-women', 'hijabs', 'Georgette hijab, ready to wear, soft fall', 'Libas', 890, 1590, 'photo-1601924994987-69e26d50dc26', '', 'Sand, Black, Maroon', ''],
  ['p12', 's2', 'fashion-men', 'tracksuits', 'Printed summer tracksuit for men, shirt and trouser', 'Libas', 2190, 4490, 'photo-1515886657613-9f3515b0c78f', 'flash', 'Navy, Olive', 'M, L, XL'],
  ['p13', 's2', 'fashion-men', 'shoes-m', 'Loafers for men, all-season, stitched sole', 'Libas', 1890, 3990, 'photo-1533867617858-e7b97e060509', '', 'Brown, Black', '40, 41, 42, 43, 44'],
  ['p14', 's2', 'fashion-women', 'bags-w', 'Everyday tote, large, holds a 14 inch laptop', 'Libas', 2490, 5200, 'photo-1584917865442-de89df76afd3', '', 'Tan, Black', ''],
  ['p15', 's2', 'fashion-women', 'bags-w', 'Compact wallet, 7 card slots, zip coin pocket', 'Libas', 990, 1890, 'photo-1627123424574-724758594e93', '', 'Rose, Black', ''],
  ['p16', 's2', 'fashion-men', 'kurtas-m', 'Men cotton kurta, regular fit, side slits', 'Libas', 2790, 4500, 'photo-1603252109303-2751441dd157', '', 'White, Blue', 'M, L, XL'],
  ['p17', 's3', 'home', 'kitchen', 'Digital kitchen scale, 10 kg, 1 g steps', 'Ghar', 1490, 2690, 'photo-1556909114-f6e7ad7d3136', 'flash ship', '', ''],
  ['p18', 's3', 'home', 'cookware', 'Nonstick casserole with lid, 5 litre', 'Ghar', 3290, 5490, 'photo-1584990347449-a3b16b4c0b6c', '', 'Red, Cream', ''],
  ['p19', 's3', 'home', 'kitchen', 'Air fryer silicone liner, reusable, round', 'Ghar', 690, 1490, 'photo-1638368593240-6718b0f4d0f4', 'flash', '', ''],
  ['p20', 's3', 'home', 'kitchen', 'Electric kettle, 1.7 litre, auto shutoff', 'Ghar', 2890, 4590, 'photo-1514228742587-6b1558fcca3d', 'ship', 'Black, White', ''],
  ['p21', 's3', 'home', 'storage', 'Blanket storage bags, charcoal lining, pack of 4', 'Ghar', 890, 1690, 'photo-1558618666-fcd25c85cd64', '', '', ''],
  ['p22', 's3', 'sports', 'racket', 'Badminton racket set, 2 rackets, 3 shuttles, cover', 'Ghar', 2490, 5490, 'photo-1626224583764-f87db24ac4ea', '', '', ''],
  ['p23', 's3', 'sports', 'fitness', 'Counting hand gripper, 5 to 60 kg resistance', 'Ghar', 790, 1890, 'photo-1517836357463-d25dfeac3438', 'flash', '', ''],
  ['p24', 's3', 'home', 'kitchen', 'Electric balloon pump, two nozzles', 'Ghar', 1590, 2490, 'photo-1530103862676-de8c9debad1d', 'flash', '', ''],
  ['p25', 's4', 'beauty', 'makeup', 'Matte liquid lipstick set, 12 shades', 'Glow', 1490, 2990, 'photo-1586495777744-4413f21062fa', 'mall flash', '', ''],
  ['p26', 's4', 'beauty', 'makeup', 'Liquid blush, buildable, one cushion', 'Glow', 790, 1490, 'photo-1512496015851-a90fb38ba796', '', 'Rose, Peach', ''],
  ['p27', 's4', 'beauty', 'makeup', 'Peptide lip oil, tinted, non-sticky', 'Glow', 990, 2490, 'photo-1631214540242-3cd8c4b6b9b3', 'flash', 'Plum, Clear', ''],
  ['p28', 's4', 'beauty', 'skin', 'Silicone face wash brush, dual head', 'Glow', 450, 990, 'photo-1556228720-195a672e8a03', '', '', ''],
  ['p29', 's4', 'beauty', 'skin', 'Moisturizing gel socks for dry heels, one pair', 'Glow', 290, 790, 'photo-1519415387722-a1c3bbef716e', 'flash', '', ''],
  ['p30', 's4', 'beauty', 'skin', 'Daily sunscreen SPF 50, 50 ml, no white cast', 'Glow', 1290, 1990, 'photo-1556228578-8c89e6adf883', 'mall', '', ''],
  ['p31', 's4', 'beauty', 'hair', 'Hair oil, 200 ml, light coconut and rosemary', 'Glow', 890, 1590, 'photo-1522335789203-aabd1fc54bc9', '', '', ''],
  ['p32', 's4', 'beauty', 'makeup', 'Makeup sponges, latex free, pack of 6', 'Glow', 390, 990, 'photo-1522335789203-aabd1fc54bc9', '', '', ''],
  ['p33', 's5', 'groceries', 'rice', 'Super kernel basmati rice, 5 kg', 'FreshBasket', 1890, 2390, 'photo-1586201375761-83865001e31c', 'ship', '', ''],
  ['p34', 's5', 'groceries', 'oil', 'Cooking oil, sunflower, 5 litre', 'FreshBasket', 2490, 2990, 'photo-1474979266404-7eaacbcd87c5', '', '', ''],
  ['p35', 's5', 'groceries', 'tea', 'Elaichi chai blend, 900 g pouch', 'FreshBasket', 1150, 1490, 'photo-1564890369478-c89ca6d9cde9', '', '', ''],
  ['p36', 's5', 'groceries', 'pantry', 'Pink salt, 1 kg, grindable', 'FreshBasket', 180, 320, 'photo-1596040033229-a9821ebd058d', '', '', ''],
  ['p37', 's5', 'groceries', 'pantry', 'Mixed nuts, roasted, 500 g', 'FreshBasket', 1290, 1890, 'photo-1599599810769-bcde5a160d32', 'ship', '', ''],
  ['p38', 's5', 'groceries', 'pantry', 'Dishwash liquid, lemon, 2 litre', 'FreshBasket', 490, 790, 'photo-1563453392212-326f5e854473', '', '', ''],
  ['p39', 's5', 'kids', 'toys', 'Coloring and drawing set, 36 pencils, pad', 'FreshBasket', 690, 1290, 'photo-1513364776144-60967b0f800f', '', '', ''],
  ['p40', 's5', 'groceries', 'pantry', 'Acacia honey, 500 g glass jar', 'FreshBasket', 890, 1290, 'photo-1587049352846-4a222e784d38', '', '', ''],
];

function groups(colorText, sizeText) {
  const out = [];
  if (colorText) {
    out.push({
      name: 'Color Family',
      values: colorText.split(',').map((label) => ({ label: label.trim(), delta: 0 })),
    });
  }
  if (sizeText) {
    const name = /GB/.test(sizeText) ? 'Storage Capacity' : /^\d/.test(sizeText.trim()) ? 'Size' : 'Size';
    out.push({
      name,
      values: sizeText.split(',').map((part) => {
        const [label, delta] = part.split('|');
        return { label: label.trim(), delta: Number(delta) || 0 };
      }),
    });
  }
  return out;
}

const extraImages = {
  p01: [img('photo-1592899677977-9c10ca588bbd'), img('photo-1510557880182-3d4d3cba35a5')],
  p04: [img('photo-1517336714731-489689fd1ca8')],
  p06: [img('photo-1484704849700-f032a568e944')],
  p10: [img('photo-1434389677669-e08b4cac3105')],
  p14: [img('photo-1590874103328-eac38a683ce7')],
  p25: [img('photo-1596462502278-27bfdc403348')],
};

const highlights = {
  electronics: [
    'Boxed unit with charging cable where the title includes one',
    '7-day replacement if the seal arrives broken',
    'Cash on delivery in major cities',
  ],
  'fashion-women': [
    'Fabric and measurements are on the size chart in the description',
    'Unworn items with tags can be exchanged',
    'Colour may shift slightly under indoor light',
  ],
  'fashion-men': [
    'Check the size chart before you order a pair or a set',
    'Sole and stitch photos match the current batch',
    'Exchange within 7 days if unused',
  ],
  home: [
    'Dishwasher advice is in the specs when it applies',
    'Packed to survive a courier drop',
    'Spare parts are not included unless the title says so',
  ],
  sports: [
    'Strings and grips are fitted, ready to use',
    'Indoor and outdoor use as noted in the title',
  ],
  beauty: [
    'Batch and expiry are printed on the carton',
    'Patch test on the wrist before full use',
    'Sealed at the seller warehouse',
  ],
  groceries: [
    'Best-before date is at least 60 days out on dispatch',
    'Store in a cool cupboard after opening',
  ],
  kids: [
    'Non-toxic colours, ages 4 and up',
    'Small parts are listed on the box',
  ],
};

function specsFor(cat, brand, title) {
  if (cat === 'electronics') {
    return [
      ['Brand', brand],
      ['Warranty', '12 months on Mall listings, 7 days on the rest'],
      ['In the box', title],
    ];
  }
  if (cat.startsWith('fashion')) {
    return [
      ['Brand', brand],
      ['Fabric', 'As described in the title'],
      ['Care', 'Gentle wash, do not bleach'],
    ];
  }
  if (cat === 'beauty') {
    return [
      ['Brand', brand],
      ['Skin type', 'All, patch test first'],
      ['Shelf life', 'Printed on pack'],
    ];
  }
  if (cat === 'groceries') {
    return [
      ['Brand', brand],
      ['Storage', 'Cool and dry'],
      ['Best before', 'At least 60 days from dispatch'],
    ];
  }
  return [
    ['Brand', brand],
    ['SKU origin', 'Packed in Pakistan'],
  ];
}

const products = raw.map((row, index) => {
  const [id, sellerId, category, sub, title, brand, price, was, photo, flags, colors, sizes] = row;
  const flag = flags.split(' ').filter(Boolean);
  const seller = sellers.find((s) => s.id === sellerId);
  return {
    id,
    sellerId,
    category,
    sub,
    title,
    brand,
    price,
    was,
    images: [img(photo), ...(extraImages[id] || [])],
    optionGroups: groups(colors, sizes),
    stock: 12 + ((index * 7) % 40),
    sold: 80 + ((index * 137) % 4200),
    freeShipping: flag.includes('ship'),
    cod: true,
    mall: flag.includes('mall') || seller.mall,
    flash: flag.includes('flash'),
    status: 'active',
    featured: ['p01', 'p10', 'p17', 'p25', 'p33'].includes(id),
    createdAt: Date.now() - (index + 3) * 86400000,
    highlights: highlights[category],
    specs: specsFor(category, brand, title),
    description: `${title}. Sold by ${seller.name} from ${seller.city}. Price includes the variant you pick. Delivery is calculated at checkout, and free shipping applies when the label says so or the order crosses Rs. 2,500.`,
    warranty: category === 'electronics' ? 'Brand warranty on sealed electronics. Keep the box.' : '14-day return on unused items.',
  };
});

const extraCategories = [
  ['computers', 'Computers & Laptops', [['laptops', 'Laptops'], ['monitors', 'Monitors'], ['storage', 'Storage'], ['accessories', 'Accessories']]],
  ['audio', 'Audio', [['earbuds', 'Earbuds'], ['headphones', 'Headphones'], ['speakers', 'Speakers']]],
  ['cameras', 'Cameras', [['security', 'Security'], ['photo', 'Photo'], ['memory', 'Memory']]],
  ['tv', 'TV & Video', [['tvs', 'Televisions'], ['streaming', 'Streaming'], ['mounts', 'Mounts']]],
  ['shoes', 'Shoes', [['men', 'Men'], ['women', 'Women'], ['kids', 'Kids']]],
  ['bags', 'Bags & Luggage', [['totes', 'Totes'], ['backpacks', 'Backpacks'], ['travel', 'Travel']]],
  ['watches', 'Watches', [['smart', 'Smart'], ['analog', 'Analog'], ['straps', 'Straps']]],
  ['jewelry', 'Jewellery', [['necklaces', 'Necklaces'], ['earrings', 'Earrings'], ['rings', 'Rings']]],
  ['health', 'Health', [['wellness', 'Wellness'], ['devices', 'Devices'], ['care', 'Personal care']]],
  ['kitchen', 'Kitchen & Dining', [['cookware', 'Cookware'], ['appliances', 'Appliances'], ['tools', 'Tools']]],
  ['toys', 'Toys & Games', [['learning', 'Learning'], ['outdoor', 'Outdoor'], ['puzzles', 'Puzzles']]],
  ['baby', 'Baby Care', [['feeding', 'Feeding'], ['care', 'Care'], ['gear', 'Gear']]],
  ['pets', 'Pet Supplies', [['food', 'Food'], ['care', 'Grooming'], ['beds', 'Beds']]],
  ['auto', 'Automotive', [['interior', 'Interior'], ['care', 'Car care'], ['electronics', 'Electronics']]],
  ['tools', 'Tools & Improvement', [['hand', 'Hand tools'], ['power', 'Power tools'], ['electrical', 'Electrical']]],
  ['books', 'Books & Stationery', [['books', 'Books'], ['notebooks', 'Notebooks'], ['school', 'School']]],
].map(([slug, name, subs]) => ({ slug, name, subs: subs.map(([sub, label]) => ({ slug: sub, name: label })) }));
categories.push(...extraCategories);

let extraId = 101;
function pushProducts(category, count) {
  const have = products.filter((product) => product.category === category.slug).length;
  const sellerIds = ['s1', 's2', 's3', 's4', 's5'];
  for (let index = have; index < count; index += 1) {
    const seller = sellers.find((item) => item.id === sellerIds[index % 5]);
    const sub = category.subs[index % category.subs.length];
    const was = 700 + ((extraId * 173) % 40000);
    const id = `p${extraId}`;
    products.push({
      id,
      sellerId: seller.id,
      category: category.slug,
      sub: sub.slug,
      title: `${category.name.replace(/&.*/, '').trim()} ${sub.name} ${index + 1}`,
      brand: seller.name.split(' ')[0],
      price: Math.round(was * 0.8),
      was,
      images: [`https://picsum.photos/seed/fayz-${id}/800/800`],
      optionGroups: [],
      stock: 8 + (extraId % 30),
      sold: 15 + (extraId % 500),
      freeShipping: index % 3 === 0,
      cod: true,
      mall: !!seller.mall && index % 2 === 0,
      flash: index % 5 === 0,
      status: 'active',
      featured: false,
      createdAt: Date.now() - extraId * 3600000,
      highlights: highlights[category.slug] || ['Packed by the seller', 'Cash on delivery'],
      specs: [['Brand', seller.name], ['Category', category.name]],
      description: `${sub.name} from ${seller.name} in ${seller.city}.`,
      warranty: '14-day return on unused items.',
    });
    extraId += 1;
  }
}
[...categories].forEach((category) => pushProducts(category, 15));

const reviewLines = [
  [5, 'Arrived packed well. Matches the photos on the page.'],
  [4, 'Good for the price. Delivery took the days they quoted.'],
  [5, 'Seller answered before I paid. COD was straightforward.'],
  [3, 'Colour is a touch darker than the photo. Still usable.'],
  [5, 'Second order from this store. Same packing.'],
  [4, 'Size chart was accurate. Fabric feels like the title.'],
  [5, 'Fresh stock, dates were fine, no leaks.'],
  [4, 'Works as described. Cable was in the box.'],
];

const names = ['Hira Qureshi', 'Omar Farooq', 'Sana Jameel', 'Hamza Ali', 'Fatima Noor', 'Bilal Ahmed', 'Ayesha Khan', 'Zara Shah'];

const reviews = products.flatMap((p, i) => {
  const count = 3 + (i % 3);
  return Array.from({ length: count }, (_, k) => {
    const [rating, text] = reviewLines[(i + k) % reviewLines.length];
    return {
      id: `r-${p.id}-${k}`,
      productId: p.id,
      userId: k === 0 && i % 4 === 0 ? 'u-ayesha' : null,
      userName: names[(i + k) % names.length],
      rating,
      text,
      createdAt: Date.now() - (k + 2) * 86400000 * ((i % 6) + 1),
      reply: k === 0 ? 'Thank you. Message the store if you need a size or colour check.' : '',
    };
  });
});

products.forEach((p) => {
  const mine = reviews.filter((r) => r.productId === p.id);
  const avg = mine.reduce((s, r) => s + r.rating, 0) / mine.length;
  p.rating = Math.round(avg * 10) / 10;
  p.reviewCount = mine.length;
});

const questions = [
  { id: 'q1', productId: 'p01', userId: 'u-hamza', userName: 'Hamza Ali', text: 'Is the 256GB option PTA approved?', answer: 'The storage buttons change the price only.', createdAt: Date.now() - 86400000 * 12 },
  { id: 'q2', productId: 'p10', userId: 'u-fatima', userName: 'Fatima Noor', text: 'Does medium fit a 5ft 4in frame?', answer: 'Medium is the middle of the size list. Length sits around knee for that height.', createdAt: Date.now() - 86400000 * 6 },
  { id: 'q3', productId: 'p17', userId: 'u-ayesha', userName: 'Ayesha Khan', text: 'Does it run on batteries?', answer: 'Yes, two AAA cells. They are not in the box.', createdAt: Date.now() - 86400000 * 4 },
  { id: 'q4', productId: 'p33', userId: null, userName: 'Sana Jameel', text: 'Is the 5kg bag a single pack?', answer: 'One sealed 5kg bag.', createdAt: Date.now() - 86400000 * 3 },
  { id: 'q5', productId: 'p02', userId: 'u-ayesha', userName: 'Ayesha Khan', text: 'Does the case arrive charged?', answer: 'It ships with a partial charge. A full charge takes about an hour.', createdAt: Date.now() - 86400000 * 2 },
];

function line(id, qty, status) {
  const p = products.find((x) => x.id === id);
  return {
    id: `li-${id}-${status}`,
    productId: p.id,
    sellerId: p.sellerId,
    title: p.title,
    image: p.images[0],
    qty,
    price: p.price,
    variant: '',
    freeShipping: p.freeShipping,
    status,
    returnReason: '',
  };
}

const addressAyesha = {
  id: 'addr-ayesha',
  name: 'Ayesha Khan',
  phone: '03001234567',
  city: 'Karachi',
  area: 'Gulshan-e-Iqbal, Block 15',
  line: 'House 42, Street 4',
  label: 'Home',
  isDefault: true,
};

const addressHamza = {
  id: 'addr-hamza',
  name: 'Hamza Ali',
  phone: '03219876543',
  city: 'Lahore',
  area: 'DHA Phase 5',
  line: '12-C, Sector C',
  label: 'Home',
  isDefault: true,
};

const addressFatima = {
  id: 'addr-fatima',
  name: 'Fatima Noor',
  phone: '03335550111',
  city: 'Islamabad',
  area: 'F-10 Markaz',
  line: 'Flat 3, Al-Falah',
  label: 'Home',
  isDefault: true,
};

function order(partial, items) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping = items.every((item) => item.freeShipping) || subtotal >= 2500 ? 0 : 150;
  return {
    voucherCode: '',
    discount: 0,
    note: '',
    payment: { method: 'cod' },
    subtotal,
    shipping,
    total: subtotal + shipping,
    items,
    ...partial,
  };
}

const orders = [
  order(
    {
      id: 'DZ10018420',
      userId: 'u-ayesha',
      createdAt: Date.now() - 86400000 * 18,
      address: addressAyesha,
      payment: { method: 'cod' },
    },
    [line('p02', 1, 'delivered'), line('p08', 1, 'delivered')],
  ),
  order(
    {
      id: 'DZ10019002',
      userId: 'u-ayesha',
      createdAt: Date.now() - 86400000 * 3,
      address: addressAyesha,
      payment: { method: 'jazzcash', phone: '03001234567' },
    },
    [line('p10', 1, 'shipped')],
  ),
  order(
    {
      id: 'DZ10019331',
      userId: 'u-ayesha',
      createdAt: Date.now() - 3600000 * 8,
      address: addressAyesha,
      payment: { method: 'cod' },
    },
    [line('p25', 1, 'pending'), line('p33', 1, 'pending')],
  ),
  order(
    {
      id: 'DZ10017660',
      userId: 'u-hamza',
      createdAt: Date.now() - 86400000 * 9,
      address: addressHamza,
      payment: { method: 'card', last4: '4242' },
    },
    [line('p03', 1, 'delivered')],
  ),
  order(
    {
      id: 'DZ10018881',
      userId: 'u-fatima',
      createdAt: Date.now() - 86400000 * 1,
      address: addressFatima,
      payment: { method: 'easypaisa', phone: '03335550111' },
    },
    [line('p17', 1, 'to_ship')],
  ),
];

function endOfDay() {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d.getTime();
}

export function createSeed() {
  const month = Date.now() + 86400000 * 30;
  return {
    version: 4,
    sessionUserId: null,
    guestId: 'guest',
    lang: 'en',
    shipCity: 'Karachi',
    flashEnds: endOfDay(),
    recentSearches: ['earbuds', 'kurta', 'basmati'],
    users: [
      { id: 'u-ayesha', name: 'Ayesha Khan', email: 'ayesha@mail.com', password: 'demo123', phone: '03001234567', role: 'buyer', banned: false },
      { id: 'u-hamza', name: 'Hamza Ali', email: 'hamza@mail.com', password: 'demo123', phone: '03219876543', role: 'buyer', banned: false },
      { id: 'u-fatima', name: 'Fatima Noor', email: 'fatima@mail.com', password: 'demo123', phone: '03335550111', role: 'buyer', banned: false },
      { id: 'u-s1', name: 'Hassan Raza', email: 'hassan@technest.pk', password: 'seller123', phone: '03001110001', role: 'seller', sellerId: 's1', banned: false },
      { id: 'u-s2', name: 'Sara Iqbal', email: 'sara@libas.pk', password: 'seller123', phone: '03001110002', role: 'seller', sellerId: 's2', banned: false },
      { id: 'u-s3', name: 'Usman Tariq', email: 'usman@gharsaya.pk', password: 'seller123', phone: '03001110003', role: 'seller', sellerId: 's3', banned: false },
      { id: 'u-s4', name: 'Mina Shah', email: 'mina@glowbar.pk', password: 'seller123', phone: '03001110004', role: 'seller', sellerId: 's4', banned: false },
      { id: 'u-s5', name: 'Bilal Mehmood', email: 'bilal@freshbasket.pk', password: 'seller123', phone: '03001110005', role: 'seller', sellerId: 's5', banned: false },
      { id: 'u-admin', name: 'Chinar Admin', email: 'admin@chinar.pk', password: 'admin123', phone: '02111111111', role: 'admin', banned: false },
    ],
    sellers,
    products,
    reviews,
    questions,
    orders,
    carts: {
      'u-ayesha': [{ productId: 'p23', qty: 1, variantLabel: '', variantDelta: 0, selected: true }],
    },
    wishlists: { 'u-ayesha': ['p01', 'p14', 'p30'] },
    addresses: {
      'u-ayesha': [addressAyesha],
      'u-hamza': [addressHamza],
      'u-fatima': [addressFatima],
    },
    follows: { 'u-ayesha': ['s1', 's2'] },
    vouchers: [
      { code: 'CHINAR10', type: 'percent', amount: 11, min: 1500, cap: 2000, sellerId: null, expires: month, active: true },
      { code: 'WELCOME', type: 'flat', amount: 200, min: 999, cap: 200, sellerId: null, expires: month, active: true },
      { code: 'FREESHIP', type: 'ship', amount: 150, min: 0, cap: 150, sellerId: null, expires: month, active: true },
      { code: 'TECH10', type: 'percent', amount: 10, min: 2000, cap: 5000, sellerId: 's1', expires: month, active: true },
      { code: 'GLOW20', type: 'percent', amount: 20, min: 800, cap: 800, sellerId: 's4', expires: month, active: true },
    ],
    voucherUses: {},
    banners: [
      {
        id: 'b1',
        kicker: 'Mall weekend',
        title: 'Extra 12% off with CHINAR10',
        sub: 'Phones, audio and beauty from the mall stores.',
        cta: 'Shop now',
        href: '/search?voucher=CHINAR10',
        tone: 'teal',
        image: img('photo-1510557880182-3d4d3cba35a5'),
      },
      {
        id: 'b2',
        kicker: 'Libas House',
        title: 'Lawn, kurtas and totes',
        sub: 'New cuts from the Lahore store.',
        cta: 'Shop fashion',
        href: '/c/fashion-women',
        tone: 'sand',
        image: img('photo-1583391733956-3750e0ff4e8b'),
      },
      {
        id: 'b3',
        kicker: 'Ghar Saya',
        title: 'Kitchen under Rs. 3,000',
        sub: 'Scales, kettles and liners ready to ship.',
        cta: 'Shop home',
        href: '/c/home',
        tone: 'clay',
        image: img('photo-1556909114-f6e7ad7d3136'),
      },
      {
        id: 'b4',
        kicker: 'FreshBasket',
        title: 'Rice, oil and chai',
        sub: 'Pantry staples with dates on the label.',
        cta: 'Shop groceries',
        href: '/c/groceries',
        tone: 'green',
        image: img('photo-1542838132-92c53300491e'),
      },
    ],
    categories,
    messages: [
      {
        id: 'm1',
        sellerId: 's1',
        userId: 'u-ayesha',
        userName: 'Ayesha Khan',
        productId: 'p02',
        from: 'buyer',
        text: 'Does the white pair include a spare ear tip set?',
        createdAt: Date.now() - 86400000 * 2,
        read: true,
      },
      {
        id: 'm2',
        sellerId: 's1',
        userId: 'u-ayesha',
        userName: 'Ayesha Khan',
        productId: 'p02',
        from: 'seller',
        text: 'Yes. Three sizes are in the case tray.',
        createdAt: Date.now() - 86400000 * 2 + 3600000,
        read: true,
      },
    ],
    tickets: [
      {
        id: 't1',
        userId: 'u-hamza',
        name: 'Hamza Ali',
        email: 'hamza@mail.com',
        topic: 'Delivery',
        message: 'Where do I see the rider once the store marks an item shipped?',
        status: 'open',
        createdAt: Date.now() - 86400000 * 2,
      },
    ],
    notifications: {
      'u-ayesha': [
        { id: 'n1', text: 'Libas House shipped your kurta.', href: '/account/orders/DZ10019002', read: false, createdAt: Date.now() - 86400000 },
      ],
      'u-s2': [
        { id: 'n2', text: 'New order DZ10019002 is on the way.', href: '/seller/orders', read: true, createdAt: Date.now() - 86400000 * 3 },
      ],
    },
    buyNow: null,
    referrals: [],
  };
}

export function categoryName(list, slug) {
  return list.find((c) => c.slug === slug)?.name || slug;
}

export function subName(list, cat, sub) {
  const found = list.find((c) => c.slug === cat);
  return found?.subs.find((s) => s.slug === sub)?.name || sub;
}
