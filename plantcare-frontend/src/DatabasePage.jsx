import { useEffect, useState } from "react";

export default function DatabasePage({ token }) {

  // this stores all the data received from the database
  const [data, setData] = useState(null);

  // this stores any error message
  const [error, setError] = useState("");

  // this controls which database table is visible
  const [tab, setTab] = useState("events");

  // this gets the latest records from the backend
  const load = async () => {

    // this clears the old error message
    setError("");

    try {

      // this asks the backend for database records
      const res = await fetch("/auth/admin/records", {
        headers: {
          Authorization: `Bearer ${token}`
        },
      });

      // this reads the reply from the backend
      const json = await res.json();

      // this checks if the request failed
      if (!res.ok) {
        throw new Error(json.detail || "Failed to load records.");
      }

      // this saves the database data
      setData(json);

    } catch (e) {

      // this shows the error on the page
      setError(e.message);
    }
  };

  // this loads the database records when the page opens
  useEffect(() => {
    load();
  }, []);

  // this shows an error if the database request fails
  if (error) {
    return (
      <section className="db-page">
        <div className="error-message">
          {error}
        </div>
      </section>
    );
  }

  // this shows a loading message while data is coming
  if (!data) {
    return (
      <section className="db-page">
        <p className="loading-message">
          Loading database...
        </p>
      </section>
    );
  }

  // this counts all successful login attempts
  const okLogins = data.events.filter(
    (e) => e.event === "login" && e.success
  ).length;

  // this counts all failed login attempts
  const failed = data.events.filter(
    (e) => !e.success
  ).length;

  return (
    <section className="db-page">

      {/* this is the top part of the database page */}
      <div className="db-head">
        <div>
          <span className="eyebrow">
            SQL DATABASE · plantcare.db
          </span>

          <h2>Users &amp; login activity</h2>
        </div>

        {/* this button loads the latest database records */}
        <button className="reset-button" onClick={load}>
          ↻ Refresh
        </button>
      </div>

      {/* this shows the database numbers */}
      <div className="stat-row">

        <div className="stat">
          <b>{data.users.length}</b>
          <span>Registered users</span>
        </div>

        <div className="stat">
          <b>{okLogins}</b>
          <span>Successful logins</span>
        </div>

        <div className="stat">
          <b>{failed}</b>
          <span>Failed attempts</span>
        </div>

      </div>

      {/* these buttons switch between the two tables */}
      <div className="db-tabs">

        <button
          className={tab === "events" ? "active" : ""}
          onClick={() => setTab("events")}
        >
          login_events
        </button>

        <button
          className={tab === "users" ? "active" : ""}
          onClick={() => setTab("users")}
        >
          users
        </button>

      </div>

      {/* this shows the selected database table */}
      <div className="table-wrap">

        {tab === "events" ? (

          // this table shows login activity
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Email</th>
                <th>Event</th>
                <th>Status</th>
                <th>IP</th>
                <th>Time (UTC)</th>
              </tr>
            </thead>

            <tbody>
              {data.events.map((e) => (
                <tr key={e.id}>
                  <td>{e.id}</td>
                  <td>{e.email}</td>
                  <td>{e.event}</td>

                  <td>
                    <span className={`pill ${e.success ? "ok" : "bad"}`}>
                      {e.success ? "success" : "failed"}
                    </span>
                  </td>

                  <td>{e.ip}</td>
                  <td>{e.created_at}</td>
                </tr>
              ))}
            </tbody>
          </table>

        ) : (

          // this table shows registered users
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Created (UTC)</th>
              </tr>
            </thead>

            <tbody>
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.is_admin ? "admin" : "user"}</td>
                  <td>{u.created_at}</td>
                </tr>
              ))}
            </tbody>
          </table>

        )}

      </div>
    </section>
  );
}