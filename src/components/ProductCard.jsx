import React from "react";

export default function ProductCard({ product, onAddToCart, onEdit, onDelete }) {
  const isOutOfStock = product.stock !== undefined && product.stock <= 0;
  const isLowStock = product.stock !== undefined && product.stock > 0 && product.stock <= 5;

  return (
    <div className="card" style={{ display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between" }}>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
          <span className="badge badge-primary" style={{ textTransform: "capitalize" }}>
            {product.category || "General"}
          </span>
          {product.stock !== undefined && (
            <span className={`badge ${isOutOfStock ? "badge-danger" : isLowStock ? "badge-warning" : "badge-success"}`}>
              {isOutOfStock ? "Out of Stock" : `${product.stock} in stock`}
            </span>
          )}
        </div>

        <h3 style={{ fontSize: "15px", fontWeight: "700", color: "var(--text-main)", marginBottom: "4px" }}>
          {product.name}
        </h3>
        
        <p style={{ fontSize: "11px", color: "var(--text-subtle)", fontFamily: "monospace", marginBottom: "12px" }}>
          #{product.id}
        </p>
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: "8px", marginBottom: "12px" }}>
          <span style={{ fontSize: "18px", fontWeight: "800", color: "var(--text-main)" }}>
            ₹{parseFloat(product.price).toFixed(2)}
          </span>
          <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>incl. GST</span>
        </div>

        {onAddToCart && (
          <button
            onClick={() => onAddToCart(product)}
            disabled={isOutOfStock}
            className="btn-primary"
            style={{ padding: "8px 12px", fontSize: "13px" }}
          >
            {isOutOfStock ? "Unavailable" : "+ Add to Cart"}
          </button>
        )}

        {(onEdit || onDelete) && (
          <div style={{ display: "flex", gap: "6px", marginTop: "8px" }}>
            {onEdit && (
              <button
                onClick={() => onEdit(product)}
                className="btn-secondary"
                style={{ flex: 1, padding: "6px", fontSize: "12px" }}
              >
                Edit
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(product.id)}
                className="btn-danger-outline"
                style={{ padding: "6px 10px" }}
              >
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
