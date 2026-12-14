// Single source of truth for the crystal catalogue.
//
// Names, selling prices, themes, benefits, chakras and origins come from the
// price workbook: edit it, then run `python scripts/import_prices.py` to rebuild
// catalogue.json. This file adds what the workbook does not hold — the longer
// write-ups for the original twelve stones, and how each form is presented.
//
// Products.jsx and ProductDetail.jsx both read from here.

import catalogue from './catalogue.json';
import onRequest from './on_request.json';

// --- the stones -----------------------------------------------------------
// Longer write-ups. The order also fixes these stones' product ids, so ids
// already saved in carts and shared /product/1 links keep resolving.
// `cleanse` is appended to the usage steps of whichever form is being viewed.

const lore = [
  {
    slug: 'Clear Quartz',
    name: 'Clear Quartz',
    description:
      'Master healer, amplifies energy and thought. Enhances clarity and spiritual awareness.',
    detailedDescription:
      'Clear Quartz is known as the "Master Healer" and is one of the most powerful healing and energy amplifying crystals on the planet. It absorbs, stores, releases, and regulates energy and has the ability to dissolve karmic seeds. Clear Quartz is excellent for amplifying the energies of other stones or to amplify your intentions. It enhances spiritual awareness and attunes you to your spiritual purpose.',
    zodiac: 'All Zodiac Signs',
    element: 'All Elements',
    braceletUse: [
      'Wear on left wrist to receive energy',
      'Cleanse regularly under running water',
      'Charge under moonlight or sunlight',
      'Set intentions while wearing'
    ],
    cleanse: 'Cleanse regularly under running water'
  },
  {
    slug: 'Amethyst',
    name: 'Amethyst',
    description:
      'Promotes calmness, clarity, and spiritual growth. Excellent for meditation and stress relief.',
    detailedDescription:
      'Amethyst is a natural tranquilizer, it relieves stress and strain, soothes irritability, balances mood swings, dispels anger, rage, fear and anxiety. Alleviates sadness and grief, and dissolves negativity. Amethyst activates spiritual awareness, opens intuition and enhances psychic abilities. It has strong healing and cleansing powers.',
    zodiac: 'Pisces, Virgo, Aquarius, Capricorn',
    element: 'Air & Water',
    braceletUse: [
      'Place under pillow for better sleep',
      'Meditate with it for spiritual insight',
      'Wear during stressful situations',
      'Cleanse monthly under moonlight'
    ],
    cleanse: 'Cleanse monthly under moonlight'
  },
  {
    slug: 'Rose Quartz',
    name: 'Rose Quartz',
    description:
      'Stone of unconditional love. Opens the heart chakra and promotes self-love and compassion.',
    detailedDescription:
      'Rose Quartz is the stone of universal love. It restores trust and harmony in relationships, encouraging unconditional love. Rose Quartz purifies and opens the heart at all levels to promote love, self-love, friendship, deep inner healing and feelings of peace. Calming and reassuring, it helps to comfort in times of grief.',
    zodiac: 'Taurus, Libra',
    element: 'Water & Earth',
    braceletUse: [
      'Wear on left wrist near heart',
      'Keep in bedroom for love energy',
      'Hold during self-love affirmations',
      'Cleanse with rose water'
    ],
    cleanse: 'Cleanse with rose water'
  },
  {
    slug: 'Citrine',
    name: 'Citrine',
    description:
      "Merchant's stone. Attracts wealth, prosperity, and success. Brings joy and positive energy.",
    detailedDescription:
      'Citrine is known as the "Merchant\'s Stone" because it is said to help acquire and maintain wealth. It is a powerful manifestation crystal, helping you to achieve your goals and bring your desires to fruition. Citrine energizes every level of life. It cleanses the chakras and opens the intuition. It attracts wealth, prosperity and success.',
    zodiac: 'Gemini, Aries, Libra, Leo',
    element: 'Fire',
    braceletUse: [
      'Keep in wallet or cash register',
      'Place in wealth corner of home',
      'Wear during business meetings',
      'Does not require cleansing'
    ],
    cleanse: 'Does not require cleansing — Citrine never holds negative energy'
  },
  {
    slug: 'Lapis Lazuli',
    name: 'Lapis Lazuli',
    description:
      'Stone of wisdom and truth. Enhances intellectual ability and stimulates desire for knowledge.',
    detailedDescription:
      "Lapis Lazuli is one of the most sought after stones in use since man's history began. Its deep celestial blue remains the symbol of royalty and honor, gods and power, spirit and vision. It is a universal symbol of wisdom and truth. Lapis quickly releases stress, bringing deep peace. It possesses enormous serenity and is the key to spiritual attainment.",
    zodiac: 'Sagittarius, Libra',
    element: 'Water',
    braceletUse: [
      'Wear during studies or exams',
      'Meditate with for spiritual insight',
      'Keep at workplace for focus',
      'Cleanse with soft cloth'
    ],
    cleanse: 'Cleanse with a soft dry cloth — avoid water and salt'
  },
  {
    slug: 'Carnelian',
    name: 'Carnelian',
    description:
      'Stone of motivation and courage. Boosts confidence, creativity, and vitality.',
    detailedDescription:
      'Carnelian is a stone of motivation, endurance, leadership and courage. It has the ability to cleanse other stones, is powerful for manifestation and making things happen. Carnelian stimulates creativity, confidence and power. It gives courage, promotes positive life choices, dispels apathy and motivates for success.',
    zodiac: 'Virgo, Leo, Cancer',
    element: 'Fire',
    braceletUse: [
      'Wear for energy boost',
      'Keep near workspace for creativity',
      'Hold during public speaking',
      'Cleanse under running water'
    ],
    cleanse: 'Cleanse under running water'
  },
  {
    slug: 'Red Jasper',
    name: 'Red Jasper',
    description:
      'Stone of endurance and strength. Provides grounding energy and emotional stability.',
    detailedDescription:
      'Red Jasper is gently stimulating and is an extremely protective stone. It rectifies unjust situations and grounds energy. Red Jasper brings problems to light and provides insights into difficult situations. It is an excellent "worry bead", calming the emotions when played with. It aids in dream recall and provides protection.',
    zodiac: 'Aries, Scorpio',
    element: 'Earth',
    braceletUse: [
      'Carry for grounding',
      'Wear during physical activities',
      'Place at home entrance for protection',
      'Cleanse in earth or salt'
    ],
    cleanse: 'Cleanse in earth or dry salt'
  },
  {
    slug: 'Howlite',
    name: 'Howlite',
    description:
      'Stone of calmness and patience. Reduces stress, anxiety, and promotes peaceful sleep.',
    detailedDescription:
      'Howlite is an extremely calming stone. It is an excellent antidote to insomnia due to an overactive mind. It aids in the formulation of ambitions, both spiritual and material, and aids in achieving them. Howlite strengthens memory and stimulates desire for knowledge. It teaches patience and helps to eliminate rage, pain and stress.',
    zodiac: 'Gemini',
    element: 'Air',
    braceletUse: [
      'Place under pillow for sleep',
      'Meditate with to calm mind',
      'Wear during stressful times',
      'Cleanse with sage smoke'
    ],
    cleanse: 'Cleanse with sage smoke — Howlite is porous, keep it out of water'
  },
  {
    slug: 'Selenite',
    name: 'Selenite',
    description:
      'Stone of purity and clarity. Cleanses energy, promotes peace, and enhances spiritual connection.',
    detailedDescription:
      'Selenite has a very fine vibration and brings clarity of mind, opening the crown and higher crown chakras and accessing angelic consciousness and higher guidance. It is a calm stone that instills deep peace and is excellent for meditation or spiritual work. Selenite is a crystallized form of Gypsum, which is used for good luck and protection.',
    zodiac: 'Taurus',
    element: 'Air',
    braceletUse: [
      'Use to cleanse other crystals',
      'Place in home for peaceful energy',
      'Meditate with for spiritual insight',
      'Never cleanse with water'
    ],
    cleanse: 'Never cleanse with water — Selenite dissolves. Use smoke or moonlight'
  },
  {
    slug: 'Pyrite',
    name: 'Pyrite',
    description:
      'Stone of abundance and willpower. Attracts wealth, shields from negative energy.',
    detailedDescription:
      'Pyrite is a very protective stone, shielding the user from negative energy of all kinds. It blocks energy leaks and mends auric tears. Pyrite stimulates the intellect and enhances memory, helping to recall relevant information when needed. It is known as the "Stone of Luck" and helps to attract abundance, wealth and prosperity.',
    zodiac: 'Leo',
    element: 'Earth & Fire',
    braceletUse: [
      'Keep in workspace for success',
      'Carry in pocket for protection',
      'Place near front door',
      'Cleanse with smoke, not water'
    ],
    cleanse: 'Cleanse with smoke, not water — Pyrite rusts'
  },
  {
    slug: 'Moonstone',
    name: 'Rainbow Moonstone',
    description:
      'Stone of new beginnings and intuition. Enhances emotional balance and feminine energy.',
    detailedDescription:
      'Moonstone is a stone of inner growth and strength. It soothes emotional instability and stress, and stabilizes the emotions, providing calmness. Moonstone enhances intuition, promotes inspiration, success and good fortune in love and business matters. It is strongly connected to the moon and to intuition, making it excellent for meditation and spiritual work.',
    zodiac: 'Cancer, Libra, Scorpio',
    element: 'Water',
    braceletUse: [
      'Wear during full moon rituals',
      'Meditate with for intuition',
      'Keep under pillow for dreams',
      'Cleanse under moonlight only'
    ],
    cleanse: 'Cleanse under moonlight only'
  },
  {
    slug: 'Labradorite',
    name: 'Labradorite',
    description:
      'Stone of transformation and magic. Awakens psychic abilities and protects the aura.',
    detailedDescription:
      'Labradorite is a stone of transformation and magic. It is a useful companion through change, imparting strength and perseverance. It balances and protects the aura, raises consciousness and grounds spiritual energies. Labradorite treats disorders of the eyes and brain, stimulates mental acuity, and relieves anxiety and stress.',
    zodiac: 'Leo, Scorpio, Sagittarius',
    element: 'Water',
    braceletUse: [
      'Wear for psychic protection',
      'Meditate with for spiritual insight',
      'Keep during energy work',
      'Cleanse with moonlight'
    ],
    cleanse: 'Cleanse with moonlight'
  }
];

// Safe for every stone, including the ones water damages.
const DEFAULT_CLEANSE = 'Cleanse with moonlight or incense smoke';
const DEFAULT_BRACELET_USE = [
  'Wear on the left wrist to receive energy',
  'Set an intention when you put it on',
  'Take it off before bathing or swimming'
];

const fromSheet = new Map(catalogue.map((entry) => [entry.slug, entry]));
const hasLore = new Set(lore.map((stone) => stone.slug));

export const crystals = [
  ...lore.map((stone) => ({ ...stone, ...fromSheet.get(stone.slug) })),
  ...catalogue.filter((entry) => !hasLore.has(entry.slug))
];

// --- the forms ------------------------------------------------------------
// `idBase` reserves a block of 100 ids per form.

export const forms = [
  {
    id: 'bracelets',
    label: 'Bracelets',
    icon: '📿',
    idBase: 0,
    heading: 'Healing Crystal Bracelets',
    blurb:
      'Authentic crystal bracelets handcrafted with natural gemstones. Each bracelet is cleansed and energized before shipping.',
    noun: 'Bracelet',
    summary: (c) =>
      `8mm polished ${c.name} beads on a durable stretch cord, sized to fit most wrists.`,
    howToUse: null // bracelets use each stone's own instructions
  },
  {
    id: 'tumbles',
    label: 'Tumbles',
    icon: '🪨',
    idBase: 100,
    heading: 'Tumbled Pocket Stones',
    blurb:
      'Smooth, hand-polished pocket stones. The easiest way to carry a crystal with you — ideal for grids, pouches, and gifting.',
    noun: 'Tumbled Stone',
    priceNote: 'per stone',
    summary: (c) =>
      `A palm-sized tumbled ${c.name}, polished on all sides. Sold singly; each stone is unique.`,
    howToUse: [
      'Carry in a pocket or bag through the day',
      'Hold in the palm during meditation',
      'Place in a crystal grid or under your pillow'
    ]
  },
  {
    id: 'mala',
    label: 'Malas',
    icon: '🧿',
    idBase: 500,
    heading: 'Crystal Japa Malas',
    blurb: 'Strung gemstone malas for japa, mantra counting and meditation.',
    noun: 'Mala',
    summary: (c) => `A ${c.name} bead mala for japa and meditation.`,
    howToUse: [
      'Count one mantra per bead, turning back at the guru bead',
      'Wear around the neck or wrap around the wrist',
      'Store in a cloth pouch when not in use'
    ]
  },
  {
    id: 'spheres',
    label: 'Spheres',
    icon: '⚪',
    idBase: 300,
    heading: 'Crystal Spheres',
    blurb:
      'Perfectly round polished spheres that radiate energy evenly in every direction. Priced by weight — enquire for available sizes.',
    noun: 'Sphere',
    perKg: true,
    summary: (c) =>
      `A ${c.name} sphere polished to a mirror finish. The price depends on the weight of the piece.`,
    howToUse: [
      'Place at the centre of a room to spread energy evenly',
      'Gaze into it during meditation or scrying',
      'Set in sunlight or moonlight to recharge'
    ]
  },
  {
    id: 'silver',
    label: 'Silver Jewellery',
    icon: '💍',
    idBase: 400,
    heading: 'Silver Pendants & Rings',
    blurb: 'Polished crystals set in silver. Choose a pendant or a ring.',
    noun: 'Silver Pendant / Ring',
    options: ['Pendant', 'Ring'],
    summary: (c) => `A polished ${c.name} set in silver, as a pendant or a ring.`,
    howToUse: [
      'Wear daily so the stone stays close to you',
      'Remove before swimming or bathing',
      'Polish the silver with a soft dry cloth'
    ]
  },
  {
    id: 'wands',
    label: 'Wands',
    icon: '🔮',
    idBase: 200,
    heading: 'Crystal Points & Wands',
    blurb:
      'Six-sided polished points that focus and direct energy. Used in healing work, reiki, and as a centrepiece for an altar.',
    noun: 'Wand',
    summary: (c) =>
      `A hand-polished ${c.name} point, roughly 7–10cm tall, with a flat base so it stands unaided.`,
    howToUse: [
      'Point outward to draw energy away, inward to draw it in',
      'Sweep slowly over the body during energy work',
      'Stand on an altar or desk as a focal point'
    ]
  }
];

const rupees = (n) => `₹${n.toLocaleString('en-IN')}`;

function buildProduct(crystal, form, index) {
  const price = crystal.prices[form.id] ?? null;
  return {
    id: form.idBase + index + 1,
    slug: crystal.slug,
    formId: form.id,
    formLabel: form.label,
    name: `${crystal.name} ${form.noun}`,
    crystalName: crystal.name,
    description: crystal.description ?? `${crystal.benefits.slice(0, 2).join('. ')}.`,
    detailedDescription: crystal.detailedDescription,
    formSummary: form.summary(crystal),
    image: `/images/crystals/${form.id}/${crystal.slug}.webp`,
    priceRange: price
      ? `${rupees(price)}${form.perKg ? ' / kg' : ''}`
      : 'Price on request',
    priceNote: price ? form.priceNote : undefined,
    // Per-kg and unpriced pieces are quoted individually, not added to the cart.
    canBuy: Boolean(price) && !form.perKg,
    options: form.options,
    tags: crystal.theme.split(' + '),
    benefits: crystal.benefits,
    chakra: crystal.chakra,
    origin: crystal.origin,
    zodiac: crystal.zodiac,
    element: crystal.element,
    howToUse: form.howToUse
      ? [...form.howToUse, crystal.cleanse ?? DEFAULT_CLEANSE]
      : crystal.braceletUse ?? [...DEFAULT_BRACELET_USE, DEFAULT_CLEANSE]
  };
}

const isListed = (crystal, form) =>
  Boolean(crystal.prices[form.id]) || Boolean(onRequest[form.id]?.includes(crystal.slug));

/** Every category, each with its products — what the Products page renders. */
export const categories = forms.map((form) => ({
  ...form,
  // The index is taken before filtering, so an id never shifts when the sheet
  // starts or stops offering a stone.
  products: crystals
    .map((crystal, i) => (isListed(crystal, form) ? buildProduct(crystal, form, i) : null))
    .filter(Boolean)
    .sort((a, b) => a.crystalName.localeCompare(b.crystalName))
}));

/** Flat list across all categories — what ProductDetail looks up by id. */
export const allProducts = categories.flatMap((category) => category.products);

export const getProductById = (id) =>
  allProducts.find((product) => product.id === Number(id));

/** The same stone in its other forms, for cross-selling on a detail page. */
export const getRelatedForms = (product) =>
  allProducts.filter(
    (p) => p.slug === product.slug && p.formId !== product.formId
  );

/** What goes into the cart. `option` is the Pendant/Ring choice, where there is one. */
export const toCartItem = (product, option) => ({
  id: product.id,
  name: option
    ? `${product.crystalName} Silver ${option}`
    : product.name,
  priceRange: product.priceRange,
  image: product.image,
  type: option ? `crystal-${option.toLowerCase()}` : 'crystal'
});

/** Non-crystal ranges, listed as cards rather than a product grid. */
export const otherProducts = [
  {
    id: 'yantras',
    icon: '🔯',
    title: 'Sacred Yantras',
    description:
      'Powerful geometric designs representing divine energies. Handcrafted with precision following ancient Vedic traditions.',
    items: [
      'Sri Yantra',
      'Kuber Yantra',
      'Navagraha Yantra',
      'Mahamrityunjaya Yantra',
      'Durga Yantra',
      'Custom Yantras'
    ],
    priceRange: '₹399 - ₹4,999'
  },
  {
    id: 'rudrakshas',
    icon: '📿',
    title: 'Authentic Rudrakshas',
    description:
      'Genuine Rudrakshas from Nepal and India, tested for authenticity. Sacred beads blessed by Lord Shiva for spiritual growth.',
    items: [
      '1 Mukhi to 21 Mukhi',
      'Rudraksha Malas',
      'Rudraksha Bracelets',
      'Gauri Shankar Rudraksha',
      'Ganesh Rudraksha',
      'Lab Certified'
    ],
    priceRange: '₹299 - ₹25,000'
  }
];
