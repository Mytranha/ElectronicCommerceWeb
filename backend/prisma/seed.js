import crypto from 'node:crypto';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const initialProducts = [
  // --- TRADITIONAL CERAMICS (8 sản phẩm) ---
  {
    id: 'SP01',
    name: 'Chu Dau 24K Gold Ceramic Vase',
    category: 'Traditional Ceramics',
    tag: 'Ceramics',
    village: 'Chu Dau, Hai Duong',
    artisan: 'Master Artisan Tran Do',
    ocop: 5,
    price: 3450000,
    image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
    featured: 1,
    desc: 'Exquisite spiritual Chu Dau ceramic masterpiece adorned with 24K pure gold leaf.'
  },
  {
    id: 'SP02',
    name: 'Bat Trang Purple Clay Tea Set with Bronze Trim',
    category: 'Traditional Ceramics',
    tag: 'Ceramics',
    village: 'Bat Trang, Hanoi',
    artisan: 'Artisan Vuong Manh Tuan',
    ocop: 5,
    price: 1850000,
    image: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80',
    featured: 2,
    desc: 'Crafted from authentic purple clay offering exceptional heat retention and tea aroma preservation.'
  },
  {
    id: 'SP09',
    name: 'Bat Trang Red River Alluvial Clay Tea Set',
    category: 'Traditional Ceramics',
    tag: 'Ceramics',
    village: 'Bat Trang, Hanoi',
    artisan: 'Artisan Tran Van Hung',
    ocop: 4,
    price: 1450000,
    image: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=800&q=80',
    featured: 9,
    desc: 'Filtered from Red River alluvial clay creating a rustic, highly durable texture.'
  },
  {
    id: 'SP21',
    name: 'Bat Trang Imperial Glaze Dragon Teapot',
    category: 'Traditional Ceramics',
    tag: 'Ceramics',
    village: 'Bat Trang, Hanoi',
    artisan: 'Master Nguyen Van Thang',
    ocop: 5,
    price: 2500000,
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    featured: 21,
    desc: 'Hand-carved imperial dragon motifs glazed with ancient royal turquoise formulas.'
  },
  {
    id: 'SP22',
    name: 'Phu Lang Rustic Terracotta Decorative Jar',
    category: 'Traditional Ceramics',
    tag: 'Ceramics',
    village: 'Phu Lang, Bac Ninh',
    artisan: 'Artisan Le Van Vang',
    ocop: 4,
    price: 1150000,
    image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
    featured: 22,
    desc: 'Wood-fired unglazed terracotta showing natural volcanic mineral patinas.'
  },
  {
    id: 'SP23',
    name: 'Chu Dau Lotus-Shaped Incense Burner',
    category: 'Traditional Ceramics',
    tag: 'Ceramics',
    village: 'Chu Dau, Hai Duong',
    artisan: 'Artisan Pham Thi Mai',
    ocop: 5,
    price: 2900000,
    image: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80',
    featured: 23,
    desc: 'Intricate lotus flower petals designed for meditative incense rituals.'
  },
  {
    id: 'SP24',
    name: 'Bat Trang Celadon Glaze Flower Vase',
    category: 'Traditional Ceramics',
    tag: 'Ceramics',
    village: 'Bat Trang, Hanoi',
    artisan: 'Master Vu Duc Thang',
    ocop: 5,
    price: 3100000,
    image: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=800&q=80',
    featured: 24,
    desc: 'Translucent jade-green celadon glaze reflecting 15th-century royal aesthetics.'
  },
  {
    id: 'SP25',
    name: 'Bien Hoa Fine Art Ceramic Plate',
    category: 'Traditional Ceramics',
    tag: 'Ceramics',
    village: 'Bien Hoa, Dong Nai',
    artisan: 'Dong Nai Fine Arts Guild',
    ocop: 4,
    price: 1350000,
    image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
    featured: 25,
    desc: 'Unique multi-layered metallic mineral glaze perfected in Southern Vietnam.'
  },

  // --- SILK & LACQUER (10 sản phẩm) ---
  {
    id: 'SP03',
    name: 'Van Phuc Lotus Silk Scarf',
    category: 'Silk & Lacquer',
    tag: 'Silk',
    village: 'Van Phuc, Ha Dong',
    artisan: 'Artisan Nguyen Thi Tam',
    ocop: 4,
    price: 980000,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
    featured: 3,
    desc: 'Woven from 100% natural raw silk following traditional Hanoi heritage techniques.'
  },
  {
    id: 'SP04',
    name: 'Ha Thai Mother-of-Pearl Lacquer Tea Box',
    category: 'Silk & Lacquer',
    tag: 'Lacquer',
    village: 'Ha Thai, Hanoi',
    artisan: 'Artisan Vu Huy Men',
    ocop: 5,
    price: 2150000,
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
    featured: 4,
    desc: 'Passed through 15 meticulous lacquer grinding stages inlaid with natural freshwater seashells.'
  },
  {
    id: 'SP06',
    name: 'Dong Ho Folk Painting - Wealth & Prosperity',
    category: 'Silk & Lacquer',
    tag: 'Art',
    village: 'Song Ho, Bac Ninh',
    artisan: 'Master Nguyen Dang Che',
    ocop: 4,
    price: 1450000,
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
    featured: 6,
    desc: 'Printed with natural mineral colors and oyster shell powder on handmade Do paper.'
  },
  {
    id: 'SP11',
    name: 'Ma Chau Natural Raw Silk Fabric',
    category: 'Silk & Lacquer',
    tag: 'Silk',
    village: 'Duy Xuyen, Quang Nam',
    artisan: 'Ma Chau Silk Cooperative',
    ocop: 5,
    price: 1650000,
    image: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=800&q=80',
    featured: 11,
    desc: 'Handmade lustrous soft silk embodying the rustic soul of Quang Nam.'
  },
  {
    id: 'SP13',
    name: 'Hue Poem Conical Hat with Embroidered Lotus',
    category: 'Silk & Lacquer',
    tag: 'Craft',
    village: 'Vy Da, Thua Thien Hue',
    artisan: 'Artisan Ton Nu Thi Hang',
    ocop: 4,
    price: 320000,
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
    featured: 13,
    desc: 'Double-layered poetic conical hat embedded with Hue verses and hand-embroidered lotus.'
  },
  {
    id: 'SP15',
    name: 'Phu Vinh Phoenix Bamboo Woven Tote Bag',
    category: 'Silk & Lacquer',
    tag: 'Craft',
    village: 'Phu Vinh, Hanoi',
    artisan: 'Artisan Nguyen Van Su',
    ocop: 4,
    price: 750000,
    image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
    featured: 15,
    desc: 'Hand-woven from natural treated bamboo with modern sustainable fashion styling.'
  },
  {
    id: 'SP19',
    name: 'Van Dinh Traditional Ink Wash Paper Fan',
    category: 'Silk & Lacquer',
    tag: 'Craft',
    village: 'Van Dinh, Hanoi',
    artisan: 'Artisan Le Van Duc',
    ocop: 4,
    price: 190000,
    image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80',
    featured: 19,
    desc: 'Handmade paper fan hand-painted with traditional Chinese ink landscape calligraphy.'
  },
  {
    id: 'SP26',
    name: 'Ha Thai Gold Leaf Lacquer Serving Tray',
    category: 'Silk & Lacquer',
    tag: 'Lacquer',
    village: 'Ha Thai, Hanoi',
    artisan: 'Artisan Hoang Thi Mai',
    ocop: 5,
    price: 1550000,
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
    featured: 26,
    desc: 'Lacquered wooden tray gilded with authentic golden leaf accents.'
  },
  {
    id: 'SP27',
    name: 'Van Phuc Royal Brocade Silk Scarf',
    category: 'Silk & Lacquer',
    tag: 'Silk',
    village: 'Van Phuc, Ha Dong',
    artisan: 'Master Le Van Thinh',
    ocop: 5,
    price: 1450000,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
    featured: 27,
    desc: 'Heavy jacquard brocade silk featuring traditional royal phoenix patterns.'
  },
  {
    id: 'SP28',
    name: 'Dong Ho Folk Painting - Rat Wedding',
    category: 'Silk & Lacquer',
    tag: 'Art',
    village: 'Song Ho, Bac Ninh',
    artisan: 'Artisan Nguyen Huu Qua',
    ocop: 4,
    price: 1250000,
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
    featured: 28,
    desc: 'Classic satire folk painting printed on sparkling natural Do paper.'
  },

  // --- TEA & INCENSE (12 sản phẩm) ---
  {
    id: 'SP05',
    name: 'Ta Xua Ancient Shan Tuyet Tea',
    category: 'Tea & Incense',
    tag: 'Tea',
    village: 'Ta Xua, Son La',
    artisan: 'Northwest Ancient Tea Cooperative',
    ocop: 5,
    price: 1250000,
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    featured: 5,
    desc: 'Harvested from ancient tea trees over 200 years old at an altitude of 1,800m.'
  },
  {
    id: 'SP07',
    name: 'Quang Nam Natural Agarwood Scented Candles',
    category: 'Tea & Incense',
    tag: 'Incense',
    village: 'Tien Phuoc, Quang Nam',
    artisan: 'Tien Canh Agarwood Village',
    ocop: 5,
    price: 890000,
    image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80',
    featured: 7,
    desc: 'Extracted from pure natural agarwood essential oil combined with organic beeswax.'
  },
  {
    id: 'SP08',
    name: 'Cau Dat Organic Roasted Arabica Coffee',
    category: 'Tea & Incense',
    tag: 'Coffee',
    village: 'Cau Dat, Lam Dong',
    artisan: 'Cau Dat Agriculture Cooperative',
    ocop: 4,
    price: 650000,
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80',
    featured: 8,
    desc: '100% hand-picked ripe red Arabica beans grown at 1,650m altitude.'
  },
  {
    id: 'SP12',
    name: 'Premium Wild Agarwood Incense Chips',
    category: 'Tea & Incense',
    tag: 'Incense',
    village: 'Tien Phuoc, Quang Nam',
    artisan: 'Tien Xien Agarwood Guild',
    ocop: 5,
    price: 3200000,
    image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80',
    featured: 12,
    desc: 'Naturally aged wild agarwood releasing a soothing meditative aroma.'
  },
  {
    id: 'SP14',
    name: 'Ngoc Linh Ginseng Medicinal Wine',
    category: 'Tea & Incense',
    tag: 'Herb',
    village: 'Nam Tra My, Quang Nam',
    artisan: 'Central Highlands Herbal Cooperative',
    ocop: 5,
    price: 5500000,
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80',
    featured: 14,
    desc: 'Infused with rare, pristine Ngoc Linh mountain wild ginseng roots.'
  },
  {
    id: 'SP16',
    name: 'U Minh Ha Pure Wild Melaleuca Honey',
    category: 'Tea & Incense',
    tag: 'Honey',
    village: 'U Minh, Ca Mau',
    artisan: 'U Minh Beekeeping Guild',
    ocop: 5,
    price: 450000,
    image: 'https://images.unsplash.com/photo-1587049352847-4a222e784d38?auto=format&fit=crop&w=800&q=80',
    featured: 16,
    desc: 'Raw wildflower honey harvested directly from pristine U Minh cajeput forests.'
  },
  {
    id: 'SP17',
    name: 'ST25 Soc Trang World Best Rice',
    category: 'Tea & Incense',
    tag: 'Rice',
    village: 'My Xuyen, Soc Trang',
    artisan: 'Master Ho Quang Cua & Team',
    ocop: 5,
    price: 220000,
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
    featured: 17,
    desc: 'Award-winning fragrant rice yielding tender, pandan-scented grains.'
  },
  {
    id: 'SP18',
    name: 'Khanh Hoa Purified Edible Bird Nest',
    category: 'Tea & Incense',
    tag: 'Health',
    village: 'Nha Trang, Khanh Hoa',
    artisan: 'Khanh Hoa Nest Enterprise',
    ocop: 5,
    price: 2900000,
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    featured: 18,
    desc: 'Natural island swiftlet nests meticulously cleaned for superior nourishment.'
  },
  {
    id: 'SP20',
    name: 'Ha Tinh Cu Do Peanut Ginger Candy',
    category: 'Tea & Incense',
    tag: 'Snack',
    village: 'Cam Xuyen, Ha Tinit',
    artisan: 'Cam Xuyen Artisanal Sweets',
    ocop: 4,
    price: 95000,
    image: 'https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?auto=format&fit=crop&w=800&q=80',
    featured: 20,
    desc: 'Crispy peanut candy coated in sugarcane molasses and spicy ginger.'
  },
  {
    id: 'SP29',
    name: 'Thai Nguyen Royal Bud Green Tea',
    category: 'Tea & Incense',
    tag: 'Tea',
    village: 'Tan Cuong, Thai Nguyen',
    artisan: 'Master Vu Van Hieu',
    ocop: 5,
    price: 680000,
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    featured: 29,
    desc: 'Hand-roasted tender tea buds offering a lingering sweet aftertaste.'
  },
  {
    id: 'SP30',
    name: 'Dalat Dried Artichoke Herbal Tea',
    category: 'Tea & Incense',
    tag: 'Tea',
    village: 'Dalat, Lam Dong',
    artisan: 'Dalat Highland Herbs',
    ocop: 4,
    price: 350000,
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80',
    featured: 30,
    desc: 'Natural detoxifying herbal tea made from cool highland artichokes.'
  },
  {
    id: 'SP31',
    name: 'Hue Royal Lotus Tea',
    category: 'Tea & Incense',
    tag: 'Tea',
    village: 'Tinh Tam, Hue',
    artisan: 'Hue Royal Heritage Guild',
    ocop: 5,
    price: 1500000,
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    featured: 31,
    desc: 'Green tea scented overnight inside fresh West Lake royal lotus stamens.'
  },

  // --- GIFT BUNDLES (8 sản phẩm - Đã đầy đủ) ---
  {
    id: 'COMBO-01',
    name: 'Corporate Gift Set "Heritage Harmony" (Vase + Silk Scarf)',
    category: 'Gift Bundles',
    tag: 'Bundle',
    village: 'Chu Dau & Van Phuc',
    artisan: 'Master Collaboration',
    ocop: 5,
    price: 4200000,
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
    featured: 32,
    desc: 'Special Bundle Pricing: Save 230,000 VND compared to retail purchase, packed in a premium lacquer gift box.'
  },
  {
    id: 'COMBO-02',
    name: 'Imperial Tea Connoisseur Bundle (Purple Clay Set + Shan Tuyet Tea)',
    category: 'Gift Bundles',
    tag: 'Bundle',
    village: 'Bat Trang & Son La',
    artisan: 'Tea Master Guild',
    ocop: 5,
    price: 2950000,
    image: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80',
    featured: 33,
    desc: 'Bundle Pricing: Complete luxury tea pairing set with purple claypot and ancient mountain tea.'
  },
  {
    id: 'COMBO-03',
    name: 'Royal Lacquer & Silk Elegance Gift Box',
    category: 'Gift Bundles',
    tag: 'Bundle',
    village: 'Ha Thai & Ha Dong',
    artisan: 'Artisan Alliance',
    ocop: 5,
    price: 3100000,
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
    featured: 34,
    desc: 'Bundle Pricing: Mother-of-pearl lacquer tea box paired with pure lotus silk scarf.'
  },
  {
    id: 'COMBO-04',
    name: 'Highland Healing Wellness Hamper (Coffee + Honey + Ginseng)',
    category: 'Gift Bundles',
    tag: 'Bundle',
    village: 'Dalat & Quang Nam',
    artisan: 'Highland Co-op',
    ocop: 5,
    price: 6200000,
    image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80',
    featured: 35,
    desc: 'Bundle Pricing: Premium health rejuvenation package featuring organic coffee, honey, and ginseng.'
  },
  {
    id: 'COMBO-05',
    name: 'Traditional Art & Craft Celebration Kit',
    category: 'Gift Bundles',
    tag: 'Bundle',
    village: 'Bac Ninh & Hanoi',
    artisan: 'Master Guild',
    ocop: 4,
    price: 1850000,
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
    featured: 36,
    desc: 'Bundle Pricing: Dong Ho folk painting paired with handmade bamboo tote bag.'
  },
  {
    id: 'COMBO-06',
    name: 'Meditation & Incense Serenity Package',
    category: 'Gift Bundles',
    tag: 'Bundle',
    village: 'Quang Nam & Hue',
    artisan: 'Zen Guild',
    ocop: 5,
    price: 3800000,
    image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80',
    featured: 37,
    desc: 'Bundle Pricing: Agarwood candles and chips designed for deep spiritual meditation.'
  },
  {
    id: 'COMBO-07',
    name: 'Hanoi Autumn Culinary Gift Box (Rice + Tea + Sweets)',
    category: 'Gift Bundles',
    tag: 'Bundle',
    village: 'Soc Trang & Ha Tinh',
    artisan: 'Culinary Heritage',
    ocop: 5,
    price: 1550000,
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=800&q=80',
    featured: 38,
    desc: 'Bundle Pricing: ST25 world best rice paired with royal lotus tea and peanut candy.'
  },
  {
    id: 'COMBO-08',
    name: 'VIP Diplomatic Heritage Showcase Chest',
    category: 'Gift Bundles',
    tag: 'Bundle',
    village: 'Nationwide Artisans',
    artisan: 'V-CraftHub Master Curation',
    ocop: 5,
    price: 9500000,
    image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
    featured: 39,
    desc: 'Bundle Pricing: Ultimate collection featuring a gold vase, raw silk, and ancient tea in a custom chest.'
  }
];

// Deterministic stock levels so the demo shows in-stock, low-stock and sold-out states
const stockFor = (index) => {
  if (index === 13) return 0; // one sold-out item
  if (index % 9 === 4) return 3; // a few low-stock items
  return 12 + ((index * 7) % 30);
};

const sampleReviews = [
  { productId: 'SP01', name: 'Nguyen Thu Ha', phone: '0903123456', rating: 5, comment: 'The gold leaf detail is stunning. It arrived perfectly packed, not a single scratch.', verified: true },
  { productId: 'SP01', name: 'David Tran', phone: '0911222333', rating: 4, comment: 'Beautiful vase and a great gift for my parents. Delivery took 3 days.', verified: false },
  { productId: 'SP02', name: 'Le Van Phuc', phone: '0988777666', rating: 5, comment: 'The clay keeps the tea warm for a long time. Very authentic Bat Trang work.', verified: false },
  { productId: 'SP03', name: 'Pham Lan Anh', phone: '0903123456', rating: 5, comment: 'Soft, light and the lotus pattern is elegant. Bought two more for colleagues.', verified: true },
  { productId: 'SP05', name: 'Hoang Minh', phone: '0977000111', rating: 4, comment: 'Rich and smooth flavour. Packaging could be more premium for gifting.', verified: false },
];

const day = 24 * 60 * 60 * 1000;
const at = (daysAgo) => new Date(Date.now() - daysAgo * day);

function buildOrder({ code, name, phone, address, items, shippingMethod, shippingFee, paymentMethod, paymentStatus, status, daysAgo, companyName = null, taxCode = null, discountRate = 0, giftWrap = 'none', giftWrapFee = 0, giftMessage = null, giftFrom = null, claim = null }) {
  const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
  const discountAmount = Math.round(subtotal * discountRate);
  const taxable = subtotal - discountAmount + giftWrapFee;
  const vatAmount = Math.round(taxable * 0.08);
  const steps = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPING', 'DELIVERED'];
  const reached = status === 'CANCELLED' ? ['PENDING', 'CANCELLED'] : steps.slice(0, steps.indexOf(status) + 1);
  const history = reached.map((st, i) => ({ status: st, note: null, at: new Date(at(daysAgo).getTime() + i * 6 * 3600 * 1000).toISOString() }));
  return {
    orderCode: code, customerName: name, phone, address, companyName, taxCode,
    subtotal, vatAmount, shippingMethod, shippingFee, totalAmount: taxable + vatAmount + shippingFee,
    discountRate, discountAmount, giftWrap, giftWrapFee, giftMessage, giftFrom,
    ...(claim ? { claimStatus: 'REQUESTED', claimNote: claim, claimAt: at(daysAgo - 2) } : {}),
    paymentMethod, paymentStatus, status, historyJson: JSON.stringify(history),
    invoiceIssued: Boolean(taxCode), itemsJson: JSON.stringify(items), createdAt: at(daysAgo),
  };
}

const p = (id) => {
  const prod = initialProducts.find((x) => x.id === id);
  return { id: prod.id, name: prod.name, price: prod.price, category: prod.category, image: prod.image };
};

const sampleOrders = [
  buildOrder({ code: 'VCH-2026-8821', name: 'Nguyen Minh Quan', phone: '0903123456', address: '12 Le Loi, Ben Nghe Ward, District 1, Ho Chi Minh City', items: [{ ...p('SP01'), qty: 2 }, { ...p('SP03'), qty: 1 }], shippingMethod: 'vip_b2b', shippingFee: 0, paymentMethod: 'BANK_QR', paymentStatus: 'PAID', status: 'DELIVERED', daysAgo: 12, companyName: 'Asia International Trading Co., Ltd', taxCode: '0316889921', giftWrap: 'lacquer', giftWrapFee: 150000, giftMessage: 'Kính chúc Quý đối tác một năm mới An Khang Thịnh Vượng. Thank you for ten years of partnership.', giftFrom: 'Asia International Trading' }),
  buildOrder({ code: 'VCH-2026-4410', name: 'Tran Thi Mai', phone: '0911222333', address: '45 Nguyen Trai, Thanh Xuan, Hanoi', items: [{ ...p('SP02'), qty: 1 }], shippingMethod: 'standard', shippingFee: 45000, paymentMethod: 'COD', paymentStatus: 'PAID', status: 'DELIVERED', daysAgo: 6, claim: 'One of the six tea cups arrived with a crack along the rim. The outer box was dented on one corner.' }),
  buildOrder({ code: 'VCH-2026-5032', name: 'Le Van Phuc', phone: '0988777666', address: '7 Tran Phu, Hai Chau, Da Nang', items: [{ ...p('SP05'), qty: 2 }, { ...p('SP07'), qty: 1 }], shippingMethod: 'standard', shippingFee: 45000, paymentMethod: 'BANK_QR', paymentStatus: 'PAID', status: 'SHIPPING', daysAgo: 5 }),
  buildOrder({ code: 'VCH-2026-6178', name: 'Pham Lan Anh', phone: '0903123456', address: '88 Vo Van Tan, District 3, Ho Chi Minh City', items: [{ ...p('SP04'), qty: 1 }], shippingMethod: 'express', shippingFee: 95000, paymentMethod: 'COD', paymentStatus: 'UNPAID', status: 'PACKED', daysAgo: 3 }),
  buildOrder({ code: 'VCH-2026-7290', name: 'Hoang Minh', phone: '0977000111', address: '21 Hung Vuong, Hue City', items: [{ ...p('COMBO-07'), qty: 12 }], shippingMethod: 'vip_b2b', shippingFee: 0, paymentMethod: 'BANK_QR', paymentStatus: 'AWAITING_CONFIRMATION', status: 'PENDING', daysAgo: 1, companyName: 'Hue Heritage Travel JSC', taxCode: '3301234567', discountRate: 0.05, giftWrap: 'tet', giftWrapFee: 60000, giftMessage: 'Cảm ơn bạn đã đồng hành cùng Hue Heritage. Chúc mừng năm mới!', giftFrom: 'Hue Heritage Travel' }),
  buildOrder({ code: 'VCH-2026-3307', name: 'Vo Thanh Tam', phone: '0909555444', address: '3 Pasteur, District 1, Ho Chi Minh City', items: [{ ...p('SP06'), qty: 1 }], shippingMethod: 'standard', shippingFee: 45000, paymentMethod: 'COD', paymentStatus: 'UNPAID', status: 'CANCELLED', daysAgo: 7 }),
];

const CODES = { 'Traditional Ceramics': 'CE', 'Silk & Lacquer': 'SL', 'Tea & Incense': 'TI', 'Gift Bundles': 'GB' };
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
// Fixed serials for the demo order, so the verify page can be shown with a memorable code.
const FIXED_SERIALS = { 'VCH-2026-8821:SP01:1': 'VC-CE26-CHUDAU', 'VCH-2026-8821:SP01:2': 'VC-CE26-CHUDA2', 'VCH-2026-8821:SP03:1': 'VC-SL26-VANPHC' };

function seedSerial(orderCode, productId, unit, category) {
  const fixed = FIXED_SERIALS[`${orderCode}:${productId}:${unit}`];
  if (fixed) return fixed;
  const hash = crypto.createHash('sha256').update(`${orderCode}:${productId}:${unit}`).digest();
  const tail = [...hash.subarray(0, 6)].map((b) => ALPHABET[b % ALPHABET.length]).join('');
  return `VC-${CODES[category]}26-${tail}`;
}

function certificatesForSeed(order) {
  const items = JSON.parse(order.itemsJson);
  return items.flatMap((it) => {
    const prod = initialProducts.find((x) => x.id === it.id);
    return Array.from({ length: it.qty }, (_, k) => ({
      serial: seedSerial(order.orderCode, it.id, k + 1, prod.category),
      orderCode: order.orderCode,
      productId: prod.id,
      productName: prod.name,
      category: prod.category,
      village: prod.village,
      artisan: prod.artisan,
      ocop: prod.ocop,
      unitNo: k + 1,
      unitsInLine: it.qty,
      status: order.status === 'CANCELLED' ? 'VOID' : 'VALID',
      issuedAt: order.createdAt,
    }));
  });
}

async function main() {
  console.log(`🌱 Seeding V-CraftHub database with ${initialProducts.length} products...`);

  for (const [index, item] of initialProducts.entries()) {
    const data = { ...item, stock: stockFor(index), active: true };
    await prisma.product.upsert({ where: { id: item.id }, update: data, create: data });
  }

  for (const order of sampleOrders) {
    await prisma.order.upsert({ where: { orderCode: order.orderCode }, update: {}, create: order });
    if ((await prisma.certificate.count({ where: { orderCode: order.orderCode } })) === 0) {
      await prisma.certificate.createMany({ data: certificatesForSeed(order) });
    }
  }

  if ((await prisma.review.count()) === 0) {
    await prisma.review.createMany({ data: sampleReviews });
  }

  console.log(`✅ Seeded ${initialProducts.length} products, ${sampleOrders.length} sample orders and ${sampleReviews.length} reviews.`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
