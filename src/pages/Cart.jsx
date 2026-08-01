import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { calculateGST } from "../utils/gst";
import CartItem from "../components/CartItem";

export default function Cart() {
  const { storeId } = useParams();
  const navigate = useNavigate();

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart") || "[]");
    } catch {
      return [];
    }
  });

  const [promoCode, setPromoCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [promoError, setPromoError] = useState("");
  const [promoSuccess, setPromoSuccess] = useState("");

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const updateQuantity = (id, newQty) => {
    if (newQty <= 0) {
      setCart(prev => prev.filter(item => item.id !== id));
    } else {
      setCart(prev => prev.map(item => item.id === id ? { ...item, qty: newQty } : item));
    }
  };

  const removeItem = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  // Compute GST breakdown for each item
  const cartWithGST = cart.map(item => ({
    ...item,
    ...calculateGST(item.price, item.category)
  }));

  const subtotal = cartWithGST.reduce((sum, item) => sum + parseFloat(item.basePrice) * item.qty, 0);
  const totalGST = cartWithGST.reduce((sum, item) => sum + parseFloat(item.gstAmount) * item.qty, 0);
  const rawGrandTotal = subtotal + totalGST;
  const grandTotal = Math.max(0, rawGrandTotal - appliedDiscount).toFixed(2);

  const applyPromo = () => {
    setPromoError("");
    setPromoSuccess("");
    if (promoCode.trim().toUpperCase() === "SNAP10") {
      setAppliedDiscount(20);
      setPromoSuccess("FLAT ₹20 Discount Applied!");
    } else if (promoCode.trim().toUpperCase() === "FIRSTORDER") {
      setAppliedDiscount(50);
      setPromoSuccess("FIRSTORDER ₹50 Discount Applied!");
    } else {
      setPromoError("Invalid coupon code. Try SNAP10 or FIRSTORDER.");
    }
  };

  return (
    <div style={{ padding: "16px", minHeight: "100%" }} className="animate-fade-in">
      {/* Checkout Step Tracker */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: "20px",
        padding: "12px 16px",
        background: "var(--surface)",
        borderRadius: "var(--radius-md)",
        border: "1px solid var(--border)",
        fontSize: "12px",
        fontWeight: "700"
      }}>
        <span style={{ color: "var(--primary)", display: "flex", alignItems: "center", gap: "4px" }}>
          1. 🛒 Cart
        </span>
        <span style={{ color: "var(--text-subtle)" }}>→</span>
        <span style={{ color: "var(--text-subtle)" }}>2. 💳 Payment</span>
        <span style={{ color: "var(--text-subtle)" }}>→</span>
        <span style={{ color: "var(--text-subtle)" }}>3. 🎫 Exit Pass</span>
      </div>

      <div className="section-title">
        <span>Your Shopping Cart</span>
        <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: "500" }}>
          {cart.reduce((s, i) => s + i.qty, 0)} items
        </span>
      </div>

      {/* Empty Cart View */}
      {cart.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "40px 20px", marginTop: "20px" }}>
          <div style={{ fontSize: "48px", marginBottom: "12px" }}>🛒</div>
          <h3 style={{ fontSize: "18px", fontWeight: "800", marginBottom: "6px" }}>Your cart is empty</h3>
          <p style={{ fontSize: "13px", color: "var(--text-muted)", marginBottom: "20px" }}>
            Scan barcodes directly from store shelves to add items to your cart.
          </p>
          <button
            onClick={() => navigate(`/scanner/${storeId}`)}
            className="btn-primary"
          >
            📷 Start Scanning Products
          </button>
        </div>
      ) : (
        <>
          {/* Cart Item List */}
          <div>
            {cartWithGST.map(item => (
              <CartItem
                key={item.id}
                item={item}
                onUpdateQty={updateQuantity}
                onDelete={removeItem}
              />
            ))}
          </div>

          {/* Promo Code Card */}
          <div className="card" style={{ marginTop: "16px", marginBottom: "16px" }}>
            <span style={{ fontSize: "12px", fontWeight: "700", color: "var(--text-main)", display: "block", marginBottom: "8px" }}>
              Have a Promo Code? (Try: SNAP10)
            </span>
            <div style={{ display: "flex", gap: "8px" }}>
              <input
                type="text"
                placeholder="Enter code"
                value={promoCode}
                onChange={e => setPromoCode(e.target.value)}
                className="input-field"
                style={{ textTransform: "uppercase" }}
              />
              <button onClick={applyPromo} className="btn-secondary" style={{ width: "auto" }}>
                Apply
              </button>
            </div>
            {promoError && <p style={{ margin: "6px 0 0", fontSize: "11px", color: "var(--danger)" }}>{promoError}</p>}
            {promoSuccess && <p style={{ margin: "6px 0 0", fontSize: "11px", color: "var(--accent)", fontWeight: "600" }}>{promoSuccess}</p>}
          </div>

          {/* Bill Summary Accordion */}
          <div className="card" style={{ background: "var(--surface-alt)", marginBottom: "24px" }}>
            <h4 style={{ fontSize: "14px", fontWeight: "800", marginBottom: "12px", color: "var(--text-main)" }}>
              Bill Breakdown
            </h4>

            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "var(--text-muted)", marginBottom: "6px" }}>
              <span>Items Base Total</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "var(--text-muted)", marginBottom: "6px" }}>
              <span>GST Tax Total</span>
              <span>₹{totalGST.toFixed(2)}</span>
            </div>

            {appliedDiscount > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", color: "var(--accent)", fontWeight: "700", marginBottom: "6px" }}>
                <span>Promo Discount</span>
                <span>- ₹{appliedDiscount.toFixed(2)}</span>
              </div>
            )}

            <div style={{
              borderTop: "1px solid var(--border)",
              marginTop: "10px",
              paddingTop: "10px",
              display: "flex",
              justify: "space-between",
              fontSize: "17px",
              fontWeight: "800",
              color: "var(--text-main)"
            }}>
              <span>Grand Total</span>
              <span style={{ color: "var(--primary)" }}>₹{grandTotal}</span>
            </div>
          </div>

          {/* Sticky Checkout CTA */}
          <div style={{ position: "sticky", bottom: "calc(var(--nav-height) + 10px)", zIndex: 30 }}>
            <button
              onClick={() => navigate(`/payment/${storeId}`, { state: { total: grandTotal, cart: cartWithGST } })}
              className="btn-primary"
              style={{ padding: "16px", fontSize: "16px" }}
            >
              Proceed to Pay ₹{grandTotal} →
            </button>
          </div>
        </>
      )}
    </div>
  );
}