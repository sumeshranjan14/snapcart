import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Home from "./pages/Home";
import Scanner from "./pages/Scanner";
import Cart from "./pages/Cart";
import Payment from "./pages/Payment";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import OwnerLogin from "./pages/owner/OwnerLogin";
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import Inventory from "./pages/owner/Inventory";
import Verifier from "./pages/owner/Verifier";
import Header from "./components/Header";
import Navbar from "./components/Navbar";

function MainLayout() {
  const location = useLocation();
  const [cartCount, setCartCount] = useState(0);

  // Compute live cart count from localStorage
  useEffect(() => {
    const updateCount = () => {
      try {
        const cart = JSON.parse(localStorage.getItem("cart") || "[]");
        const count = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
        setCartCount(count);
      } catch {
        setCartCount(0);
      }
    };

    updateCount();
    window.addEventListener("storage", updateCount);
    const interval = setInterval(updateCount, 1000);
    return () => {
      window.removeEventListener("storage", updateCount);
      clearInterval(interval);
    };
  }, [location]);

  const isOwnerRoute = location.pathname.startsWith("/owner");
  const isHome = location.pathname === "/";

  return (
    <div className={`app-container ${isOwnerRoute ? "wide-container" : ""}`}>
      {/* Top Navigation Header for Shopper Routes */}
      {!isOwnerRoute && (
        <Header storeName="DMart Supermarket" showBack={!isHome} />
      )}

      {/* Page Content */}
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/scanner/:storeId" element={<Scanner />} />
          <Route path="/cart/:storeId" element={<Cart />} />
          <Route path="/payment/:storeId" element={<Payment />} />
          <Route path="/owner/login" element={<OwnerLogin />} />
          <Route path="/owner/dashboard/:storeId" element={<OwnerDashboard />} />
          <Route path="/owner/inventory/:storeId" element={<Inventory />} />
          <Route path="/owner/verifier/:storeId" element={<Verifier />} />
        </Routes>
      </main>

      {/* Floating Bottom App Bar for Shopper Routes */}
      {!isOwnerRoute && <Navbar cartCount={cartCount} storeId="store1" />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <MainLayout />
    </BrowserRouter>
  );
}