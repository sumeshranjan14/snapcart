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

  const fillDemo = () => {
    setEmail("customer@snapcart.com");
    setPassword("password123");
    setName("Demo Shopper");
  };

  return (
    <div style={{ padding: "24px 16px", minHeight: "100%", display: "flex", flexDirection: "column", justifyContent: "center" }} className="animate-fade-in">
      <div className="card" style={{ padding: "28px 20px" }}>
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <div style={{
            width: "48px",
            height: "48px",
            borderRadius: "14px",
            background: "var(--primary-gradient)",
            color: "white",
            fontSize: "24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 10px",
            boxShadow: "0 6px 16px rgba(37,99,235,0.3)"
          }}>
            🛒
          </div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", margin: "0 0 4px" }}>
            {isSignup ? "Create SnapCart Account" : "Welcome Back"}
          </h2>
          <p style={{ fontSize: "12px", color: "var(--text-muted)", margin: 0 }}>
            {isSignup ? "Sign up for quick checkout & receipts" : "Sign in to access your digital receipts"}
          </p>
        </div>

        {error && (
          <div style={{
            background: "var(--danger-light)",
            border: "1px solid #fca5a5",
            borderRadius: "var(--radius-sm)",
            padding: "10px 12px",
            marginBottom: "16px",
            fontSize: "12px",
            color: "var(--danger)"
          }}>
            ⚠️ {error}
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {isSignup && (
            <div>
              <label style={{ fontSize: "12px", fontWeight: "700", display: "block", marginBottom: "4px" }}>Full Name</label>
              <input
                className="input-field"
                placeholder="John Doe"
                value={name}
                onChange={e => setName(e.target.value)}
              />
            </div>
          )}

          <div>
            <label style={{ fontSize: "12px", fontWeight: "700", display: "block", marginBottom: "4px" }}>Email Address</label>
            <input
              className="input-field"
              type="email"
              placeholder="name@domain.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label style={{ fontSize: "12px", fontWeight: "700", display: "block", marginBottom: "4px" }}>Password</label>
            <input
              className="input-field"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="btn-primary"
            style={{ marginTop: "8px" }}
          >
            {loading ? "Signing in..." : isSignup ? "Create Account" : "Sign In"}
          </button>
        </div>

        <div style={{ textAlign: "center", marginTop: "16px", paddingTop: "16px", borderTop: "1px solid var(--border)" }}>
          <button
            onClick={fillDemo}
            className="btn-secondary"
            style={{ fontSize: "12px", padding: "6px 12px", marginBottom: "12px" }}
          >
            ⚡ Auto-fill Demo Credentials
          </button>

          <p style={{ fontSize: "13px", color: "var(--text-muted)", margin: 0 }}>
            {isSignup ? "Already have an account? " : "New to SnapCart? "}
            <span
              onClick={() => { setIsSignup(!isSignup); setError(""); }}
              style={{ color: "var(--primary)", fontWeight: "700", cursor: "pointer" }}
            >
              {isSignup ? "Sign In" : "Sign Up"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}