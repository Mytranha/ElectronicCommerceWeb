import React, { useState, useEffect } from 'react';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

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

const FENG_SHUI_RULES = {
  'Metal (Kim)': {
    tags: ['Ceramics', 'Bundle'],
    categories: ['Traditional Ceramics', 'Gift Bundles'],
    rationale: 'Earth generates Metal (Thổ sinh Kim): High-fired Chu Dau & Bat Trang ceramics with 24K gold/bronze accents amplify prosperity and leadership.'
  },
  'Wood (Mộc)': {
    tags: ['Silk', 'Tea', 'Craft', 'Art'],
    categories: ['Silk & Lacquer', 'Tea & Incense'],
    rationale: 'Pure Van Phuc lotus silk, woven bamboo crafts, and ancient mountain Shan Tuyet tea embody vibrant Wood energy, fostering growth and harmony.'
  },
  'Water (Thủy)': {
    tags: ['Lacquer', 'Silk', 'Ceramics', 'Bundle'],
    categories: ['Silk & Lacquer', 'Traditional Ceramics'],
    rationale: 'Metal generates Water (Kim sinh Thủy): Mother-of-pearl inlaid lacquerware and glazed ceramics channel fluid wisdom and diplomatic success.'
  },
  'Fire (Hỏa)': {
    tags: ['Incense', 'Tea', 'Coffee', 'Herb', 'Lacquer'],
    categories: ['Tea & Incense', 'Silk & Lacquer'],
    rationale: 'Wood fuels Fire (Mộc sinh Hỏa): Sacred Quang Nam agarwood incense, organic roasted coffee, and warm-toned lacquer artifacts ignite vitality and fame.'
  },
  'Earth (Thổ)': {
    tags: ['Ceramics', 'Bundle', 'Rice', 'Honey'],
    categories: ['Traditional Ceramics', 'Gift Bundles'],
    rationale: 'Alluvial Red River terracotta, purple clay teapots, and artisanal gift hampers ground Earth energy for enduring stability and trust.'
  }
};

export default function HomePage() {
  const [currentTab, setCurrentTab] = useState('featured');
  const [adminSubTab, setAdminSubTab] = useState('addProduct');
  const [products, setProducts] = useState(fallbackProducts);
  const [orders, setOrders] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState('cart'); // 'cart' | 'form'
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  // ✨ KHÔNG LƯU SĐT VÀO LOCALSTORAGE: Mỗi lần tải lại trang (F5) đều reset về rỗng ''
  const [userPhone, setUserPhone] = useState('');
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);
  const [tempPhoneInput, setTempPhoneInput] = useState('');
  const [pendingAction, setPendingAction] = useState(null);

  // Checkout Form State
  const [detailProduct, setDetailProduct] = useState(null);
  const [customerName, setCustomerName] = useState('');
  const [address, setAddress] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [taxCode, setTaxCode] = useState('');
  const [shippingMethod, setShippingMethod] = useState(SHIPPING_OPTIONS[0].id);
  const [paymentMethod, setPaymentMethod] = useState('Corporate QR Bank Transfer');

  // AI & Feng Shui State
  const [aiBudget, setAiBudget] = useState(3500000);
  const [fengShuiElement, setFengShuiElement] = useState('Metal (Kim)');
  const [aiResult, setAiResult] = useState(null);
  const [aiRationale, setAiRationale] = useState('');

  // Admin & BEP State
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

  const normalizeStatus = (rawStatus) => {
    if (!rawStatus) return 'Processing (100% Breakage Insurance)';
    return rawStatus
      .replace('Đang xử lý', 'Processing')
      .replace('Đang vận chuyển', 'In Transit')
      .replace('Bảo hiểm rơi vỡ 100%', '100% Breakage Insurance')
      .replace('Giao tiêu chuẩn', 'Standard Delivery')
      .replace('Chuyển khoản QR Doanh nghiệp', 'Corporate QR Transfer');
  };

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
    // Xóa sạch số điện thoại cũ từng lưu trong trình duyệt để mỗi lần F5 là mới hoàn toàn
    localStorage.removeItem('v_crafthub_phone');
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

  // --- PHONE GATE & ADMIN GUARD LOGIC ---
  const executeAddToCart = (product) => {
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

  const handleRequestAddToCart = (product, openCartAfter = false) => {
    if (isAdminAuth) {
      return alert('You are currently in Admin Mode. Please click "Sign Out" in the top bar to shop as a customer.');
    }
    if (!userPhone) {
      setPendingAction({ type: 'ADD_TO_CART', product, openCartAfter });
      setIsPhoneModalOpen(true);
      return;
    }
    executeAddToCart(product);
    if (openCartAfter) {
      setCheckoutStep('cart');
      setIsCartOpen(true);
    }
  };

  const handleRequestOpenCart = () => {
    if (isAdminAuth) return;
    if (!userPhone) {
      setPendingAction({ type: 'OPEN_CART' });
      setIsPhoneModalOpen(true);
      return;
    }
    setCheckoutStep('cart');
    setIsCartOpen(true);
  };

  const handleRequestOrdersTab = () => {
    if (isAdminAuth) {
      setCurrentTab('admin');
      setAdminSubTab('ordersTrack');
      return;
    }
    if (!userPhone) {
      setPendingAction({ type: 'GO_ORDERS' });
      setIsPhoneModalOpen(true);
      return;
    }
    setCurrentTab('orders');
  };

  const handleConfirmPhone = (e) => {
    e.preventDefault();
    const cleaned = tempPhoneInput.trim();
    if (!cleaned || cleaned.length < 8) {
      return alert('Please enter a valid phone number (at least 8 digits) to continue.');
    }

    // Chỉ lưu vào state bộ nhớ tạm (RAM), F5 trang sẽ tự xóa
    setUserPhone(cleaned);
    setIsPhoneModalOpen(false);
    setTempPhoneInput('');

    if (pendingAction) {
      if (pendingAction.type === 'ADD_TO_CART') {
        executeAddToCart(pendingAction.product);
        if (pendingAction.openCartAfter) {
          setCheckoutStep('cart');
          setIsCartOpen(true);
        }
      } else if (pendingAction.type === 'OPEN_CART') {
        setCheckoutStep('cart');
        setIsCartOpen(true);
      } else if (pendingAction.type === 'GO_ORDERS') {
        setCurrentTab('orders');
      }
      setPendingAction(null);
    }
  };

  // Hàm Sign Out Admin: Thoát chế độ Admin và quay về thẳng trang chủ khách hàng
  const handleAdminSignOut = () => {
    setIsAdminAuth(false);
    setAdminPin('');
    setCurrentTab('featured');
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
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
    if (!customerName.trim() || !address.trim() || !otpCode.trim()) {
      return alert('Please fill in Recipient Name, Shipping Address, and OTP Verification Code!');
    }
    if (!agreedToTerms) {
      return alert('You must agree to the Terms of Service and Warranty Policy (Click-wrap Agreement).');
    }

    const orderItems = cart.map((item) => ({ id: item.id, qty: item.qty }));

    const payload = {
      customerName,
      phone: userPhone,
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
      alert('🎉 Order placed successfully! Your e-Invoice has been issued.');
      setCart([]);
      setCustomerName('');
      setAddress('');
      setOtpCode('');
      setAgreedToTerms(false);
      setCheckoutStep('cart');
      setIsCartOpen(false);
      setCurrentTab('orders');
    } catch (err) {
      alert(`Checkout failed: ${err.message}`);
    }
  };

  const handleRunAI = () => {
    const rule = FENG_SHUI_RULES[fengShuiElement] || FENG_SHUI_RULES['Metal (Kim)'];
    const matched = products.filter((p) => {
      const withinBudget = p.price <= aiBudget;
      const matchesElement =
        rule.tags.includes(p.tag) || rule.categories.includes(p.category);
      return withinBudget && matchesElement;
    });

    setAiResult(matched.length > 0 ? matched : products.filter((p) => p.price <= aiBudget));
    setAiRationale(rule.rationale);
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
      alert('Product added to database successfully!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateOrderStatus = async (orderCode, newStatus, note) => {
    try {
      const res = await fetch(`${API_BASE}/orders/${orderCode}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, trackingNote: note })
      });

      if (res.ok) {
        await fetchOrders();
      } else {
        setOrders((prev) =>
          prev.map((o) =>
            o.orderCode === orderCode ? { ...o, status: newStatus, trackingNote: note } : o
          )
        );
      }
      alert(`Order #${orderCode} updated to: ${newStatus}`);
    } catch (err) {
      setOrders((prev) =>
        prev.map((o) =>
          o.orderCode === orderCode ? { ...o, status: newStatus, trackingNote: note } : o
        )
      );
      alert(`Order #${orderCode} updated to: ${newStatus}`);
    }
  };

  const margin = priceP - varV;
  const qBep = margin > 0 ? Math.ceil(fc / margin) : 0;
  const trBep = qBep * priceP;

  const actualGrossRevenue = orders.reduce((sum, ord) => sum + Number(ord.totalAmount || 0), 0);
  const actualVatCollected = orders.reduce((sum, ord) => sum + Number(ord.vatAmount || 0), 0);
  const actualNetRevenue = actualGrossRevenue - actualVatCollected;
  const bepProgressPercent = trBep > 0 ? Math.min(100, Math.round((actualNetRevenue / trBep) * 100)) : 0;

  const myOrders = orders.filter((ord) =>
    userPhone ? ord.phone?.trim() === userPhone.trim() : false
  );

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-stone-900 flex flex-col font-sans">
      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-[#FAF6F0]/95 backdrop-blur border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => setCurrentTab('featured')}
          >
            <span className="font-serif font-extrabold text-2xl tracking-tighter text-[#9E3B1E]">
              V-CRAFTHUB
            </span>
            {isAdminAuth && (
              <span className="px-2 py-0.5 rounded-md bg-stone-900 text-amber-400 text-[10px] font-bold uppercase tracking-wider">
                Admin View
              </span>
            )}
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
            {/* Ẩn tab Orders của khách hàng khi đang đăng nhập quyền Admin */}
            {!isAdminAuth && (
              <button
                onClick={handleRequestOrdersTab}
                className={`hover:text-black transition ${currentTab === 'orders' ? 'text-[#B84A27] border-b-2 border-[#B84A27] pb-1' : ''}`}
              >
                Orders
              </button>
            )}
            <button
              onClick={() => setCurrentTab('admin')}
              className={`hover:text-black transition ${currentTab === 'admin' ? 'text-[#B84A27] border-b-2 border-[#B84A27] pb-1' : ''}`}
            >
              Admin & BEP
            </button>
          </nav>

          {/* KHU VỰC GÓC PHẢI: NẾU ĐÃ ĐĂNG NHẬP ADMIN THÌ LUÔN HIỆN ADMIN BAR Ở MỌI TAB CHO TỚI KHI SIGN OUT */}
          {isAdminAuth ? (
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setCurrentTab('admin')}
                className="px-3.5 py-2 rounded-full bg-stone-900 text-amber-400 text-xs font-bold tracking-wider uppercase shadow-sm flex items-center gap-1.5 hover:bg-stone-800 transition"
              >
                <span>🛡️</span> Admin Mode Active
              </button>
              <button
                onClick={handleAdminSignOut}
                className="px-3.5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm transition"
              >
                Sign Out
              </button>
            </div>
          ) : currentTab === 'admin' ? (
            <div className="flex items-center gap-2">
              <span className="px-4 py-2 rounded-full bg-stone-200 text-stone-700 text-xs font-bold tracking-wider uppercase">
                🔒 Admin Login Required
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="relative hidden sm:block">
                <input
                  type="text"
                  placeholder="Search heritage..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (currentTab !== 'shop') setCurrentTab('shop');
                  }}
                  className="w-40 lg:w-52 py-2 pl-4 pr-10 rounded-full bg-stone-100 border border-stone-200 text-xs focus:outline-none focus:border-[#B84A27]"
                />
                <span className="absolute right-3 top-2.5 text-xs">🔍</span>
              </div>

              {userPhone && (
                <div
                  onClick={() => {
                    setTempPhoneInput(userPhone);
                    setIsPhoneModalOpen(true);
                  }}
                  title="Click to switch phone number"
                  className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-100/80 text-stone-800 text-[11px] font-semibold cursor-pointer hover:bg-amber-200/80 transition"
                >
                  <span>📱 {userPhone}</span>
                </div>
              )}

              <button
                onClick={handleRequestOpenCart}
                className="px-4 py-2 rounded-full bg-[#1B4D3E] text-white text-xs font-bold hover:bg-[#143d30] flex items-center gap-2 shadow-sm transition"
              >
                <span>🛒 Cart</span>
                <span className="w-5 h-5 rounded-full bg-amber-400 text-stone-950 font-bold text-[10px] flex items-center justify-center">
                  {totalCartQty}
                </span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="flex-grow">
        {/* 1. NEW & FEATURED */}
        {currentTab === 'featured' && (
          <div className="space-y-16 pb-16">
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
                      {isAdminAuth ? (
                        <span className="px-3 py-1 rounded-full bg-stone-100 text-stone-500 text-[10px] font-bold">
                          Catalog Preview
                        </span>
                      ) : (
                        <button
                          onClick={() => handleRequestAddToCart(p)}
                          className="px-3.5 py-1.5 rounded-full bg-[#B84A27] hover:bg-[#9E3B1E] text-white text-xs font-bold transition"
                        >
                          + Add to Cart
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* 2. SHOP TAB */}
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
                    {isAdminAuth ? (
                      <span className="px-3 py-1 rounded-full bg-stone-100 text-stone-500 text-[10px] font-bold">
                        Catalog Preview
                      </span>
                    ) : (
                      <button
                        onClick={() => handleRequestAddToCart(p)}
                        className="px-3.5 py-1.5 rounded-full bg-[#B84A27] hover:bg-[#9E3B1E] text-white text-xs font-bold transition"
                      >
                        + Add to Cart
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. AI CONCIERGE TAB */}
        {currentTab === 'ai' && (
          <div className="max-w-5xl mx-auto px-6 py-12 space-y-8">
            <div className="bg-gradient-to-r from-[#5A2310] to-[#1B4D3E] p-10 rounded-3xl text-white shadow-xl space-y-4">
              <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-bold uppercase tracking-wider">
                E-Commerce 4.0 Intelligence
              </span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold">AI Heritage Gift & Feng Shui Concierge</h2>
              <p className="text-sm text-stone-200 max-w-xl">
                Select your maximum budget and the recipient's Five-Element destiny (Ngũ Hành) to receive curated OCOP 5★ gift recommendations.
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
                    min="500000"
                    max="9500000"
                    step="250000"
                    value={aiBudget}
                    onChange={(e) => setAiBudget(Number(e.target.value))}
                    className="w-full accent-[#B84A27]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
                    ✨ Recipient's Feng Shui Element:
                  </label>
                  <select
                    value={fengShuiElement}
                    onChange={(e) => setFengShuiElement(e.target.value)}
                    className="w-full p-3 rounded-2xl border bg-[#FAF6F0] text-xs font-semibold"
                  >
                    <option value="Metal (Kim)">Metal (Kim) — Ceramic & 24K Gold Accents</option>
                    <option value="Wood (Mộc)">Wood (Mộc) — Pure Silk, Bamboo & Ancient Tea</option>
                    <option value="Water (Thủy)">Water (Thủy) — Mother-of-Pearl Lacquer & Glaze</option>
                    <option value="Fire (Hỏa)">Fire (Hỏa) — Agarwood Incense & Warm Tones</option>
                    <option value="Earth (Thổ)">Earth (Thổ) — Purple Clay & Terracotta</option>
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
                <h3 className="font-serif text-xl font-bold text-stone-900">
                  Recommended Masterpieces {aiResult ? `(${aiResult.length} matched)` : ''}
                </h3>
                {!aiResult ? (
                  <p className="text-xs text-stone-500 italic">Select your budget and element on the left, then click Consult...</p>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-stone-800 space-y-1">
                      <p className="font-bold text-[#9E3B1E]">🔮 Feng Shui Harmony Analysis ({fengShuiElement}):</p>
                      <p className="text-stone-600 leading-relaxed">{aiRationale}</p>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4 max-h-96 overflow-y-auto pr-1">
                      {aiResult.map((p) => (
                        <div key={p.id} className="p-3.5 rounded-2xl border border-stone-200 flex gap-3 items-center justify-between bg-[#FAF6F0]">
                          <div className="flex items-center gap-3 min-w-0 cursor-pointer" onClick={() => setDetailProduct(p)}>
                            <img src={p.image} alt={p.name} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                            <div className="min-w-0">
                              <h4 className="font-bold text-xs line-clamp-1">{p.name}</h4>
                              <p className="text-[10px] text-stone-500">{p.tag}</p>
                              <span className="text-xs text-[#B84A27] font-bold">{formatVND(p.price)}</span>
                            </div>
                          </div>
                          {!isAdminAuth && (
                            <button
                              onClick={() => handleRequestAddToCart(p)}
                              className="px-3 py-1.5 rounded-full bg-[#B84A27] hover:bg-[#9E3B1E] text-white text-[10px] font-bold flex-shrink-0"
                            >
                              + Add
                            </button>
                          )}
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
          <div className="max-w-4xl mx-auto px-6 py-12 space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-stone-200 pb-6">
              <div>
                <h2 className="text-3xl font-serif font-bold text-[#1B4D3E]">My Order History & Live Tracking</h2>
                <p className="text-xs text-stone-500 mt-1">
                  Showing personal orders and live shipment status for phone number: <strong className="text-stone-900">{userPhone}</strong>
                </p>
              </div>
              <button
                onClick={() => {
                  setTempPhoneInput(userPhone);
                  setIsPhoneModalOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-white border border-stone-200 text-xs font-bold text-stone-700 hover:bg-stone-100 transition"
              >
                Switch Phone Number
              </button>
            </div>

            {myOrders.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl border border-stone-200 text-center space-y-4">
                <p className="text-sm text-stone-600 font-medium">
                  You have no orders associated with <strong>{userPhone}</strong> yet.
                </p>
                <button
                  onClick={() => setCurrentTab('shop')}
                  className="px-6 py-3 rounded-full bg-[#B84A27] text-white text-xs font-bold uppercase tracking-wider"
                >
                  Explore Craft Collection
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {myOrders.map((ord) => {
                  let parsedItems = [];
                  try {
                    parsedItems = ord.itemsJson ? JSON.parse(ord.itemsJson) : [];
                  } catch {
                    parsedItems = [];
                  }

                  return (
                    <div key={ord.id || ord.orderCode} className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-4 text-xs">
                      <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3">
                        <div>
                          <span className="font-bold text-sm text-[#1B4D3E]">Order #{ord.orderCode}</span>
                          <span className="text-stone-400 ml-3 text-[11px]">
                            {ord.createdAt ? new Date(ord.createdAt).toLocaleString() : 'Recent'}
                          </span>
                        </div>
                        <span className="px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px]">
                          🚚 {normalizeStatus(ord.status)}
                        </span>
                      </div>

                      {ord.trackingNote && (
                        <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-[11px]">
                          <strong>📦 Latest Logistics Note:</strong> {ord.trackingNote}
                        </div>
                      )}

                      {parsedItems.length > 0 && (
                        <div className="bg-[#FAF6F0] p-4 rounded-2xl space-y-2">
                          <p className="font-bold text-stone-700 uppercase text-[10px] tracking-wider">Purchased Items:</p>
                          {parsedItems.map((it, idx) => (
                            <div key={idx} className="flex justify-between text-stone-800">
                              <span>• {it.name} (x{it.qty})</span>
                              <span className="font-semibold">{formatVND(it.price * it.qty)}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="grid sm:grid-cols-2 gap-2 text-stone-700">
                        <p>Recipient: <strong>{ord.customerName}</strong></p>
                        <p>Phone: <strong>{ord.phone}</strong></p>
                        <p className="sm:col-span-2">Shipping Address: <strong>{ord.address}</strong></p>
                      </div>

                      <div className="flex justify-between items-center pt-3 border-t text-sm font-bold">
                        <span className="text-stone-600">Total Paid (incl. 8% VAT & Insured Shipping):</span>
                        <span className="text-[#B84A27] text-base">{formatVND(ord.totalAmount)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 5. ADMIN & DASHBOARD PORTAL */}
        {currentTab === 'admin' && (
          <div className="max-w-6xl mx-auto px-6 py-12 space-y-8">
            {!isAdminAuth ? (
              <div className="max-w-md mx-auto bg-white p-8 rounded-3xl border border-stone-200 shadow-xl space-y-6 text-center">
                <div className="space-y-2">
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold uppercase">
                    Secure Admin Access
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-stone-900">V-CraftHub Management</h3>
                  <p className="text-xs text-stone-500">Sign in to manage products, inventory, logistics, and financials</p>
                </div>

                <div className="space-y-4 text-left">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase mb-1">Admin Username</label>
                    <input
                      type="text"
                      placeholder="Enter username (e.g., admin)"
                      id="adminUser"
                      className="w-full px-4 py-3 rounded-xl border bg-[#FAF6F0] text-xs focus:outline-none focus:border-[#B84A27]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 uppercase mb-1">Password</label>
                    <input
                      type="password"
                      placeholder="Enter password (default: 123456)"
                      value={adminPin}
                      onChange={(e) => setAdminPin(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border bg-[#FAF6F0] text-xs focus:outline-none focus:border-[#B84A27]"
                    />
                  </div>
                </div>

                <button
                  onClick={() => {
                    const userInput = document.getElementById('adminUser').value;
                    if (adminPin === '123456') {
                      setIsAdminAuth(true);
                      alert(`Welcome ${userInput || 'Admin'}! Admin Mode is now active across the platform.`);
                    } else {
                      alert('Invalid password! Default password is 123456');
                    }
                  }}
                  className="w-full py-3.5 bg-[#B84A27] hover:bg-[#9E3B1E] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow transition"
                >
                  Sign In to Dashboard
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-serif font-bold text-stone-900 px-3">⚡ Admin Dashboard:</span>
                    <button
                      onClick={() => setAdminSubTab('addProduct')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                        adminSubTab === 'addProduct' ? 'bg-[#B84A27] text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      ➕ Add New Product
                    </button>
                    <button
                      onClick={() => setAdminSubTab('inventory')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                        adminSubTab === 'inventory' ? 'bg-[#B84A27] text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      📦 Manage Inventory ({products.length})
                    </button>
                    <button
                      onClick={() => setAdminSubTab('ordersTrack')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                        adminSubTab === 'ordersTrack' ? 'bg-[#B84A27] text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      🚚 Fulfillment & Shipping ({orders.length})
                    </button>
                    <button
                      onClick={() => setAdminSubTab('finance')}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                        adminSubTab === 'finance' ? 'bg-[#B84A27] text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      💰 Revenue & Profit (BEP)
                    </button>
                  </div>

                  <button
                    onClick={handleAdminSignOut}
                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition"
                  >
                    Sign Out to Customer View
                  </button>
                </div>

                {adminSubTab === 'addProduct' && (
                  <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-stone-900">Add New Masterpiece</h3>
                      <p className="text-xs text-stone-500">Publish new traditional craft items, village origins, and retail pricing to the store catalog.</p>
                    </div>
                    <form onSubmit={handleSaveProduct} className="grid sm:grid-cols-2 gap-4 text-xs">
                      <input
                        type="text"
                        required
                        placeholder="Product / Masterpiece Name"
                        value={formProduct.name}
                        onChange={(e) => setFormProduct({ ...formProduct, name: e.target.value })}
                        className="p-3.5 rounded-xl border bg-[#FAF6F0]"
                      />
                      <select
                        value={formProduct.category}
                        onChange={(e) => setFormProduct({ ...formProduct, category: e.target.value })}
                        className="p-3.5 rounded-xl border bg-[#FAF6F0]"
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
                        className="p-3.5 rounded-xl border bg-[#FAF6F0]"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Craft Village (e.g., Bat Trang, Ha Dong)"
                        value={formProduct.village}
                        onChange={(e) => setFormProduct({ ...formProduct, village: e.target.value })}
                        className="p-3.5 rounded-xl border bg-[#FAF6F0]"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Master Artisan / Cooperative"
                        value={formProduct.artisan}
                        onChange={(e) => setFormProduct({ ...formProduct, artisan: e.target.value })}
                        className="p-3.5 rounded-xl border bg-[#FAF6F0]"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Product Image URL"
                        value={formProduct.image}
                        onChange={(e) => setFormProduct({ ...formProduct, image: e.target.value })}
                        className="p-3.5 rounded-xl border bg-[#FAF6F0]"
                      />
                      <button type="submit" className="sm:col-span-2 py-4 bg-[#1B4D3E] hover:bg-[#143d30] text-white font-bold uppercase tracking-wider rounded-xl shadow transition">
                        Save Product to Database
                      </button>
                    </form>
                  </div>
                )}

                {adminSubTab === 'inventory' && (
                  <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-stone-900">Warehouse Inventory & Craft Supply</h3>
                      <p className="text-xs text-stone-500">Overview of all {products.length} active OCOP items stocked in the distribution center.</p>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {products.map((p) => (
                        <div key={p.id} className="p-4 rounded-2xl border border-stone-200 bg-[#FAF6F0] flex gap-3 items-center justify-between">
                          <div className="flex items-center gap-3 min-w-0">
                            <img src={p.image} alt={p.name} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                            <div className="min-w-0">
                              <h4 className="font-bold text-xs line-clamp-1">{p.name}</h4>
                              <p className="text-[10px] text-stone-500">📍 {p.village}</p>
                              <span className="text-xs text-[#B84A27] font-bold">{formatVND(p.price)}</span>
                            </div>
                          </div>
                          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full flex-shrink-0">In Stock</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {adminSubTab === 'ordersTrack' && (
                  <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-stone-900">Order Fulfillment & Shipment Tracking</h3>
                      <p className="text-xs text-stone-500">Updates are saved directly to the SQLite database and reflected live in the customer's Orders tab.</p>
                    </div>
                    {orders.length === 0 ? (
                      <p className="text-xs text-stone-500 italic py-6 text-center">No customer orders recorded in the system yet.</p>
                    ) : (
                      <div className="space-y-4">
                        {orders.map((ord) => (
                          <div key={ord.id || ord.orderCode} className="p-5 rounded-2xl border border-stone-200 bg-[#FAF6F0] flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-stone-900">Order #{ord.orderCode}</span>
                                <span className="px-3 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold text-[10px]">
                                  {normalizeStatus(ord.status)}
                                </span>
                              </div>
                              <p>Customer: <strong>{ord.customerName}</strong> ({ord.phone})</p>
                              <p className="text-stone-600">Address: {ord.address}</p>
                              {ord.trackingNote && (
                                <p className="text-stone-500 italic">Note: {ord.trackingNote}</p>
                              )}
                              <p className="text-[#B84A27] font-bold">Total: {formatVND(ord.totalAmount)}</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <button 
                                onClick={() => handleUpdateOrderStatus(
                                  ord.orderCode,
                                  'Packed (Shockproof Certified)',
                                  'Wrapped in 3-layer shockproof foam & sealed at V-CraftHub warehouse.'
                                )}
                                className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold transition"
                              >
                                📦 Mark Packed
                              </button>
                              <button 
                                onClick={() => handleUpdateOrderStatus(
                                  ord.orderCode,
                                  'In Transit (Out for Delivery)',
                                  'Handed over to insured logistics carrier for express dispatch.'
                                )}
                                className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition"
                              >
                                🚀 Dispatched
                              </button>
                              <button 
                                onClick={() => handleUpdateOrderStatus(
                                  ord.orderCode,
                                  'Delivered to Recipient',
                                  'Package delivered intact and signed by recipient.'
                                )}
                                className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition"
                              >
                                ✨ Delivered
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {adminSubTab === 'finance' && (
                  <div className="space-y-6">
                    <div className="bg-gradient-to-r from-stone-900 to-[#1B4D3E] text-white p-8 rounded-3xl space-y-4 shadow-xl">
                      <span className="px-3 py-1 rounded-full bg-amber-400 text-stone-950 font-bold text-[10px] uppercase">
                        Interactive Financial & BEP Simulator
                      </span>
                      <h3 className="text-2xl font-serif font-bold">Break-Even Point (BEP) & Live Revenue Analytics</h3>
                      <p className="text-xs text-stone-200">
                        Q_BEP (Break-Even Volume): <strong className="text-amber-400">{qBep} units</strong> | Target Break-Even Revenue: <strong className="text-amber-400">{formatVND(trBep)}</strong>
                      </p>

                      <div className="space-y-1.5 pt-2">
                        <div className="flex justify-between text-xs">
                          <span>Actual Net Revenue Progress toward BEP ({orders.length} orders):</span>
                          <span className="font-bold text-amber-300">{bepProgressPercent}% ({formatVND(actualNetRevenue)} / {formatVND(trBep)})</span>
                        </div>
                        <div className="w-full h-3 bg-white/20 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber-400 transition-all duration-500"
                            style={{ width: `${bepProgressPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6">
                      <h4 className="font-serif text-lg font-bold text-stone-900">Adjust Financial Model Parameters</h4>
                      <div className="grid sm:grid-cols-3 gap-6 text-xs">
                        <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-stone-200 space-y-2">
                          <label className="font-bold text-stone-700 block">Total Fixed Costs (FC): {formatVND(fc)}</label>
                          <input
                            type="range"
                            min="15000000"
                            max="100000000"
                            step="5000000"
                            value={fc}
                            onChange={(e) => setFc(Number(e.target.value))}
                            className="w-full accent-[#B84A27]"
                          />
                        </div>
                        <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-stone-200 space-y-2">
                          <label className="font-bold text-stone-700 block">Avg Selling Price (P): {formatVND(priceP)}</label>
                          <input
                            type="range"
                            min="1200000"
                            max="4000000"
                            step="50000"
                            value={priceP}
                            onChange={(e) => setPriceP(Number(e.target.value))}
                            className="w-full accent-[#B84A27]"
                          />
                        </div>
                        <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-stone-200 space-y-2">
                          <label className="font-bold text-stone-700 block">Unit Variable Cost (V): {formatVND(varV)}</label>
                          <input
                            type="range"
                            min="500000"
                            max="2500000"
                            step="50000"
                            value={varV}
                            onChange={(e) => setVarV(Number(e.target.value))}
                            className="w-full accent-[#B84A27]"
                          />
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-4 gap-4 pt-2">
                        <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
                          <p className="text-[11px] text-stone-600 font-bold uppercase">Contribution Margin / Unit</p>
                          <p className="text-lg font-extrabold text-amber-800">{formatVND(margin)}</p>
                        </div>
                        <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200 space-y-1">
                          <p className="text-[11px] text-stone-600 font-bold uppercase">Actual Gross Revenue</p>
                          <p className="text-lg font-extrabold text-blue-800">{formatVND(actualGrossRevenue)}</p>
                        </div>
                        <div className="p-5 rounded-2xl bg-purple-50 border border-purple-200 space-y-1">
                          <p className="text-[11px] text-stone-600 font-bold uppercase">8% VAT Collected</p>
                          <p className="text-lg font-extrabold text-purple-800">{formatVND(actualVatCollected)}</p>
                        </div>
                        <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
                          <p className="text-[11px] text-stone-600 font-bold uppercase">Actual Net Revenue</p>
                          <p className="text-lg font-extrabold text-emerald-800">{formatVND(actualNetRevenue)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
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
              <li><a href="#ceramics" onClick={(e) => { e.preventDefault(); setSelectedCategory('Traditional Ceramics'); setCurrentTab('shop'); }} className="hover:text-white transition">Chu Dau Ceramics</a></li>
              <li><a href="#teasets" onClick={(e) => { e.preventDefault(); setSelectedCategory('Traditional Ceramics'); setCurrentTab('shop'); }} className="hover:text-white transition">Bat Trang Tea Sets</a></li>
              <li><a href="#silk" onClick={(e) => { e.preventDefault(); setSelectedCategory('Silk & Lacquer'); setCurrentTab('shop'); }} className="hover:text-white transition">Van Phuc Silk</a></li>
              <li><a href="#lacquer" onClick={(e) => { e.preventDefault(); setSelectedCategory('Silk & Lacquer'); setCurrentTab('shop'); }} className="hover:text-white transition">Ha Thai Lacquer</a></li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-white font-bold uppercase tracking-wider">Get Help</h4>
            <ul className="space-y-2 text-stone-400">
              <li><a href="#orders" onClick={(e) => { e.preventDefault(); handleRequestOrdersTab(); }} className="hover:text-white transition">Order Status</a></li>
              <li><a href="#shipping" onClick={(e) => e.preventDefault()} className="hover:text-white transition">Shipping & Delivery</a></li>
              <li><a href="#returns" onClick={(e) => e.preventDefault()} className="hover:text-white transition">Returns & Claims</a></li>
              <li><a href="#contact" onClick={(e) => e.preventDefault()} className="hover:text-white transition">Contact Us</a></li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-white font-bold uppercase tracking-wider">About V-CraftHub</h4>
            <ul className="space-y-2 text-stone-400">
              <li><a href="#mission" onClick={(e) => e.preventDefault()} className="hover:text-white transition">Our Mission & OCOP Standards</a></li>
              <li><a href="#news" onClick={(e) => e.preventDefault()} className="hover:text-white transition">News & Press</a></li>
              <li><a href="#sustainability" onClick={(e) => e.preventDefault()} className="hover:text-white transition">Sustainability</a></li>
              <li><a href="#affiliate" onClick={(e) => e.preventDefault()} className="hover:text-white transition">Affiliate Program</a></li>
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
            <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:underline">Privacy Policy</a>
            <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:underline">Terms of Sale</a>
            <a href="#clickwrap" onClick={(e) => e.preventDefault()} className="hover:underline">Click-wrap Agreement</a>
          </div>
        </div>
      </footer>

      {/* PHONE NUMBER IDENTIFICATION MODAL */}
      {isPhoneModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 space-y-6 shadow-2xl border border-stone-200">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold uppercase tracking-wider">
                  Customer Identification
                </span>
                <h3 className="font-serif text-2xl font-bold text-stone-900 pt-1">
                  Enter Your Phone Number
                </h3>
              </div>
              <button
                onClick={() => {
                  setIsPhoneModalOpen(false);
                  setPendingAction(null);
                }}
                className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-xs hover:bg-stone-200"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              Please provide your phone number for this session to add items to your cart and track your personal orders privately.
            </p>

            <form onSubmit={handleConfirmPhone} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold uppercase text-stone-700 mb-1.5">
                  Phone Number (*)
                </label>
                <input
                  type="tel"
                  required
                  autoFocus
                  placeholder="e.g., 0903123456"
                  value={tempPhoneInput}
                  onChange={(e) => setTempPhoneInput(e.target.value)}
                  className="w-full p-3.5 rounded-xl border border-stone-300 bg-[#FAF6F0] text-xs font-semibold focus:outline-none focus:border-[#B84A27]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#B84A27] hover:bg-[#9E3B1E] text-white font-bold text-xs uppercase tracking-wider rounded-full shadow transition"
              >
                Continue →
              </button>
            </form>
          </div>
        </div>
      )}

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
              {isAdminAuth ? (
                <span className="px-4 py-2 rounded-full bg-stone-100 text-stone-600 text-xs font-bold">
                  Admin Catalog Preview Mode
                </span>
              ) : (
                <button
                  onClick={() => {
                    const prodToAdd = detailProduct;
                    setDetailProduct(null);
                    handleRequestAddToCart(prodToAdd, true);
                  }}
                  className="px-6 py-3 rounded-full bg-[#B84A27] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#9E3B1E] transition"
                >
                  Add to Cart
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2-STEP CART DRAWER & CHECKOUT */}
      {isCartOpen && !isAdminAuth && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full p-8 flex flex-col justify-between shadow-2xl overflow-y-auto">
            {checkoutStep === 'cart' ? (
              <>
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b pb-4">
                    <div>
                      <h3 className="font-serif font-bold text-xl text-[#1B4D3E]">Your Shopping Cart</h3>
                      <p className="text-[11px] text-stone-500">Session phone: <strong>{userPhone}</strong></p>
                    </div>
                    <button onClick={() => setIsCartOpen(false)} className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center">✕</button>
                  </div>

                  {cart.length === 0 ? (
                    <div className="py-16 text-center space-y-3">
                      <p className="text-xs text-stone-500 italic">Your cart is currently empty.</p>
                      <button
                        onClick={() => { setIsCartOpen(false); setCurrentTab('shop'); }}
                        className="px-5 py-2.5 rounded-full bg-stone-900 text-white text-xs font-bold"
                      >
                        Browse Products
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-1">
                      {cart.map((item) => {
                        const prod = products.find((p) => p.id === item.id);
                        if (!prod) return null;
                        return (
                          <div key={item.id} className="flex justify-between items-center bg-[#FAF6F0] p-4 rounded-2xl border border-stone-200/70 gap-3">
                            <img src={prod.image} alt={prod.name} className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <h4 className="font-bold text-xs text-stone-900 truncate">{prod.name}</h4>
                              <p className="text-xs text-[#B84A27] font-bold mt-0.5">{formatVND(prod.price * item.qty)}</p>
                            </div>
                            <div className="flex items-center gap-2 bg-white px-2.5 py-1 rounded-xl border border-stone-200 text-xs font-bold">
                              <button onClick={() => updateCartQty(item.id, -1)} className="px-1 text-stone-500 hover:text-black">−</button>
                              <span>{item.qty}</span>
                              <button onClick={() => updateCartQty(item.id, 1)} className="px-1 text-stone-500 hover:text-black">+</button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {cart.length > 0 && (
                  <div className="border-t pt-4 space-y-4 text-xs">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-stone-600">
                        <span>Subtotal:</span>
                        <span>{formatVND(subtotalPrice)}</span>
                      </div>
                      <div className="flex justify-between text-stone-600">
                        <span>Estimated VAT (8%):</span>
                        <span>{formatVND(vatAmount)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-sm text-stone-900 pt-1 border-t">
                        <span>Estimated Total:</span>
                        <span className="text-[#B84A27]">{formatVND(subtotalPrice + vatAmount)}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => setCheckoutStep('form')}
                      className="w-full py-3.5 bg-[#B84A27] hover:bg-[#9E3B1E] text-white font-bold text-xs uppercase tracking-wider rounded-full shadow transition"
                    >
                      Proceed to Purchase →
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="space-y-5">
                  <div className="flex items-center justify-between border-b pb-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setCheckoutStep('cart')}
                        className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-bold"
                      >
                        ← Back
                      </button>
                      <h3 className="font-serif font-bold text-lg text-[#1B4D3E]">Checkout Information</h3>
                    </div>
                    <button onClick={() => setIsCartOpen(false)} className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center">✕</button>
                  </div>

                  <div className="space-y-3 text-xs">
                    <div className="p-3 rounded-xl bg-stone-100 text-stone-700 flex justify-between items-center">
                      <span>Verified Session Phone:</span>
                      <strong className="text-stone-900">{userPhone}</strong>
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 uppercase text-[10px] mb-1">Recipient Full Name (*)</label>
                      <input
                        type="text"
                        placeholder="Enter recipient's full name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full p-3 rounded-xl border bg-[#FAF6F0]"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 uppercase text-[10px] mb-1">Detailed Shipping Address (*)</label>
                      <input
                        type="text"
                        placeholder="Street, Ward, District, City"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="w-full p-3 rounded-xl border bg-[#FAF6F0]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block font-bold text-stone-700 uppercase text-[10px] mb-1">OTP Verification Code (*)</label>
                        <input
                          type="text"
                          placeholder="Enter 6-digit OTP"
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          className="w-full p-3 rounded-xl border bg-[#FAF6F0]"
                        />
                      </div>
                      <div>
                        <label className="block font-bold text-stone-700 uppercase text-[10px] mb-1">Tax Code (Optional B2B)</label>
                        <input
                          type="text"
                          placeholder="Company Tax ID"
                          value={taxCode}
                          onChange={(e) => setTaxCode(e.target.value)}
                          className="w-full p-3 rounded-xl border bg-[#FAF6F0]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-stone-700 uppercase text-[10px] mb-1">Shipping Method</label>
                      <select
                        value={shippingMethod}
                        onChange={(e) => setShippingMethod(e.target.value)}
                        className="w-full p-3 rounded-xl border bg-[#FAF6F0]"
                      >
                        {SHIPPING_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label} ({formatVND(opt.fee)})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 flex items-start gap-3 mt-4">
                      <input
                        type="checkbox"
                        id="terms"
                        checked={agreedToTerms}
                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                        className="mt-0.5 accent-[#B84A27] w-4 h-4"
                      />
                      <label htmlFor="terms" className="text-[11px] text-stone-700 cursor-pointer leading-relaxed">
                        I certify that all provided information is accurate and I agree to the <span className="font-bold underline">Terms of Service & 100% Breakage Warranty Policy</span> (Click-wrap Agreement).
                      </label>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-4 space-y-3 text-xs">
                  <div className="space-y-1 text-stone-600">
                    <div className="flex justify-between">
                      <span>Subtotal + 8% VAT:</span>
                      <span>{formatVND(subtotalPrice + vatAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Insured Shipping Fee:</span>
                      <span>{formatVND(shippingFee)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-sm text-stone-900 pt-1 border-t">
                      <span>Final Total Amount:</span>
                      <span className="text-[#B84A27]">{formatVND(finalTotalPrice)}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleCheckout}
                    className="w-full py-3.5 bg-[#B84A27] hover:bg-[#9E3B1E] text-white font-bold text-xs uppercase tracking-wider rounded-full shadow transition"
                  >
                    Confirm Order & Issue e-Invoice →
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
