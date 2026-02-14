import { useEffect, useState } from "react";
import { apiGet, clearToken } from "../api/client";

export default function Dashboard({ onLogout }) {
  const [user, setUser] = useState(undefined);
  const [dash, setDash] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setError("");

      try {
        const me = await apiGet("/api/me");
        if (cancelled) return;
        setUser(me);

        const d = await apiGet("/api/dashboard");
        if (cancelled) return;
        setDash(d);
      } catch (err) {
        const msg = err?.message ?? String(err);

        if (msg.includes("401")) {
          setUser(null);
          return;
        }

        setError(msg);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  function handleLogout() {
    clearToken();
    setUser(null);
    if (onLogout) onLogout();
  }

  if (user === undefined) {
    return (
      <div style={{ padding: 24 }}>
        <h2 style={{ textAlign: "center" }}>Dashboard</h2>
        <p>Loading...</p>
      </div>
    );
  }

  if (user === null) {
    return (
      <div style={{ padding: 24 }}>
        <h2 style={{ textAlign: "center" }}>Dashboard</h2>
        <p>You’re not logged in.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h2 style={{ margin: 0 }}>Dashboard</h2>
          <button onClick={handleLogout}>Logout</button>
        </div>

        <p style={{ color: "tomato" }}>{error}</p>
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ margin: 0 }}>Dashboard</h2>
        <button onClick={handleLogout}>Logout</button>
      </div>

      <p>
        Logged in as: <b>{user.email ?? user.username ?? "user"}</b>
      </p>

      <hr />

      <pre style={{ whiteSpace: "pre-wrap" }}>
        {JSON.stringify(dash, null, 2)}
      </pre>
    </div>
  );
}

