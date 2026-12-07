import { useEffect, useState } from "react";

export default function DatabasePage({ token }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("events");

  const load = async () => {
    setError("");
    try {
      const res = await fetch("/auth/admin/records", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.detail || "Failed to load records.");
      setData(json);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => { load(); }, []);

  if (error) return <section className="db-page"><div className="error-message">{error}</div></section>;
  if (!data) return <section className="db-page"><p className="loading-message">Loading database...</p></section>;

  const okLogins = data.events.filter((e) => e.event === "login" && e.success).length;
  const failed = data.events.filter((e) => !e.success).length;

  return (
    <section className="db-page">
      <div className="db-head">
        <div>
          <span className="eyebrow">SQL DATABASE · plantcare.db</span>
          <h2>Users &amp; login activity</h2>
        </div>
        <button className="reset-button" onClick={load}>↻ Refresh</button>
      </div>

      <div className="stat-row">
        <div className="stat"><b>{data.users.length}</b><span>Registered users</span></div>
        <div className="stat"><b>{okLogins}</b><span>Successful logins</span></div>
        <div className="stat"><b>{failed}</b><span>Failed attempts</span></div>
      </div>

      <div className="db-tabs">
        <button className={tab === "events" ? "active" : ""} onClick={() => setTab("events")}>login_events</button>
        <button className={tab === "users" ? "active" : ""} onClick={() => setTab("users")}>users</button>
      </div>

      <div className="table-wrap">
        {tab === "events" ? (
          <table>
            <thead><tr><th>ID</th><th>Email</th><th>Event</th><th>Status</th><th>IP</th><th>Time (UTC)</th></tr></thead>
            <tbody>
              {data.events.map((e) => (
                <tr key={e.id}>
                  <td>{e.id}</td><td>{e.email}</td><td>{e.event}</td>
                  <td><span className={`pill ${e.success ? "ok" : "bad"}`}>{e.success ? "success" : "failed"}</span></td>
                  <td>{e.ip}</td><td>{e.created_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Role</th><th>Created (UTC)</th></tr></thead>
            <tbody>
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td><td>{u.name}</td><td>{u.email}</td>
                  <td>{u.is_admin ? "admin" : "user"}</td><td>{u.created_at}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
