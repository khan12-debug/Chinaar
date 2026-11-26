import { Component, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import './daraz.css';
import { Shell } from './ui';
import {
  Account,
  Cart,
  Checkout,
  Help,
  Home,
  Listing,
  Login,
  Product,
  Sell,
  Signup,
  StorePage,
} from './shop';
import {
  SellerFinance,
  SellerHome,
  SellerInbox,
  SellerOrders,
  SellerProductForm,
  SellerProducts,
  SellerQuestions,
  SellerReferrals,
  SellerReviews,
  SellerStore,
  SellerVouchers,
} from './seller';
import {
  AdminCampaigns,
  AdminCategories,
  AdminFlash,
  AdminCustomers,
  AdminHome,
  AdminOrders,
  AdminProducts,
  AdminReferrals,
  AdminSellers,
  AdminTickets,
  AdminVouchers,
} from './admin';

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

class Boundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <pre style={{ color: '#b00020', background: '#fff', padding: 24, whiteSpace: 'pre-wrap' }}>
          {String(this.state.error?.stack || this.state.error)}
        </pre>
      );
    }
    return this.props.children;
  }
}

export default function DarazApp() {
  return (
    <Boundary>
      <ScrollTop />
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Home />} />
          <Route path="search" element={<Listing />} />
          <Route path="flash" element={<Listing />} />
          <Route path="c/:slug" element={<Listing />} />
          <Route path="p/:id" element={<Product />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="store/:slug" element={<StorePage />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route path="help" element={<Help />} />
          <Route path="sell" element={<Sell />} />
          <Route path="account/*" element={<Account />} />
        </Route>
        <Route path="seller" element={<SellerHome />} />
        <Route path="seller/referrals" element={<SellerReferrals />} />
        <Route path="seller/products" element={<SellerProducts />} />
        <Route path="seller/products/new" element={<SellerProductForm />} />
        <Route path="seller/products/:id" element={<SellerProductForm />} />
        <Route path="seller/orders" element={<SellerOrders />} />
        <Route path="seller/vouchers" element={<SellerVouchers />} />
        <Route path="seller/inbox" element={<SellerInbox />} />
        <Route path="seller/questions" element={<SellerQuestions />} />
        <Route path="seller/reviews" element={<SellerReviews />} />
        <Route path="seller/finance" element={<SellerFinance />} />
        <Route path="seller/store" element={<SellerStore />} />
        <Route path="admin" element={<AdminHome />} />
        <Route path="admin/referrals" element={<AdminReferrals />} />
        <Route path="admin/sellers" element={<AdminSellers />} />
        <Route path="admin/products" element={<AdminProducts />} />
        <Route path="admin/orders" element={<AdminOrders />} />
        <Route path="admin/customers" element={<AdminCustomers />} />
        <Route path="admin/flash" element={<AdminFlash />} />
        <Route path="admin/campaigns" element={<AdminCampaigns />} />
        <Route path="admin/vouchers" element={<AdminVouchers />} />
        <Route path="admin/categories" element={<AdminCategories />} />
        <Route path="admin/tickets" element={<AdminTickets />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Boundary>
  );
}
