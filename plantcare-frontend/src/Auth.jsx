import { useState } from "react";
import Icon, { Logo } from "./Icons.jsx";

export default function Auth({ mode, setMode, onSuccess }) {
  const isSignup = mode === "signup";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`/auth/${isSignup ? "signup" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const d = data.detail;
        throw new Error(typeof d === "string" ? d : "Please check your details.");
      }
      onSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message || "Cannot reach the server.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-screen">
      <aside className="login-brand">
        <Logo light />
        <div className="login-brand-body">
          <span className="eyebrow light">AI-POWERED PLANT HEALTH ANALYSIS</span>
          <h1>Detect plant diseases from a single leaf image.</h1>
          <p>Sign in to explore the project and run predictions with our deep learning model.</p>
          <ul>
            <li><Icon name="check" size={16} /> Fast, image-based diagnosis</li>
            <li><Icon name="check" size={16} /> Plant, disease and confidence score</li>
            <li><Icon name="check" size={16} /> Secure, database-backed accounts</li>
          </ul>
        </div>
        <small>Based on deep learning and a limited dataset</small>
      </aside>

      <main className="login-panel">
        <form className="login-form" onSubmit={submit}>
          <h2>{isSignup ? "Create your account" : "Sign in"}</h2>
          <p className="login-sub">
            {isSignup ? "Register to access PlantCare AI." : "Enter your credentials to continue."}
          </p>

          {isSignup && (
            <label>Full name
              <input name="name" value={form.name} onChange={change} placeholder="Your name" required />
            </label>
          )}
          <label>Email address
            <input name="email" type="email" value={form.email} onChange={change} placeholder="you@example.com" required />
          </label>
          <label>Password
            <div className="pw-wrap">
              <input name="password" type={show ? "text" : "password"} value={form.password} onChange={change}
                     placeholder="At least 6 characters" minLength={6} required />
              <button type="button" className="pw-toggle" onClick={() => setShow(!show)} aria-label="Show password">
                <Icon name="eye" size={18} />
              </button>
            </div>
          </label>

          {error && <div className="error-message">{error}</div>}

          <button className="btn-primary login-submit" disabled={busy}>
            {busy ? "Please wait..." : isSignup ? "Create account" : "Sign in"}
            {!busy && <Icon name="arrow" size={16} />}
          </button>

          <p className="login-switch">
            {isSignup ? "Already have an account?" : "Don't have an account?"}{" "}
            <button type="button" onClick={() => { setError(""); setMode(isSignup ? "login" : "signup"); }}>
              {isSignup ? "Sign in" : "Sign up"}
            </button>
          </p>
        </form>
      </main>
    </div>
  );
}
