import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { db } from "../../firebase/config";
import {
  collection, getDocs, doc,
  setDoc, updateDoc, deleteDoc
} from "firebase/firestore";

const CATEGORIES = ["grocery", "snacks", "beverages", "cosmetics", "electronics"];

export default function Inventory() {
  const { storeId } = useParams();
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    barcode: "", name: "", price: "", category: "snacks", stock: ""
  });
  const [saving, setSaving] = useState(false);

  async function fetchProducts() {
    const snap = await getDocs(collection(db, "stores", storeId, "products"));
    setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  }

  useEffect(() => { fetchProducts(); }, [storeId]);

  async function handleSave() {
    if (!form.barcode || !form.name || !form.price) return;
    setSaving(true);
    // barcode IS the document ID — makes lookup O(1) during scan
    await setDoc(doc(db, "stores", storeId, "products", form.barcode), {
      name: form.name,
      price: parseFloat(form.price),
      category: form.category,
      stock: parseInt(form.stock) || 0
    });
    setForm({ barcode: "", name: "", price: "", category: "snacks", stock: "" });
    await fetchProducts();
    setSaving(false);
  }

  async function handleDelete(barcode) {
    await deleteDoc(doc(db, "stores", storeId, "products", barcode));
    await fetchProducts();
  }

  async function handleStockUpdate(barcode, newStock) {
    await updateDoc(doc(db, "stores", storeId, "products", barcode), {
      stock: parseInt(newStock)
    });
    setProducts(prev =>
      prev.map(p => p.id === barcode ? { ...p, stock: parseInt(newStock) } : p)
    );
  }

  const inputStyle = {
    padding: "10px", border: "1px solid #d1d5db",
    borderRadius: "8px", fontSize: "14px", width: "100%"
  };

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h2>Inventory</h2>

      {/* Add Product Form */}
      <div style={{
        background: "white", border: "1px solid #e5e7eb",
        borderRadius: "12px", padding: "20px", marginBottom: "24px"
      }}>
        <h3 style={{ margin: "0 0 16px", fontSize: "15px" }}>Add / update product</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr 1fr", gap: "10px", marginBottom: "10px" }}>
          <input style={inputStyle} placeholder="Barcode" value={form.barcode}
            onChange={e => setForm({ ...form, barcode: e.target.value })} />
          <input style={inputStyle} placeholder="Product name" value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })} />
          <input style={inputStyle} placeholder="Price (₹)" type="number" value={form.price}
            onChange={e => setForm({ ...form, price: e.target.value })} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "12px" }}>
          <select style={inputStyle} value={form.category}
            onChange={e => setForm({ ...form, category: e.target.value })}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <input style={inputStyle} placeholder="Stock quantity" type="number" value={form.stock}
            onChange={e => setForm({ ...form, stock: e.target.value })} />
        </div>
        <button onClick={handleSave} disabled={saving} style={{
          padding: "12px 24px", background: "#1e40af", color: "white",
          border: "none", borderRadius: "8px", cursor: "pointer", fontSize: "14px"
        }}>
          {saving ? "Saving..." : "Save product"}
        </button>
      </div>

      {/* Products Table */}
      <div style={{ background: "white", border: "1px solid #e5e7eb", borderRadius: "12px", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
          <thead>
            <tr style={{ background: "#f9fafb" }}>
              {["Barcode", "Name", "Price", "Category", "Stock", ""].map(h => (
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontWeight: "500", color: "#374151" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} style={{ borderTop: "1px solid #f3f4f6" }}>
                <td style={{ padding: "12px 16px", color: "#6b7280", fontFamily: "monospace" }}>{p.id}</td>
                <td style={{ padding: "12px 16px" }}>{p.name}</td>
                <td style={{ padding: "12px 16px" }}>₹{p.price}</td>
                <td style={{ padding: "12px 16px", color: "#6b7280" }}>{p.category}</td>
                <td style={{ padding: "12px 16px" }}>
                  <input type="number" defaultValue={p.stock}
                    onBlur={e => handleStockUpdate(p.id, e.target.value)}
                    style={{ width: "60px", padding: "4px 8px", border: "1px solid #d1d5db", borderRadius: "6px" }}
                  />
                </td>
                <td style={{ padding: "12px 16px" }}>
                  <button onClick={() => handleDelete(p.id)}
                    style={{
                      padding: "4px 10px", border: "1px solid #fca5a5",
                      background: "#fff", color: "#dc2626", borderRadius: "6px", cursor: "pointer", fontSize: "12px"
                    }}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr><td colSpan="6" style={{ padding: "24px", textAlign: "center", color: "#9ca3af" }}>
                No products yet. Add your first one above.
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}