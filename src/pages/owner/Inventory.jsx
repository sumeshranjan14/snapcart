import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../../firebase/config";
import {
  collection, getDocs, doc,
  setDoc, deleteDoc
} from "firebase/firestore";
import ProductCard from "../../components/ProductCard";

const CATEGORIES = ["grocery", "snacks", "beverages", "cosmetics", "electronics"];

export default function Inventory() {
  const { storeId = "store1" } = useParams();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showAddForm, setShowAddForm] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    barcode: "", name: "", price: "", category: "snacks", stock: "20"
  });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const snap = await getDocs(collection(db, "stores", storeId, "products"));
      const fetched = snap.docs.map(d => ({ id: d.id, ...d.data() }));

      if (fetched.length > 0) {
        setProducts(fetched);
      } else {
        // Fallback default demo products for interactive testing
        setProducts([
          { id: "8901030874013", name: "Amul Butter 100g", price: 56, category: "grocery", stock: 2 },
          { id: "8901234567890", name: "Lays Classic Salted 50g", price: 20, category: "snacks", stock: 0 },
          { id: "8909876543210", name: "Coca Cola 750ml PET", price: 40, category: "beverages", stock: 18 },
          { id: "8904000100200", name: "Nivea Soft Cream 100ml", price: 180, category: "cosmetics", stock: 12 }
        ]);
      }
    } catch (err) {
      console.warn("Firestore fetch error:", err);
      setProducts([
        { id: "8901030874013", name: "Amul Butter 100g", price: 56, category: "grocery", stock: 2 },
        { id: "8901234567890", name: "Lays Classic Salted 50g", price: 20, category: "snacks", stock: 0 }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId]);

  async function handleSave() {
    if (!form.barcode || !form.name || !form.price) return;
    setSaving(true);
    try {
      await setDoc(doc(db, "stores", storeId, "products", form.barcode.trim()), {
        name: form.name.trim(),
        price: parseFloat(form.price),
        category: form.category,
        stock: parseInt(form.stock) || 0
      });

      setProducts(prev => {
        const idx = prev.findIndex(p => p.id === form.barcode.trim());
        const updatedDoc = {
          id: form.barcode.trim(),
          name: form.name.trim(),
          price: parseFloat(form.price),
          category: form.category,
          stock: parseInt(form.stock) || 0
        };
        if (idx >= 0) {
          const newArr = [...prev];
          newArr[idx] = updatedDoc;
          return newArr;
        }
        return [updatedDoc, ...prev];
      });

      setForm({ barcode: "", name: "", price: "", category: "snacks", stock: "20" });
      setShowAddForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(barcode) {
    try {
      await deleteDoc(doc(db, "stores", storeId, "products", barcode));
    } catch (e) {}
    setProducts(prev => prev.filter(p => p.id !== barcode));
  }

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.id.includes(searchQuery);
    const matchesCat = selectedCategory === "all" || p.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div style={{ padding: "20px", maxWidth: "var(--max-width-dashboard)", margin: "0 auto" }} className="animate-fade-in">
      {/* Top Bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <div>
          <button
            onClick={() => navigate(`/owner/dashboard/${storeId}`)}
            className="btn-secondary"
            style={{ padding: "6px 12px", fontSize: "12px", marginBottom: "8px" }}
          >
            ← Back to Dashboard
          </button>
          <h2 style={{ fontSize: "22px", fontWeight: "800", margin: 0, color: "var(--text-main)" }}>
            Inventory Manager
          </h2>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={() => setShowPrintModal(!showPrintModal)}
            className="btn-secondary"
            style={{ width: "auto", padding: "10px 16px" }}
          >
            🏷️ {showPrintModal ? "Close Labels" : "Print Shelf Barcodes"}
          </button>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="btn-primary"
            style={{ width: "auto", padding: "10px 18px" }}
          >
            {showAddForm ? "✕ Close Form" : "+ Add New Product"}
          </button>
        </div>
      </div>

      {/* Printable Barcodes Shelf Tags Modal */}
      {showPrintModal && (
        <div className="card animate-fade-in" style={{ marginBottom: "24px", padding: "24px", border: "2px solid var(--primary)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "800" }}>Printable Shelf Price Tags</h3>
              <p style={{ margin: 0, fontSize: "12px", color: "var(--text-muted)" }}>Stick these on store shelves for customer barcode scanning</p>
            </div>
            <button onClick={() => window.print()} className="btn-primary" style={{ width: "auto", padding: "8px 16px" }}>
              🖨️ Print Labels
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "12px" }}>
            {filteredProducts.map(p => (
              <div key={p.id} style={{ border: "2px solid var(--text-main)", borderRadius: "8px", padding: "12px", background: "white", textAlign: "center" }}>
                <div style={{ fontWeight: "800", fontSize: "14px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {p.name}
                </div>
                <div style={{ fontSize: "18px", fontWeight: "800", color: "var(--primary)", margin: "4px 0" }}>
                  ₹{p.price}
                </div>
                <div style={{ background: "#f1f5f9", padding: "6px", borderRadius: "4px", margin: "6px 0" }}>
                  <div style={{ fontFamily: "monospace", fontSize: "14px", letterSpacing: "2px", fontWeight: "800" }}>
                    |||| | ||||| | ||||
                  </div>
                  <div style={{ fontFamily: "monospace", fontSize: "11px", fontWeight: "700" }}>
                    {p.id}
                  </div>
                </div>
                <span className="badge badge-primary" style={{ textTransform: "uppercase", fontSize: "9px" }}>
                  {p.category || "GENERAL"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add / Edit Form Card */}
      {showAddForm && (
        <div className="card animate-fade-in" style={{ marginBottom: "24px", border: "2px solid var(--primary-light)", padding: "24px" }}>
          <h3 style={{ fontSize: "16px", fontWeight: "800", marginBottom: "16px" }}>Add Product to Catalog</h3>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px", marginBottom: "16px" }}>
            <div>
              <label style={{ fontSize: "12px", fontWeight: "700", display: "block", marginBottom: "4px" }}>Barcode (ID)</label>
              <input
                className="input-field"
                placeholder="e.g. 8901030874013"
                value={form.barcode}
                onChange={e => setForm({ ...form, barcode: e.target.value })}
                style={{ fontFamily: "monospace" }}
              />
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: "700", display: "block", marginBottom: "4px" }}>Product Name</label>
              <input
                className="input-field"
                placeholder="e.g. Amul Butter 100g"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: "700", display: "block", marginBottom: "4px" }}>Price (₹)</label>
              <input
                type="number"
                className="input-field"
                placeholder="56"
                value={form.price}
                onChange={e => setForm({ ...form, price: e.target.value })}
              />
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: "700", display: "block", marginBottom: "4px" }}>Category</label>
              <select
                className="input-field"
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map(c => <option key={c} value={c}>{c.toUpperCase()}</option>)}
              </select>
            </div>

            <div>
              <label style={{ fontSize: "12px", fontWeight: "700", display: "block", marginBottom: "4px" }}>Stock Quantity</label>
              <input
                type="number"
                className="input-field"
                placeholder="20"
                value={form.stock}
                onChange={e => setForm({ ...form, stock: e.target.value })}
              />
            </div>
          </div>

          <button onClick={handleSave} disabled={saving} className="btn-primary" style={{ width: "auto" }}>
            {saving ? "Saving to Catalog..." : "Save Product Barcode"}
          </button>
        </div>
      )}

      {/* Filter Controls */}
      <div style={{ display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Search catalog by product name or barcode..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="input-field"
          style={{ flex: 1, minWidth: "220px" }}
        />

        <div style={{ display: "flex", gap: "6px", overflowX: "auto" }}>
          <button
            onClick={() => setSelectedCategory("all")}
            className="btn-secondary"
            style={{
              padding: "8px 14px",
              fontSize: "12px",
              background: selectedCategory === "all" ? "var(--primary)" : "var(--surface-alt)",
              color: selectedCategory === "all" ? "white" : "var(--text-main)"
            }}
          >
            All Categories
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className="btn-secondary"
              style={{
                padding: "8px 14px",
                fontSize: "12px",
                textTransform: "capitalize",
                background: selectedCategory === cat ? "var(--primary)" : "var(--surface-alt)",
                color: selectedCategory === cat ? "white" : "var(--text-main)"
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      {loading ? (
        <p style={{ color: "var(--text-subtle)", fontSize: "14px" }}>Loading store catalog...</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "16px" }}>
          {filteredProducts.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onEdit={(p) => {
                setForm({ barcode: p.id, name: p.name, price: p.price.toString(), category: p.category || "snacks", stock: p.stock?.toString() || "0" });
                setShowAddForm(true);
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}