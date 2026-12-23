import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { ConsultationProvider } from './context/ConsultationContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { HomePage } from './pages/HomePage';
import { CollectionsPage } from './pages/CollectionsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ConsultationPage } from './pages/ConsultationPage';
import { CartPage } from './pages/CartPage';
import { RequestStatusPage } from './pages/RequestStatusPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderStatusPage } from './pages/OrderStatusPage';
import { OwnerPortalPage } from './pages/OwnerPortalPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <ConsultationProvider>
          <ScrollToTop />
          <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />
            <main id="main-content" style={{ flex: 1 }}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/collections" element={<CollectionsPage />} />
                <Route path="/products/:slug" element={<ProductDetailPage />} />
                <Route path="/consultation" element={<ConsultationPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/requests" element={<RequestStatusPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/orders" element={<OrderStatusPage />} />
                <Route path="/owner" element={<OwnerPortalPage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </main>
            <Footer />
            <CartDrawer />
          </div>
        </ConsultationProvider>
      </CartProvider>
    </BrowserRouter>
  );
}
