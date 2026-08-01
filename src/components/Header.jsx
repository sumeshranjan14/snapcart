import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { auth } from "../firebase/config";

export default function Header({ storeName = "SnapCart Store", showBack = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = auth.currentUser;

  // Don't show store header on owner pages
  if (location.pathname.startsWith("/owner")) {
    return null;
  }

  return (
    <header style={{
      height: "var(--header-height)",
      padding: "0 16px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      background: "var(--glass-bg)",
      backdropFilter: "blur(12px)",
      WebkitBackdropFilter: "blur(12px)",
      borderBottom: "1px solid var(--border)",
      position: "sticky",
      top: 0,
      zIndex: 40,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        {showBack && (
          <button
            onClick={() => navigate(-1)}
            style={{
              background: "var(--surface-alt)",
              border: "none",
              borderRadius: "50%",
              width: "34px",
              height: "34px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              fontSize: "16px",
              color: "var(--text-main)",
            }}
            aria-label="Go Back"
          >
            ←
          </button>
        )}
        
        <div
          onClick={() => navigate("/")}
          style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "8px" }}
        >
          <div style={{
            width: "32px",
            height: "32px",
            borderRadius: "10px",
            background: "var(--primary-gradient)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontWeight: "800",
            fontSize: "16px",
            boxShadow: "0 2px 8px rgba(37, 99, 235, 0.3)",
          }}>
            🛒
          </div>
          <div>
            <div style={{ fontWeight: "800", fontSize: "16px", letterSpacing: "-0.5px", color: "var(--text-main)", lineHeight: 1.1 }}>
              SnapCart
            </div>
            <div style={{ fontSize: "10px", color: "var(--accent)", fontWeight: "600", display: "flex", alignItems: "center", gap: "4px" }}>
              <span style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                background: "#10b981",
                display: "inline-block",
                animation: "pulseDot 2s infinite"
              }}></span>
              {storeName}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        {user ? (
          <div
            onClick={() => navigate("/profile")}
            style={{
              width: "36px",
              height: "36px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: "700",
              fontSize: "14px",
              cursor: "pointer",
              boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
              border: "2px solid white"
            }}
            title={user.displayName || "Profile"}
          >
            {user.displayName?.[0]?.toUpperCase() || "U"}
          </div>
        ) : (
          <button
            onClick={() => navigate("/login")}
            style={{
              padding: "6px 12px",
              background: "var(--primary-light)",
              color: "var(--primary)",
              border: "1px solid #bfdbfe",
              borderRadius: "var(--radius-full)",
              fontSize: "12px",
              fontWeight: "600",
              cursor: "pointer"
            }}
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
}
