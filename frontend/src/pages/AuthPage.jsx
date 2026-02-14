export default function AuthPage({ onLogin, onSignup }) {
  return (
    <div
      style={{
        minHeight: "90vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui",
        padding: 24,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <h1 style={{ margin: 0, fontSize: 56, lineHeight: 1 }}>Apollo</h1>

        <div style={{ display: "flex", gap: 12 }}>
          <button onClick={onLogin}>Log In</button>
          <button onClick={onSignup}>Sign Up</button>
        </div>
      </div>
    </div>
  );
}

