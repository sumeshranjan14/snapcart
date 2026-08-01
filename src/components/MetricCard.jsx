import React from "react";

export default function MetricCard({ title, value, subtitle, icon, trend, highlight = false }) {
  return (
    <div className="card animate-fade-in" style={{
      background: highlight ? "linear-gradient(135deg, #1e40af 0%, #1d4ed8 100%)" : "var(--surface)",
      color: highlight ? "white" : "var(--text-main)",
      borderColor: highlight ? "transparent" : "var(--border)",
      boxShadow: highlight ? "0 8px 20px rgba(30, 64, 175, 0.25)" : "var(--shadow-sm)",
      position: "relative",
      overflow: "hidden"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
        <span style={{
          fontSize: "12px",
          fontWeight: "600",
          color: highlight ? "rgba(255,255,255,0.8)" : "var(--text-muted)",
          textTransform: "uppercase",
          letterSpacing: "0.5px"
        }}>
          {title}
        </span>
        {icon && (
          <span style={{
            fontSize: "20px",
            background: highlight ? "rgba(255,255,255,0.15)" : "var(--surface-alt)",
            padding: "6px",
            borderRadius: "10px",
            lineHeight: 1
          }}>
            {icon}
          </span>
        )}
      </div>

      <div style={{
        fontSize: "26px",
        fontWeight: "800",
        letterSpacing: "-0.5px",
        marginBottom: "4px",
        lineHeight: 1.1
      }}>
        {value}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px" }}>
        {trend && (
          <span style={{
            fontWeight: "700",
            color: highlight ? "#4ade80" : "#16a34a"
          }}>
            {trend}
          </span>
        )}
        <span style={{ color: highlight ? "rgba(255,255,255,0.7)" : "var(--text-subtle)" }}>
          {subtitle}
        </span>
      </div>
    </div>
  );
}
