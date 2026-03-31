import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase/config";
import { signOut } from "firebase/auth";
import { collection, query, where, orderBy, getDocs } from "firebase/firestore";

export default function Profile() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetchOrders();
  }, []);

  async function fetchOrders() {
    try {
      // Query orders across all stores for this user
      // (requires Firestore composite index — Firebase will prompt you)
      const q = query(
        collection(db, "allOrders"),
        where("userId", "==", user.uid),
        orderBy("createdAt", "desc")
      );
      const snap = await getDocs(q);
      setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await signOut(auth);
    navigate("/login");
  }

  return (
    <div style={{ padding: "24px 20px", maxWidth: "400px", margin: "0 auto" }}>
      {/* Profile header */}
      <div style={{
        display: "flex", justifyContent: "space-between",
        alignItems: "center", marginBottom: "24px"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{
            width: "48px", height: "48px", borderRadius: "50%",
            background: "#dbeafe", display: "flex", alignItems: "center",
            justifyContent: "center", fontWeight: "600",
            fontSize: "18px", color: "#1e40af"
          }}>
            {user?.displayName?.[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <p style={{ margin: 0, fontWeight: "600", fontSize: "15px" }}>
              {user?.displayName || "Customer"}
            </p>
            <p style={{ margin: 0, fontSize: "13px", color: "#6b7280" }}>
              {user?.email}
            </p>
          </div>
        </div>
        <button onClick={handleLogout} style={{
          padding: "8px 14px", border: "1px solid #e5e7eb",
          borderRadius: "8px", background: "white",
          cursor: "pointer", fontSize: "13px", color: "#374151"
        }}>
          Log out
        </button>
      </div>

      <h3 style={{ margin: "0 0 14px", fontSize: "15px" }}>Order history</h3>

      {loading && <p style={{ color: "#9ca3af", fontSize: "14px" }}>Loading orders...</p>}
      {!loading && orders.length === 0 && (
        <p style={{ color: "#9ca3af", fontSize: "14px" }}>No orders yet.</p>
      )}

      {orders.map(order => (
        <div key={order.id} style={{
          background: "white", border: "1px solid #e5e7eb",
          borderRadius: "12px", padding: "14px", marginBottom: "10px"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
            <span style={{ fontWeight: "500", fontSize: "14px" }}>
              #{order.id.slice(-6).toUpperCase()}
            </span>
            <span style={{ fontWeight: "600", color: "#16a34a" }}>₹{order.total}</span>
          </div>
          <div style={{ fontSize: "12px", color: "#6b7280" }}>
            {order.items?.length} items · {order.paymentMethod?.toUpperCase()} ·{" "}
            {order.createdAt?.toDate().toLocaleDateString("en-IN", {
              day: "numeric", month: "short", year: "numeric"
            })}
          </div>
          <div style={{ marginTop: "8px" }}>
            {order.items?.map((item, i) => (
              <span key={i} style={{
                display: "inline-block", background: "#f3f4f6",
                borderRadius: "6px", padding: "2px 8px",
                fontSize: "11px", marginRight: "4px", marginTop: "4px"
              }}>
                {item.name} ×{item.qty}
              </span>
            ))}
          </div>
        </div>
      ))}

      <button
        onClick={() => navigate("/")}
        style={{
          marginTop: "16px", width: "100%", padding: "12px",
          background: "#2563eb", color: "white", border: "none",
          borderRadius: "10px", fontSize: "14px", cursor: "pointer"
        }}>
        Start shopping
      </button>
    </div>
  );
}