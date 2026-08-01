import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function OwnerLogin() {
  const [storeId, setStoreId] = useState("store1");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = () => {
    if (!password) {
      setError("Please enter management password");
      return;
    }
    // Access store owner dashboard for specified storeId
    navigate(`/owner/dashboard/${storeId}`);
  };

  return (
    <div style={{ padding: "32px 16px", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0f172a" }}>
      <div className="card animate-fade-in" style={{ width: "100%", maxWidth: "380px", padding: "28px 24px", background: "white" }}>
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <div style={{
            width: "52px",
            height: "52px",
            borderRadius: "14px",
            background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
            color: "white",
            fontSize: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 10px",
            boxShadow: "0 6px 16px rgba(15,23,42,0.3)"
          }}>
            🏪
          </div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", margin: "0 0 4px", color: "#0f172a" }}>
            Store Owner Portal
          </h2>
          <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: 0 }}>
            Live Inventory & Order Monitoring Dashboard
          </p>
        </div>

        {error && (
          <div style={{ background: "var(--danger-light)", borderColor: "#fca5a5", color: "var(--danger)", padding: "10px", borderRadius: "8px", fontSize: "12px", marginBottom: "16px" }}>
            ⚠️ {error}
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <label style={{ fontSize: "12px", fontWeight: "700", display: "block", marginBottom: "4px" }}>Select Store Branch</label>
            <select
              className="input-field"
              value={storeId}
              onChange={(e) => setStoreId(e.target.value)}
            >
              <option value="store1">DMart Supermarket (Indiranagar)</option>
              <option value="store2">Reliance Fresh (Koramangala)</option>
              <option value="store3">Nature's Basket (MG Road)</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: "12px", fontWeight: "700", display: "block", marginBottom: "4px" }}>Access Code / Password</label>
            <input
              type="password"
              className="input-field"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            />
          </div>

          <button onClick={handleLogin} className="btn-primary" style={{ background: "linear-gradient(135deg, #0f172a 0%, #334155 100%)", marginTop: "6px" }}>
            Open Management Dashboard →
          </button>
        </div>

        <div style={{ marginTop: "20px", paddingTop: "16px", borderTop: "1px solid var(--border)", textAlign: "center" }}>
          <button
            onClick={() => { setPassword("admin123"); navigate(`/owner/dashboard/${storeId}`); }}
            className="btn-secondary"
            style={{ fontSize: "12px", padding: "6px 12px" }}
          >
            ⚡ Quick Demo Dashboard Entrance
          </button>
        </div>
      </div>
    </div>
  );
}