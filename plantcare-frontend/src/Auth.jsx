
import { useState } from "react";
import Icon, { Logo } from "./Icons.jsx";

// this component handles login and signup
export default function Auth({ mode, setMode, onSuccess }) {

  // this checks whether the user selected signup
  const isSignup = mode === "signup";

  // this stores the user's form details
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  // this stores error messages
  const [error, setError] = useState("");

  // this checks whether the form is being submitted
  const [busy, setBusy] = useState(false);

  // this controls password visibility
  const [show, setShow] = useState(false);

  // this updates the form whenever the user types
  const change = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // this sends the login or signup details to the backend
  const submit = async (e) => {
    e.preventDefault();

    // this clears the previous error
    setError("");

    // this shows that the request is running
    setBusy(true);

    try {
      // this sends the form details to the correct api
      const res = await fetch(`/auth/${isSignup ? "signup" : "login"}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      // this reads the response from the backend
      const data = await res.json().catch(() => ({}));

      // this handles unsuccessful requests
      if (!res.ok) {
        const d = data.detail;

        throw new Error(
          typeof d === "string" ? d : "Please check your details."
        );
      }

      // this sends the login result to the main application
      onSuccess(data.token, data.user);

    } catch (err) {
      // this displays an error if something goes wrong
      setError(err.message || "Cannot reach the server.");

    } finally {
      // this stops the loading state
      setBusy(false);
    }
  };

  return (
    <div className="login-screen">

      {/* this displays the branding section */}
      <aside className="login-brand">

        <Logo light />

        <div className="login-brand-body">

          <span className="eyebrow light">
            AI-POWERED PLANT HEALTH ANALYSIS
          </span>

          <h1>
            Detect plant diseases from a single leaf image.
          </h1>

          <p>
            Sign in to explore the project and run predictions
            with our deep learning model.
          </p>

          {/* this displays the main features */}
          <ul>
            <li>
              <Icon name="check" size={16} />
              Fast, image-based diagnosis
            </li>

            <li>
              <Icon name="check" size={16} />
              Plant, disease and confidence score
            </li>

            <li>
              <Icon name="check" size={16} />
              Secure, database-backed accounts
            </li>
          </ul>
        </div>

        <small>
          Based on deep learning and a limited dataset
        </small>
      </aside>

      {/* this displays the login or signup form */}
      <main className="login-panel">

        <form className="login-form" onSubmit={submit}>

          <h2>
            {isSignup ? "Create your account" : "Sign in"}
          </h2>

          <p className="login-sub">
            {isSignup
              ? "Register to access PlantCare AI."
              : "Enter your credentials to continue."}
          </p>

          {/* this name field appears only during signup */}
          {isSignup && (
            <label>
              Full name

              <input
                name="name"
                value={form.name}
                onChange={change}
                placeholder="Your name"
                required
              />
            </label>
          )}

          {/* this collects the user's email */}
          <label>
            Email address

            <input
              name="email"
              type="email"
              value={form.email}
              onChange={change}
              placeholder="you@example.com"
              required
            />
          </label>

          {/* this collects the user's password */}
          <label>
            Password

            <div className="pw-wrap">

              <input
                name="password"
                type={show ? "text" : "password"}
                value={form.password}
                onChange={change}
                placeholder="At least 6 characters"
                minLength={6}
                required
              />

              {/* this button shows or hides the password */}
              <button
                type="button"
                className="pw-toggle"
                onClick={() => setShow(!show)}
                aria-label="Show password"
              >
                <Icon name="eye" size={18} />
              </button>

            </div>
          </label>

          {/* this displays backend error messages */}
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {/* this submits the login or signup form */}
          <button
            className="btn-primary login-submit"
            disabled={busy}
          >
            {busy
              ? "Please wait..."
              : isSignup
                ? "Create account"
                : "Sign in"}

            {!busy && <Icon name="arrow" size={16} />}
          </button>

          {/* this allows users to switch between login and signup */}
          <p className="login-switch">
            {isSignup
              ? "Already have an account?"
              : "Don't have an account?"}{" "}

            <button
              type="button"
              onClick={() => {
                setError("");
                setMode(isSignup ? "login" : "signup");
              }}
            >
              {isSignup ? "Sign in" : "Sign up"}
            </button>
          </p>

        </form>
      </main>
    </div>
  );
}
