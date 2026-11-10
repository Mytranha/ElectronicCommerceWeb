import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:5000/api/v1';

const fallbackProducts = [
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
    id: 'COMBO-01',
    name: 'Corporate Gift Set "Heritage Harmony" (Vase + Silk Scarf)',
    category: 'Gift Bundles',
    tag: 'Bundle',
    village: 'Chu Dau & Van Phuc',
    artisan: 'Master Collaboration',
    ocop: 5,
    price: 4200000,
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
    featured: 8,
    desc: 'Special Bundle Pricing: Save 230,000 VND compared to retail purchase, packed in a premium lacquer gift box.'
  }
];

const SHIPPING_OPTIONS = [
  { id: 'standard', label: 'Standard Delivery (100% Breakage Insurance)', fee: 45000 },
  { id: 'express', label: 'Express Inner-City 2H (Specialized Shockproof)', fee: 95000 },
  { id: 'vip_b2b', label: 'VIP B2B Diplomatic Freight (Free for orders > 5M)', fee: 0 }
];

export default function HomePage() {
  const [currentTab, setCurrentTab] = useState('featured');
  const [products, setProducts] = useState(fallbackProducts);
  const [orders, setOrders] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([{ id: 'SP01', qty: 1 }]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [detailProduct, setDetailProduct] = useState(null);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [taxCode, setTaxCode] = useState('');
  const [shippingMethod, setShippingMethod] = useState(SHIPPING_OPTIONS[0].id);
  const [paymentMethod, setPaymentMethod] = useState('Corporate QR Bank Transfer');

  // AI & Phong Thuy State
  const [aiBudget, setAiBudget] = useState(3500000);
  const [fengShuiElement, setFengShuiElement] = useState('Metal (Kim)');
  const [aiResult, setAiResult] = useState(null);

  // Admin State
  const [isAdminAuth, setIsAdminAuth] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [fc, setFc] = useState(45000000);
  const [priceP, setPriceP] = useState(1850000);
  const [varV, setVarV] = useState(1100000);

  const [formProduct, setFormProduct] = useState({
    name: '',
    category: 'Traditional Ceramics',
    village: '',
    artisan: '',
    ocop: 5,
    price: 1000000,
    image: '',
    desc: ''
  });

  const formatVND = (num) => Number(num || 0).toLocaleString('vi-VN') + ' ₫';

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_BASE}/products`);
      if (res.ok) {
        const json = await res.json();
        if (json.data && json.data.length > 0) {
          setProducts(json.data);
        }
      }
    } catch (err) {
      console.warn('Using fallback data:', err.message);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_BASE}/orders`);
      if (res.ok) {
        const json = await res.json();
        if (json.data) setOrders(json.data);
      }
    } catch (err) {
      console.warn('Could not fetch orders:', err.message);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  const filteredProducts = products.filter((p) => {
    const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
    const matchSearch =
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.village?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const addToCart = (product) => {
    setCart((prev) => {
      const exist = prev.find((item) => item.id === product.id);
      if (exist) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { id: product.id, qty: 1 }];
    });
  };

  const totalCartQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotalPrice = cart.reduce((sum, item) => {
    const prod = products.find((p) => p.id === item.id);
    return sum + (prod ? prod.price * item.qty : 0);
  }, 0);

  const selectedShippingObj =
    SHIPPING_OPTIONS.find((s) => s.id === shippingMethod) || SHIPPING_OPTIONS[0];
  const shippingFee =
    shippingMethod === 'vip_b2b' && subtotalPrice < 5000000 ? 120000 : selectedShippingObj.fee;
  const vatAmount = Math.round(subtotalPrice * 0.08);
  const finalTotalPrice = subtotalPrice + vatAmount + shippingFee;

  const handleCheckout = async () => {
    if (cart.length === 0) return alert('Your cart is empty!');
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      return alert('Please fill in your Full Name, Phone Number, and Shipping Address!');
    }
    if (!agreedToTerms) {
      return alert('You must agree to the Terms of Service and Warranty Policy (Click-wrap Agreement).');
    }

    const orderItems = cart.map((item) => ({ id: item.id, qty: item.qty }));

    const payload = {
      customerName,
      phone,
      address,
      companyName: companyName || null,
      taxCode: taxCode || null,
      items: orderItems,
      shippingFeeOption: shippingFee,
      paymentMethod
    };

    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error?.message || 'Server error during checkout');

      await fetchOrders();
      alert('🎉 Order placed successfully! e-Invoice generated.');
      setCart([]);
      setAgreedToTerms(false);
      setIsCartOpen(false);
      setCurrentTab('orders');
    } catch (err) {
      alert(`Checkout failed: ${err.message}`);
    }
  };

  const handleRunAI = () => {
    const matched = products.filter((p) => p.price <= aiBudget);
    setAiResult(matched);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      ...formProduct,
      tag: formProduct.category.split(' ')[0],
      price: Number(formProduct.price),
      ocop: Number(formProduct.ocop)
    };

    try {
      await fetch(`${API_BASE}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      await fetchProducts();
      alert('Product added successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  const margin = priceP - varV;
  const qBep = margin > 0 ? Math.ceil(fc / margin) : 0;
  const trBep = qBep * priceP;

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-stone-900 flex flex-col font-sans">
      {/* HEADER - CLEAN & EXACTLY AS REQUESTED */}
      <header className="sticky top-0 z-40 bg-[#FAF6F0]/95 backdrop-blur border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => setCurrentTab('featured')}
          >
            <span className="font-serif font-extrabold text-2xl tracking-tighter text-[#9E3B1E]">
              V-CRAFTHUB
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-stone-700">
            <button
              onClick={() => setCurrentTab('featured')}
              className={`hover:text-black transition ${currentTab === 'featured' ? 'text-[#B84A27] border-b-2 border-[#B84A27] pb-1' : ''}`}
            >
              New & Featured
            </button>
            <button
              onClick={() => { setCurrentTab('shop'); setSelectedCategory('all'); }}
              className={`hover:text-black transition ${currentTab === 'shop' ? 'text-[#B84A27] border-b-2 border-[#B84A27] pb-1' : ''}`}
            >
              Shop
            </button>
            <button
              onClick={() => setCurrentTab('ai')}
              className={`hover:text-black transition flex items-center gap-1 ${currentTab === 'ai' ? 'text-[#B84A27] border-b-2 border-[#B84A27] pb-1' : ''}`}
            >
              <span>✨</span> AI Concierge
            </button>
            <button
              onClick={() => setCurrentTab('orders')}
              className={`hover:text-black transition ${currentTab === 'orders' ? 'text-[#B84A27] border-b-2 border-[#B84A27] pb-1' : ''}`}
            >
              Orders
            </button>
            <button
              onClick={() => setCurrentTab('admin')}
              className={`hover:text-black transition ${currentTab === 'admin' ? 'text-[#B84A27] border-b-2 border-[#B84A27] pb-1' : ''}`}
            >
              Admin & BEP
            </button>
          </nav>

          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <input
                type="text"
                placeholder="Search heritage..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (currentTab !== 'shop') setCurrentTab('shop');
                }}
                className="w-40 lg:w-56 py-2 pl-4 pr-10 rounded-full bg-stone-100 border border-stone-200 text-xs focus:outline-none focus:border-[#B84A27]"
              />
              <span className="absolute right-3 top-2.5 text-xs">🔍</span>
            </div>
            <button
              onClick={() => setIsCartOpen(true)}
              className="px-4 py-2 rounded-full bg-[#1B4D3E] text-white text-xs font-bold hover:bg-[#143d30] flex items-center gap-2 shadow-sm transition"
            >
              <span>🛒 Cart</span>
              <span className="w-5 h-5 rounded-full bg-amber-400 text-stone-950 font-bold text-[10px] flex items-center justify-center">
                {totalCartQty}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-grow">
        {/* 1. NEW & FEATURED (TRANG CHỦ GIỮ NGUYÊN NỘI DUNG) */}
        {currentTab === 'featured' && (
          <div className="space-y-16 pb-16">
            {/* HERO BANNER */}
            <section className="relative h-[85vh] w-full bg-stone-900 overflow-hidden flex items-end justify-start p-8 md:p-16">
              <div className="absolute inset-0 z-0">
                <img
                  src="https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=2000&q=85"
                  alt="Vietnamese Craftsmanship"
                  className="w-full h-full object-cover opacity-60 scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              </div>

              <div className="relative z-10 max-w-2xl space-y-6 text-white">
                <span className="px-3 py-1 rounded-full bg-amber-400/90 text-stone-950 text-xs font-bold uppercase tracking-wider">
                  OCOP 5★ National Standard
                </span>
                <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight leading-none font-serif">
                  SOUL OF VIETNAMESE HERITAGE
                </h1>
                <p className="text-sm md:text-base text-stone-200 font-light leading-relaxed">
                  Preserving centuries of artisan mastery through timeless ceramics, pure silks, and sacred incense crafted for global connoisseurs.
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <button
                    onClick={() => setCurrentTab('shop')}
                    className="px-8 py-3.5 rounded-full bg-white text-stone-900 font-bold text-xs uppercase tracking-wider hover:bg-stone-200 transition"
                  >
                    Shop Collection
                  </button>
                  <button
                    onClick={() => setCurrentTab('ai')}
                    className="px-8 py-3.5 rounded-full bg-[#B84A27] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#9E3B1E] transition"
                  >
                    Explore AI Advisor
                  </button>
                </div>
              </div>
            </section>

            {/* FEATURED CATEGORIES & THEMES */}
            <section className="max-w-7xl mx-auto px-6 space-y-6">
              <h2 className="text-2xl md:text-3xl font-bold font-serif text-stone-900">
                Featured Categories & Themes
              </h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div
                  onClick={() => { setSelectedCategory('Traditional Ceramics'); setCurrentTab('shop'); }}
                  className="relative h-[400px] rounded-3xl overflow-hidden cursor-pointer group shadow-md"
                >
                  <img
                    src="https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=80"
                    alt="Ceramics"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent p-8 flex flex-col justify-end">
                    <span className="text-amber-300 text-xs font-bold uppercase tracking-widest">Mastery in Clay</span>
                    <h3 className="text-white text-2xl font-serif font-bold mt-1">Traditional Ceramics</h3>
                    <span className="mt-4 inline-block px-5 py-2 rounded-full bg-white text-stone-900 text-xs font-bold w-max">
                      Explore
                    </span>
                  </div>
                </div>

                <div
                  onClick={() => { setSelectedCategory('Silk & Lacquer'); setCurrentTab('shop'); }}
                  className="relative h-[400px] rounded-3xl overflow-hidden cursor-pointer group shadow-md"
                >
                  <img
                    src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80"
                    alt="Silk & Lacquer"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent p-8 flex flex-col justify-end">
                    <span className="text-amber-300 text-xs font-bold uppercase tracking-widest">Royal Craft</span>
                    <h3 className="text-white text-2xl font-serif font-bold mt-1">Silk & Lacquer Artistry</h3>
                    <span className="mt-4 inline-block px-5 py-2 rounded-full bg-white text-stone-900 text-xs font-bold w-max">
                      Explore
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* WEEKLY TRENDING HIGHLIGHTS (5-6 ITEMS) */}
            <section className="max-w-7xl mx-auto px-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl md:text-3xl font-bold font-serif text-stone-900">
                  Trending This Week
                </h2>
                <span className="text-xs font-bold text-[#B84A27] uppercase tracking-wider">Curated Weekly Picks</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.slice(0, 6).map((p) => (
                  <div
                    key={`trend-${p.id}`}
                    onClick={() => setDetailProduct(p)}
                    className="bg-white rounded-3xl overflow-hidden border border-stone-200/80 shadow-sm hover:shadow-md transition cursor-pointer group flex flex-col justify-between"
                  >
                    <div className="relative h-64 overflow-hidden bg-stone-100">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-stone-900 text-white text-[10px] font-bold uppercase tracking-wider">
                        Trending
                      </span>
                    </div>
                    <div className="p-6 space-y-2">
                      <p className="text-xs text-[#1B4D3E] font-medium">📍 {p.village}</p>
                      <h3 className="font-serif font-bold text-base text-stone-900 line-clamp-1">{p.name}</h3>
                      <p className="text-xs text-stone-500 line-clamp-2">{p.desc}</p>
                      <div className="pt-2 flex items-center justify-between">
                        <span className="font-bold text-sm text-[#B84A27]">{formatVND(p.price)}</span>
                        <span className="text-xs font-bold underline">View Details</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* HORIZONTAL SCROLL PRODUCT CATALOG */}
            <section className="max-w-7xl mx-auto px-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl md:text-3xl font-bold font-serif text-stone-900">
                  All Masterpieces Showcase
                </h2>
                <button
                  onClick={() => setCurrentTab('shop')}
                  className="text-xs font-bold text-[#B84A27] uppercase tracking-wider hover:underline"
                >
                  View All in Shop →
                </button>
              </div>
              <div className="flex gap-6 overflow-x-auto pb-6 pt-2 scrollbar-thin scrollbar-thumb-stone-300">
                {products.map((p) => (
                  <div
                    key={`h-${p.id}`}
                    className="min-w-[280px] max-w-[280px] bg-white rounded-3xl border border-stone-200/80 overflow-hidden shadow-sm flex-shrink-0 flex flex-col justify-between group"
                  >
                    <div onClick={() => setDetailProduct(p)} className="cursor-pointer">
                      <div className="relative h-60 bg-stone-100 overflow-hidden">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-amber-400 text-stone-950 font-extrabold text-[10px]">
                          ★ OCOP {p.ocop || 5}★
                        </span>
                      </div>
                      <div className="p-4 space-y-1">
                        <p className="text-[11px] text-[#1B4D3E] font-semibold">📍 {p.village}</p>
                        <h3 className="font-serif font-bold text-sm text-stone-900 line-clamp-2 min-h-[2.5rem]">
                          {p.name}
                        </h3>
                      </div>
                    </div>
                    <div className="px-4 pb-4 pt-2 flex items-center justify-between border-t border-stone-100">
                      <span className="font-bold text-sm text-[#B84A27]">{formatVND(p.price)}</span>
                      <button
                        onClick={() => addToCart(p)}
                        className="px-3.5 py-1.5 rounded-full bg-[#B84A27] hover:bg-[#9E3B1E] text-white text-xs font-bold transition"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* 2. SHOP (TẤT CẢ SẢN PHẨM, THANH TÌM KIẾM & BỘ LỌC) */}
        {currentTab === 'shop' && (
          <div className="max-w-7xl mx-auto px-6 py-12 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                {['all', 'Traditional Ceramics', 'Silk & Lacquer', 'Tea & Incense', 'Gift Bundles'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition ${
                      selectedCategory === cat
                        ? 'bg-[#B84A27] text-white shadow-sm'
                        : 'bg-[#FAF6F0] text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    {cat === 'all' ? 'All Collections' : cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <input
                  type="text"
                  placeholder="Search products or villages..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full py-2.5 pl-4 pr-10 rounded-full bg-[#FAF6F0] border border-stone-200 text-xs focus:outline-none focus:border-[#B84A27]"
                />
                <span className="absolute right-3 top-3 text-xs">🔍</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-3xl border border-stone-200/80 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between group"
                >
                  <div onClick={() => setDetailProduct(p)} className="cursor-pointer">
                    <div className="relative h-60 bg-stone-100 overflow-hidden">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-amber-400 text-stone-950 font-extrabold text-[10px]">
                        ★ OCOP {p.ocop || 5}★
                      </span>
                    </div>
                    <div className="p-4 space-y-1">
                      <p className="text-[11px] text-[#1B4D3E] font-semibold">📍 {p.village}</p>
                      <h3 className="font-serif font-bold text-sm text-stone-900 line-clamp-2 min-h-[2.5rem]">
                        {p.name}
                      </h3>
                    </div>
                  </div>
                  <div className="px-4 pb-4 pt-2 flex items-center justify-between border-t border-stone-100">
                    <span className="font-bold text-sm text-[#B84A27]">{formatVND(p.price)}</span>
                    <button
                      onClick={() => addToCart(p)}
                      className="px-3.5 py-1.5 rounded-full bg-[#B84A27] hover:bg-[#9E3B1E] text-white text-xs font-bold transition"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. ✨ AI CONCIERGE (KÈM CÂU HỎI PHONG THỦY VUI NHỘN) */}
        {currentTab === 'ai' && (
          <div className="max-w-5xl mx-auto px-6 py-12 space-y-8">
            <div className="bg-gradient-to-r from-[#5A2310] to-[#1B4D3E] p-10 rounded-3xl text-white shadow-xl space-y-4">
              <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider">
                E-Commerce 4.0 Intelligence
              </span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold">AI Heritage Gift & Feng Shui Concierge</h2>
              <p className="text-sm text-stone-200 max-w-xl">
                Select your budget and destiny element (Phong Thủy) to receive personalized traditional gift recommendations!
              </p>
            </div>

            <div className="grid md:grid-cols-12 gap-8">
              <div className="md:col-span-5 bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
                    Maximum Budget: <span className="text-[#B84A27] font-extrabold">{formatVND(aiBudget)}</span>
                  </label>
                  <input
                    type="range"
                    min="700000"
                    max="6000000"
                    step="300000"
                    value={aiBudget}
                    onChange={(e) => setAiBudget(Number(e.target.value))}
                    className="w-full accent-[#B84A27]"
                  />
                </div>

                {/* CÂU HỎI PHONG THỦY VUI NHỘN (OPTIONAL) */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
                    ✨ Recipient's Feng Shui Element (Ngũ Hành):
                  </label>
                  <select
                    value={fengShuiElement}
                    onChange={(e) => setFengShuiElement(e.target.value)}
                    className="w-full p-3 rounded-2xl border bg-[#FAF6F0] text-xs font-semibold"
                  >
                    <option>Metal (Kim) - Best with Ceramic & Gold accents</option>
                    <option>Wood (Mộc) - Best with Pure Silk & Natural Lacquer</option>
                    <option>Water (Thủy) - Best with Blue & Black Ceramic tones</option>
                    <option>Fire (Hỏa) - Best with Red Lacquer & Warm Tones</option>
                    <option>Earth (Thổ) - Best with Clay & Purple Earth Artifacts</option>
                  </select>
                </div>

                <button
                  onClick={handleRunAI}
                  className="w-full py-3.5 bg-[#B84A27] text-white font-bold text-xs uppercase tracking-wider rounded-2xl shadow hover:bg-[#9E3B1E] transition"
                >
                  Consult AI & Feng Shui Advisor
                </button>
              </div>

              <div className="md:col-span-7 bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-4">
                <h3 className="font-serif text-xl font-bold text-stone-900">Recommended Masterpieces</h3>
                {!aiResult ? (
                  <p className="text-xs text-stone-500 italic">Select your criteria on the left and click consult...</p>
                ) : (
                  <div className="space-y-4">
                    <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-stone-700">
                      🔮 <strong>Feng Shui Match ({fengShuiElement}):</strong> Successfully harmonized with selected traditional craft materials!
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      {aiResult.map((p) => (
                        <div key={p.id} className="p-4 rounded-2xl border border-stone-200 flex gap-3 items-center bg-[#FAF6F0]">
                          <img src={p.image} alt={p.name} className="w-16 h-16 rounded-xl object-cover" />
                          <div>
                            <h4 className="font-bold text-xs line-clamp-1">{p.name}</h4>
                            <span className="text-xs text-[#B84A27] font-bold">{formatVND(p.price)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 4. ORDERS TAB */}
        {currentTab === 'orders' && (
          <div className="max-w-4xl mx-auto px-6 py-12 space-y-6">
            <h2 className="text-3xl font-serif font-bold text-[#1B4D3E]">Order History & e-Invoices</h2>
            {orders.length === 0 ? (
              <p className="text-xs text-stone-500 italic">No orders placed yet.</p>
            ) : (
              orders.map((ord) => (
                <div key={ord.id || ord.orderCode} className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-2 text-xs">
                  <div className="flex justify-between font-bold text-sm">
                    <span>Order #{ord.orderCode}</span>
                    <span className="text-emerald-700">{ord.status}</span>
                  </div>
                  <p>Recipient: <strong>{ord.customerName}</strong> ({ord.phone})</p>
                  <p>Address: {ord.address}</p>
                  <p className="font-bold text-[#B84A27] text-sm">Total: {formatVND(ord.totalAmount)} (VAT included)</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* 5. ADMIN & BEP TAB */}
        {currentTab === 'admin' && (
          <div className="max-w-4xl mx-auto px-6 py-12 space-y-8">
            {!isAdminAuth ? (
              <div className="max-w-md mx-auto bg-white p-8 rounded-3xl border shadow-sm space-y-6 text-center">
                <h3 className="font-serif text-2xl font-bold">Admin Portal (PIN: 123456)</h3>
                <input
                  type="password"
                  placeholder="Enter 6-digit PIN"
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border text-center text-xs"
                />
                <button
                  onClick={() => {
                    if (adminPin === '123456') setIsAdminAuth(true);
                    else alert('Incorrect PIN!');
                  }}
                  className="w-full py-3 bg-[#B84A27] text-white font-bold text-xs uppercase tracking-wider rounded-2xl"
                >
                  Authenticate
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="bg-stone-900 text-white p-8 rounded-3xl space-y-2 shadow-lg">
                  <h3 className="text-xl font-serif font-bold">Break-Even Point (BEP) Financial Modeling</h3>
                  <p className="text-xs text-stone-300">
                    Q_BEP: <strong className="text-amber-400">{qBep} units</strong> | BEP Revenue: <strong className="text-amber-400">{formatVND(trBep)}</strong>
                  </p>
                </div>

                <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6">
                  <h3 className="font-serif text-xl font-bold">Add New Masterpiece</h3>
                  <form onSubmit={handleSaveProduct} className="grid sm:grid-cols-2 gap-4 text-xs">
                    <input
                      type="text"
                      required
                      placeholder="Product Name"
                      value={formProduct.name}
                      onChange={(e) => setFormProduct({ ...formProduct, name: e.target.value })}
                      className="p-3 rounded-xl border bg-[#FAF6F0]"
                    />
                    <select
                      value={formProduct.category}
                      onChange={(e) => setFormProduct({ ...formProduct, category: e.target.value })}
                      className="p-3 rounded-xl border bg-[#FAF6F0]"
                    >
                      <option>Traditional Ceramics</option>
                      <option>Silk & Lacquer</option>
                      <option>Tea & Incense</option>
                      <option>Gift Bundles</option>
                    </select>
                    <input
                      type="number"
                      required
                      placeholder="Price (VND)"
                      value={formProduct.price}
                      onChange={(e) => setFormProduct({ ...formProduct, price: e.target.value })}
                      className="p-3 rounded-xl border bg-[#FAF6F0]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Craft Village"
                      value={formProduct.village}
                      onChange={(e) => setFormProduct({ ...formProduct, village: e.target.value })}
                      className="p-3 rounded-xl border bg-[#FAF6F0]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Artisan Name"
                      value={formProduct.artisan}
                      onChange={(e) => setFormProduct({ ...formProduct, artisan: e.target.value })}
                      className="p-3 rounded-xl border bg-[#FAF6F0]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Image URL"
                      value={formProduct.image}
                      onChange={(e) => setFormProduct({ ...formProduct, image: e.target.value })}
                      className="p-3 rounded-xl border bg-[#FAF6F0]"
                    />
                    <button type="submit" className="sm:col-span-2 py-3.5 bg-[#1B4D3E] text-white font-bold uppercase tracking-wider rounded-xl">
                      Save Product to Database
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-stone-900 text-stone-300 pt-16 pb-12 mt-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 pb-12 border-b border-stone-800 text-xs">
          <div className="space-y-3">
            <h4 className="text-white font-bold uppercase tracking-wider">Featured Heritage</h4>
            <ul className="space-y-2 text-stone-400">
              <li><a href="#" className="hover:text-white transition">Chu Dau Ceramics</a></li>
              <li><a href="#" className="hover:text-white transition">Bat Trang Tea Sets</a></li>
              <li><a href="#" className="hover:text-white transition">Van Phuc Silk</a></li>
              <li><a href="#" className="hover:text-white transition">Ha Thai Lacquer</a></li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-white font-bold uppercase tracking-wider">Get Help</h4>
            <ul className="space-y-2 text-stone-400">
              <li><a href="#" className="hover:text-white transition">Order Status</a></li>
              <li><a href="#" className="hover:text-white transition">Shipping & Delivery</a></li>
              <li><a href="#" className="hover:text-white transition">Returns & Claims</a></li>
              <li><a href="#" className="hover:text-white transition">Contact Us</a></li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-white font-bold uppercase tracking-wider">About V-CraftHub</h4>
            <ul className="space-y-2 text-stone-400">
              <li><a href="#" className="hover:text-white transition">Our Mission & OCOP Standards</a></li>
              <li><a href="#" className="hover:text-white transition">News & Press</a></li>
              <li><a href="#" className="hover:text-white transition">Sustainability</a></li>
              <li><a href="#" className="hover:text-white transition">Affiliate Program</a></li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-white font-bold uppercase tracking-wider">Vietnam HQ</h4>
            <p className="text-stone-400">Ho Chi Minh City, Vietnam<br />CO3027 Electronic Commerce Project</p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 pt-8 flex flex-col md:flex-row justify-between items-center text-[11px] text-stone-500">
          <p>© 2026 V-CraftHub, Inc. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <a href="#" className="hover:underline">Privacy Policy</a>
            <a href="#" className="hover:underline">Terms of Sale</a>
            <a href="#" className="hover:underline">Click-wrap Agreement</a>
          </div>
        </div>
      </footer>

      {/* PRODUCT DETAILS MODAL */}
      {detailProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-8 space-y-6 shadow-2xl">
            <div className="flex justify-between items-start">
              <h3 className="font-serif text-2xl font-bold text-stone-900">{detailProduct.name}</h3>
              <button onClick={() => setDetailProduct(null)} className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center">✕</button>
            </div>
            <img src={detailProduct.image} alt={detailProduct.name} className="w-full h-64 object-cover rounded-2xl" />
            <p className="text-xs text-stone-600 leading-relaxed">{detailProduct.desc}</p>
            <div className="flex justify-between items-center pt-4 border-t">
              <span className="text-xl font-extrabold text-[#B84A27]">{formatVND(detailProduct.price)}</span>
              <button
                onClick={() => {
                  addToCart(detailProduct);
                  setDetailProduct(null);
                  setIsCartOpen(true);
                }}
                className="px-6 py-3 rounded-full bg-[#B84A27] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9E3B1E] transition"
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CART DRAWER & CHECKOUT */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full p-8 flex flex-col justify-between shadow-2xl overflow-y-auto">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b pb-4">
                <h3 className="font-serif font-bold text-lg text-[#1B4D3E]">Shopping Cart & Checkout</h3>
                <button onClick={() => setIsCartOpen(false)} className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center">✕</button>
              </div>

              <div className="space-y-3 max-h-48 overflow-y-auto">
                {cart.map((item) => {
                  const prod = products.find((p) => p.id === item.id);
                  if (!prod) return null;
                  return (
                    <div key={item.id} className="flex justify-between items-center bg-[#FAF6F0] p-3 rounded-2xl">
                      <span className="font-bold text-xs">{prod.name} (x{item.qty})</span>
                      <span className="text-xs text-[#B84A27] font-bold">{formatVND(prod.price * item.qty)}</span>
                    </div>
                  );
                })}
              </div>

              {cart.length > 0 && (
                <div className="space-y-3 pt-4 border-t text-xs">
                  <p className="font-bold text-stone-800 uppercase tracking-wider">Shipping & e-Invoice Details</p>
                  <input
                    type="text"
                    placeholder="Full Name (*)"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full p-3 rounded-xl border bg-[#FAF6F0]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Phone Number (*)"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full p-3 rounded-xl border bg-[#FAF6F0]"
                    />
                    <input
                      type="text"
                      placeholder="Tax Code (B2B)"
                      value={taxCode}
                      onChange={(e) => setTaxCode(e.target.value)}
                      className="w-full p-3 rounded-xl border bg-[#FAF6F0]"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Detailed Shipping Address (*)"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full p-3 rounded-xl border bg-[#FAF6F0]"
                  />

                  {/* CLICK-WRAP AGREEMENT */}
                  <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 flex items-start gap-3 mt-4">
                    <input
                      type="checkbox"
                      id="terms"
                      checked={agreedToTerms}
                      onChange={(e) => setAgreedToTerms(e.target.checked)}
                      className="mt-0.5 accent-[#B84A27] w-4 h-4"
                    />
                    <label htmlFor="terms" className="text-[11px] text-stone-700 cursor-pointer leading-relaxed">
                      I agree to the <span className="font-bold underline">Terms of Service & Warranty Policy</span> (Click-wrap Agreement)[cite: 47, 67].
                    </label>
                  </div>
                </div>
              )}
            </div>

            <div className="border-t pt-4 space-y-3 text-xs">
              <div className="flex justify-between font-bold text-sm">
                <span>Total Amount:</span>
                <span className="text-[#B84A27]">{formatVND(finalTotalPrice)}</span>
              </div>
              <button
                onClick={handleCheckout}
                className="w-full py-3.5 bg-[#B84A27] hover:bg-[#9E3B1E] text-white font-bold text-xs uppercase tracking-wider rounded-full shadow transition"
              >
                Confirm Order & Issue e-Invoice →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}