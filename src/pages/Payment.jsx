import { useState } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import { db, auth } from "../firebase/config";
import { collection, addDoc, serverTimestamp, doc, setDoc } from "firebase/firestore";

export default function Payment() {
  const { storeId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();

  const total = state?.total || "0.00";
  const cart = state?.cart || [];

  const [method, setMethod] = useState(null);
  const [paid, setPaid] = useState(false);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [error, setError] = useState("");

  // ── Save order to Firebase ──────────────────────────────────────
  async function saveOrder(paymentMethod, razorpayId = null) {
    const user = auth.currentUser;

    const orderData = {
      items: cart.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        category: item.category || "default",
        qty: item.qty,
        gstRate: item.gstRate || 0,
        gstAmount: item.gstAmount || "0",
        discountAmount: item.discountAmount || "0",
        totalPrice: item.totalPrice,
      })),
      total: parseFloat(total),
      paymentMethod,
      razorpayId,
      storeId,
      status: paymentMethod === "cash" ? "pending_cash" : "paid",
      createdAt: serverTimestamp(),
      userId: user?.uid || "guest",
      customerName: user?.displayName || "App Customer",
    };

    // Save under store's orders subcollection
    const orderRef = await addDoc(
      collection(db, "stores", storeId, "orders"),
      orderData
    );

    // Also save to top-level allOrders for customer history
    await setDoc(doc(db, "allOrders", orderRef.id), orderData);

    return orderRef.id;
  }

  // ── Load Razorpay script dynamically ───────────────────────────
  function loadRazorpayScript() {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }

  // ── Handle UPI / Card via Razorpay ────────────────────────────
  async function handleRazorpay(selectedMethod) {
    setError("");
    setLoading(true);
    setMethod(selectedMethod);

    const loaded = await loadRazorpayScript();
    if (!loaded) {
      setError("Payment gateway failed to load. Check your internet connection.");
      setLoading(false);
      return;
    }

    const options = {
      key: process.env.REACT_APP_RAZORPAY_KEY_ID,
      amount: Math.round(parseFloat(total) * 100), // paise
      currency: "INR",
      name: "SnapCart",
      description: `Payment for ${cart.length} item(s)`,
      handler: async function (response) {
        try {
          const newOrderId = await saveOrder(selectedMethod, response.razorpay_payment_id);
          setOrderId(newOrderId);
          localStorage.removeItem("cart");
          setPaid(true);
        } catch (err) {
          setError("Payment went through but order saving failed. Please screenshot this page.");
          console.error(err);
        } finally {
          setLoading(false);
        }
      },
      prefill: {
        name: auth.currentUser?.displayName || "",
        email: auth.currentUser?.email || "",
        contact: "",
      },
      notes: {
        storeId,
        itemCount: cart.length,
      },
      theme: { color: "#2563eb" },
      modal: {
        ondismiss: function () {
          setLoading(false);
          setMethod(null);
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", function (response) {
      setError(`Payment failed: ${response.error.description}`);
      setLoading(false);
      setMethod(null);
    });
    rzp.open();
  }

  // ── Handle Cash ───────────────────────────────────────────────
  async function handleCash() {
    setError("");
    setLoading(true);
    setMethod("cash");
    try {
      const newOrderId = await saveOrder("cash");
      setOrderId(newOrderId);
      localStorage.removeItem("cart");
      setPaid(true);
    } catch (err) {
      setError("Something went wrong. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  // ── Receipt Screen ─────────────────────────────────────────────
  if (paid) {
    return (
      <div style={{ padding: "40px 20px", maxWidth: "400px", margin: "0 auto", textAlign: "center" }}>
        <div style={{
          width: "72px", height: "72px", borderRadius: "50%",
          background: "#dcfce7", display: "flex", alignItems: "center",
          justifyContent: "center", margin: "0 auto 20px", fontSize: "32px"
        }}>
          ✓
        </div>

        <h2 style={{ color: "#16a34a", margin: "0 0 8px" }}>
          {method === "cash" ? "Order placed!" : "Payment successful!"}
        </h2>
        <p style={{ color: "#6b7280", fontSize: "14px", margin: "0 0 24px" }}>
          {method === "cash"
            ? `Please pay ₹${total} in cash at the exit counter.`
            : "You're all set. You can walk out now."}
        </p>

        {/* Receipt */}
        <div style={{
          background: "white", border: "1px solid #e5e7eb",
          borderRadius: "12px", padding: "16px",
          textAlign: "left", marginBottom: "20px"
        }}>
          <p style={{ margin: "0 0 12px", fontWeight: "600", fontSize: "15px" }}>Receipt</p>

          {cart.map((item, i) => (
            <div key={i} style={{
              display: "flex", justifyContent: "space-between",
              fontSize: "13px", padding: "5px 0",
              borderBottom: "1px solid #f9fafb", color: "#374151"
            }}>
              <div>
                <div>{item.name} × {item.qty}</div>
                {parseFloat(item.discountAmount) > 0 && (
                  <div style={{ fontSize: "11px", color: "#16a34a" }}>
                    Saved ₹{(parseFloat(item.discountAmount) * item.qty).toFixed(2)}
                  </div>
                )}
                <div style={{ fontSize: "11px", color: "#9ca3af" }}>
                  GST {item.gstRate}%: ₹{item.gstAmount}
                </div>
              </div>
              <span style={{ fontWeight: "500" }}>
                ₹{(parseFloat(item.totalPrice) * item.qty).toFixed(2)}
              </span>
            </div>
          ))}

          <div style={{
            borderTop: "1px solid #e5e7eb", marginTop: "12px",
            paddingTop: "12px", display: "flex",
            justifyContent: "space-between",
            fontWeight: "600", fontSize: "16px"
          }}>
            <span>Total paid</span>
            <span>₹{total}</span>
          </div>

          <p style={{ margin: "10px 0 0", fontSize: "11px", color: "#9ca3af" }}>
            Order #{orderId?.slice(-6).toUpperCase()} ·{" "}
            {method?.toUpperCase()} ·{" "}
            {new Date().toLocaleString("en-IN", {
              dateStyle: "medium", timeStyle: "short"
            })}
          </p>
        </div>

        <button
          onClick={() => navigate("/")}
          style={{
            width: "100%", padding: "14px", background: "#1e40af",
            color: "white", border: "none", borderRadius: "12px",
            fontSize: "15px", cursor: "pointer", fontWeight: "500"
          }}>
          Done — go to home
        </button>

        {auth.currentUser && (
          <p
            onClick={() => navigate("/profile")}
            style={{
              marginTop: "14px", fontSize: "13px",
              color: "#2563eb", cursor: "pointer"
            }}>
            View order history →
          </p>
        )}
      </div>
    );
  }

  // ── Payment Selection Screen ──────────────────────────────────
  return (
    <div style={{ padding: "24px 20px", maxWidth: "400px", margin: "0 auto" }}>
      <h2 style={{ margin: "0 0 4px" }}>Pay ₹{total}</h2>
      <p style={{ margin: "0 0 28px", color: "#6b7280", fontSize: "14px" }}>
        {cart.length} item{cart.length !== 1 ? "s" : ""} · choose how to pay
      </p>

      {error && (
        <div style={{
          background: "#fef2f2", border: "1px solid #fca5a5",
          borderRadius: "8px", padding: "12px", marginBottom: "16px",
          fontSize: "13px", color: "#dc2626"
        }}>
          {error}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>

        {/* UPI */}
        <button
          onClick={() => handleRazorpay("upi")}
          disabled={loading}
          style={{
            padding: "18px", textAlign: "left", cursor: loading ? "not-allowed" : "pointer",
            border: `2px solid ${method === "upi" ? "#2563eb" : "#e5e7eb"}`,
            borderRadius: "12px", background: method === "upi" ? "#eff6ff" : "white",
            opacity: loading && method !== "upi" ? 0.5 : 1
          }}>
          <div style={{ fontWeight: "600", fontSize: "15px", marginBottom: "2px" }}>UPI</div>
          <div style={{ fontSize: "12px", color: "#6b7280" }}>
            PhonePe, GPay, Paytm, any UPI app
          </div>
        </button>

        {/* Card */}
        <button
          onClick={() => handleRazorpay("card")}
          disabled={loading}
          style={{
            padding: "18px", textAlign: "left", cursor: loading ? "not-allowed" : "pointer",
            border: `2px solid ${method === "card" ? "#2563eb" : "#e5e7eb"}`,
            borderRadius: "12px", background: method === "card" ? "#eff6ff" : "white",
            opacity: loading && method !== "card" ? 0.5 : 1
          }}>
          <div style={{ fontWeight: "600", fontSize: "15px", marginBottom: "2px" }}>
            Credit / Debit card
          </div>
          <div style={{ fontSize: "12px", color: "#6b7280" }}>Visa, Mastercard, RuPay</div>
        </button>

        {/* Cash */}
        <button
          onClick={handleCash}
          disabled={loading}
          style={{
            padding: "18px", textAlign: "left", cursor: loading ? "not-allowed" : "pointer",
            border: `2px solid ${method === "cash" ? "#9ca3af" : "#e5e7eb"}`,
            borderRadius: "12px", background: method === "cash" ? "#f9fafb" : "white",
            opacity: loading && method !== "cash" ? 0.5 : 1
          }}>
          <div style={{ fontWeight: "600", fontSize: "15px", marginBottom: "2px" }}>
            Pay cash at exit
          </div>
          <div style={{ fontSize: "12px", color: "#6b7280" }}>
            Hand cash to the store staff when you leave
          </div>
        </button>
      </div>

      {loading && (
        <p style={{ textAlign: "center", marginTop: "20px", color: "#6b7280", fontSize: "14px" }}>
          {method === "cash" ? "Placing order..." : "Opening payment..."}
        </p>
      )}

      {/* Order summary */}
      <div style={{
        marginTop: "28px", padding: "16px", background: "#f8fafc",
        borderRadius: "12px", fontSize: "13px"
      }}>
        <p style={{ margin: "0 0 10px", fontWeight: "500", fontSize: "14px" }}>Order summary</p>
        {cart.map((item, i) => (
          <div key={i} style={{
            display: "flex", justifyContent: "space-between",
            color: "#6b7280", padding: "4px 0"
          }}>
            <div>
              <span>{item.name} × {item.qty}</span>
              {item.offer && (
                <span style={{
                  marginLeft: "6px", background: "#dcfce7", color: "#16a34a",
                  fontSize: "10px", padding: "1px 6px", borderRadius: "99px"
                }}>
                  {item.offer}
                </span>
              )}
            </div>
            <span>₹{(parseFloat(item.totalPrice) * item.qty).toFixed(2)}</span>
          </div>
        ))}
        <div style={{
          borderTop: "1px solid #e5e7eb", marginTop: "10px", paddingTop: "10px",
          display: "flex", justifyContent: "space-between",
          fontWeight: "600", color: "#111827", fontSize: "15px"
        }}>
          <span>Total (incl. GST)</span>
          <span>₹{total}</span>
        </div>
      </div>
    </div>
  );
}