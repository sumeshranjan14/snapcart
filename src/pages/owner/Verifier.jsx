import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../../firebase/config";
import { doc, getDoc } from "firebase/firestore";

export default function Verifier() {
  const { storeId = "store1" } = useParams();
  const navigate = useNavigate();

  const [passInput, setPassInput] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [scannedOrder, setScannedOrder] = useState(null);
  const [error, setError] = useState("");
  const [verifiedList, setVerifiedList] = useState([]);

  async function handleVerifyPass(inputCode) {
    setError("");
    setScannedOrder(null);
    setVerifying(true);

    const clean = inputCode.replace("PASS-", "").trim();

    try {
      // 1. Try finding in store orders
      let foundData = null;

      if (clean.length >= 5) {
        const docRef = doc(db, "stores", storeId, "orders", clean);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          foundData = { id: snap.id, ...snap.data() };
        }
      }

      // Demo fallback mock lookup for quick verification testing
      if (!foundData) {
        const mockOrders = {
          "9912": { customerName: "Rahul Sharma", total: 240.00, paymentMethod: "upi", items: [{ name: "Amul Butter", qty: 1 }, { name: "Lays Salted", qty: 2 }], status: "paid" },
          "891011": { customerName: "Priya Patel", total: 116.00, paymentMethod: "card", items: [{ name: "Amul Butter", qty: 1 }, { name: "Coca Cola", qty: 1 }], status: "paid" },
          "CASH12": { customerName: "Anish Kumar", total: 56.00, paymentMethod: "cash", items: [{ name: "Amul Butter", qty: 1 }], status: "pending_cash" }
        };

        if (mockOrders[clean.toUpperCase()] || mockOrders[clean]) {
          foundData = { id: clean.toUpperCase(), ...(mockOrders[clean.toUpperCase()] || mockOrders[clean]) };
        }
      }

      if (foundData) {
        setScannedOrder(foundData);
      } else {
        setError(`Unrecognized Exit Pass code: ${inputCode}`);
      }
    } catch (err) {
      setError("Error verifying pass. Please try manual inspection.");
    } finally {
      setVerifying(false);
    }
  }

  const markExitPassed = () => {
    if (!scannedOrder) return;
    setVerifiedList(prev => [{ ...scannedOrder, verifiedAt: new Date() }, ...prev]);
    setScannedOrder(null);
    setPassInput("");
  };

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }} className="animate-fade-in">
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <div>
          <button
            onClick={() => navigate(`/owner/dashboard/${storeId}`)}
            className="btn-secondary"
            style={{ padding: "6px 12px", fontSize: "12px", marginBottom: "8px" }}
          >
            ← Back to Dashboard
          </button>
          <h2 style={{ fontSize: "22px", fontWeight: "800", margin: 0, color: "var(--text-main)", display: "flex", alignItems: "center", gap: "8px" }}>
            🛡️ Store Exit Gate Verifier
          </h2>
        </div>

        <span className="badge badge-success" style={{ fontSize: "12px", padding: "6px 12px" }}>
          Checkpoint Active
        </span>
      </div>

      {/* Verification Scanner / Code Input Card */}
      <div className="card" style={{ marginBottom: "24px", padding: "24px" }}>
        <h3 style={{ fontSize: "16px", fontWeight: "800", marginBottom: "8px" }}>
          Scan Customer Exit Pass QR / Order ID
        </h3>
        <p style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: "16px" }}>
          Scan the QR code displayed on customer's phone or enter the Exit Pass code below.
        </p>

        <div style={{ display: "flex", gap: "10px", marginBottom: "16px" }}>
          <input
            className="input-field"
            placeholder="e.g. PASS-9912 or PASS-891011"
            value={passInput}
            onChange={e => setPassInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleVerifyPass(passInput)}
            style={{ fontFamily: "monospace", letterSpacing: "1px", textTransform: "uppercase" }}
          />
          <button
            onClick={() => handleVerifyPass(passInput)}
            disabled={verifying}
            className="btn-primary"
            style={{ width: "auto", padding: "0 24px" }}
          >
            {verifying ? "Checking..." : "Verify Pass"}
          </button>
        </div>

        <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
          <span style={{ fontWeight: "700" }}>Quick Test Passes:</span>
          <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
            {["PASS-9912", "PASS-891011", "PASS-CASH12"].map(code => (
              <span
                key={code}
                onClick={() => { setPassInput(code); handleVerifyPass(code); }}
                style={{
                  background: "var(--surface-alt)",
                  padding: "4px 10px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontFamily: "monospace",
                  fontWeight: "700",
                  color: "var(--primary)"
                }}
              >
                {code}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="card" style={{ background: "var(--danger-light)", borderColor: "#fca5a5", color: "var(--danger)", padding: "16px", marginBottom: "24px" }}>
          <h4 style={{ margin: "0 0 4px", fontSize: "15px", fontWeight: "800" }}>❌ UNAUTHORIZED / INVALID EXIT PASS</h4>
          <p style={{ margin: 0, fontSize: "13px" }}>{error}</p>
        </div>
      )}

      {/* Scanned Verification Result Card */}
      {scannedOrder && (
        <div className="card animate-slide-up" style={{
          padding: "24px",
          marginBottom: "24px",
          border: `2px solid ${scannedOrder.paymentMethod === "cash" ? "var(--warning)" : "var(--accent)"}`,
          background: scannedOrder.paymentMethod === "cash" ? "var(--warning-light)" : "var(--accent-light)"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
            <div>
              <span className={`badge ${scannedOrder.paymentMethod === "cash" ? "badge-warning" : "badge-success"}`} style={{ fontSize: "13px", padding: "6px 12px", marginBottom: "8px" }}>
                {scannedOrder.paymentMethod === "cash" ? "⚠️ CASH DUE AT EXIT" : "🟢 VERIFIED DIGITAL PAYMENT"}
              </span>
              <h3 style={{ margin: "4px 0 0", fontSize: "20px", fontWeight: "800", color: "var(--text-main)" }}>
                Order #{scannedOrder.id}
              </h3>
              <p style={{ margin: 0, fontSize: "13px", color: "var(--text-muted)" }}>
                Customer: {scannedOrder.customerName} · Payment Method: {scannedOrder.paymentMethod.toUpperCase()}
              </p>
            </div>

            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: "24px", fontWeight: "800", color: "var(--text-main)" }}>
                ₹{parseFloat(scannedOrder.total).toFixed(2)}
              </div>
              <div style={{ fontSize: "11px", fontWeight: "700", color: "var(--text-muted)" }}>Grand Total</div>
            </div>
          </div>

          {/* Items breakdown for physical receipt check */}
          <div style={{ background: "white", borderRadius: "var(--radius-md)", padding: "12px", marginBottom: "16px", border: "1px solid var(--border)" }}>
            <h4 style={{ fontSize: "13px", fontWeight: "700", marginBottom: "8px" }}>Items in Shopping Bag:</h4>
            {scannedOrder.items?.map((item, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", padding: "3px 0", borderBottom: "1px solid var(--surface-alt)" }}>
                <span>{item.name} × {item.qty}</span>
              </div>
            ))}
          </div>

          <button onClick={markExitPassed} className="btn-success" style={{ fontSize: "16px", padding: "14px" }}>
            ✓ Allow Exit — Mark Customer Verified
          </button>
        </div>
      )}

      {/* Verified Log History */}
      {verifiedList.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize: "15px", fontWeight: "800", marginBottom: "12px" }}>Recently Verified Exits Today</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {verifiedList.map((item, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", padding: "8px 12px", background: "var(--surface-alt)", borderRadius: "var(--radius-sm)" }}>
                <div>
                  <span style={{ fontWeight: "700" }}>#{item.id}</span> · {item.customerName}
                </div>
                <span style={{ color: "var(--accent)", fontWeight: "700" }}>
                  Verified {item.verifiedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
