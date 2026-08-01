import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase/config";
import { collection, getDocs } from "firebase/firestore";

export default function Home() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchStores() {
      try {
        const snapshot = await getDocs(collection(db, "stores"));
        const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        // If firestore returns empty, provide default demo store so app is always interactive!
        if (fetched.length === 0) {
          setStores([
            { id: "store1", name: "DMart Supermarket", address: "Indiranagar 100ft Rd, Bengaluru", distance: "0.4 km away", isOpen: true },
            { id: "store2", name: "Reliance Fresh", address: "Koramangala 4th Block, Bengaluru", distance: "1.2 km away", isOpen: true },
            { id: "store3", name: "Nature's Basket", address: "MG Road, Bengaluru", distance: "2.5 km away", isOpen: true },
          ]);
        } else {
          setStores(fetched);
        }
      } catch (err) {
        console.error("Error fetching stores:", err);
        // Fallback demo store
        setStores([
          { id: "store1", name: "DMart Supermarket", address: "Indiranagar 100ft Rd, Bengaluru", distance: "0.4 km away", isOpen: true }
        ]);
      } finally {
        setLoading(false);
      }
    }
    fetchStores();
  }, []);

  const filteredStores = stores.filter(store =>
    store.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    store.address?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ padding: "16px", minHeight: "100%" }} className="animate-fade-in">

      {/* Hero Welcome Card */}
      <div style={{
        background: "linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)",
        borderRadius: "var(--radius-xl)",
        padding: "24px 20px",
        color: "white",
        marginBottom: "20px",
        boxShadow: "0 10px 25px rgba(37, 99, 235, 0.3)",
        position: "relative",
        overflow: "hidden"
      }}>
        <div style={{
          position: "absolute",
          top: "-20px",
          right: "-20px",
          width: "120px",
          height: "120px",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.1)"
        }} />

        <span className="badge" style={{ background: "rgba(255,255,255,0.2)", color: "white", marginBottom: "12px" }}>
          ⚡ Cashierless Retail
        </span>

        <h1 style={{ fontSize: "22px", fontWeight: "800", margin: "0 0 6px", letterSpacing: "-0.5px" }}>
          Scan. Pay. Walk out.
        </h1>
        <p style={{ fontSize: "13px", opacity: 0.9, margin: 0, maxWidth: "280px" }}>
          Skip the billing queue. Scan items right off the shelf with your phone camera.
        </p>
      </div>

      {/* Search Bar */}
      <div style={{ position: "relative", marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Search stores near you..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="input-field"
          style={{
            paddingLeft: "40px",
            boxShadow: "var(--shadow-sm)",
            height: "46px",
            borderRadius: "var(--radius-md)"
          }}
        />
        <span style={{
          position: "absolute",
          left: "14px",
          top: "50%",
          transform: "translateY(-50%)",
          color: "var(--text-subtle)",
          fontSize: "16px"
        }}>
          🔍
        </span>
      </div>

      {/* Stores Section Header */}
      <div className="section-title">
        <span>Nearby Verified Stores</span>
        <span style={{ fontSize: "12px", color: "var(--text-muted)", fontWeight: "500" }}>
          {filteredStores.length} stores
        </span>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {[1, 2].map(i => (
            <div key={i} className="card" style={{ height: "100px", opacity: 0.6 }}>
              <div style={{ background: "#e2e8f0", height: "16px", width: "60%", borderRadius: "4px", marginBottom: "8px" }} />
              <div style={{ background: "#f1f5f9", height: "12px", width: "80%", borderRadius: "4px" }} />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredStores.length === 0 && (
        <div className="card" style={{ textAlign: "center", padding: "32px 16px" }}>
          <div style={{ fontSize: "36px", marginBottom: "8px" }}>🏪</div>
          <h3 style={{ fontSize: "15px", fontWeight: "700" }}>No stores found</h3>
          <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>
            Try searching for another location or check your internet connection.
          </p>
        </div>
      )}

      {/* Store Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "12px" }}>
        {filteredStores.map(store => (
          <div
            key={store.id}
            onClick={() => navigate(`/scanner/${store.id}`)}
            className="card card-interactive"
            style={{
              borderLeft: "4px solid var(--primary)",
              position: "relative",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px" }}>
              <div>
                <h3 style={{ margin: "0 0 2px", fontSize: "16px", fontWeight: "700", color: "var(--text-main)" }}>
                  {store.name}
                </h3>
                <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "12px", display: "flex", alignItems: "center", gap: "4px" }}>
                  📍 {store.address || "Main Branch"}
                </p>
              </div>

              <span className="badge badge-success">
                Open Now
              </span>
            </div>

            <div style={{
              marginTop: "12px",
              paddingTop: "10px",
              borderTop: "1px solid var(--border)",
              display: "flex",
              justify: "space-between",
              alignItems: "center"
            }}>
              <span style={{ fontSize: "11px", color: "var(--text-subtle)", fontWeight: "600" }}>
                {store.distance || "In Store"}
              </span>

              <span style={{
                color: "var(--primary)",
                fontWeight: "700",
                fontSize: "13px",
                display: "flex",
                alignItems: "center",
                gap: "4px"
              }}>
                Start Scanning →
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Store Owner Quick Portal Banner */}
      <div style={{
        marginTop: "32px",
        padding: "16px",
        background: "var(--surface)",
        borderRadius: "var(--radius-md)",
        border: "1px dashed var(--border-strong)",
        textAlign: "center"
      }}>
        <p style={{ margin: "0 0 8px", fontSize: "13px", color: "var(--text-muted)", fontWeight: "500" }}>
          Are you a store manager or owner?
        </p>
        <button
          onClick={() => navigate("/owner/login")}
          className="btn-secondary"
          style={{ width: "auto", padding: "8px 16px", fontSize: "12px" }}
        >
          🔑 Store Owner Dashboard Login
        </button>
      </div>

    </div>
  );
}