import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../firebase/config";
import { collection, getDocs } from "firebase/firestore";

export default function Home() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchStores() {
      try {
        const snapshot = await getDocs(collection(db, "stores"));
        setStores(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        console.error("Error fetching stores:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchStores();
  }, []);

  return (
    <div style={{ padding: "24px 20px", maxWidth: "400px", margin: "0 auto" }}>

      {/* Header */}
      <div style={{ marginBottom: "28px" }}>
        <h1 style={{ margin: "0 0 4px", fontSize: "24px" }}>SnapCart</h1>
        <p style={{ margin: 0, color: "#6b7280", fontSize: "14px" }}>
          Scan. Pay. Walk out.
        </p>
      </div>

      <h2 style={{ fontSize: "15px", fontWeight: "500", color: "#374151", marginBottom: "12px" }}>
        Nearby stores
      </h2>

      {loading && (
        <p style={{ color: "#9ca3af", fontSize: "14px" }}>Finding stores near you...</p>
      )}

      {!loading && stores.length === 0 && (
        <p style={{ color: "#9ca3af", fontSize: "14px" }}>No stores found nearby.</p>
      )}

      {stores.map(store => (
        <div
          key={store.id}
          onClick={() => navigate(`/scanner/${store.id}`)}
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: "12px",
            padding: "16px",
            marginBottom: "12px",
            cursor: "pointer",
            background: "white",
            transition: "box-shadow 0.2s",
          }}
          onMouseEnter={e => e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.08)"}
          onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <p style={{ margin: "0 0 4px", fontWeight: "600", fontSize: "15px" }}>
                {store.name}
              </p>
              <p style={{ margin: 0, color: "#6b7280", fontSize: "13px" }}>
                {store.address}
              </p>
            </div>
            <span style={{
              background: "#dcfce7", color: "#16a34a",
              fontSize: "11px", padding: "3px 8px",
              borderRadius: "99px", whiteSpace: "nowrap"
            }}>
              Open
            </span>
          </div>
          <div style={{
            marginTop: "12px", paddingTop: "12px",
            borderTop: "1px solid #f3f4f6",
            fontSize: "13px", color: "#2563eb", fontWeight: "500"
          }}>
            Tap to start scanning →
          </div>
        </div>
      ))}

      {/* Owner login link */}
      <div style={{ marginTop: "40px", textAlign: "center" }}>
        <span
          onClick={() => navigate("/owner/login")}
          style={{ fontSize: "13px", color: "#9ca3af", cursor: "pointer" }}
        >
          Store owner? Log in here
        </span>
      </div>
    </div>
  );
}