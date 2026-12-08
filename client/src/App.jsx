import { Routes, Route } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import HomePage from './pages/Home.jsx'
import AuthModal from './pages/Login.jsx'
import ShopPage from './pages/Shop.jsx'
import CartPage from './pages/Cart.jsx'
import ProductPage from './pages/ProductDetail.jsx'
import AdminRoute from './components/common/AdminRoute.jsx'
import AdminLayout from './pages/Admin/Adminlayout.jsx'
import AdminDashboard from './pages/Admin/AdminDashboard.jsx'
import AdminOrders from './pages/Admin/Adminorders.jsx'
import AdminOrderDetails from './pages/Admin/AdminOrderDetails.jsx'
import AdminProducts from './pages/Admin/Products.jsx'
import AdminProductForm from './pages/Admin/ProductForm.jsx'

import CheckoutPage from './pages/Checkout.jsx'
import UserProfile from './pages/UserProfile.jsx'
import OrderConfirmation from './pages/Orderconformation.jsx'

import { CartProvider } from './context/CartContext.jsx'

function App() {
  return (
    <CartProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/order-confirmation" element={<OrderConfirmation />} />
        <Route path="/product/:id" element={<ProductPage />} />

        {/* Admin Routes — guarded here for UX; the API is the real gate. */}
        <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="orders/:orderId" element={<AdminOrderDetails />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/new" element={<AdminProductForm />} />
          <Route path="products/:productId/edit" element={<AdminProductForm />} />
        </Route>
        
        <Route path="/profile" element={<UserProfile />} />
      </Routes>
      <AuthModal />
      <Analytics />
    </CartProvider>
  )
}

export default App
