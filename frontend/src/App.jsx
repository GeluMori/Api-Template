import { useEffect, useMemo, useState } from "react";
import { apiGet } from "./api/client";
import { clearToken } from "./api/client";

import AuthPage from "./pages/AuthPage.jsx";
import AuthModal from "./components/AuthModal.jsx";
import Dashboard from "./pages/Dashboard.jsx";

const TOKEN_KEY = "access_token";

export default function App() {
  const hasToken = useMemo(() => !!localStorage.getItem(TOKEN_KEY), []);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");

  const [checking, setChecking] = useState(hasToken);
  const [isAuthed, setIsAuthed] = useState(hasToken);

  function openLogin() {
    setAuthMode("login");
    setAuthOpen(true);
  }

  function openSignup() {
    setAuthMode("signup");
    setAuthOpen(true);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    clearToken();
    setIsAuthed(false);
    setChecking(false);
    setAuthOpen(false);
    setAuthMode("login");
  }

  async function checkAuth() {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setIsAuthed(false);
      setChecking(false);
      return;
    }

    setChecking(true);
    try {
      await apiGet("/api/me");
      setIsAuthed(true);
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      setIsAuthed(false);
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <>
      {checking ? (
        <div style={{ padding: 24 }}>
          <h2 style={{ textAlign: "center" }}>Loading...</h2>
        </div>
      ) : isAuthed ? (
        <div style={{ padding: 24 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <div style={{ width: 90 }} />
            <h2 style={{ margin: 0, textAlign: "center", flex: 1 }}>
              Dashboard
            </h2>
            <div style={{ width: 90, display: "flex", justifyContent: "flex-end" }}>
              <button onClick={logout}>Logout</button>
            </div>
          </div>

          <Dashboard onGoAuth={openLogin} />
        </div>
      ) : (
        <>
          <AuthPage onLogin={openLogin} onSignup={openSignup} />

          <AuthModal
            open={authOpen}
            mode={authMode}
            onClose={() => {
              setAuthOpen(false);
              checkAuth();
            }}
          />
        </>
      )}
    </>
  );
}

