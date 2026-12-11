import { useEffect, useState } from "react";
import "./App.css";
import "./Extra.css";
import "./Pro.css";
import Auth from "./Auth.jsx";
import DatabasePage from "./DatabasePage.jsx";
import Icon, { Logo } from "./Icons.jsx";

// these are the details shown in the project overview
const OVERVIEW = [
  { icon: "camera", label: "Input", text: "A photo of a plant leaf (JPG, PNG or WEBP, up to 10 MB)." },
  { icon: "cpu", label: "Model", text: "A deep learning image classification model." },
  { icon: "chart", label: "Output", text: "Plant, disease or condition, and a confidence score." },
  { icon: "shield", label: "Access", text: "Account-based login with records stored in a SQL database." },
];

// these are the steps shown in the how it works section
const PIPELINE = [
  { icon: "upload", title: "Upload the leaf image", text: "The user selects a clear photo of a single leaf from their device." },
  { icon: "server", title: "Send to the backend", text: "The image is posted to the FastAPI /predict endpoint." },
  { icon: "cpu", title: "Classify with deep learning", text: "The trained model analyses the image and scores each disease class." },
  { icon: "chart", title: "Show the result", text: "The plant, disease or condition and the model confidence are displayed." },
];

// these are the technologies shown on the project page
const STACK = [
  { icon: "code", title: "Frontend", text: "React with Vite" },
  { icon: "server", title: "Backend", text: "Python FastAPI" },
  { icon: "layers", title: "Model", text: "Deep learning image classifier" },
  { icon: "database", title: "Database", text: "SQLite for users and login records" },
];

// these tips help users upload a better leaf photo
const TIPS = [
  "Use a single leaf on a plain background",
  "Take the photo in good natural light",
  "Keep the leaf in focus and fill the frame",
  "JPG, PNG or WEBP, up to 10 MB",
];

function App() {
  // this keeps track of the page the user is viewing
  const [view, setView] = useState("login");

  // this gets the saved login token from the browser
  const [token, setToken] = useState(localStorage.getItem("pc_token") || "");

  // this stores the logged in user's details
  const [user, setUser] = useState(null);

  // this checks if the app is checking the saved login
  const [checking, setChecking] = useState(!!localStorage.getItem("pc_token"));

  // this stores the selected leaf image
  const [image, setImage] = useState(null);

  // this stores the image preview link
  const [preview, setPreview] = useState("");

  // this stores the prediction sent by the backend
  const [result, setResult] = useState(null);

  // this tells us if the prediction is running
  const [loading, setLoading] = useState(false);

  // this stores any error message
  const [error, setError] = useState("");

  // this checks if the user is already logged in after refreshing
  useEffect(() => {
    if (!token) {
      setChecking(false);
      return;
    }

    fetch("/auth/me", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setUser(d.user);
        setView((v) => (v === "login" || v === "signup" ? "info" : v));
      })
      .catch(() => {
        localStorage.removeItem("pc_token");
        setToken("");
        setUser(null);
      })
      .finally(() => setChecking(false));
  }, [token]);

  // this changes the page and moves the screen to the top
  const go = (v) => {
    setView(v);
    window.scrollTo({ top: 0 });
  };

  // this runs after a successful login or signup
  const onAuthSuccess = (tok, u) => {
    localStorage.setItem("pc_token", tok);
    setToken(tok);
    setUser(u);
    go("info");
  };

  // this logs the user out of the app
  const logout = async () => {
    try {
      await fetch("/auth/logout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
    } catch {}

    localStorage.removeItem("pc_token");
    setToken("");
    setUser(null);
    handleReset();
    go("login");
  };

  // this runs when the user chooses a leaf image
  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    // this only allows jpg, png and webp images
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please upload a JPG, PNG, or WEBP image.");
      return;
    }

    // this stops images larger than 10 mb
    if (file.size > 10 * 1024 * 1024) {
      setError("Image size must be less than 10 MB.");
      return;
    }

    // this saves the image and creates its preview
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError("");
  };

  // this sends the selected leaf image to the prediction model
  const handlePredict = async () => {
    if (!image) {
      setError("Please upload a leaf image first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      // this prepares the image before sending it
      const formData = new FormData();
      formData.append("file", image);

      // this sends the image to the fastapi backend
      const response = await fetch("/predict", {
        method: "POST",
        body: formData
      });

      // this reads the backend reply as text
      const responseText = await response.text();

      if (!responseText) {
        throw new Error(`Backend returned an empty response. HTTP Status: ${response.status}`);
      }

      let data;

      // this changes the backend reply into json data
      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(`Invalid response from backend. HTTP Status: ${response.status}. Check the FastAPI terminal.`);
      }

      // this checks if the backend returned an error
      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail || data)
        );
      }

      if (data.success === false) {
        throw new Error(data.message || "Prediction failed.");
      }

      // this saves the prediction result
      setResult(data);

    } catch (err) {
      // this prints the error in the browser console
      console.error("Prediction error:", err);

      // this shows the error on the page
      setError(err.message || "Unable to connect to the prediction server.");

    } finally {
      // this stops the loading message
      setLoading(false);
    }
  };

  // this clears the selected image and prediction result
  function handleReset() {
    setImage(null);
    setPreview("");
    setResult(null);
    setError("");

    // this clears the image selection box
    const fi = document.getElementById("leaf-upload");

    if (fi) fi.value = "";
  }

  // this changes the confidence value into a percentage
  const confidence = result
    ? (Number(result.confidence) <= 1
        ? Number(result.confidence) * 100
        : Number(result.confidence))
    : 0;

  // this creates the navigation links
  const link = (v, num, label) => (
    <a
      href="#"
      className={view === v ? "active" : ""}
      onClick={(e) => {
        e.preventDefault();
        go(v);
      }}
    >
      {label}
    </a>
  );

  // this decides which page the user can see
  const page = !user
    ? (view === "signup" ? "signup" : "login")
    : view === "login" || view === "signup"
      ? "info"
      : view;

  // this shows a loading screen while checking the login
  if (checking) {
    return (
      <div className="boot">
        <span className="spinner" />
        Loading...
      </div>
    );
  }

  // this shows the login or signup page when the user is logged out
  if (page === "login" || page === "signup") {
    return (
      <Auth
        mode={page}
        setMode={setView}
        onSuccess={onAuthSuccess}
      />
    );
  }

  return (
    <div className="app">

      {/* this is the top navigation bar */}
      <header className="navbar">
        <Logo />

        <nav>
          {link("info", "02", "Project Details")}
          {link("predict", "03", "Prediction")}
          {user.is_admin && link("database", "DB", "Database")}
        </nav>

        {/* this shows the logged in user's details */}
        <div className="user-box">
          <span className="avatar">
            {user.name?.[0]?.toUpperCase()}
          </span>

          <span className="user-name">
            {user.name}
          </span>

          <button className="btn-outline" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>

      {/* this is the project details page */}
      {page === "info" && (
        <main>
          <section className="page-head">
            <span className="eyebrow">PROJECT OVERVIEW</span>

            <h1>
              Plant Disease Detection
              <br />
              using Deep Learning
            </h1>

            <p>
              PlantCare AI identifies plant diseases from leaf images. This page explains what the project does, how it works and the technology behind it.
            </p>

            <button className="btn-primary" onClick={() => go("predict")}>
              Proceed to Prediction
              <Icon name="arrow" size={16} />
            </button>
          </section>

          {/* this shows the main project information */}
          <section className="band">
            <div className="container grid-4">
              {OVERVIEW.map((o) => (
                <div className="info-card" key={o.label}>
                  <span className="icon-box">
                    <Icon name={o.icon} />
                  </span>

                  <h3>{o.label}</h3>
                  <p>{o.text}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="container section">
            <div className="two-col">
              <div>
                <span className="eyebrow">ABOUT THE PROJECT</span>
                <h2>Why plant disease detection?</h2>
              </div>

              <p className="lead">
                Plant diseases reduce crop quality and yield, and identifying them early is difficult without expert knowledge. This application uses a deep learning image classification model to recognise plant diseases from leaf images, giving a quick first indication of plant health.
              </p>
            </div>
          </section>

          {/* this shows how the project works */}
          <section className="band">
            <div className="container section">
              <span className="eyebrow">HOW IT WORKS</span>
              <h2>From leaf photo to diagnosis</h2>

              <div className="pipeline">
                {PIPELINE.map((p, i) => (
                  <div className="pipe-step" key={p.title}>
                    <div className="pipe-top">
                      <span className="pipe-num">{i + 1}</span>
                      <Icon name={p.icon} />
                    </div>

                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* this shows the tools used to build the project */}
          <section className="container section">
            <span className="eyebrow">TECHNOLOGY</span>
            <h2>Built with</h2>

            <div className="grid-4">
              {STACK.map((t) => (
                <div className="info-card" key={t.title}>
                  <span className="icon-box">
                    <Icon name={t.icon} />
                  </span>

                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                </div>
              ))}
            </div>

            <div className="note">
              <b>Note:</b> The model is trained on a limited dataset, so predictions are guidance and not a final diagnosis.
            </div>
          </section>

          {/* this takes the user to the prediction page */}
          <section className="cta-band">
            <h2>Ready to analyse a leaf?</h2>

            <button className="btn-light" onClick={() => go("predict")}>
              Go to Prediction
              <Icon name="arrow" size={16} />
            </button>
          </section>
        </main>
      )}

      {/* this is the leaf prediction page */}
      {page === "predict" && (
        <main>
          <section className="page-head compact">
            <span className="eyebrow">DISEASE PREDICTION</span>
            <h1>Analyze your plant's health</h1>
            <p>Upload a clear image of a plant leaf to get a prediction.</p>
          </section>

          <section className="container predict-layout">

            {/* this is where the user uploads the leaf image */}
            <div className="upload-card">
              <div className="upload-area">

                {/* this shows the selected image or the upload message */}
                {preview ? (
                  <img
                    src={preview}
                    alt="Selected plant leaf"
                    className="preview-image"
                  />
                ) : (
                  <div className="upload-placeholder">
                    <span className="icon-box big">
                      <Icon name="camera" size={28} />
                    </span>

                    <h3>Upload leaf image</h3>
                    <p>Choose an image from your device</p>
                    <span>JPG, PNG or WEBP · Maximum 10 MB</span>
                  </div>
                )}

                {/* this is the file input used to choose an image */}
                <input
                  type="file"
                  id="leaf-upload"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  hidden
                />

                <label htmlFor="leaf-upload" className="upload-button">
                  {preview ? "Change image" : "Choose image"}
                </label>
              </div>

              {/* this shows the selected file name */}
              {image && (
                <p className="file-name">
                  Selected: {image.name}
                </p>
              )}

              {/* these buttons start prediction or clear the page */}
              <div className="action-buttons">
                <button
                  className="btn-primary"
                  onClick={handlePredict}
                  disabled={!image || loading}
                >
                  {loading ? "Analyzing..." : "Predict disease"}
                </button>

                <button
                  className="btn-outline"
                  onClick={handleReset}
                  disabled={loading}
                >
                  Reset
                </button>
              </div>

              {/* this shows while the model is checking the image */}
              {loading && (
                <p className="loading-message">
                  <span className="spinner" />
                  Analyzing your leaf image...
                </p>
              )}

              {/* this shows if something goes wrong */}
              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              {/* this shows the result returned by the model */}
              {result && (
                <div className="result-card">
                  <span className="result-label">PREDICTION RESULT</span>
                  <h3>Analysis complete</h3>

                  <div className="result-row">
                    <span>Plant</span>
                    <strong>{result.plant || "Not available"}</strong>
                  </div>

                  <div className="result-row">
                    <span>Disease / Condition</span>
                    <strong>
                      {result.disease || result.predicted_class || "Not available"}
                    </strong>
                  </div>

                  <div className="confidence-heading">
                    <span>Model confidence</span>
                    <strong>{confidence.toFixed(2)}%</strong>
                  </div>

                  <div className="confidence-track">
                    <div
                      className="confidence-fill"
                      style={{
                        width: `${Math.min(100, Math.max(0, confidence))}%`
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* this shows tips to help users upload a clear image */}
            <aside className="tips-card">
              <h3>Tips for best results</h3>

              <ul>
                {TIPS.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>

              <p className="tips-note">
                Predictions come from a model trained on a limited dataset, so treat them as guidance, not a final diagnosis.
              </p>

              <button className="btn-outline" onClick={() => go("info")}>
                <Icon name="back" size={16} />
                Back to project details
              </button>
            </aside>
          </section>
        </main>
      )}

      {/* this opens the database page only for admin users */}
      {page === "database" && (
        user.is_admin
          ? <DatabasePage token={token} />
          : <p style={{ padding: 80 }}>Admin access only.</p>
      )}

      {/* this is the bottom part of the website */}
      <footer className="footer">
        <Logo light />
        <p>Based on deep learning and a limited dataset</p>
      </footer>
    </div>
  );
}

export default App;