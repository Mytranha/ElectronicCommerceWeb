import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api.js';

export default function ProductListPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [detailProduct, setDetailProduct] = useState(null);

  const formatVND = (num) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
      Number(num || 0)
    );

  useEffect(() => {
    let active = true;
    api
      .get('/products')
      .then(({ data }) => {
        if (active) setProducts(data.data ?? []);
      })
      .catch(() => {
        // Thử gọi trực tiếp cổng 5000 nếu cấu hình baseURL trong api.js bị lệch
        fetch('http://localhost:5000/api/v1/products')
          .then((res) => res.json())
          .then((json) => {
            if (active && json.data) {
              setProducts(json.data);
              setError('');
            }
          })
          .catch(() => {
            if (active) {
              setError(
                'Không thể tải danh sách sản phẩm. Vui lòng kiểm tra lại Backend API và Database.'
              );
            }
          });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = products.filter((p) => {
    const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
    const matchSearch =
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.village?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.artisan?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <main className="min-h-screen bg-[#FAF6F0] text-stone-800 py-8 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header điều hướng */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#B84A27]">
              DANH MỤC DI SẢN • V-CRAFTHUB
            </p>
            <h1 className="font-serif text-3xl font-bold text-[#1B4D3E] mt-1">
              Tất Cả Sản Vật OCOP Việt Nam
            </h1>
          </div>
          <Link
            to="/"
            className="px-4 py-2 rounded-full bg-white border border-stone-200 text-xs font-bold text-stone-700 hover:bg-stone-100 shadow-sm transition"
          >
            ← Quay về Trang chủ
          </Link>
        </div>

        {/* Thanh tìm kiếm & lọc danh mục */}
        <div className="bg-white rounded-2xl p-4 border border-stone-200/80 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all', label: '✨ Tất cả' },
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

          <input
            type="text"
            placeholder="🔍 Tìm tên sản phẩm, làng nghề, nghệ nhân..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-64 px-4 py-1.5 rounded-full bg-[#FAF6F0] border border-stone-200 text-xs focus:outline-none focus:border-[#B84A27]"
          />
        </div>

        {/* Trạng thái tải dữ liệu */}
        {loading && (
          <p role="status" className="text-center py-12 text-sm text-stone-500">
            Đang tải danh sách sản vật OCOP...
          </p>
        )}

        {error && (
          <div
            role="alert"
            className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs"
          >
            {error}
          </div>
        )}

        {!loading && !error && filteredProducts.length === 0 && (
          <p className="text-center py-12 text-sm text-stone-500">
            Chưa có sản phẩm nào phù hợp. Hãy chạy lệnh seed dữ liệu hoặc thêm sản phẩm mới.
          </p>
        )}

        {/* Lưới hiển thị sản phẩm */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <article
              key={product.id}
              className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-52 bg-stone-100 overflow-hidden">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="w-full h-full flex items-center justify-center text-3xl font-serif font-bold text-[#B84A27] bg-amber-50"
                    >
                      {product.name?.slice(0, 1) ?? 'P'}
                    </div>
                  )}
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-amber-400 text-stone-950 font-extrabold text-[10px] shadow">
                    ★ OCOP {product.ocop || 5} Sao
                  </span>
                  <span className="absolute bottom-2.5 left-3 px-2.5 py-0.5 rounded-md bg-white/90 backdrop-blur text-stone-700 font-semibold text-[10px] shadow-sm">
                    {product.tag || product.category}
                  </span>
                </div>

                <div className="p-4 space-y-1.5">
                  <p className="text-[11px] text-[#1B4D3E] font-medium">
                    📍 {product.village || 'Làng nghề Việt Nam'}
                  </p>
                  <h2 className="font-serif font-bold text-sm text-stone-900 line-clamp-2 min-h-[2.5rem]">
                    {product.name}
                  </h2>
                  <p className="text-xs text-stone-600 line-clamp-2">
                    {product.desc || 'Tuyệt tác thủ công mỹ nghệ truyền thống Việt Nam.'}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4 pt-2 flex items-center justify-between border-t border-stone-100">
                <strong className="text-sm font-bold text-[#B84A27]">
                  {formatVND(product.price)}
                </strong>
                <button
                  onClick={() => setDetailProduct(product)}
                  className="px-3 py-1.5 rounded-full bg-[#1B4D3E] hover:bg-[#143d30] text-white text-[11px] font-semibold transition"
                >
                  Xem chi tiết
                </button>
              </div>
            </article>
          ))}
        </section>
      </div>

      {/* Modal chi tiết sản phẩm */}
      {detailProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-bold text-[#1B4D3E] uppercase">
                  {detailProduct.category} • OCOP {detailProduct.ocop || 5}★
                </span>
                <h3 className="font-serif text-xl font-bold text-stone-900 mt-1">
                  {detailProduct.name}
                </h3>
              </div>
              <button
                onClick={() => setDetailProduct(null)}
                className="w-8 h-8 rounded-full bg-stone-100 text-stone-600 font-bold text-xs"
              >
                ✕
              </button>
            </div>

            {detailProduct.image && (
              <img
                src={detailProduct.image}
                alt={detailProduct.name}
                className="w-full h-56 object-cover rounded-2xl"
              />
            )}

            <div className="text-xs text-stone-600 space-y-1.5">
              <p>
                <strong>📍 Làng nghề:</strong> {detailProduct.village}
              </p>
              <p>
                <strong>👨‍🎨 Nghệ nhân chế tác:</strong> {detailProduct.artisan}
              </p>
              <p className="text-stone-700 pt-1">
                {detailProduct.desc || 'Sản phẩm đạt chuẩn OCOP có tem QR truy xuất nguồn gốc.'}
              </p>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-stone-200">
              <span className="text-lg font-extrabold text-[#B84A27]">
                {formatVND(detailProduct.price)}
              </span>
              <Link
                to="/"
                className="px-4 py-2 rounded-full bg-[#B84A27] text-white text-xs font-bold"
              >
                Đặt mua tại Cửa hàng →
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}