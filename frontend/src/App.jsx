import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Toasts from './components/Toasts.jsx';
import VerifyPhoneModal from './components/VerifyPhoneModal.jsx';
import { Spinner, btn } from './components/ui.jsx';
import { useStore } from './context/StoreContext.jsx';
import HomePage from './pages/HomePage.jsx';
import ShopPage from './pages/ShopPage.jsx';
import ProductPage from './pages/ProductPage.jsx';
import AdvisorPage from './pages/AdvisorPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import OrdersPage from './pages/OrdersPage.jsx';
import OrderDetailPage from './pages/OrderDetailPage.jsx';
import InvoicePage from './pages/InvoicePage.jsx';
import CertificatesPage from './pages/CertificatesPage.jsx';
import VerifyPage from './pages/VerifyPage.jsx';
import HelpPage from './pages/HelpPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import AdminLayout from './pages/admin/AdminLayout.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminProducts from './pages/admin/AdminProducts.jsx';
import AdminOrders from './pages/admin/AdminOrders.jsx';

function ServerStatus() {
  const { productsState, serverWaking, loadProducts } = useStore();
  if (productsState === 'loading' && serverWaking) {
    return (
      <div className="no-print flex items-center justify-center gap-3 bg-amber-100 px-4 py-2 text-xs font-semibold text-amber-950" role="status">
        <Spinner className="h-3.5 w-3.5" /> Waking up the server (free hosting sleeps when idle) — this can take up to a minute…
      </div>
    );
  }
  if (productsState === 'error') {
    return (
      <div className="no-print flex flex-wrap items-center justify-center gap-3 bg-red-100 px-4 py-2 text-xs font-semibold text-red-900" role="alert">
        Could not load the catalogue from the server.
        <button onClick={loadProducts} className={btn.small}>
          Try again
        </button>
      </div>
    );
  }
  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <div className="no-print">
        <Header />
        <ServerStatus />
      </div>
      <main id="main" className="flex-grow">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/advisor" element={<AdvisorPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:code" element={<OrderDetailPage />} />
          <Route path="/orders/:code/invoice" element={<InvoicePage />} />
          <Route path="/orders/:code/certificates" element={<CertificatesPage />} />
          <Route path="/verify" element={<VerifyPage />} />
          <Route path="/verify/:serial" element={<VerifyPage />} />
          <Route path="/help/:slug" element={<HelpPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <div className="no-print">
        <Footer />
      </div>
      <CartDrawer />
      <VerifyPhoneModal />
      <Toasts />
    </div>
  );
}
