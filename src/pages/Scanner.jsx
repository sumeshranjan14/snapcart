import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Html5QrcodeScanner } from "html5-qrcode";
import { db } from "../firebase/config";
import { doc, getDoc } from "firebase/firestore";

export default function Scanner() {
  const { storeId } = useParams();
  const navigate = useNavigate();

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart") || "[]");
    } catch {
      return [];
    }
  });

  const [lastScanned, setLastScanned] = useState(null);
  const [manualBarcode, setManualBarcode] = useState("");
  const [error, setError] = useState("");
  const [looking, setLooking] = useState(false);
  const [activeTab, setActiveTab] = useState("camera"); // camera | manual

  const scannerRef = useRef(null);
  const scannerStarted = useRef(false);

  // Sync cart state with localStorage
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // Audio feedback on scan
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, audioCtx.currentTime); // 880 Hz beep
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.15);
    } catch (e) {
      // AudioContext not allowed without user gesture
    }
  };

  useEffect(() => {
    if (activeTab !== "camera") return;
    if (scannerStarted.current) return;
    scannerStarted.current = true;

    const scanner = new Html5QrcodeScanner("reader", {
      fps: 10,
      qrbox: { width: 220, height: 220 },
      rememberLastUsedCamera: true,
      aspectRatio: 1.0,
    });

    scanner.render(
      async (barcode) => {
        playBeep();
        await lookupProduct(barcode);
      },
      () => {} // suppress errors frame by frame
    );

    scannerRef.current = scanner;
    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(() => {});
        scannerStarted.current = false;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId, activeTab]);

  // Core Product Lookup
  async function lookupProduct(barcode) {
    setError("");
    setLooking(true);
    const cleanBarcode = barcode.trim();

    try {
      const productRef = doc(db, "stores", storeId, "products", cleanBarcode);
      const productSnap = await getDoc(productRef);

      if (productSnap.exists()) {
        const product = { id: cleanBarcode, ...productSnap.data() };
        setLastScanned(product);
        addToCart(product);
      } else {
        // Fallback demo mock lookup if product is not in database
        const mockProducts = {
          "8901030874013": { name: "Amul Butter 100g", price: 56, category: "grocery", stock: 25 },
          "8901234567890": { name: "Lays Classic Salted", price: 20, category: "snacks", stock: 50 },
          "8909876543210": { name: "Coca Cola 750ml", price: 40, category: "beverages", stock: 18 }
        };

        if (mockProducts[cleanBarcode]) {
          const product = { id: cleanBarcode, ...mockProducts[cleanBarcode] };
          setLastScanned(product);
          addToCart(product);
        } else {
          setError(`Product document not found for barcode: ${cleanBarcode}`);
        }
      }
    } catch (err) {
      console.error(err);
      setError("Failed to fetch product details. Please try again.");
    } finally {
      setLooking(false);
    }
  }

  function addToCart(product) {
    setCart((prev) => {
      const exists = prev.find((item) => item.id === product.id);
      if (exists) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  }

  function updateCartQty(productId, newQty) {
    if (newQty <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== productId));
      if (lastScanned?.id === productId) {
        setLastScanned(null);
      }
    } else {
      setCart((prev) =>
        prev.map((item) => (item.id === productId ? { ...item, qty: newQty } : item))
      );
    }
  }

  const handleManualSubmit = async () => {
    if (!manualBarcode.trim()) return;
    await lookupProduct(manualBarcode.trim());
    setManualBarcode("");
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div style={{ padding: "16px", minHeight: "100%" }} className="animate-fade-in">
      {/* Title */}
      <div style={{ marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", margin: "0 0 2px" }}>Scan Barcode</h2>
          <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: 0 }}>
            Align barcode inside camera window
          </p>
        </div>

        {/* Tab Toggle */}
        <div style={{ display: "flex", background: "var(--surface-alt)", padding: "3px", borderRadius: "var(--radius-md)" }}>
          <button
            onClick={() => setActiveTab("camera")}
            style={{
              padding: "6px 12px",
              border: "none",
              borderRadius: "var(--radius-sm)",
              fontSize: "12px",
              fontWeight: "600",
              cursor: "pointer",
              background: activeTab === "camera" ? "white" : "transparent",
              color: activeTab === "camera" ? "var(--primary)" : "var(--text-muted)",
              boxShadow: activeTab === "camera" ? "var(--shadow-sm)" : "none"
            }}
          >
            📷 Camera
          </button>
          <button
            onClick={() => setActiveTab("manual")}
            style={{
              padding: "6px 12px",
              border: "none",
              borderRadius: "var(--radius-sm)",
              fontSize: "12px",
              fontWeight: "600",
              cursor: "pointer",
              background: activeTab === "manual" ? "white" : "transparent",
              color: activeTab === "manual" ? "var(--primary)" : "var(--text-muted)",
              boxShadow: activeTab === "manual" ? "var(--shadow-sm)" : "none"
            }}
          >
            ⌨️ Key In
          </button>
        </div>
      </div>

      {/* Camera Mode */}
      {activeTab === "camera" && (
        <div style={{ position: "relative", marginBottom: "16px" }}>
          <div
            id="reader"
            style={{
              borderRadius: "var(--radius-xl)",
              overflow: "hidden",
              border: "2px solid var(--border)",
              boxShadow: "var(--shadow-md)",
              background: "#000"
            }}
          />
        </div>
      )}

      {/* Manual Mode */}
      {activeTab === "manual" && (
        <div className="card" style={{ marginBottom: "16px", padding: "20px" }}>
          <label style={{ fontSize: "12px", fontWeight: "700", display: "block", marginBottom: "8px" }}>
            Enter Barcode Number
          </label>
          <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
            <input
              type="text"
              placeholder="e.g. 8901030874013"
              value={manualBarcode}
              onChange={(e) => setManualBarcode(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleManualSubmit()}
              className="input-field"
              style={{ fontFamily: "monospace", letterSpacing: "1px" }}
            />
            <button
              onClick={handleManualSubmit}
              disabled={looking}
              className="btn-primary"
              style={{ width: "auto", padding: "0 20px" }}
            >
              {looking ? "..." : "Add"}
            </button>
          </div>

          <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
            <span style={{ fontWeight: "600", color: "var(--text-main)" }}>Quick Test Barcodes:</span>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginTop: "6px" }}>
              {["8901030874013", "8901234567890", "8909876543210"].map((code) => (
                <span
                  key={code}
                  onClick={() => lookupProduct(code)}
                  style={{
                    background: "var(--primary-light)",
                    color: "var(--primary)",
                    padding: "3px 8px",
                    borderRadius: "var(--radius-sm)",
                    cursor: "pointer",
                    fontFamily: "monospace",
                    fontWeight: "600"
                  }}
                >
                  +{code}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="card" style={{ background: "var(--danger-light)", borderColor: "#fca5a5", color: "var(--danger)", marginBottom: "16px", padding: "12px", fontSize: "13px" }}>
          ⚠️ {error}
        </div>
      )}

      {/* Last Scanned Product Drawer Toast */}
      {lastScanned && (
        <div className="card animate-slide-up" style={{
          borderColor: "var(--accent)",
          background: "var(--accent-light)",
          marginBottom: "16px",
          boxShadow: "0 4px 16px rgba(16, 185, 129, 0.15)"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <span className="badge badge-success" style={{ marginBottom: "4px" }}>
                ✓ Added to Cart
              </span>
              <h4 style={{ margin: 0, fontSize: "15px", fontWeight: "800", color: "#065f46" }}>
                {lastScanned.name}
              </h4>
              <p style={{ margin: 0, fontSize: "12px", color: "#047857" }}>
                ₹{lastScanned.price} · Category: {lastScanned.category || "General"}
              </p>
            </div>

            {/* In-drawer Quantity control */}
            {(() => {
              const currentItem = cart.find((i) => i.id === lastScanned.id);
              const qty = currentItem ? currentItem.qty : 1;
              return (
                <div style={{ display: "flex", alignItems: "center", background: "white", borderRadius: "8px", padding: "2px", border: "1px solid #a7f3d0" }}>
                  <button
                    onClick={() => updateCartQty(lastScanned.id, qty - 1)}
                    style={{ border: "none", background: "none", width: "26px", height: "26px", fontWeight: "800", cursor: "pointer", color: "#047857" }}
                  >
                    -
                  </button>
                  <span style={{ padding: "0 8px", fontWeight: "700", fontSize: "13px" }}>{qty}</span>
                  <button
                    onClick={() => updateCartQty(lastScanned.id, qty + 1)}
                    style={{ border: "none", background: "none", width: "26px", height: "26px", fontWeight: "800", cursor: "pointer", color: "#047857" }}
                  >
                    +
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Cart Summary Bar */}
      {cart.length > 0 && (
        <div style={{ position: "sticky", bottom: "calc(var(--nav-height) + 10px)", zIndex: 30 }}>
          <button
            onClick={() => navigate(`/cart/${storeId}`)}
            className="btn-success"
            style={{
              boxShadow: "0 8px 24px rgba(16, 185, 129, 0.4)",
              justifyContent: "space-between",
              padding: "16px 20px"
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span style={{ background: "rgba(255,255,255,0.2)", padding: "2px 8px", borderRadius: "99px", fontSize: "13px" }}>
                {totalCartCount} items
              </span>
              <span>View Shopping Cart</span>
            </span>

            <span>Checkout →</span>
          </button>
        </div>
      )}
    </div>
  );
}