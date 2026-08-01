import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function Navbar({ cartCount = 0, storeId = "store1" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const path = location.pathname;

  // Do not render bottom nav bar on store owner management screens
  if (path.startsWith("/owner")) {
    return null;
  }

  const navItems = [
    { key: "home", label: "Home", path: "/", icon: "🏠" },
    { key: "scan", label: "Scan & Go", path: `/scanner/${storeId}`, icon: "📷", isPrimary: true },
    { key: "cart", label: "Cart", path: `/cart/${storeId}`, icon: "🛒", badge: cartCount },
    { key: "profile", label: "Profile", path: "/profile", icon: "👤" },
  ];

  return (
    <nav style={{
      position: "fixed",
      bottom: 0,
      left: "50%",
      transform: "translateX(-50%)",
      width: "100%",
      maxWidth: "min(var(--max-width-mobile), 100%)",
      height: "var(--nav-height)",
      background: "rgba(255, 255, 255, 0.94)",
      backdropFilter: "blur(20px)",
      WebkitBackdropFilter: "blur(20px)",
      borderTop: "1px solid var(--border)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-around",
      zIndex: 50,
      padding: "0 12px",
      boxShadow: "0 -6px 24px rgba(0,0,0,0.08)",
    }}>
      {navItems.map((item) => {
        const isActive = path === item.path || (item.key === "scan" && path.includes("/scanner"));

        if (item.isPrimary) {
          return (
            <button
              key={item.key}
              onClick={() => navigate(item.path)}
              style={{
                position: "relative",
                top: "-14px",
                width: "56px",
                height: "56px",
                borderRadius: "50%",
                background: "var(--primary-gradient)",
                border: "4px solid var(--bg-app)",
                color: "white",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 6px 16px rgba(37, 99, 235, 0.4)",
                cursor: "pointer",
                transition: "transform 0.15s ease",
              }}
              onMouseDown={(e) => (e.currentTarget.style.transform = "scale(0.92)")}
              onMouseUp={(e) => (e.currentTarget.style.transform = "scale(1)")}
            >
              <span style={{ fontSize: "22px", lineHeight: 1 }}>{item.icon}</span>
            </button>
          );
        }

        return (
          <button
            key={item.key}
            onClick={() => navigate(item.path)}
            style={{
              background: "none",
              border: "none",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "3px",
              color: isActive ? "var(--primary)" : "var(--text-subtle)",
              cursor: "pointer",
              padding: "6px 12px",
              borderRadius: "var(--radius-md)",
              position: "relative",
              transition: "color 0.15s ease",
              fontWeight: isActive ? "700" : "500",
              fontSize: "11px",
            }}
          >
            <div style={{ position: "relative", fontSize: "18px", lineHeight: 1 }}>
              {item.icon}
              {Boolean(item.badge) && item.badge > 0 && (
                <span style={{
                  position: "absolute",
                  top: "-4px",
                  right: "-8px",
                  background: "var(--danger)",
                  color: "white",
                  fontSize: "10px",
                  fontWeight: "800",
                  padding: "1px 5px",
                  borderRadius: "99px",
                  border: "2px solid white",
                  minWidth: "16px",
                  textAlign: "center",
                  lineHeight: 1,
                  boxShadow: "0 2px 4px rgba(239, 68, 68, 0.4)"
                }}>
                  {item.badge}
                </span>
              )}
            </div>
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
