import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../../firebase/config";
import {
  collection, query, where, orderBy,
  limit, onSnapshot, getDocs, Timestamp
} from "firebase/firestore";

export default function OwnerDashboard() {
  const { storeId } = useParams();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [stats, setStats] = useState({
    totalRevenue: "0.00",
    totalOrders: 0,
    digitalPct: 0,
    cashOrders: 0,
    cashRevenue: "0.00"
  });

  // ── Real-time orders listener ──────────────────────────────────
  useEffect(() => {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const ordersRef = collection(db, "stores", storeId, "orders");
    const q = query(
      ordersRef,
      where("createdAt", ">=", Timestamp.fromDate(startOfDay)),
      orderBy("createdAt", "desc"),
      limit(20)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setOrders(data);

      // Calculate stats
      const total = data.reduce((sum, o) => sum + (o.total || 0), 0);
      const cashList = data.filter(o => o.paymentMethod === "cash");
      const digitalList = data.filter(o => o.paymentMethod !== "cash");
      const digitalPct = data.length > 0
        ? Math.round((digitalList.length / data.length) * 100)
        : 0;

      setStats({
        totalRevenue: total.toFixed(2),
        totalOrders: data.length,
        digitalPct,
        cashOrders: cashList.length,
        cashRevenue: cashList.reduce((sum, o) => sum + (o.total || 0), 0).toFixed(2)
      });
    });

    return () => unsubscribe();
  }, [storeId]);

  // ── Fetch low stock products ───────────────────────────────────
  useEffect(() => {
    async function fetchLowStock() {
      try {
        const productsSnap = await getDocs(
          collection(db, "stores", storeId, "products")
        );
        const low = productsSnap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(p => p.stock <= 5)
          .sort((a, b) => a.stock - b.stock);
        setLowStock(low);
      } catch (err) {
        console.error("Error fetching stock:", err);
      }
    }
    fetchLowStock();
  }, [storeId]);

  // ── Payment method badge ───────────────────────────────────────
  function badgeStyle(method) {
    if (method === "upi")  return { background: "#dcfce7", color: "#166534" };
    if (method === "card") return { background: "#dbeafe", color: "#1e40af" };
    return { background: "#fef9c3", color: "#854d0e" };
  }

  // ── Payment split percentages ──────────────────────────────────
  function getPct(method) {
    const count = orders.filter(o => o.paymentMethod === method).length;
    return orders.length > 0 ? Math.round((count / orders.length) * 100) : 0;
  }

  const paymentMethods = [
    { key: "upi",  label: "UPI",  color: "#16a34a" },
    { key: "card", label: "Card", color: "#2563eb" },
    { key: "cash", label: "Cash", color: "#d97706" },
  ];

  return (
    <div style={{ padding: "20px", maxWidth: "900px", margin: "0 auto" }}>

      {/* ── Header ─────────────────────────────────────────────── */}
      <div style={{
        display: "flex", justifyContent: "space-between",
        alignItems: "center", marginBottom: "24px"
      }}>
        <div>
          <h2 style={{ margin: "0 0 4px", fontSize: "22px" }}>Store dashboard</h2>
          <p style={{ margin: 0, color: "#6b7280", fontSize: "14px" }}>
            Live — updates automatically
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={() => navigate(`/owner/inventory/${storeId}`)}
            style={{
              padding: "10px 16px", border: "1px solid #d1d5db",
              borderRadius: "8px", background: "white",
              cursor: "pointer", fontSize: "13px", color: "#374151"
            }}>
            Manage inventory
          </button>
          <span style={{
            display: "flex", alignItems: "center",
            background: "#dcfce7", color: "#16a34a",
            fontSize: "12px", padding: "6px 12px",
            borderRadius: "99px", fontWeight: "500"
          }}>
            Live
          </span>
        </div>
      </div>

      {/* ── Metric Cards ───────────────────────────────────────── */}
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(4, minmax(0,1fr))",
        gap: "12px", marginBottom: "20px"
      }}>
        {[
          {
            label: "Today's revenue",
            value: `₹${stats.totalRevenue}`,
            sub: "incl. GST"
          },
          {
            label: "Total orders",
            value: stats.totalOrders,
            sub: "since midnight"
          },
          {
            label: "Digital payments",
            value: `${stats.digitalPct}%`,
            sub: "UPI + Card"
          },
          {
            label: "Cash pending",
            value: `₹${stats.cashRevenue}`,
            sub: `${stats.cashOrders} order${stats.cashOrders !== 1 ? "s" : ""}`
          },
        ].map(card => (
          <div key={card.label} style={{
            background: "#f8fafc", borderRadius: "12px", padding: "16px"
          }}>
            <p style={{ margin: "0 0 6px", fontSize: "12px", color: "#6b7280" }}>
              {card.label}
            </p>
            <p style={{ margin: "0 0 4px", fontSize: "24px", fontWeight: "600", color: "#111827" }}>
              {card.value}
            </p>
            <p style={{ margin: 0, fontSize: "11px", color: "#9ca3af" }}>
              {card.sub}
            </p>
          </div>
        ))}
      </div>

      {/* ── Two column layout ──────────────────────────────────── */}
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,1.6fr) minmax(0,1fr)", gap: "16px" }}>

        {/* ── Left: Live Orders ─────────────────────────────────── */}
        <div style={{
          background: "white", border: "1px solid #e5e7eb",
          borderRadius: "12px", padding: "16px"
        }}>
          <h3 style={{ margin: "0 0 16px", fontSize: "15px" }}>Live orders</h3>

          {orders.length === 0 && (
            <p style={{ color: "#9ca3af", fontSize: "14px" }}>No orders yet today.</p>
          )}

          {orders.map(order => (
            <div key={order.id} style={{
              display: "flex", justifyContent: "space-between",
              alignItems: "center", padding: "12px 0",
              borderBottom: "1px solid #f3f4f6"
            }}>
              <div>
                <p style={{ margin: "0 0 2px", fontSize: "14px", fontWeight: "500" }}>
                  {order.customerName || "Customer"}
                </p>
                <p style={{ margin: 0, fontSize: "12px", color: "#6b7280" }}>
                  #{order.id.slice(-4).toUpperCase()} · {order.items?.length || 0} item{order.items?.length !== 1 ? "s" : ""} ·{" "}
                  {order.createdAt?.toDate
                    ? order.createdAt.toDate().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                    : "just now"}
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <span style={{ fontWeight: "600", fontSize: "15px" }}>
                  ₹{order.total?.toFixed(2)}
                </span>
                <span style={{
                  ...badgeStyle(order.paymentMethod),
                  fontSize: "11px", padding: "3px 8px",
                  borderRadius: "99px", textTransform: "uppercase",
                  fontWeight: "500"
                }}>
                  {order.paymentMethod}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* ── Right: Payment Split + Low Stock ─────────────────── */}
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

          {/* Payment Split */}
          <div style={{
            background: "white", border: "1px solid #e5e7eb",
            borderRadius: "12px", padding: "16px"
          }}>
            <h3 style={{ margin: "0 0 16px", fontSize: "15px" }}>Payment split</h3>
            {paymentMethods.map(({ key, label, color }) => {
              const pct = getPct(key);
              return (
                <div key={key} style={{
                  display: "flex", alignItems: "center",
                  gap: "10px", marginBottom: "12px"
                }}>
                  <span style={{
                    width: "36px", fontSize: "12px",
                    color: "#6b7280", flexShrink: 0
                  }}>
                    {label}
                  </span>
                  <div style={{
                    flex: 1, height: "8px",
                    background: "#f1f5f9", borderRadius: "4px"
                  }}>
                    <div style={{
                      width: `${pct}%`, height: "100%",
                      background: color, borderRadius: "4px",
                      transition: "width 0.5s ease",
                      minWidth: pct > 0 ? "4px" : "0"
                    }} />
                  </div>
                  <span style={{
                    width: "32px", fontSize: "13px",
                    fontWeight: "500", textAlign: "right"
                  }}>
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>

          {/* Low Stock Alerts */}
          <div style={{
            background: lowStock.length > 0 ? "#fff7ed" : "white",
            border: `1px solid ${lowStock.length > 0 ? "#fed7aa" : "#e5e7eb"}`,
            borderRadius: "12px", padding: "16px"
          }}>
            <h3 style={{
              margin: "0 0 12px", fontSize: "15px",
              color: lowStock.length > 0 ? "#9a3412" : "#111827"
            }}>
              Low stock alerts
              {lowStock.length > 0 && (
                <span style={{
                  marginLeft: "8px", background: "#dc2626", color: "white",
                  fontSize: "11px", padding: "2px 7px",
                  borderRadius: "99px", fontWeight: "500"
                }}>
                  {lowStock.length}
                </span>
              )}
            </h3>

            {lowStock.length === 0 && (
              <p style={{ color: "#6b7280", fontSize: "13px", margin: 0 }}>
                All products are well stocked.
              </p>
            )}

            {lowStock.map(p => (
              <div key={p.id} style={{
                display: "flex", justifyContent: "space-between",
                alignItems: "center", padding: "8px 0",
                borderBottom: "1px solid #fed7aa"
              }}>
                <div>
                  <p style={{ margin: "0 0 2px", fontSize: "13px", color: "#374151" }}>
                    {p.name}
                  </p>
                  <p style={{ margin: 0, fontSize: "11px", color: "#9ca3af" }}>
                    {p.id}
                  </p>
                </div>
                <span style={{
                  background: p.stock === 0 ? "#fef2f2" : "#fff7ed",
                  color: p.stock === 0 ? "#dc2626" : "#d97706",
                  padding: "3px 10px", borderRadius: "99px",
                  fontSize: "12px", fontWeight: "500", whiteSpace: "nowrap"
                }}>
                  {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                </span>
              </div>
            ))}

            {lowStock.length > 0 && (
              <p
                onClick={() => navigate(`/owner/inventory/${storeId}`)}
                style={{
                  margin: "12px 0 0", fontSize: "12px",
                  color: "#9a3412", cursor: "pointer",
                  textDecoration: "underline"
                }}>
                Update stock in Inventory →
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}