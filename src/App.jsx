import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Scanner from "./pages/Scanner";
import Cart from "./pages/Cart";
import Payment from "./pages/Payment";
import OwnerLogin from "./pages/owner/OwnerLogin";
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import Inventory from "./pages/owner/Inventory";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/scanner/:storeId" element={<Scanner />} />
        <Route path="/cart/:storeId" element={<Cart />} />
        <Route path="/payment/:storeId" element={<Payment />} />
        <Route path="/owner/login" element={<OwnerLogin />} />
        <Route path="/owner/dashboard/:storeId" element={<OwnerDashboard />} />
        <Route path="/owner/inventory/:storeId" element={<Inventory />} />
      </Routes>
    </BrowserRouter>
  );
}