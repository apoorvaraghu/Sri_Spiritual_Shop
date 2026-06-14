import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import '../styles/ProductDetail.css';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);

  const crystalData = [
    {
      id: 1,
      name: 'Clear Quartz Bracelet',
      description: 'Master healer, amplifies energy and thought. Enhances clarity and spiritual awareness.',
      detailedDescription: 'Clear Quartz is known as the "Master Healer" and is one of the most powerful healing and energy amplifying crystals on the planet. It absorbs, stores, releases, and regulates energy and has the ability to dissolve karmic seeds. Clear Quartz is excellent for amplifying the energies of other stones or to amplify your intentions. It enhances spiritual awareness and attunes you to your spiritual purpose.',
      image: '/images/crystals/Clear Quartz.png',
      priceRange: '₹499 - ₹1,299',
      benefits: ['Master Healer', 'Amplifies Energy', 'Mental Clarity'],
      chakra: 'Crown Chakra',
      zodiac: 'All Zodiac Signs',
      element: 'All Elements',
      properties: [
        'Enhances psychic abilities',
        'Aids concentration and memory',
        'Harmonizes all chakras',
        'Stimulates immune system',
        'Brings body into balance'
      ],
      howToUse: [
        'Wear on left wrist to receive energy',
        'Cleanse regularly under running water',
        'Charge under moonlight or sunlight',
        'Set intentions while wearing'
      ]
    },
    {
      id: 2,
      name: 'Amethyst Bracelet',
      description: 'Promotes calmness, clarity, and spiritual growth. Excellent for meditation and stress relief.',
      detailedDescription: 'Amethyst is a natural tranquilizer, it relieves stress and strain, soothes irritability, balances mood swings, dispels anger, rage, fear and anxiety. Alleviates sadness and grief, and dissolves negativity. Amethyst activates spiritual awareness, opens intuition and enhances psychic abilities. It has strong healing and cleansing powers.',
      image: '/images/crystals/Amethyst.png',
      priceRange: '₹699 - ₹1,899',
      benefits: ['Stress Relief', 'Spiritual Growth', 'Better Sleep'],
      chakra: 'Third Eye & Crown Chakra',
      zodiac: 'Pisces, Virgo, Aquarius, Capricorn',
      element: 'Air & Water',
      properties: [
        'Protects against psychic attacks',
        'Enhances meditation',
        'Assists in overcoming addictions',
        'Improves decision making',
        'Promotes emotional centering'
      ],
      howToUse: [
        'Place under pillow for better sleep',
        'Meditate with it for spiritual insight',
        'Wear during stressful situations',
        'Cleanse monthly under moonlight'
      ]
    },
    {
      id: 3,
      name: 'Rose Quartz Bracelet',
      description: 'Stone of unconditional love. Opens the heart chakra and promotes self-love and compassion.',
      detailedDescription: 'Rose Quartz is the stone of universal love. It restores trust and harmony in relationships, encouraging unconditional love. Rose Quartz purifies and opens the heart at all levels to promote love, self-love, friendship, deep inner healing and feelings of peace. Calming and reassuring, it helps to comfort in times of grief.',
      image: '/images/crystals/Rose Quartz.png',
      priceRange: '₹599 - ₹1,499',
      benefits: ['Love & Compassion', 'Emotional Healing', 'Heart Chakra'],
      chakra: 'Heart Chakra',
      zodiac: 'Taurus, Libra',
      element: 'Water & Earth',
      properties: [
        'Attracts new love and romance',
        'Strengthens existing relationships',
        'Promotes self-love and acceptance',
        'Releases emotional wounds',
        'Brings inner peace'
      ],
      howToUse: [
        'Wear on left wrist near heart',
        'Keep in bedroom for love energy',
        'Hold during self-love affirmations',
        'Cleanse with rose water'
      ]
    },
    {
      id: 4,
      name: 'Citrine Bracelet',
      description: 'Merchant\'s stone. Attracts wealth, prosperity, and success. Brings joy and positive energy.',
      detailedDescription: 'Citrine is known as the "Merchant\'s Stone" because it is said to help acquire and maintain wealth. It is a powerful manifestation crystal, helping you to achieve your goals and bring your desires to fruition. Citrine energizes every level of life. It cleanses the chakras and opens the intuition. It attracts wealth, prosperity and success.',
      image: '/images/crystals/Citrine.png',
      priceRange: '₹799 - ₹2,199',
      benefits: ['Wealth & Prosperity', 'Success', 'Positive Energy'],
      chakra: 'Solar Plexus Chakra',
      zodiac: 'Gemini, Aries, Libra, Leo',
      element: 'Fire',
      properties: [
        'Attracts abundance and prosperity',
        'Increases self-confidence',
        'Promotes motivation and creativity',
        'Releases negative traits',
        'Brings joy and optimism'
      ],
      howToUse: [
        'Keep in wallet or cash register',
        'Place in wealth corner of home',
        'Wear during business meetings',
        'Does not require cleansing'
      ]
    },
    {
      id: 5,
      name: 'Lapis Lazuli Bracelet',
      description: 'Stone of wisdom and truth. Enhances intellectual ability and stimulates desire for knowledge.',
      detailedDescription: 'Lapis Lazuli is one of the most sought after stones in use since man\'s history began. Its deep celestial blue remains the symbol of royalty and honor, gods and power, spirit and vision. It is a universal symbol of wisdom and truth. Lapis quickly releases stress, bringing deep peace. It possesses enormous serenity and is the key to spiritual attainment.',
      image: '/images/crystals/Lapis Lazuli.png',
      priceRange: '₹899 - ₹2,499',
      benefits: ['Wisdom', 'Truth', 'Communication'],
      chakra: 'Throat & Third Eye Chakra',
      zodiac: 'Sagittarius, Libra',
      element: 'Water',
      properties: [
        'Enhances intellectual abilities',
        'Stimulates desire for knowledge',
        'Aids in process of learning',
        'Encourages self-awareness',
        'Promotes clear communication'
      ],
      howToUse: [
        'Wear during studies or exams',
        'Meditate with for spiritual insight',
        'Keep at workplace for focus',
        'Cleanse with soft cloth'
      ]
    },
    {
      id: 6,
      name: 'Carnelian Bracelet',
      description: 'Stone of motivation and courage. Boosts confidence, creativity, and vitality.',
      detailedDescription: 'Carnelian is a stone of motivation, endurance, leadership and courage. It has the ability to cleanse other stones, is powerful for manifestation and making things happen. Carnelian stimulates creativity, confidence and power. It gives courage, promotes positive life choices, dispels apathy and motivates for success.',
      image: '/images/crystals/Carnelian.png',
      priceRange: '₹649 - ₹1,599',
      benefits: ['Motivation', 'Creativity', 'Vitality'],
      chakra: 'Sacral Chakra',
      zodiac: 'Virgo, Leo, Cancer',
      element: 'Fire',
      properties: [
        'Boosts confidence and courage',
        'Stimulates creativity',
        'Increases motivation',
        'Removes fear of death',
        'Promotes positive life choices'
      ],
      howToUse: [
        'Wear for energy boost',
        'Keep near workspace for creativity',
        'Hold during public speaking',
        'Cleanse under running water'
      ]
    },
    {
      id: 7,
      name: 'Red Jasper Bracelet',
      description: 'Stone of endurance and strength. Provides grounding energy and emotional stability.',
      detailedDescription: 'Red Jasper is gently stimulating and is an extremely protective stone. It rectifies unjust situations and grounds energy. Red Jasper brings problems to light and provides insights into difficult situations. It is an excellent "worry bead", calming the emotions when played with. It aids in dream recall and provides protection.',
      image: '/images/crystals/Red Jasper.png',
      priceRange: '₹549 - ₹1,399',
      benefits: ['Strength', 'Endurance', 'Grounding'],
      chakra: 'Root Chakra',
      zodiac: 'Aries, Scorpio',
      element: 'Earth',
      properties: [
        'Provides grounding energy',
        'Enhances stamina and endurance',
        'Stimulates the Root Chakra',
        'Brings emotional stability',
        'Promotes courage and strength'
      ],
      howToUse: [
        'Carry for grounding',
        'Wear during physical activities',
        'Place at home entrance for protection',
        'Cleanse in earth or salt'
      ]
    },
    {
      id: 8,
      name: 'Howlite Bracelet',
      description: 'Stone of calmness and patience. Reduces stress, anxiety, and promotes peaceful sleep.',
      detailedDescription: 'Howlite is an extremely calming stone. It is an excellent antidote to insomnia due to an overactive mind. It aids in the formulation of ambitions, both spiritual and material, and aids in achieving them. Howlite strengthens memory and stimulates desire for knowledge. It teaches patience and helps to eliminate rage, pain and stress.',
      image: '/images/crystals/Howlite.png',
      priceRange: '₹499 - ₹1,199',
      benefits: ['Calming', 'Patience', 'Better Sleep'],
      chakra: 'Crown Chakra',
      zodiac: 'Gemini',
      element: 'Air',
      properties: [
        'Calms overactive mind',
        'Reduces stress and anxiety',
        'Aids in peaceful sleep',
        'Teaches patience',
        'Eliminates rage and anger'
      ],
      howToUse: [
        'Place under pillow for sleep',
        'Meditate with to calm mind',
        'Wear during stressful times',
        'Cleanse with sage smoke'
      ]
    },
    {
      id: 9,
      name: 'Selenite Bracelet',
      description: 'Stone of purity and clarity. Cleanses energy, promotes peace, and enhances spiritual connection.',
      detailedDescription: 'Selenite has a very fine vibration and brings clarity of mind, opening the crown and higher crown chakras and accessing angelic consciousness and higher guidance. It is a calm stone that instills deep peace and is excellent for meditation or spiritual work. Selenite is a crystallized form of Gypsum, which is used for good luck and protection.',
      image: '/images/crystals/Selenite.png',
      priceRange: '₹699 - ₹1,799',
      benefits: ['Cleansing', 'Peace', 'Spiritual Growth'],
      chakra: 'Crown Chakra',
      zodiac: 'Taurus',
      element: 'Air',
      properties: [
        'Cleanses and charges other crystals',
        'Clears energy blockages',
        'Enhances spiritual connection',
        'Promotes mental clarity',
        'Brings deep peace'
      ],
      howToUse: [
        'Use to cleanse other crystals',
        'Place in home for peaceful energy',
        'Meditate with for spiritual insight',
        'Never cleanse with water'
      ]
    },
    {
      id: 10,
      name: 'Pyrite Bracelet',
      description: 'Stone of abundance and willpower. Attracts wealth, shields from negative energy.',
      detailedDescription: 'Pyrite is a very protective stone, shielding the user from negative energy of all kinds. It blocks energy leaks and mends auric tears. Pyrite stimulates the intellect and enhances memory, helping to recall relevant information when needed. It is known as the "Stone of Luck" and helps to attract abundance, wealth and prosperity.',
      image: '/images/crystals/Pyrite.png',
      priceRange: '₹749 - ₹1,899',
      benefits: ['Abundance', 'Protection', 'Willpower'],
      chakra: 'Solar Plexus Chakra',
      zodiac: 'Leo',
      element: 'Earth & Fire',
      properties: [
        'Attracts wealth and abundance',
        'Shields from negative energy',
        'Boosts confidence and willpower',
        'Enhances memory and intellect',
        'Promotes leadership qualities'
      ],
      howToUse: [
        'Keep in workspace for success',
        'Carry in pocket for protection',
        'Place near front door',
        'Cleanse with smoke, not water'
      ]
    },
    {
      id: 11,
      name: 'Moonstone Bracelet',
      description: 'Stone of new beginnings and intuition. Enhances emotional balance and feminine energy.',
      detailedDescription: 'Moonstone is a stone of inner growth and strength. It soothes emotional instability and stress, and stabilizes the emotions, providing calmness. Moonstone enhances intuition, promotes inspiration, success and good fortune in love and business matters. It is strongly connected to the moon and to intuition, making it excellent for meditation and spiritual work.',
      image: '/images/crystals/Moonstone.png',
      priceRange: '₹799 - ₹2,099',
      benefits: ['Intuition', 'Emotional Balance', 'New Beginnings'],
      chakra: 'Crown & Third Eye Chakra',
      zodiac: 'Cancer, Libra, Scorpio',
      element: 'Water',
      properties: [
        'Enhances intuition and psychic abilities',
        'Promotes emotional healing',
        'Balances hormones and cycles',
        'Aids in new beginnings',
        'Strengthens feminine energy'
      ],
      howToUse: [
        'Wear during full moon rituals',
        'Meditate with for intuition',
        'Keep under pillow for dreams',
        'Cleanse under moonlight only'
      ]
    },
    {
      id: 12,
      name: 'Labradorite Bracelet',
      description: 'Stone of transformation and magic. Awakens psychic abilities and protects the aura.',
      detailedDescription: 'Labradorite is a stone of transformation and magic. It is a useful companion through change, imparting strength and perseverance. It balances and protects the aura, raises consciousness and grounds spiritual energies. Labradorite treats disorders of the eyes and brain, stimulates mental acuity, and relieves anxiety and stress.',
      image: '/images/crystals/Labradorite.png',
      priceRange: '₹899 - ₹2,299',
      benefits: ['Transformation', 'Psychic Protection', 'Inner Magic'],
      chakra: 'Third Eye, Crown & Throat Chakra',
      zodiac: 'Leo, Scorpio, Sagittarius',
      element: 'Water',
      properties: [
        'Awakens mystical abilities',
        'Protects aura from energy leaks',
        'Enhances psychic abilities',
        'Promotes transformation',
        'Strengthens intuition'
      ],
      howToUse: [
        'Wear for psychic protection',
        'Meditate with for spiritual insight',
        'Keep during energy work',
        'Cleanse with moonlight'
      ]
    }
  ];

  useEffect(() => {
    const foundProduct = crystalData.find(p => p.id === parseInt(id));
    setProduct(foundProduct);
    window.scrollTo(0, 0);
  }, [id]);

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      priceRange: product.priceRange,
      image: product.image,
      type: 'crystal'
    });
    alert(`${product.name} added to cart!`);
  };

  if (!product) {
    return (
      <section className="product-detail-section">
        <div className="container">
          <p>Loading...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="product-detail-section">
      <div className="container">
        <button className="back-button" onClick={() => navigate('/')}>
          ← Back to Products
        </button>

        <div className="product-detail-grid">
          <div className="product-image-section">
            <img src={product.image} alt={product.name} className="product-detail-image" />
          </div>

          <div className="product-info-section">
            <h1 className="product-detail-title">{product.name}</h1>
            <p className="product-detail-price">{product.priceRange}</p>
            
            <p className="product-short-description">{product.description}</p>

            <div className="product-benefits-tags">
              {product.benefits.map((benefit, index) => (
                <span key={index} className="benefit-tag-large">{benefit}</span>
              ))}
            </div>

            <button className="add-to-cart-btn-large" onClick={handleAddToCart}>
              🛒 Add to Cart
            </button>

            <div className="product-meta">
              <div className="meta-item">
                <strong>Chakra:</strong> {product.chakra}
              </div>
              <div className="meta-item">
                <strong>Zodiac:</strong> {product.zodiac}
              </div>
              <div className="meta-item">
                <strong>Element:</strong> {product.element}
              </div>
            </div>
          </div>
        </div>

        <div className="product-detailed-info">
          <div className="info-section">
            <h2>About This Crystal</h2>
            <p>{product.detailedDescription}</p>
          </div>

          <div className="info-section">
            <h2>Healing Properties</h2>
            <ul className="properties-list">
              {product.properties.map((prop, index) => (
                <li key={index}>{prop}</li>
              ))}
            </ul>
          </div>

          <div className="info-section">
            <h2>How to Use</h2>
            <ul className="properties-list">
              {product.howToUse.map((use, index) => (
                <li key={index}>{use}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductDetail;
