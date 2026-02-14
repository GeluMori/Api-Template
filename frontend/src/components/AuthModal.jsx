import { useEffect, useState } from "react";
import { apiPost, setToken } from "../api/client";

export default function AuthModal({ open, mode, onClose, onAuthed }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setUsername("");
    setPassword("");
    setError("");
    setLoading(false);
  }, [open, mode]);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const path =
        mode === "signup" ? "/api/auth/register" : "/api/auth/login";

      const data = await apiPost(path, { username, password });

      if (!data?.access_token) {
        throw new Error("No access_token returned by server");
      }

      setToken(data.access_token);

      onAuthed?.();

      onClose?.();
    } catch (err) {
      setError(err?.message ?? String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        display: "grid",
        placeItems: "center",
        background: "rgba(0,0,0,0.55)",
        zIndex: 999,
      }}
      onClick={() => onClose?.()}
    >
      <div
        style={{
          width: 360,
          background: "#111",
          border: "1px solid #333",
          borderRadius: 12,
          padding: 18,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 style={{ marginTop: 0 }}>
          {mode === "signup" ? "Sign up" : "Log in"}
        </h3>

        <form onSubmit={handleSubmit}>
          <div style={{ display: "grid", gap: 10 }}>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
              autoComplete="username"
              style={{
                padding: 10,
                borderRadius: 8,
                border: "1px solid #333",
                background: "#0b0b0b",
              }}
            />

            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="password"
              type="password"
              autoComplete={
                mode === "signup" ? "new-password" : "current-password"
              }
              style={{
                padding: 10,
                borderRadius: 8,
                border: "1px solid #333",
                background: "#0b0b0b",
              }}
            />

            {error && (
              <div style={{ color: "tomato", fontSize: 14 }}>
                {error}
              </div>
            )}

            <button disabled={loading || !username || !password} type="submit">
              {loading
                ? "Working..."
                : mode === "signup"
                  ? "Create account"
                  : "Log in"}
            </button>

            <button
              type="button"
              onClick={() => onClose?.()}
              style={{ opacity: 0.9 }}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

