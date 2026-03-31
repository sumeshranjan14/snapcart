import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase/config";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile
} from "firebase/auth";

export default function Login() {
  const [isSignup, setIsSignup] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit() {
    setError("");
    setLoading(true);
    try {
      if (isSignup) {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, { displayName: name });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      navigate("/");
    } catch (err) {
      setError(err.message.replace("Firebase: ", ""));
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = {
    padding: "12px", border: "1px solid #d1d5db",
    borderRadius: "8px", fontSize: "15px", width: "100%",
    boxSizing: "border-box"
  };

  return (
    <div style={{ padding: "40px 20px", maxWidth: "360px", margin: "0 auto" }}>
      <h2 style={{ margin: "0 0 4px" }}>
        {isSignup ? "Create account" : "Welcome back"}
      </h2>
      <p style={{ margin: "0 0 28px", color: "#6b7280", fontSize: "14px" }}>
        {isSignup ? "Sign up to track your orders" : "Sign in to continue"}
      </p>

      {error && (
        <div style={{
          background: "#fef2f2", border: "1px solid #fca5a5",
          borderRadius: "8px", padding: "12px", marginBottom: "16px",
          fontSize: "13px", color: "#dc2626"
        }}>
          {error}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {isSignup && (
          <input style={inputStyle} placeholder="Full name"
            value={name} onChange={e => setName(e.target.value)} />
        )}
        <input style={inputStyle} type="email" placeholder="Email"
          value={email} onChange={e => setEmail(e.target.value)} />
        <input style={inputStyle} type="password" placeholder="Password"
          value={password} onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleSubmit()} />

        <button onClick={handleSubmit} disabled={loading} style={{
          padding: "14px", background: "#2563eb", color: "white",
          border: "none", borderRadius: "8px", fontSize: "15px",
          cursor: loading ? "not-allowed" : "pointer", fontWeight: "500"
        }}>
          {loading ? "Please wait..." : isSignup ? "Create account" : "Sign in"}
        </button>
      </div>

      <p style={{ textAlign: "center", marginTop: "20px", fontSize: "14px", color: "#6b7280" }}>
        {isSignup ? "Already have an account? " : "New here? "}
        <span
          onClick={() => { setIsSignup(!isSignup); setError(""); }}
          style={{ color: "#2563eb", cursor: "pointer", fontWeight: "500" }}>
          {isSignup ? "Sign in" : "Sign up"}
        </span>
      </p>
    </div>
  );
}