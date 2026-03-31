import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../../firebase/config";
import { signInWithEmailAndPassword } from "firebase/auth";
import { collection, query, where, getDocs } from "firebase/firestore";

export default function OwnerLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();
    try {
      const userCred = await signInWithEmailAndPassword(auth, email, password);

      // Find the store belonging to this owner
      const storesRef = collection(db, "stores");
      const q = query(storesRef, where("ownerUid", "==", userCred.user.uid));
      const snap = await getDocs(q);

      if (!snap.empty) {
        const storeId = snap.docs[0].id;
        navigate(`/owner/dashboard/${storeId}`);
      } else {
        setError("No store found for this account.");
      }
    } catch (err) {
      setError("Invalid email or password.");
    }
  }

  return (
    <div style={{ padding: "40px 20px", maxWidth: "360px", margin: "0 auto" }}>
      <h2>Store owner login</h2>
      {error && (
        <p style={{ color: "#dc2626", fontSize: "14px" }}>{error}</p>
      )}
      <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <input
          type="email" placeholder="Email" value={email}
          onChange={e => setEmail(e.target.value)}
          style={{ padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "15px" }}
        />
        <input
          type="password" placeholder="Password" value={password}
          onChange={e => setPassword(e.target.value)}
          style={{ padding: "12px", borderRadius: "8px", border: "1px solid #ddd", fontSize: "15px" }}
        />
        <button type="submit" style={{
          padding: "14px", background: "#1e40af", color: "white",
          border: "none", borderRadius: "8px", fontSize: "16px", cursor: "pointer"
        }}>
          Log in
        </button>
      </form>
    </div>
  );
}