export const CATEGORIES = [
  { id: 'all', name: 'All Notes' },
  { id: 'woody-oud', name: 'Woody & Oud' },
  { id: 'fresh-citrus', name: 'Fresh & Citrus' },
  { id: 'floral', name: 'Floral' },
  { id: 'oriental-amber', name: 'Amber & Spice' },
  { id: 'gift-sets', name: 'Gift Sets' }
]

export const GENDER_FILTERS = [
  { id: 'all', name: 'All Fragrances' },
  { id: 'men', name: 'Men' },
  { id: 'women', name: 'Women' },
  { id: 'unisex', name: 'Unisex' }
]

export const PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Velora Noir Oud',
    concentration: 'Eau de Parfum for Men',
    gender: 'men',
    tagline: 'Smoked Agarwood, Saffron & Warm Cedarwood',
    notesSummary: 'Saffron • Smoked Oud • Cedarwood',
    volumeLabel: '100 ml',
    category: 'woody-oud',
    categoryName: 'Woody & Oud',
    price: 2995,
    originalPrice: 3495,
    rating: 4.9,
    reviewsCount: 428,
    badge: 'Bestseller',
    inStock: true,
    stockQty: 32,
    sillage: 'Strong',
    longevityScore: 92,
    notes: {
      top: 'Black Cardamom, Golden Saffron',
      heart: 'Smoked Agarwood (Oud), Turkish Rose',
      base: 'Atlas Cedarwood, Dry Amber'
    },
    variants: [
      { size: '50 ml', price: 1895, originalPrice: 2195 },
      { size: '100 ml', price: 2995, originalPrice: 3495 }
    ],
    sizes: ['50 ml', '100 ml'],
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1000&q=80',
    description:
      'A bold, long-lasting Eau de Parfum crafted with aged smoked oud, golden saffron threads, and smooth Atlas cedarwood for confident evening wear.',
    features: [
      'Top Notes: Black Cardamom, Saffron',
      'Heart Notes: Smoked Oud, Turkish Rose',
      'Base Notes: Atlas Cedarwood, Dry Amber',
      'Concentration: Eau de Parfum (22% aromatic oils)'
    ],
    specs: {
      volume: '100 ml / 3.4 fl oz',
      longevity: '10–12 Hours',
      family: 'Woody & Oud',
      origin: 'Grasse, France'
    }
  },
  {
    id: 'prod-2',
    name: 'Amalfi Bleu',
    concentration: 'Eau de Parfum for Men',
    gender: 'men',
    tagline: 'Calabrian Bergamot, Neroli & Coastal Sea Salt',
    notesSummary: 'Bergamot • Neroli • Sea Salt',
    volumeLabel: '100 ml',
    category: 'fresh-citrus',
    categoryName: 'Fresh & Citrus',
    price: 2295,
    originalPrice: 2695,
    rating: 4.85,
    reviewsCount: 312,
    badge: 'Signature',
    inStock: true,
    stockQty: 26,
    sillage: 'Moderate',
    longevityScore: 78,
    notes: {
      top: 'Calabrian Bergamot, Lemon Zest',
      heart: 'Tunisian Neroli, Petitgrain',
      base: 'Coastal Sea Salt, Mineral Driftwood'
    },
    variants: [
      { size: '50 ml', price: 1495, originalPrice: 1795 },
      { size: '100 ml', price: 2295, originalPrice: 2695 }
    ],
    sizes: ['50 ml', '100 ml'],
    image: 'https://images.unsplash.com/photo-1598634222670-87c5f558119c?auto=format&fit=crop&w=1000&q=80',
    description:
      'Crisp Mediterranean sunlit citrus blended with orange blossom water, crushed basil leaf, and clean mineral driftwood for everyday freshness.',
    features: [
      'Top Notes: Calabrian Bergamot, Lemon Zest',
      'Heart Notes: Tunisian Neroli, Petitgrain',
      'Base Notes: Sea Salt, Driftwood',
      'Concentration: Eau de Parfum (18% oils)'
    ],
    specs: {
      volume: '100 ml / 3.4 fl oz',
      longevity: '6–8 Hours',
      family: 'Fresh & Citrus',
      origin: 'Milan, Italy'
    }
  },
  {
    id: 'prod-3',
    name: 'Verge Crisp',
    concentration: 'Eau de Parfum for Men',
    gender: 'men',
    tagline: 'Sicilian Lemon, Green Mandarin & Crisp Vetiver',
    notesSummary: 'Lemon • Rosemary • Vetiver',
    volumeLabel: '50 ml',
    category: 'fresh-citrus',
    categoryName: 'Fresh & Citrus',
    price: 1795,
    originalPrice: 2195,
    rating: 4.78,
    reviewsCount: 194,
    badge: 'Everyday',
    inStock: true,
    stockQty: 18,
    sillage: 'Moderate',
    longevityScore: 74,
    notes: {
      top: 'Sicilian Lemon, Green Mandarin',
      heart: 'Crushed Verbena, Wild Rosemary',
      base: 'Haitian Vetiver, Crisp Oakmoss'
    },
    variants: [
      { size: '50 ml', price: 1795, originalPrice: 2195 },
      { size: '100 ml', price: 2695, originalPrice: 3195 }
    ],
    sizes: ['50 ml', '100 ml'],
    image: 'https://images.unsplash.com/photo-1631573577668-31fe3f2a01da?auto=format&fit=crop&w=1000&q=80',
    description:
      'Vibrant, energizing citrus cologne crafted for warm mornings, blending cold-pressed bergamot rind with clean Haitian vetiver.',
    features: [
      'Top Notes: Sicilian Lemon, Green Mandarin',
      'Heart Notes: Verbena, Rosemary',
      'Base Notes: Haitian Vetiver, Oakmoss',
      'Concentration: Eau de Parfum (16% oils)'
    ],
    specs: {
      volume: '50 ml / 1.7 fl oz',
      longevity: '6–7 Hours',
      family: 'Fresh & Citrus',
      origin: 'Milan, Italy'
    }
  },
  {
    id: 'prod-4',
    name: 'Steele Reserve',
    concentration: 'Eau de Parfum for Men',
    gender: 'men',
    tagline: 'Spicy Black Pepper, Sandalwood & Smoky Vetiver',
    notesSummary: 'Black Pepper • Iris • Sandalwood',
    volumeLabel: '100 ml',
    category: 'woody-oud',
    categoryName: 'Woody & Oud',
    price: 2795,
    originalPrice: 3295,
    rating: 4.88,
    reviewsCount: 276,
    badge: 'Trending',
    inStock: true,
    stockQty: 14,
    sillage: 'Strong',
    longevityScore: 88,
    notes: {
      top: 'Black Pepper, Green Cardamom',
      heart: 'Iris Butter, Violet Leaf',
      base: 'Mysore Sandalwood, Roasted Tonka'
    },
    variants: [
      { size: '50 ml', price: 1795, originalPrice: 2095 },
      { size: '100 ml', price: 2795, originalPrice: 3295 }
    ],
    sizes: ['50 ml', '100 ml'],
    image: 'https://images.unsplash.com/photo-1563170352-ba54fb431add?auto=format&fit=crop&w=1000&q=80',
    description:
      'A refined masculine woody fragrance pairing crisp black pepper and iris root with warm Mysore sandalwood.',
    features: [
      'Top Notes: Pink & Black Pepper, Cardamom',
      'Heart Notes: Iris Butter, Violet Leaf',
      'Base Notes: Sandalwood, Creamy Tonka',
      'Concentration: Eau de Parfum (20% oils)'
    ],
    specs: {
      volume: '100 ml / 3.4 fl oz',
      longevity: '8–10 Hours',
      family: 'Woody & Oud',
      origin: 'Grasse, France'
    }
  },
  {
    id: 'prod-5',
    name: 'Rose Éclat',
    concentration: 'Extrait de Parfum for Women',
    gender: 'women',
    tagline: 'Velvet Damask Rose, White Peony & Soft Musk',
    notesSummary: 'Damask Rose • Peony • Musk',
    volumeLabel: '75 ml',
    category: 'floral',
    categoryName: 'Floral',
    price: 2595,
    originalPrice: 2995,
    rating: 4.95,
    reviewsCount: 342,
    badge: 'Bestseller',
    inStock: true,
    stockQty: 28,
    sillage: 'Moderate',
    longevityScore: 90,
    notes: {
      top: 'Pink Peppercorn, Lychee Dew',
      heart: 'Damask Rose, White Peony',
      base: 'Cashmere Wood, Clean White Musk'
    },
    variants: [
      { size: '50 ml', price: 1995, originalPrice: 2295 },
      { size: '75 ml', price: 2595, originalPrice: 2995 }
    ],
    sizes: ['50 ml', '75 ml'],
    image: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=1000&q=80',
    description:
      'Hand-harvested Damask rose petals layered over airy white peony, pink peppercorn, and a clean skin-musk dry down.',
    features: [
      'Top Notes: Pink Pepper, Lychee Dew',
      'Heart Notes: Damask Rose, White Peony',
      'Base Notes: Cashmere Wood, White Musk',
      'Concentration: Extrait de Parfum (28% oils)'
    ],
    specs: {
      volume: '75 ml / 2.5 fl oz',
      longevity: '8–10 Hours',
      family: 'Floral',
      origin: 'Grasse, France'
    }
  },
  {
    id: 'prod-6',
    name: 'Ambre Vanille',
    concentration: 'Extrait de Parfum for Women',
    gender: 'women',
    tagline: 'Madagascar Vanilla, Golden Amber & Roasted Tonka',
    notesSummary: 'Vanilla • Amber • Tonka Bean',
    volumeLabel: '75 ml',
    category: 'oriental-amber',
    categoryName: 'Amber & Spice',
    price: 3195,
    originalPrice: 3695,
    rating: 4.92,
    reviewsCount: 245,
    badge: 'Limited',
    inStock: true,
    stockQty: 9,
    sillage: 'Strong',
    longevityScore: 96,
    notes: {
      top: 'Mandarin Peel, Spiced Cinnamon',
      heart: 'Labdanum, Benzoin Resin',
      base: 'Madagascar Vanilla, Roasted Tonka'
    },
    variants: [
      { size: '50 ml', price: 2395, originalPrice: 2795 },
      { size: '75 ml', price: 3195, originalPrice: 3695 }
    ],
    sizes: ['50 ml', '75 ml'],
    image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1000&q=80',
    description:
      'Warm resinous amber balanced with smoky Madagascar vanilla bean, roasted tonka, and a touch of spiced cinnamon.',
    features: [
      'Top Notes: Mandarin Peel, Cinnamon',
      'Heart Notes: Labdanum, Benzoin Resin',
      'Base Notes: Madagascar Vanilla, Tonka Bean',
      'Concentration: Extrait de Parfum (26% oils)'
    ],
    specs: {
      volume: '75 ml / 2.5 fl oz',
      longevity: '12+ Hours',
      family: 'Amber & Spice',
      origin: 'Paris, France'
    }
  },
  {
    id: 'prod-7',
    name: 'Jardin de Jasmin',
    concentration: 'Eau de Parfum for Women',
    gender: 'women',
    tagline: 'Night-Blooming Jasmine, White Tea & Soft Cedar',
    notesSummary: 'White Tea • Jasmine • Cedar',
    volumeLabel: '75 ml',
    category: 'floral',
    categoryName: 'Floral',
    price: 2395,
    originalPrice: 2795,
    rating: 4.8,
    reviewsCount: 184,
    badge: 'New',
    inStock: true,
    stockQty: 22,
    sillage: 'Moderate',
    longevityScore: 82,
    notes: {
      top: 'Silver Needle White Tea, Pear Blossom',
      heart: 'Sambac Jasmine, White Gardenia',
      base: 'Blond Cedar, Sheer Skin Musk'
    },
    variants: [
      { size: '50 ml', price: 1795, originalPrice: 2095 },
      { size: '75 ml', price: 2395, originalPrice: 2795 }
    ],
    sizes: ['50 ml', '75 ml'],
    image: 'https://images.unsplash.com/photo-1635796332668-78830169097d?auto=format&fit=crop&w=1000&q=80',
    description:
      'Luminous white florals grounded by delicate silver needle tea leaves and airy cedarwood for effortless daytime wear.',
    features: [
      'Top Notes: White Tea, Pear Blossom',
      'Heart Notes: Sambac Jasmine, Gardenia',
      'Base Notes: Blond Cedar, Sheer Musk',
      'Concentration: Eau de Parfum (19% oils)'
    ],
    specs: {
      volume: '75 ml / 2.5 fl oz',
      longevity: '7–9 Hours',
      family: 'Floral',
      origin: 'Grasse, France'
    }
  },
  {
    id: 'prod-8',
    name: 'Velora Discovery Coffret',
    concentration: 'Unisex Gift Set (5 x 10ml)',
    gender: 'unisex',
    tagline: 'Five Signature Travel Sprays in a Gift Box',
    notesSummary: 'Oud • Rose • Neroli • Vanilla',
    volumeLabel: '5 x 10 ml',
    category: 'gift-sets',
    categoryName: 'Gift Sets',
    price: 1295,
    originalPrice: 1595,
    rating: 4.94,
    reviewsCount: 390,
    badge: 'Gift Set',
    inStock: true,
    stockQty: 36,
    sillage: 'Varied',
    longevityScore: 85,
    notes: {
      top: 'Bergamot, Saffron, Pink Pepper',
      heart: 'Damask Rose, Jasmine, Neroli',
      base: 'Smoked Oud, Sandalwood, Vanilla'
    },
    variants: [{ size: '5 x 10 ml', price: 1295, originalPrice: 1595 }],
    sizes: ['5 x 10 ml'],
    image: 'https://images.unsplash.com/photo-1618994492420-b4f4d6b4890c?auto=format&fit=crop&w=1000&q=80',
    description:
      'Experience five signature Velora scents before choosing your full bottle. Ideal for travel, layering, or luxury gifting.',
    features: [
      'Includes 5 glass atomizers (10ml each)',
      'Suitable for men and women',
      'Packaged in a linen presentation box',
      'Cruelty-free & phthalate-free formulation'
    ],
    specs: {
      volume: '50 ml Total (5 x 10 ml)',
      longevity: '6–12 Hours',
      family: 'Assorted',
      origin: 'Grasse, France'
    }
  }
]

export const FAQ_ITEMS = [
  {
    question: 'How long do Velora fragrances last on skin?',
    answer:
      'Our Eau de Parfum and Extrait de Parfum blends contain 18% to 28% pure aromatic oils, offering 6 to 12+ hours of lasting scent.'
  },
  {
    question: 'How fast is shipping and what does it cost?',
    answer:
      'Orders over ₹1,999 qualify for complimentary express shipping across India. Standard shipping is ₹99, with dispatch within 24 hours and delivery in 2–4 business days.'
  },
  {
    question: 'What is your return and exchange policy?',
    answer:
      'Unopened bottles can be returned or exchanged within 30 days of delivery. Every full-size bottle also includes a matching sample vial to test before breaking the seal.'
  },
  {
    question: 'Are your perfumes cruelty-free and vegan?',
    answer:
      'Yes. All Velora fragrances are 100% cruelty-free, vegan, and formulated without parabens or phthalates.'
  }
]
