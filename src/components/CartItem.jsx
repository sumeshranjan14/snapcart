import React from "react";

export default function CartItem({ item, onUpdateQty, onDelete }) {
  const categoryIcons = {
    grocery: "🌾",
    snacks: "🍿",
    beverages: "🥤",
    cosmetics: "💄",
    electronics: "⚡",
    default: "📦"
  };

  const icon = categoryIcons[item.category] || categoryIcons.default;
  const itemTotal = (parseFloat(item.totalPrice || item.price) * item.qty).toFixed(2);

  return (
    <div style={{
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius-md)",
      padding: "14px",
      marginBottom: "10px",
      boxShadow: "var(--shadow-sm)",
      display: "flex",
      alignItems: "center",
      gap: "12px",
      transition: "all 0.15s ease",
    }}>
      {/* Category / Product Thumbnail */}
      <div style={{
        width: "48px",
        height: "48px",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-alt)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "24px",
        flexShrink: 0,
        border: "1px solid var(--border)",
      }}>
        {icon}
      </div>

      {/* Product Details */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <h4 style={{
            margin: "0 0 2px",
            fontSize: "14px",
            fontWeight: "700",
            color: "var(--text-main)",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap"
          }}>
            {item.name}
          </h4>
          <button
            onClick={() => onDelete(item.id)}
            style={{
              background: "none",
              border: "none",
              color: "var(--text-subtle)",
              cursor: "pointer",
              fontSize: "14px",
              padding: "2px 4px",
              borderRadius: "4px"
            }}
            title="Remove item"
          >
            ✕
          </button>
        </div>

        <div style={{ fontSize: "11px", color: "var(--text-muted)", display: "flex", gap: "6px", alignItems: "center", margin: "2px 0 8px" }}>
          <span style={{ background: "var(--surface-alt)", padding: "1px 6px", borderRadius: "4px", fontWeight: "600" }}>
            ₹{item.price} base
          </span>
          {item.gstRate !== undefined && (
            <span style={{ color: "var(--primary)", fontWeight: "500" }}>
              + GST {item.gstRate}%
            </span>
          )}
        </div>

        {/* Price & Quantity Adjuster */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontWeight: "800", fontSize: "15px", color: "var(--text-main)" }}>
            ₹{itemTotal}
          </div>

          <div style={{
            display: "flex",
            alignItems: "center",
            background: "var(--surface-alt)",
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--border)",
            padding: "2px",
          }}>
            <button
              onClick={() => onUpdateQty(item.id, item.qty - 1)}
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "6px",
                border: "none",
                background: "white",
                fontWeight: "700",
                fontSize: "14px",
                color: "var(--text-main)",
                cursor: "pointer",
                boxShadow: "0 1px 2px rgba(0,0,0,0.05)"
              }}
            >
              -
            </button>
            <span style={{ padding: "0 10px", fontWeight: "700", fontSize: "13px" }}>
              {item.qty}
            </span>
            <button
              onClick={() => onUpdateQty(item.id, item.qty + 1)}
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "6px",
                border: "none",
                background: "var(--primary)",
                fontWeight: "700",
                fontSize: "14px",
                color: "white",
                cursor: "pointer",
                boxShadow: "0 1px 2px rgba(37,99,235,0.2)"
              }}
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
