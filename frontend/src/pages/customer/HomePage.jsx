import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:5000/api/v1';

const fallbackProducts = [
  {
    id: 'SP01',
    name: 'Bình Gốm Chu Đậu Vẽ Vàng 24K',
    category: 'Gốm sứ cổ truyền',
    tag: 'Gốm sứ',
    village: 'Chu Đậu, Hải Dương',
    artisan: 'NNƯT Trần Độ',
    ocop: 5,
    price: 3450000,
    image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
    featured: 1,
    desc: 'Tuyệt tác gốm tâm linh Chu Đậu phục cổ, vẽ vàng kim 24K nguyên chất.'
  },
  {
    id: 'SP02',
    name: 'Bộ Ấm Chén Tử Sa Bát Tràng Bọc Đồng',
    category: 'Gốm sứ cổ truyền',
    tag: 'Gốm sứ',
    village: 'Bát Tràng, Hà Nội',
    artisan: 'Nghệ nhân Vương Mạnh Tuấn',
    ocop: 5,
    price: 1850000,
    image: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80',
    featured: 2,
    desc: 'Chế tác từ đất tử sa giữ nhiệt và lưu hương trà tuyệt hảo.'
  },
  {
    id: 'SP03',
    name: 'Khăn Lụa Tơ Tằm Vạn Phúc Dệt Hoa Sen',
    category: 'Lụa & Sơn mài',
    tag: 'Lụa & Sơn mài',
    village: 'Vạn Phúc, Hà Đông',
    artisan: 'Nghệ nhân Nguyễn Thị Tâm',
    ocop: 4,
    price: 980000,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
    featured: 3,
    desc: 'Dệt từ 100% tơ tằm tự nhiên truyền thống Hà Đông.'
  },
  {
    id: 'SP04',
    name: 'Hộp Trà Sơn Mài Hạ Thái Khảm Trai',
    category: 'Lụa & Sơn mài',
    tag: 'Lụa & Sơn mài',
    village: 'Hạ Thái, Hà Nội',
    artisan: 'Nghệ nhân Vũ Huy Mến',
    ocop: 5,
    price: 2150000,
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
    featured: 4,
    desc: 'Trải qua 15 công đoạn mài sơn ta và cẩn vỏ trai tự nhiên.'
  },
  {
    id: 'SP05',
    name: 'Trà Shan Tuyết Cổ Thụ Tà Xùa Thượng Hạng',
    category: 'Trà & Trầm hương',
    tag: 'Trà & Trầm hương',
    village: 'Tà Xùa, Sơn La',
    artisan: 'HTX Trà Cổ Thụ Tây Bắc',
    ocop: 5,
    price: 1250000,
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    featured: 5,
    desc: 'Thu hái từ những cây trà cổ thụ trên 200 năm tuổi ở độ cao 1.800m.'
  },
  {
    id: 'SP06',
    name: 'Tranh Đông Hồ Vinh Hoa Phú Quý Khung Gỗ',
    category: 'Lụa & Sơn mài',
    tag: 'Lụa & Sơn mài',
    village: 'Song Hồ, Bắc Ninh',
    artisan: 'NNƯT Nguyễn Đăng Chế',
    ocop: 4,
    price: 1450000,
    image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
    featured: 6,
    desc: 'In màu tự nhiên từ sỏi son, hoa hòe, lá chàm, vỏ điệp trên giấy dó.'
  },
  {
    id: 'SP07',
    name: 'Nến Thơm Trầm Hương Tự Nhiên Quảng Nam',
    category: 'Trà & Trầm hương',
    tag: 'Trà & Trầm hương',
    village: 'Tiên Phước, Quảng Nam',
    artisan: 'Làng nghề Trầm Tiên Cảnh',
    ocop: 5,
    price: 890000,
    image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80',
    featured: 7,
    desc: 'Chiết xuất tinh dầu trầm hương tự nhiên kết hợp sáp ong hữu cơ.'
  },
  {
    id: 'SP08',
    name: 'Cà Phê Đặc Sản Cầu Đất Rang Mộc Hữu Cơ',
    category: 'Trà & Trầm hương',
    tag: 'Trà & Trầm hương',
    village: 'Cầu Đất, Lâm Đồng',
    artisan: 'HTX Nông nghiệp Cầu Đất',
    ocop: 4,
    price: 650000,
    image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80',
    featured: 8,
    desc: '100% hạt Arabica chín đỏ hái tay tại độ cao 1.650m.'
  }
];

const SHIPPING_OPTIONS = [
  { id: 'standard', label: 'Giao tiêu chuẩn (Bảo hiểm rơi vỡ 100%)', fee: 45000 },
  { id: 'express', label: 'Hỏa tốc Nội thành 2h (Chống sốc chuyên dụng)', fee: 95000 },
  { id: 'vip_b2b', label: 'Vận chuyển Ngoại giao B2B (Miễn phí đơn > 5tr)', fee: 0 }
];

export default function HomePage() {
  const [currentTab, setCurrentTab] = useState('store');
  const [products, setProducts] = useState(fallbackProducts);
  const [orders, setOrders] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [cart, setCart] = useState([{ id: 'SP01', qty: 1 }]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Modal chi tiết sản phẩm
  const [detailProduct, setDetailProduct] = useState(null);

  // State Thanh toán & Giao hàng
  const [customerName, setCustomerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [taxCode, setTaxCode] = useState('');
  const [shippingMethod, setShippingMethod] = useState(SHIPPING_OPTIONS[0].id);
  const [paymentMethod, setPaymentMethod] = useState('Chuyển khoản QR Doanh nghiệp');

  // State cho AI Tư vấn (Tab 2)
  const [aiBudget, setAiBudget] = useState(3500000);
  const [aiElement, setAiElement] = useState('Kim');
  const [aiOccasion, setAiOccasion] = useState('Quà ngoại giao / Đối tác doanh nghiệp');
  const [aiResult, setAiResult] = useState(null);

  // State cho Quản trị & BEP (Tab 4)
  const [isAdminAuth, setIsAdminAuth] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [fc, setFc] = useState(45000000);
  const [priceP, setPriceP] = useState(1850000);
  const [varV, setVarV] = useState(1100000);

  // State Form Thêm/Sửa sản phẩm
  const [editingId, setEditingId] = useState(null);
  const [formProduct, setFormProduct] = useState({
    name: '',
    category: 'Gốm sứ cổ truyền',
    village: '',
    artisan: '',
    ocop: 5,
    price: 1000000,
    image: '',
    desc: ''
  });

  const formatVND = (num) => Number(num || 0).toLocaleString('vi-VN') + ' ₫';

  // Gọi dữ liệu Sản phẩm & Đơn hàng từ Backend API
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
      console.warn('Đang dùng dữ liệu fallback do chưa kết nối API:', err.message);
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
      console.warn('Không tải được danh sách đơn hàng từ API:', err.message);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, []);

  // Lọc và sắp xếp sản phẩm
  const filteredProducts = products
    .filter((p) => {
      const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
      const matchSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.village && p.village.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (p.artisan && p.artisan.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCat && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return (a.featured || 99) - (b.featured || 99);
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

  const updateQty = (id, delta) => {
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

  // Xử lý đặt hàng & lưu vào Database
  const handleCheckout = async () => {
    if (cart.length === 0) return alert('Giỏ hàng đang trống!');
    if (!customerName.trim()) {
      return alert('Vui lòng nhập họ tên người nhận để xuất đơn hàng!');
    }

    const orderItems = cart.map((item) => {
      const prod = products.find((p) => p.id === item.id);
      return {
        id: item.id,
        name: prod ? prod.name : item.id,
        qty: item.qty,
        price: prod ? prod.price : 0
      };
    });

    const payload = {
      customerName,
      companyName: companyName || null,
      taxCode: taxCode || null,
      totalAmount: finalTotalPrice,
      vatAmount,
      shippingMethod: `${selectedShippingObj.label} - ${paymentMethod}`,
      items: orderItems
    };

    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        await fetchOrders();
      } else {
        // Nếu API chưa bật, vẫn thêm vào state tạm để demo
        setOrders((prev) => [
          {
            id: Date.now().toString(),
            orderCode: `VCH-2026-${Math.floor(1000 + Math.random() * 9000)}`,
            ...payload,
            status: `Đang xử lý (${selectedShippingObj.label})`,
            invoiceIssued: Boolean(taxCode),
            itemsJson: JSON.stringify(orderItems)
          },
          ...prev
        ]);
      }

      alert('🎉 Đặt hàng thành công! Hệ thống đã lưu đơn và phát hành e-Invoice.');
      setCart([]);
      setIsCartOpen(false);
      setCurrentTab('orders');
    } catch (err) {
      alert('Đã ghi nhận đơn hàng ở chế độ cục bộ!');
      setIsCartOpen(false);
      setCurrentTab('orders');
    }
  };

  // Logic AI gợi ý theo Ngũ hành + Ngân sách
  const handleRunAI = () => {
    const elementCategoryMap = {
      Kim: ['Gốm sứ cổ truyền'],
      Mộc: ['Trà & Trầm hương', 'Lụa & Sơn mài'],
      Thủy: ['Lụa & Sơn mài'],
      Hỏa: ['Trà & Trầm hương', 'Gốm sứ cổ truyền'],
      Thổ: ['Gốm sứ cổ truyền']
    };
    const preferredCats = elementCategoryMap[aiElement] || [];

    const matched = products
      .filter((p) => p.price <= aiBudget)
      .sort((a, b) => {
        const aScore = preferredCats.includes(a.category) ? 1 : 0;
        const bScore = preferredCats.includes(b.category) ? 1 : 0;
        return bScore - aScore || b.ocop - a.ocop;
      });
    setAiResult(matched);
  };

  // Logic CRUD Sản phẩm cho Admin
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      ...formProduct,
      tag: formProduct.category.split(' ')[0],
      price: Number(formProduct.price),
      ocop: Number(formProduct.ocop)
    };

    try {
      if (editingId) {
        const res = await fetch(`${API_BASE}/products/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) await fetchProducts();
      } else {
        const res = await fetch(`${API_BASE}/products`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) await fetchProducts();
      }
    } catch (err) {
      console.error(err);
    }

    setEditingId(null);
    setFormProduct({
      name: '',
      category: 'Gốm sứ cổ truyền',
      village: '',
      artisan: '',
      ocop: 5,
      price: 1000000,
      image: '',
      desc: ''
    });
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa sản phẩm này?')) return;
    try {
      const res = await fetch(`${API_BASE}/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await fetchProducts();
      } else {
        setProducts((prev) => prev.filter((p) => p.id !== id));
      }
    } catch {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const margin = priceP - varV;
  const qBep = margin > 0 ? Math.ceil(fc / margin) : 0;
  const trBep = qBep * priceP;

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-stone-800 flex flex-col">
      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-[#FAF6F0]/95 backdrop-blur border-b border-stone-200/80">
        <div className="max-w-6xl mx-auto px-4 h-20 flex items-center justify-between">
          <div
            className="flex items-center gap-2.5 cursor-pointer"
            onClick={() => setCurrentTab('store')}
          >
            <div className="w-9 h-9 rounded-full bg-[#B84A27] flex items-center justify-center text-white shadow-sm">
              <span className="text-sm">🔥</span>
            </div>
            <span className="font-serif font-bold text-xl text-[#9E3B1E] tracking-tight">
              V-CraftHub
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold border border-amber-300/60">
              OCOP 5★
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-1 bg-white px-2 py-1.5 rounded-full border border-stone-200/90 shadow-sm">
            <button
              onClick={() => setCurrentTab('store')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                currentTab === 'store'
                  ? 'bg-[#B84A27] text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Cửa hàng
            </button>
            <button
              onClick={() => setCurrentTab('ai')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition flex items-center gap-1 ${
                currentTab === 'ai'
                  ? 'bg-[#B84A27] text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span>✨</span> Tư vấn AI
            </button>
            <button
              onClick={() => setCurrentTab('orders')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                currentTab === 'orders'
                  ? 'bg-[#B84A27] text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Đơn hàng ({orders.length || 1})
            </button>
            <button
              onClick={() => setCurrentTab('admin')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                currentTab === 'admin'
                  ? 'bg-[#B84A27] text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Quản trị
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setCurrentTab('admin')}
              title="Chế độ xem Quản trị & BEP"
              className="w-9 h-9 rounded-full bg-white border border-stone-200 flex items-center justify-center text-stone-600 hover:bg-stone-50 shadow-sm text-xs"
            >
              👁️
            </button>
            <button
              onClick={() => setIsCartOpen(true)}
              className="px-4 py-2 rounded-full bg-[#1B4D3E] hover:bg-[#143d30] text-white font-semibold text-xs shadow-sm flex items-center gap-2 transition"
            >
              <span>🛍️ Giỏ hàng</span>
              <span className="w-5 h-5 rounded-full bg-amber-400 text-stone-900 font-bold text-[11px] flex items-center justify-center">
                {totalCartQty}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* NỘI DUNG CHÍNH */}
      <main className="flex-grow max-w-6xl w-full mx-auto px-4 py-6">
        {/* ================= TAB 1: CỬA HÀNG ================= */}
        {currentTab === 'store' && (
          <div className="space-y-8">
            <div className="rounded-3xl p-8 md:p-10 text-white shadow-xl bg-gradient-to-r from-[#5A2310] via-[#7A3516] to-[#2B4C3F] grid md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-amber-300/30 text-amber-200 text-xs font-medium">
                  <span>🏅</span> Tinh Hoa Làng Nghề & Quà Tặng OCOP 3★ – 5★
                </div>

                <h1 className="font-serif text-3xl md:text-5xl font-bold leading-tight">
                  Sắc màu di sản Việt,
                  <br />
                  <span className="text-amber-300 italic font-normal">
                    nâng tầm món quà tâm giao.
                  </span>
                </h1>

                <p className="text-xs md:text-sm text-stone-200 leading-relaxed max-w-xl">
                  Kết nối trực tiếp 50+ nghệ nhân làng nghề truyền thống đến không gian sống
                  của bạn với cam kết bảo hiểm rơi vỡ 100%, chiết khấu doanh nghiệp tự động
                  và tem QR truy xuất nguồn gốc.
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => {
                      const el = document.getElementById('catalog-section');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-5 py-2.5 rounded-full bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs shadow transition"
                  >
                    Khám phá bộ sưu tập
                  </button>
                  <button
                    onClick={() => setCurrentTab('ai')}
                    className="px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white font-semibold text-xs backdrop-blur transition flex items-center gap-1.5"
                  >
                    <span>✨</span> Tư vấn chọn quà bằng AI
                  </button>
                </div>
              </div>

              <div className="md:col-span-5">
                <div
                  onClick={() => setDetailProduct(products[0])}
                  className="relative rounded-2xl overflow-hidden border border-amber-200/30 shadow-2xl group cursor-pointer"
                >
                  <img
                    src="https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=80"
                    alt="Bình Gốm Chu Đậu Vẽ Vàng 24K"
                    className="w-full h-64 md:h-72 object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex flex-col justify-end p-5">
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-stone-950 font-extrabold text-[10px] w-fit mb-1.5">
                      ★ TUYỆT TÁC OCOP 5 SAO
                    </span>
                    <h3 className="font-serif text-lg font-bold text-white">
                      Bình Gốm Chu Đậu Vẽ Vàng 24K
                    </h3>
                    <p className="text-[11px] text-stone-300">
                      Làng gốm Chu Đậu, Hải Dương • 3.450.000 ₫
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* THANH FILTER & SEARCH BAR */}
            <div
              id="catalog-section"
              className="bg-white rounded-2xl p-3.5 border border-stone-200/80 shadow-sm flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { id: 'all', label: '✨ Tất cả sản vật' },
                  { id: 'Gốm sứ cổ truyền', label: '🏺 Gốm sứ cổ truyền' },
                  { id: 'Lụa & Sơn mài', label: '🧣 Lụa & Sơn mài' },
                  { id: 'Trà & Trầm hương', label: '🍵 Trà & Trầm hương' }
                ].map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                      selectedCategory === cat.id
                        ? 'bg-[#B84A27] text-white shadow-sm'
                        : 'bg-[#FAF6F0] text-stone-700 hover:bg-amber-100/60'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <div className="relative flex-grow sm:w-56">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-xs">
                    🔍
                  </span>
                  <input
                    type="text"
                    placeholder="Tìm tên sản phẩm, làng nghề..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 rounded-full bg-[#FAF6F0] border border-stone-200 text-xs focus:outline-none focus:border-[#B84A27]"
                  />
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-3 py-1.5 rounded-full bg-[#FAF6F0] border border-stone-200 text-xs font-medium text-stone-700 focus:outline-none"
                >
                  <option value="featured">Nổi bật nhất</option>
                  <option value="price-asc">Giá thấp đến cao</option>
                  <option value="price-desc">Giá cao đến thấp</option>
                </select>
              </div>
            </div>

            {/* LƯỚI SẢN PHẨM */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredProducts.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between group"
                >
                  <div
                    onClick={() => setDetailProduct(p)}
                    className="cursor-pointer"
                  >
                    <div className="relative h-52 bg-stone-100 overflow-hidden">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-amber-400 text-stone-950 font-extrabold text-[10px] shadow">
                        ★ OCOP {p.ocop} Sao
                      </span>
                      <span className="absolute bottom-2.5 left-3 px-2.5 py-0.5 rounded-md bg-white/90 backdrop-blur text-stone-700 font-semibold text-[10px] shadow-sm">
                        {p.tag || p.category}
                      </span>
                    </div>

                    <div className="p-4">
                      <p className="text-[11px] text-[#1B4D3E] font-medium flex items-center gap-1">
                        <span>📍</span> {p.village}
                      </p>
                      <h3 className="font-serif font-bold text-sm text-stone-900 mt-1 line-clamp-2 min-h-[2.5rem] hover:text-[#B84A27] transition">
                        {p.name}
                      </h3>
                      <p className="text-[11px] text-stone-500 mt-1 line-clamp-1">
                        Nghệ nhân: {p.artisan}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-2 flex items-center justify-between border-t border-stone-100">
                    <span className="font-bold text-sm text-[#B84A27]">
                      {formatVND(p.price)}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => setDetailProduct(p)}
                        className="px-2.5 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 text-[11px] font-semibold transition"
                      >
                        Chi tiết
                      </button>
                      <button
                        onClick={() => addToCart(p)}
                        className="px-3 py-1.5 rounded-full bg-[#B84A27] hover:bg-[#9E3B1E] text-white text-[11px] font-bold transition shadow-sm"
                      >
                        + Giỏ
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 2: TƯ VẤN AI ================= */}
        {currentTab === 'ai' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-[#5A2310] to-[#1B4D3E] p-8 rounded-3xl text-white shadow-lg">
              <span className="text-xs uppercase tracking-wider px-3 py-1 rounded-full bg-white/15 text-amber-300 font-semibold">
                AI Cultural Concierge • Part 5
              </span>
              <h2 className="font-serif text-3xl font-bold mt-3">
                Trợ Lý AI Tư Vấn Quà Tặng Văn Hóa & Phong Thủy
              </h2>
              <p className="text-xs md:text-sm text-stone-200 mt-2 max-w-2xl">
                Hệ thống gợi ý vật phẩm OCOP dựa trên ngân sách, dịp tặng quà và ngũ hành
                tương sinh, kèm tự động tạo thông điệp thiệp tặng ngoại giao.
              </p>
            </div>

            <div className="grid md:grid-cols-12 gap-6">
              <div className="md:col-span-5 bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600">
                    1. Dịp tặng quà
                  </label>
                  <select
                    value={aiOccasion}
                    onChange={(e) => setAiOccasion(e.target.value)}
                    className="w-full mt-1.5 p-2.5 rounded-xl border border-stone-200 text-xs font-medium bg-[#FAF6F0]"
                  >
                    <option>Quà ngoại giao / Đối tác doanh nghiệp</option>
                    <option>Mừng tân gia / Khai trương hồng phát</option>
                    <option>Tri ân lãnh đạo / Khách VIP</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600">
                    2. Bản mệnh người nhận (Ngũ hành)
                  </label>
                  <div className="grid grid-cols-5 gap-2 mt-1.5">
                    {['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ'].map((el) => (
                      <button
                        key={el}
                        onClick={() => setAiElement(el)}
                        className={`py-2 rounded-xl text-xs font-bold border ${
                          aiElement === el
                            ? 'bg-[#1B4D3E] text-white border-[#1B4D3E]'
                            : 'bg-[#FAF6F0] text-stone-700 border-stone-200'
                        }`}
                      >
                        {el}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600">
                    3. Ngân sách tối đa:{' '}
                    <span className="text-[#B84A27] font-extrabold">
                      {formatVND(aiBudget)}
                    </span>
                  </label>
                  <input
                    type="range"
                    min="700000"
                    max="4000000"
                    step="150000"
                    value={aiBudget}
                    onChange={(e) => setAiBudget(Number(e.target.value))}
                    className="w-full mt-2 accent-[#B84A27]"
                  />
                </div>

                <button
                  onClick={handleRunAI}
                  className="w-full py-3 bg-[#B84A27] hover:bg-[#9E3B1E] text-white font-bold text-xs rounded-xl shadow transition"
                >
                  ✨ Phân tích & Đề xuất vật phẩm
                </button>
              </div>

              <div className="md:col-span-7 bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
                <h3 className="font-serif font-bold text-lg text-[#1B4D3E] mb-3">
                  Kết quả đề xuất từ AI Concierge
                </h3>
                {!aiResult ? (
                  <p className="text-xs text-stone-500 py-12 text-center">
                    Hãy chọn tiêu chí bên trái và nhấn &ldquo;Phân tích & Đề xuất vật phẩm&rdquo;...
                  </p>
                ) : (
                  <div className="space-y-4">
                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-stone-700">
                      <strong>💌 Lời chúc AI soạn sẵn ({aiOccasion} - Mệnh {aiElement}):</strong>{' '}
                      &ldquo;Kính chúc Quý đối tác mệnh {aiElement} thịnh vượng, vạn sự hanh thông như
                      tuyệt tác di sản Việt Nam bền vững qua trăm năm.&rdquo;
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {aiResult.slice(0, 4).map((p) => (
                        <div
                          key={p.id}
                          className="p-3 rounded-xl border border-stone-200 flex gap-3 items-center"
                        >
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
                          />
                          <div className="flex-grow">
                            <h4 className="font-bold text-xs text-stone-900 line-clamp-1">
                              {p.name}
                            </h4>
                            <p className="text-[11px] text-stone-500">{p.village}</p>
                            <div className="flex items-center justify-between mt-1">
                              <span className="text-xs font-bold text-[#B84A27]">
                                {formatVND(p.price)}
                              </span>
                              <button
                                onClick={() => addToCart(p)}
                                className="text-[10px] px-2 py-1 rounded bg-[#1B4D3E] text-white font-semibold"
                              >
                                + Thêm
                              </button>
                            </div>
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

        {/* ================= TAB 3: ĐƠN HÀNG ================= */}
        {currentTab === 'orders' && (
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-bold text-[#1B4D3E]">
                Tra Cứu Đơn Hàng & Hóa Đơn Điện Tử (NĐ 123/2020/NĐ-CP)
              </h2>
              <button
                onClick={fetchOrders}
                className="px-3 py-1.5 rounded-full bg-stone-100 hover:bg-stone-200 text-xs font-semibold"
              >
                🔄 Làm mới
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="p-4 rounded-xl bg-[#FAF6F0] border border-amber-200 text-xs space-y-2">
                <div className="flex flex-wrap justify-between gap-2">
                  <strong>Mã đơn: #VCH-2026-8821</strong>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                    Đang vận chuyển (Bảo hiểm rơi vỡ 100%)
                  </span>
                </div>
                <p className="text-stone-600">
                  Khách hàng: Nguyễn Minh Quân — Công ty TNHH Thương Mại Quốc Tế Á Châu (B2B) • MST: 0316889921
                </p>
                <p className="font-bold text-[#B84A27]">
                  Tổng thanh toán: 8.629.200 ₫ (Đã bao gồm VAT 8% & phát hành e-Invoice)
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => {
                  let parsedItems = [];
                  try {
                    parsedItems = JSON.parse(ord.itemsJson || '[]');
                  } catch {
                    parsedItems = [];
                  }
                  return (
                    <div
                      key={ord.id || ord.orderCode}
                      className="p-4 rounded-xl bg-[#FAF6F0] border border-amber-200 text-xs space-y-2"
                    >
                      <div className="flex flex-wrap justify-between gap-2">
                        <strong>Mã đơn: #{ord.orderCode}</strong>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                          {ord.status}
                        </span>
                      </div>
                      <p className="text-stone-700 font-medium">
                        Người nhận: {ord.customerName}
                        {ord.companyName ? ` • Đơn vị: ${ord.companyName}` : ''}
                        {ord.taxCode ? ` • MST: ${ord.taxCode}` : ''}
                      </p>
                      {parsedItems.length > 0 && (
                        <div className="text-[11px] text-stone-600 bg-white p-2.5 rounded-lg border border-stone-200/70">
                          {parsedItems.map((it, idx) => (
                            <div key={idx} className="flex justify-between py-0.5">
                              <span>
                                • {it.name} (x{it.qty})
                              </span>
                              <span className="font-semibold">{formatVND(it.price * it.qty)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      <div className="flex justify-between items-center pt-1">
                        <span className="text-stone-500">
                          VAT (8%): {formatVND(ord.vatAmount)} •{' '}
                          {ord.invoiceIssued ? 'Đã xuất e-Invoice' : 'Hóa đơn bán lẻ'}
                        </span>
                        <span className="font-bold text-sm text-[#B84A27]">
                          Tổng thanh toán: {formatVND(ord.totalAmount)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 4: QUẢN TRỊ & BEP ================= */}
        {currentTab === 'admin' && (
          <div className="space-y-6">
            {!isAdminAuth ? (
              <div className="max-w-md mx-auto bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4 text-center">
                <h3 className="font-serif text-xl font-bold text-[#1B4D3E]">
                  🔒 Xác Thực Quyền Quản Trị Viên
                </h3>
                <p className="text-xs text-stone-500">
                  Nhập mã PIN quản trị (Mặc định demo: <strong>123456</strong>) để mở khóa Quản lý
                  sản phẩm và Mô hình tài chính BEP.
                </p>
                <input
                  type="password"
                  placeholder="Nhập mã PIN..."
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-stone-200 text-xs text-center"
                />
                <button
                  onClick={() => {
                    if (adminPin === '123456' || adminPin === 'admin') {
                      setIsAdminAuth(true);
                    } else {
                      alert('Mã PIN không đúng! Gợi ý: 123456');
                    }
                  }}
                  className="w-full py-2.5 bg-[#B84A27] text-white font-bold text-xs rounded-xl"
                >
                  Đăng nhập Quản trị
                </button>
              </div>
            ) : (
              <>
                {/* BẢNG ĐIỀU KHIỂN BEP */}
                <div className="bg-stone-900 text-white p-8 rounded-3xl shadow-lg flex justify-between items-center">
                  <div>
                    <span className="text-xs uppercase tracking-wider px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 font-semibold">
                      Financial Modeling • Part 2.2
                    </span>
                    <h2 className="font-serif text-3xl font-bold mt-2">
                      Bảng Điều Khiển Điểm Hòa Vốn (Break-Even Point - BEP)
                    </h2>
                    <p className="text-xs text-stone-300 mt-1">
                      Công thức: Q_BEP = Định phí (FC) / (Giá bán trung bình P - Biến phí đơn vị V)
                    </p>
                  </div>
                  <button
                    onClick={() => setIsAdminAuth(false)}
                    className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs"
                  >
                    Đăng xuất
                  </button>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-stone-200 grid md:grid-cols-2 gap-6 shadow-sm">
                  <div className="space-y-4 text-xs font-semibold">
                    <div>
                      <label className="flex justify-between">
                        <span>Định phí vận hành/tháng (FC):</span>
                        <span className="text-[#B84A27] font-bold">{formatVND(fc)}</span>
                      </label>
                      <input
                        type="range"
                        min="20000000"
                        max="100000000"
                        step="5000000"
                        value={fc}
                        onChange={(e) => setFc(Number(e.target.value))}
                        className="w-full mt-1.5 accent-[#B84A27]"
                      />
                    </div>
                    <div>
                      <label className="flex justify-between">
                        <span>Giá trị đơn hàng bình quân (P):</span>
                        <span className="text-[#1B4D3E] font-bold">{formatVND(priceP)}</span>
                      </label>
                      <input
                        type="range"
                        min="800000"
                        max="3500000"
                        step="100000"
                        value={priceP}
                        onChange={(e) => setPriceP(Number(e.target.value))}
                        className="w-full mt-1.5 accent-[#1B4D3E]"
                      />
                    </div>
                    <div>
                      <label className="flex justify-between">
                        <span>Biến phí trên mỗi đơn hàng (V):</span>
                        <span className="text-stone-700 font-bold">{formatVND(varV)}</span>
                      </label>
                      <input
                        type="range"
                        min="400000"
                        max="2000000"
                        step="50000"
                        value={varV}
                        onChange={(e) => setVarV(Number(e.target.value))}
                        className="w-full mt-1.5 accent-stone-700"
                      />
                    </div>
                  </div>

                  <div className="bg-[#FAF6F0] p-6 rounded-2xl border border-amber-200/80 flex flex-col justify-center space-y-3">
                    <div className="bg-white p-4 rounded-xl border border-stone-200/80">
                      <p className="text-xs text-stone-500">
                        Sản lượng hòa vốn (Q<sub>BEP</sub>):
                      </p>
                      <p className="text-2xl font-extrabold text-[#B84A27]">
                        {qBep} đơn hàng / tháng
                      </p>
                    </div>
                    <div className="bg-white p-4 rounded-xl border border-stone-200/80">
                      <p className="text-xs text-stone-500">
                        Doanh thu hòa vốn (TR<sub>BEP</sub>):
                      </p>
                      <p className="text-2xl font-extrabold text-[#1B4D3E]">
                        {formatVND(trBep)} / tháng
                      </p>
                    </div>
                  </div>
                </div>

                {/* QUẢN LÝ SẢN PHẨM (THÊM / SỬA / XÓA) */}
                <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-5">
                  <h3 className="font-serif text-xl font-bold text-[#1B4D3E]">
                    📦 Quản Lý Sản Phẩm OCOP (Thêm / Sửa / Xóa)
                  </h3>

                  <form onSubmit={handleSaveProduct} className="grid sm:grid-cols-3 gap-3 text-xs">
                    <input
                      type="text"
                      required
                      placeholder="Tên sản phẩm..."
                      value={formProduct.name}
                      onChange={(e) => setFormProduct({ ...formProduct, name: e.target.value })}
                      className="p-2.5 rounded-xl border border-stone-200 bg-[#FAF6F0]"
                    />
                    <select
                      value={formProduct.category}
                      onChange={(e) => setFormProduct({ ...formProduct, category: e.target.value })}
                      className="p-2.5 rounded-xl border border-stone-200 bg-[#FAF6F0]"
                    >
                      <option>Gốm sứ cổ truyền</option>
                      <option>Lụa & Sơn mài</option>
                      <option>Trà & Trầm hương</option>
                    </select>
                    <input
                      type="number"
                      required
                      placeholder="Giá bán (VNĐ)..."
                      value={formProduct.price}
                      onChange={(e) => setFormProduct({ ...formProduct, price: e.target.value })}
                      className="p-2.5 rounded-xl border border-stone-200 bg-[#FAF6F0]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Làng nghề (VD: Bát Tràng, Hà Nội)..."
                      value={formProduct.village}
                      onChange={(e) => setFormProduct({ ...formProduct, village: e.target.value })}
                      className="p-2.5 rounded-xl border border-stone-200 bg-[#FAF6F0]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Nghệ nhân / Hợp tác xã..."
                      value={formProduct.artisan}
                      onChange={(e) => setFormProduct({ ...formProduct, artisan: e.target.value })}
                      className="p-2.5 rounded-xl border border-stone-200 bg-[#FAF6F0]"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Link ảnh sản phẩm (URL)..."
                      value={formProduct.image}
                      onChange={(e) => setFormProduct({ ...formProduct, image: e.target.value })}
                      className="p-2.5 rounded-xl border border-stone-200 bg-[#FAF6F0]"
                    />
                    <input
                      type="text"
                      placeholder="Mô tả chi tiết sản phẩm..."
                      value={formProduct.desc}
                      onChange={(e) => setFormProduct({ ...formProduct, desc: e.target.value })}
                      className="sm:col-span-2 p-2.5 rounded-xl border border-stone-200 bg-[#FAF6F0]"
                    />
                    <button
                      type="submit"
                      className="p-2.5 rounded-xl bg-[#1B4D3E] hover:bg-[#143d30] text-white font-bold"
                    >
                      {editingId ? '💾 Cập nhật sản phẩm' : '+ Thêm sản phẩm mới'}
                    </button>
                  </form>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-stone-200 text-stone-500">
                          <th className="py-2">Mã</th>
                          <th className="py-2">Sản phẩm</th>
                          <th className="py-2">Danh mục</th>
                          <th className="py-2">Giá</th>
                          <th className="py-2 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.map((p) => (
                          <tr key={p.id} className="border-b border-stone-100">
                            <td className="py-2.5 font-mono text-[11px]">{p.id}</td>
                            <td className="py-2.5 font-bold">{p.name}</td>
                            <td className="py-2.5">{p.category}</td>
                            <td className="py-2.5 text-[#B84A27] font-bold">{formatVND(p.price)}</td>
                            <td className="py-2.5 text-right space-x-2">
                              <button
                                onClick={() => {
                                  setEditingId(p.id);
                                  setFormProduct({
                                    name: p.name,
                                    category: p.category,
                                    village: p.village,
                                    artisan: p.artisan,
                                    ocop: p.ocop,
                                    price: p.price,
                                    image: p.image,
                                    desc: p.desc || ''
                                  });
                                }}
                                className="px-2.5 py-1 rounded bg-amber-100 text-amber-900 font-semibold"
                              >
                                Sửa
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(p.id)}
                                className="px-2.5 py-1 rounded bg-red-100 text-red-700 font-semibold"
                              >
                                Xóa
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </main>

      {/* MODAL CHI TIẾT SẢN PHẨM */}
      {detailProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl grid md:grid-cols-2">
            <div className="h-64 md:h-auto bg-stone-100 relative">
              <img
                src={detailProduct.image}
                alt={detailProduct.name}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-amber-400 text-stone-950 font-extrabold text-xs shadow">
                ★ OCOP {detailProduct.ocop} Sao
              </span>
            </div>
            <div className="p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-[#1B4D3E] uppercase">
                    {detailProduct.category}
                  </span>
                  <button
                    onClick={() => setDetailProduct(null)}
                    className="w-7 h-7 rounded-full bg-stone-100 text-stone-600 font-bold text-xs"
                  >
                    ✕
                  </button>
                </div>
                <h3 className="font-serif text-xl font-bold text-stone-900">
                  {detailProduct.name}
                </h3>
                <p className="text-lg font-extrabold text-[#B84A27]">
                  {formatVND(detailProduct.price)}
                </p>
                <div className="text-xs text-stone-600 space-y-1 pt-2 border-t border-stone-100">
                  <p>
                    <strong>📍 Làng nghề:</strong> {detailProduct.village}
                  </p>
                  <p>
                    <strong>👨‍🎨 Nghệ nhân chế tác:</strong> {detailProduct.artisan}
                  </p>
                  <p className="pt-2 text-stone-700 leading-relaxed">
                    {detailProduct.desc ||
                      'Sản phẩm thủ công mỹ nghệ chính hãng có tem truy xuất nguồn gốc QR và bảo hiểm vận chuyển rơi vỡ 100%.'}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-stone-100">
                <button
                  onClick={() => {
                    addToCart(detailProduct);
                    setDetailProduct(null);
                    setIsCartOpen(true);
                  }}
                  className="w-full py-2.5 rounded-full bg-[#B84A27] hover:bg-[#9E3B1E] text-white font-bold text-xs shadow"
                >
                  + Thêm vào giỏ & Thanh toán ngay
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DRAWER GIỎ HÀNG & THANH TOÁN */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-md h-full p-6 flex flex-col justify-between shadow-2xl overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <h3 className="font-serif font-bold text-lg text-[#1B4D3E]">
                  Giỏ hàng & Thanh toán ({totalCartQty})
                </h3>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center font-bold text-stone-600 hover:bg-stone-200"
                >
                  ✕
                </button>
              </div>

              {/* Danh sách món trong giỏ */}
              <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                {cart.length === 0 ? (
                  <p className="text-xs text-stone-500 text-center py-6">
                    Giỏ hàng của bạn đang trống.
                  </p>
                ) : (
                  cart.map((item) => {
                    const prod = products.find((p) => p.id === item.id);
                    if (!prod) return null;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 bg-[#FAF6F0] p-2.5 rounded-xl border border-stone-200/80"
                      >
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="w-11 h-11 rounded-lg object-cover"
                        />
                        <div className="flex-grow">
                          <h4 className="font-bold text-xs text-stone-900 line-clamp-1">
                            {prod.name}
                          </h4>
                          <p className="text-xs text-[#B84A27] font-bold">
                            {formatVND(prod.price)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => updateQty(item.id, -1)}
                            className="w-6 h-6 rounded bg-white border text-xs font-bold"
                          >
                            -
                          </button>
                          <span className="text-xs font-bold px-1">{item.qty}</span>
                          <button
                            onClick={() => updateQty(item.id, 1)}
                            className="w-6 h-6 rounded bg-white border text-xs font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Thông tin giao hàng & Hóa đơn e-Invoice */}
              {cart.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t text-xs">
                  <p className="font-bold text-stone-700 uppercase">
                    1. Thông tin người nhận & e-Invoice (Tùy chọn)
                  </p>
                  <input
                    type="text"
                    placeholder="Họ và tên người nhận (*)"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full p-2 rounded-lg border border-stone-200 bg-[#FAF6F0]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Tên công ty (B2B)"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full p-2 rounded-lg border border-stone-200 bg-[#FAF6F0]"
                    />
                    <input
                      type="text"
                      placeholder="Mã số thuế"
                      value={taxCode}
                      onChange={(e) => setTaxCode(e.target.value)}
                      className="w-full p-2 rounded-lg border border-stone-200 bg-[#FAF6F0]"
                    />
                  </div>

                  <p className="font-bold text-stone-700 uppercase pt-1">
                    2. Phương thức vận chuyển
                  </p>
                  <select
                    value={shippingMethod}
                    onChange={(e) => setShippingMethod(e.target.value)}
                    className="w-full p-2 rounded-lg border border-stone-200 bg-[#FAF6F0] font-medium"
                  >
                    {SHIPPING_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label} ({opt.fee === 0 ? 'Miễn phí' : formatVND(opt.fee)})
                      </option>
                    ))}
                  </select>

                  <p className="font-bold text-stone-700 uppercase pt-1">
                    3. Phương thức thanh toán
                  </p>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full p-2 rounded-lg border border-stone-200 bg-[#FAF6F0] font-medium"
                  >
                    <option>Chuyển khoản QR Doanh nghiệp</option>
                    <option>Thanh toán COD (Đồng kiểm khi nhận hàng)</option>
                    <option>Hợp đồng công nợ B2B 30 ngày</option>
                  </select>
                </div>
              )}
            </div>

            <div className="border-t pt-3 space-y-2 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Tạm tính:</span>
                <span>{formatVND(subtotalPrice)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Thuế GTGT (VAT 8% - NĐ 123):</span>
                <span>{formatVND(vatAmount)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Phí vận chuyển (Bảo hiểm 100%):</span>
                <span>{formatVND(shippingFee)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold pt-1 border-t">
                <span>Tổng thanh toán:</span>
                <span className="text-[#B84A27]">{formatVND(finalTotalPrice)}</span>
              </div>
              <button
                onClick={handleCheckout}
                className="w-full py-3 bg-[#B84A27] hover:bg-[#9E3B1E] text-white font-bold text-xs rounded-full shadow transition"
              >
                Xác nhận đặt hàng & Xuất e-Invoice →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}