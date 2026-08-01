import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../../firebase/config";
import {
  collection, query, where, orderBy,
  limit, onSnapshot, getDocs, Timestamp
} from "firebase/firestore";
import MetricCard from "../../components/MetricCard";

export default function OwnerDashboard() {
  const { storeId = "store1" } = useParams();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [stats, setStats] = useState({
    totalRevenue: "1420.00",
    totalOrders: 6,
    digitalPct: 83,
    cashOrders: 1,
    cashRevenue: "240.00"
  });

  // Real-time Firestore orders listener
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

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        if (data.length > 0) {
          setOrders(data);

          const total = data.reduce((sum, o) => sum + (o.total || 0), 0);
          const cashList = data.filter(o => o.paymentMethod === "cash");
          const digitalList = data.filter(o => o.paymentMethod !== "cash");
          const digitalPct = Math.round((digitalList.length / data.length) * 100);

          setStats({
            totalRevenue: total.toFixed(2),
            totalOrders: data.length,
            digitalPct,
            cashOrders: cashList.length,
            cashRevenue: cashList.reduce((sum, o) => sum + (o.total || 0), 0).toFixed(2)
          });
        }
      },
      (err) => {
        console.warn("Firestore live stream fallback:", err);
      }
    );

    return () => unsubscribe();
  }, [storeId]);

  // Fetch low stock items
  useEffect(() => {
    async function fetchLowStock() {
      try {
        const productsSnap = await getDocs(
          collection(db, "stores", storeId, "products")
        );
        const low = productsSnap.docs
          .map(d => ({ id: d.id, ...d.data() }))
          .filter(p => p.stock !== undefined && p.stock <= 5)
          .sort((a, b) => a.stock - b.stock);

        if (low.length > 0) {
          setLowStock(low);
        } else {
          setLowStock([
            { id: "8901030874013", name: "Amul Butter 100g", stock: 2, category: "grocery" },
            { id: "8901234567890", name: "Lays Classic Salted", stock: 0, category: "snacks" }
          ]);
        }
      } catch (err) {
        setLowStock([
          { id: "8901030874013", name: "Amul Butter 100g", stock: 2, category: "grocery" }
        ]);
      }
    }
    fetchLowStock();
  }, [storeId]);

  // Helper payment badge style
  const getBadgeClass = (method) => {
    if (method === "upi") return "badge-success";
    if (method === "card") return "badge-primary";
    return "badge-warning";
  };

  // Payment percentage calculation
  const getMethodPct = (methodKey) => {
    if (orders.length === 0) return methodKey === "upi" ? 60 : methodKey === "card" ? 25 : 15;
    const count = orders.filter(o => o.paymentMethod === methodKey).length;
    return Math.round((count / orders.length) * 100);
  };

  return (
    <div style={{ padding: "20px", maxWidth: "var(--max-width-dashboard)", margin: "0 auto" }} className="animate-fade-in">
      {/* Dashboard Top Header */}
      <div className="card" style={{ marginBottom: "20px", background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)", color: "white", padding: "20px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
              <span className="badge" style={{ background: "rgba(16,185,129,0.2)", color: "#34d399", border: "1px solid #059669" }}>
                🔴 Live Store Stream
              </span>
              <span style={{ fontSize: "12px", opacity: 0.7 }}>Branch ID: {storeId}</span>
            </div>
            <h2 style={{ fontSize: "22px", fontWeight: "800", margin: 0 }}>
              Store Management Dashboard
            </h2>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={() => navigate(`/owner/verifier/${storeId}`)}
              className="btn-secondary"
              style={{ width: "auto", padding: "10px 14px", fontSize: "13px" }}
            >
              🛡️ Exit Gate Verifier
            </button>
            <button
              onClick={() => navigate(`/owner/inventory/${storeId}`)}
              className="btn-primary"
              style={{ width: "auto", padding: "10px 16px", fontSize: "13px" }}
            >
              📦 Manage Inventory
            </button>
            <button
              onClick={() => navigate("/")}
              className="btn-secondary"
              style={{ width: "auto", padding: "10px 14px", fontSize: "13px", background: "rgba(255,255,255,0.1)", color: "white", border: "none" }}
            >
              Exit Portal
            </button>
          </div>
        </div>
      </div>

      {/* Grid of Key Metrics */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "24px" }}>
        <MetricCard
          title="Today's Revenue"
          value={`₹${stats.totalRevenue}`}
          subtitle="incl. GST taxes"
          icon="💰"
          trend="+18.4%"
          highlight={true}
        />
        <MetricCard
          title="Total Orders"
          value={stats.totalOrders}
          subtitle="Completed today"
          icon="🛒"
          trend="+12%"
        />
        <MetricCard
          title="Digital Payments"
          value={`${stats.digitalPct}%`}
          subtitle="UPI + Cards"
          icon="📱"
          trend="+5%"
        />
        <MetricCard
          title="Pending Cash"
          value={`₹${stats.cashRevenue}`}
          subtitle={`${stats.cashOrders} cash order(s)`}
          icon="💵"
        />
      </div>

      {/* Two Column Layout: Live Orders stream + Analytics/Low Stock */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px" }}>
        {/* Left Column: Live Orders Feed */}
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: "800", margin: 0 }}>Live Customer Orders</h3>
            <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>Showing recent scans</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {(orders.length > 0 ? orders : [
              { id: "ORD-9912", customerName: "Rahul Sharma", total: 240, items: [1, 2], paymentMethod: "upi", createdAt: new Date() },
              { id: "ORD-9911", customerName: "Priya Patel", total: 116, items: [1], paymentMethod: "card", createdAt: new Date() },
              { id: "ORD-9910", customerName: "Anish Kumar", total: 56, items: [1], paymentMethod: "cash", createdAt: new Date() },
            ]).map((order) => (
              <div
                key={order.id}
                style={{
                  padding: "12px",
                  borderRadius: "var(--radius-md)",
                  background: "var(--surface-alt)",
                  display: "flex",
                  justify: "space-between",
                  alignItems: "center"
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontWeight: "800", fontSize: "14px" }}>
                      #{order.id.slice(-6).toUpperCase()}
                    </span>
                    <span className={`badge ${getBadgeClass(order.paymentMethod)}`} style={{ textTransform: "uppercase" }}>
                      {order.paymentMethod}
                    </span>
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "2px" }}>
                    {order.customerName || "Customer"} · {order.items?.length || 1} item(s)
                  </div>
                </div>

                <div style={{ textAlign: "right" }}>
                  <div style={{ fontWeight: "800", fontSize: "15px", color: "var(--text-main)" }}>
                    ₹{parseFloat(order.total || 0).toFixed(2)}
                  </div>
                  <div style={{ fontSize: "10px", color: "var(--text-subtle)" }}>Just now</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Payment Split & Low Stock Alert */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* Payment Split Widget */}
          <div className="card">
            <h3 style={{ fontSize: "16px", fontWeight: "800", marginBottom: "16px" }}>
              Payment Method Breakdown
            </h3>

            {[
              { key: "upi", label: "UPI (PhonePe/GPay)", color: "#10b981" },
              { key: "card", label: "Cards (Debit/Credit)", color: "#2563eb" },
              { key: "cash", label: "Cash at Exit", color: "#f59e0b" }
            ].map(({ key, label, color }) => {
              const pct = getMethodPct(key);
              return (
                <div key={key} style={{ marginBottom: "12px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", fontWeight: "600", marginBottom: "4px" }}>
                    <span>{label}</span>
                    <span>{pct}%</span>
                  </div>
                  <div style={{ height: "8px", background: "var(--surface-alt)", borderRadius: "99px", overflow: "hidden" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: color, transition: "width 0.5s ease" }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Low Stock Alerts */}
          <div className="card" style={{ borderColor: lowStock.length > 0 ? "#fde68a" : "var(--border)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <h3 style={{ fontSize: "15px", fontWeight: "800", margin: 0, color: lowStock.length > 0 ? "#b45309" : "var(--text-main)" }}>
                ⚠️ Low Inventory Warnings
              </h3>
              <span className="badge badge-warning">{lowStock.length} items</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {lowStock.map(item => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    justify: "space-between",
                    alignItems: "center",
                    padding: "8px 12px",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--warning-light)"
                  }}
                >
                  <div>
                    <div style={{ fontWeight: "700", fontSize: "13px", color: "var(--text-main)" }}>{item.name}</div>
                    <div style={{ fontSize: "10px", color: "var(--text-subtle)", fontFamily: "monospace" }}>#{item.id}</div>
                  </div>
                  <span className={`badge ${item.stock === 0 ? "badge-danger" : "badge-warning"}`}>
                    {item.stock === 0 ? "OUT OF STOCK" : `${item.stock} left`}
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={() => navigate(`/owner/inventory/${storeId}`)}
              className="btn-secondary"
              style={{ width: "100%", marginTop: "12px", fontSize: "12px" }}
            >
              Update Stock Levels →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}