import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Html5QrcodeScanner } from "html5-qrcode";
import { db } from "../firebase/config";
import { doc, getDoc } from "firebase/firestore";

export default function Scanner() {
  const { storeId } = useParams();
  const navigate = useNavigate();
  const [cart, setCart] = useState([]);
  const [lastScanned, setLastScanned] = useState(null);
  const [manualBarcode, setManualBarcode] = useState("");
  const [error, setError] = useState("");
  const [looking, setLooking] = useState(false);
  const scannerRef = useRef(null);
  const scannerStarted = useRef(false);

  useEffect(() => {
    if (scannerStarted.current) return;
    scannerStarted.current = true;

    const scanner = new Html5QrcodeScanner("reader", {
      fps: 10,
      qrbox: { width: 250, height: 250 },
      rememberLastUsedCamera: true,
    });

    scanner.render(
      async (barcode) => {
        await lookupProduct(barcode);
      },
      (err) => {} // suppress per-frame errors
    );

    scannerRef.current = scanner;
    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => {});
      }
    };
  }, [storeId]);

  // ── Core product lookup ─────────────────────────────────────────
  async function lookupProduct(barcode) {
    setError("");
    setLooking(true);
    try {
      const productRef = doc(db, "stores", storeId, "products", barcode.trim());
      const productSnap = await getDoc(productRef);

      if (productSnap.exists()) {
        const product = { id: barcode.trim(), ...productSnap.data() };
        setLastScanned(product);
        setCart(prev => {
          const exists = prev.find(item => item.id === barcode.trim());
          if (exists) {
            return prev.map(item =>
              item.id === barcode.trim()
                ? { ...item, qty: item.qty + 1 }
                : item
            );
          }
          return [...prev, { ...product, qty: 1 }];
        });
      } else {
        setError(`Product not found: ${barcode}`);
      }
    } catch (err) {
      setError("Error fetching product. Check your internet.");
      console.error(err);
    } finally {
      setLooking(false);
    }
  }

  // ── Manual entry submit ────────────────────────────────────────
  async function handleManualSubmit() {
    if (!manualBarcode.trim()) return;
    await lookupProduct(manualBarcode.trim());
    setManualBarcode("");
  }

  return (
    <div style={{ padding: "20px", maxWidth: "440px", margin: "0 auto" }}>
      <h2 style={{ margin: "0 0 4px" }}>Scan products</h2>
      <p style={{ margin: "0 0 20px", color: "#6b7280", fontSize: "14px" }}>
        Point camera at a barcode or enter it manually below
      </p>

      {/* Camera scanner */}
      <div id="reader" style={{ width: "100%", marginBottom: "20px" }} />

      {/* ── Manual barcode entry ── */}
      <div style={{
        background: "#f8fafc", borderRadius: "12px",
        padding: "16px", marginBottom: "16px"
      }}>
        <p style={{ margin: "0 0 10px", fontSize: "13px", fontWeight: "500", color: "#374151" }}>
          Enter barcode manually
        </p>
        <div style={{ display: "flex", gap: "8px" }}>
          <input
            type="text"
            placeholder="e.g. 8901030874013"
            value={manualBarcode}
            onChange={e => setManualBarcode(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleManualSubmit()}
            style={{
              flex: 1, padding: "10px 12px",
              border: "1px solid #d1d5db", borderRadius: "8px",
              fontSize: "14px", fontFamily: "monospace"
            }}
          />
          <button
            onClick={handleManualSubmit}
            disabled={looking}
            style={{
              padding: "10px 16px", background: "#2563eb", color: "white",
              border: "none", borderRadius: "8px", cursor: "pointer",
              fontSize: "14px", whiteSpace: "nowrap"
            }}>
            {looking ? "..." : "Add"}
          </button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div style={{
          background: "#fef2f2", border: "1px solid #fca5a5",
          borderRadius: "8px", padding: "12px", marginBottom: "12px",
          fontSize: "13px", color: "#dc2626"
        }}>
          {error}
        </div>
      )}

      {/* Last scanned product */}
      {lastScanned && (
        <div style={{
          background: "#f0fdf4", border: "1px solid #86efac",
          borderRadius: "12px", padding: "14px", marginBottom: "16px"
        }}>
          <p style={{ margin: "0 0 4px", fontWeight: "600", color: "#15803d" }}>
            Added: {lastScanned.name}
          </p>
          <p style={{ margin: 0, fontSize: "13px", color: "#166534" }}>
            ₹{lastScanned.price} · {lastScanned.category}
          </p>
        </div>
      )}

      {/* Cart summary */}
      {cart.length > 0 && (
        <div>
          {/* Items in cart */}
          <div style={{
            background: "white", border: "1px solid #e5e7eb",
            borderRadius: "12px", padding: "14px", marginBottom: "12px"
          }}>
            <p style={{ margin: "0 0 10px", fontWeight: "500", fontSize: "14px" }}>
              Cart ({cart.reduce((s, i) => s + i.qty, 0)} items)
            </p>
            {cart.map(item => (
              <div key={item.id} style={{
                display: "flex", justifyContent: "space-between",
                fontSize: "13px", padding: "4px 0",
                borderBottom: "1px solid #f3f4f6", color: "#374151"
              }}>
                <span>{item.name} × {item.qty}</span>
                <span>₹{(item.price * item.qty).toFixed(2)}</span>
              </div>
            ))}
          </div>

          <button
            onClick={() => {
              localStorage.setItem("cart", JSON.stringify(cart));
              navigate(`/cart/${storeId}`);
            }}
            style={{
              width: "100%", padding: "14px",
              background: "#16a34a", color: "white",
              border: "none", borderRadius: "12px",
              fontSize: "16px", fontWeight: "500", cursor: "pointer"
            }}>
            View cart ({cart.length} item{cart.length !== 1 ? "s" : ""}) →
          </button>
        </div>
      )}
    </div>
  );
}