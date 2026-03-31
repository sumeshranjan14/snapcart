import { useParams, useNavigate } from "react-router-dom";
import { calculateGST } from "../utils/gst";

export default function Cart() {
  const { storeId } = useParams();
  const navigate = useNavigate();
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");

  const cartWithGST = cart.map(item => ({
    ...item,
    ...calculateGST(item.price, item.category)
  }));

  const grandTotal = cartWithGST
    .reduce((sum, item) => sum + parseFloat(item.totalPrice) * item.qty, 0)
    .toFixed(2);

  return (
    <div style={{ padding: "20px", maxWidth: "400px", margin: "0 auto" }}>
      <h2>Your Cart</h2>

      {cartWithGST.map(item => (
        <div key={item.id} style={{
          borderBottom: "1px solid #eee", paddingBottom: "12px", marginBottom: "12px"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <strong>{item.name}</strong>
            <span>x{item.qty}</span>
          </div>
          <div style={{ fontSize: "13px", color: "#666", marginTop: "4px" }}>
            Base: ₹{item.basePrice} + GST {item.gstRate}% (₹{item.gstAmount})
          </div>
          <div style={{ fontWeight: "500", marginTop: "4px" }}>
            ₹{(item.totalPrice * item.qty).toFixed(2)}
          </div>
        </div>
      ))}

      <div style={{
        background: "#f8fafc", borderRadius: "12px",
        padding: "16px", marginTop: "12px"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "18px", fontWeight: "600" }}>
          <span>Total</span>
          <span>₹{grandTotal}</span>
        </div>
      </div>

      <button
        onClick={() => navigate(`/payment/${storeId}`, { state: { total: grandTotal, cart: cartWithGST } })}
        style={{
          marginTop: "20px", width: "100%", padding: "14px",
          background: "#2563eb", color: "white", border: "none",
          borderRadius: "12px", fontSize: "16px", cursor: "pointer"
        }}>
        Proceed to Pay ₹{grandTotal}
      </button>
    </div>
  );
}