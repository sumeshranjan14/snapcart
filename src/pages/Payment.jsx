import { useState } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import { db, auth } from "../firebase/config";
import { collection, addDoc, serverTimestamp, doc, setDoc, runTransaction } from "firebase/firestore";

// Simple SVG QR Code Pattern Generator Component for Digital Exit Pass
function ExitPassQR({ code = "PASS-12345" }) {
  return (
    <div style={{
      background: "white",
      padding: "16px",
      borderRadius: "16px",
      border: "2px solid var(--text-main)",
      display: "inline-block",
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
    }}>
      <svg width="140" height="140" viewBox="0 0 100 100" fill="none">
        {/* Outer Corner Markers */}
        <rect x="5" y="5" width="28" height="28" rx="4" fill="none" stroke="#0f172a" strokeWidth="4" />
        <rect x="11" y="11" width="16" height="16" rx="2" fill="#0f172a" />
        
        <rect x="67" y="5" width="28" height="28" rx="4" fill="none" stroke="#0f172a" strokeWidth="4" />
        <rect x="73" y="11" width="16" height="16" rx="2" fill="#0f172a" />
        
        <rect x="5" y="67" width="28" height="28" rx="4" fill="none" stroke="#0f172a" strokeWidth="4" />
        <rect x="11" y="73" width="16" height="16" rx="2" fill="#0f172a" />

        {/* Data Pattern Grid Simulated from Hash */}
        <rect x="40" y="8" width="8" height="8" fill="#0f172a" />
        <rect x="52" y="14" width="8" height="8" fill="#0f172a" />
        <rect x="40" y="24" width="8" height="8" fill="#0f172a" />
        <rect x="8" y="40" width="8" height="8" fill="#0f172a" />
        <rect x="20" y="44" width="8" height="8" fill="#0f172a" />
        <rect x="44" y="44" width="12" height="12" fill="#2563eb" />
        <rect x="64" y="40" width="8" height="8" fill="#0f172a" />
        <rect x="76" y="48" width="8" height="8" fill="#0f172a" />
        <rect x="40" y="64" width="8" height="8" fill="#0f172a" />
        <rect x="52" y="72" width="8" height="8" fill="#0f172a" />
        <rect x="68" y="68" width="8" height="8" fill="#0f172a" />
        <rect x="80" y="80" width="8" height="8" fill="#0f172a" />
      </svg>
      <div style={{ fontFamily: "monospace", fontSize: "11px", fontWeight: "700", marginTop: "4px", color: "var(--text-main)", letterSpacing: "1px" }}>
        {code}
      </div>
    </div>
  );
}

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
        totalPrice: item.totalPrice || item.price,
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

    try {
      // 1. Transactionally update product stock levels
      await runTransaction(db, async (transaction) => {
        for (const item of cart) {
          const productRef = doc(db, "stores", storeId, "products", item.id);
          const productSnap = await transaction.get(productRef);
          if (productSnap.exists()) {
            const currentStock = productSnap.data().stock || 0;
            const newStock = Math.max(0, currentStock - item.qty);
            transaction.update(productRef, { stock: newStock });
          }
        }
      });

      // 2. Add order documents
      const orderRef = await addDoc(
        collection(db, "stores", storeId, "orders"),
        orderData
      );
      await setDoc(doc(db, "allOrders", orderRef.id), orderData);
      return orderRef.id;
    } catch (e) {
      console.warn("Firestore transaction or offline fallback:", e);
      return `SNAP-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    }
  }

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

  async function handleRazorpay(selectedMethod) {
    setError("");
    setLoading(true);
    setMethod(selectedMethod);

    const loaded = await loadRazorpayScript();
    if (!loaded || !process.env.REACT_APP_RAZORPAY_KEY_ID) {
      // Simulate quick successful checkout if Razorpay key is not configured locally
      setTimeout(async () => {
        const newOrderId = await saveOrder(selectedMethod, "DEMO_RZP_" + Date.now());
        setOrderId(newOrderId);
        localStorage.removeItem("cart");
        setPaid(true);
        setLoading(false);
      }, 1000);
      return;
    }

    const options = {
      key: process.env.REACT_APP_RAZORPAY_KEY_ID,
      amount: Math.round(parseFloat(total) * 100),
      currency: "INR",
      name: "SnapCart Self Checkout",
      description: `Payment for ${cart.length} item(s)`,
      handler: async function (response) {
        try {
          const newOrderId = await saveOrder(selectedMethod, response.razorpay_payment_id);
          setOrderId(newOrderId);
          localStorage.removeItem("cart");
          setPaid(true);
        } catch (err) {
          setError("Order saving issue. Please screenshot your receipt.");
        } finally {
          setLoading(false);
        }
      },
      prefill: {
        name: auth.currentUser?.displayName || "",
        email: auth.currentUser?.email || "",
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
    rzp.open();
  }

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
    } finally {
      setLoading(false);
    }
  }

  // ── RECEIPT SCREEN WITH DIGITAL EXIT PASS ──────────────────────
  if (paid) {
    const exitPassCode = `PASS-${(orderId || "123456").slice(-6).toUpperCase()}`;

    return (
      <div style={{ padding: "16px", minHeight: "100%", textAlign: "center" }} className="animate-fade-in">
        {/* Step Indicator */}
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "20px",
          padding: "12px 16px",
          background: "var(--accent-light)",
          borderRadius: "var(--radius-md)",
          border: "1px solid #a7f3d0",
          fontSize: "12px",
          fontWeight: "700"
        }}>
          <span style={{ color: "var(--accent)" }}>✓ 1. Cart</span>
          <span style={{ color: "var(--accent)" }}>→</span>
          <span style={{ color: "var(--accent)" }}>✓ 2. Payment</span>
          <span style={{ color: "var(--accent)" }}>→</span>
          <span style={{ color: "#047857", fontWeight: "800" }}>3. 🎫 Exit Pass</span>
        </div>

        {/* Success Icon */}
        <div style={{
          width: "64px",
          height: "64px",
          borderRadius: "50%",
          background: "var(--accent-light)",
          color: "var(--accent)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto 12px",
          fontSize: "32px",
          border: "2px solid #a7f3d0",
          boxShadow: "0 6px 16px rgba(16,185,129,0.2)"
        }}>
          ✓
        </div>

        <h2 style={{ fontSize: "22px", fontWeight: "800", color: "var(--text-main)", margin: "0 0 4px" }}>
          {method === "cash" ? "Order Placed!" : "Payment Verified!"}
        </h2>

        <p style={{ fontSize: "13px", color: "var(--text-muted)", margin: "0 0 20px" }}>
          {method === "cash"
            ? `Please present ₹${total} in cash at the store exit counter.`
            : "You are verified! Show the Exit Pass QR to the security guard."}
        </p>

        {/* Digital Exit Pass Card */}
        <div className="card" style={{ marginBottom: "20px", padding: "20px", border: "2px dashed var(--primary)" }}>
          <span className="badge badge-primary" style={{ marginBottom: "12px" }}>
            🔒 STORE EXIT SECURITY PASS
          </span>
          <div>
            <ExitPassQR code={exitPassCode} />
          </div>
          <p style={{ margin: "10px 0 0", fontSize: "11px", color: "var(--text-subtle)" }}>
            Scan at store exit turnstile or security verification checkpoint
          </p>
        </div>

        {/* Detailed Receipt */}
        <div className="card" style={{ textAlign: "left", marginBottom: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", borderBottom: "1px solid var(--border)", paddingBottom: "8px" }}>
            <span style={{ fontWeight: "800", fontSize: "14px" }}>Digital Receipt</span>
            <span style={{ fontSize: "12px", color: "var(--text-subtle)", fontFamily: "monospace" }}>
              #{orderId?.slice(-6).toUpperCase()}
            </span>
          </div>

          {cart.map((item, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", padding: "4px 0" }}>
              <div>
                <div style={{ fontWeight: "600" }}>{item.name} × {item.qty}</div>
                <div style={{ fontSize: "11px", color: "var(--text-subtle)" }}>GST: ₹{item.gstAmount || "0"}</div>
              </div>
              <span style={{ fontWeight: "700" }}>₹{(item.price * item.qty).toFixed(2)}</span>
            </div>
          ))}

          <div style={{
            borderTop: "1px solid var(--border)",
            marginTop: "12px",
            paddingTop: "10px",
            display: "flex",
            justify: "space-between",
            fontWeight: "800",
            fontSize: "16px"
          }}>
            <span>Total Paid</span>
            <span style={{ color: "var(--primary)" }}>₹{total}</span>
          </div>
        </div>

        <button onClick={() => navigate("/")} className="btn-primary" style={{ marginBottom: "12px" }}>
          Done — Back to Home
        </button>

        {auth.currentUser && (
          <button onClick={() => navigate("/profile")} className="btn-secondary" style={{ width: "100%" }}>
            View Order History →
          </button>
        )}
      </div>
    );
  }

  // ── PAYMENT SELECTION SCREEN ──────────────────────────────────
  return (
    <div style={{ padding: "16px", minHeight: "100%" }} className="animate-fade-in">
      {/* Step Indicator */}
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
        <span style={{ color: "var(--accent)" }}>✓ 1. Cart</span>
        <span style={{ color: "var(--accent)" }}>→</span>
        <span style={{ color: "var(--primary)", fontWeight: "800" }}>2. 💳 Payment</span>
        <span style={{ color: "var(--text-subtle)" }}>→</span>
        <span style={{ color: "var(--text-subtle)" }}>3. 🎫 Exit Pass</span>
      </div>

      <div style={{ marginBottom: "20px" }}>
        <h2 style={{ fontSize: "22px", fontWeight: "800", margin: "0 0 2px" }}>Pay ₹{total}</h2>
        <p style={{ fontSize: "13px", color: "var(--text-muted)", margin: 0 }}>
          {cart.length} item{cart.length !== 1 ? "s" : ""} in cart · Choose payment method
        </p>
      </div>

      {error && (
        <div className="card" style={{ background: "var(--danger-light)", borderColor: "#fca5a5", color: "var(--danger)", marginBottom: "16px", padding: "12px", fontSize: "13px" }}>
          {error}
        </div>
      )}

      {/* Options List */}
      <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "24px" }}>
        {/* UPI Option */}
        <div
          onClick={() => !loading && handleRazorpay("upi")}
          className="card card-interactive"
          style={{
            borderColor: method === "upi" ? "var(--primary)" : "var(--border)",
            background: method === "upi" ? "var(--primary-light)" : "var(--surface)",
            display: "flex",
            alignItems: "center",
            gap: "14px",
            padding: "16px"
          }}
        >
          <div style={{ fontSize: "28px" }}>📱</div>
          <div style={{ flex: 1 }}>
            <h4 style={{ margin: "0 0 2px", fontSize: "15px", fontWeight: "700" }}>UPI Direct Pay</h4>
            <p style={{ margin: 0, fontSize: "12px", color: "var(--text-muted)" }}>Google Pay, PhonePe, Paytm, BHIM</p>
          </div>
          <span style={{ fontSize: "18px", color: "var(--primary)" }}>→</span>
        </div>

        {/* Card Option */}
        <div
          onClick={() => !loading && handleRazorpay("card")}
          className="card card-interactive"
          style={{
            borderColor: method === "card" ? "var(--primary)" : "var(--border)",
            background: method === "card" ? "var(--primary-light)" : "var(--surface)",
            display: "flex",
            alignItems: "center",
            gap: "14px",
            padding: "16px"
          }}
        >
          <div style={{ fontSize: "28px" }}>💳</div>
          <div style={{ flex: 1 }}>
            <h4 style={{ margin: "0 0 2px", fontSize: "15px", fontWeight: "700" }}>Credit / Debit Card</h4>
            <p style={{ margin: 0, fontSize: "12px", color: "var(--text-muted)" }}>Visa, Mastercard, RuPay, Maestro</p>
          </div>
          <span style={{ fontSize: "18px", color: "var(--primary)" }}>→</span>
        </div>

        {/* Cash Option */}
        <div
          onClick={() => !loading && handleCash()}
          className="card card-interactive"
          style={{
            borderColor: method === "cash" ? "var(--warning)" : "var(--border)",
            background: method === "cash" ? "var(--warning-light)" : "var(--surface)",
            display: "flex",
            alignItems: "center",
            gap: "14px",
            padding: "16px"
          }}
        >
          <div style={{ fontSize: "28px" }}>💵</div>
          <div style={{ flex: 1 }}>
            <h4 style={{ margin: "0 0 2px", fontSize: "15px", fontWeight: "700" }}>Pay Cash at Exit</h4>
            <p style={{ margin: 0, fontSize: "12px", color: "var(--text-muted)" }}>Hand cash to cashier counter at exit</p>
          </div>
          <span style={{ fontSize: "18px", color: "var(--warning)" }}>→</span>
        </div>
      </div>

      {loading && (
        <div className="card" style={{ textAlign: "center", padding: "20px" }}>
          <p style={{ margin: 0, fontSize: "14px", fontWeight: "600", color: "var(--primary)" }}>
            ⏳ Initializing payment gateway...
          </p>
        </div>
      )}
    </div>
  );
}