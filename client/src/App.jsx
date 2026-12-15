import { useEffect, useState } from "react";
import { useTenant } from "./ThemeContext";
import Users from "./Users";

const API = `http://${window.location.hostname}:5000`;
const btn = { background: "var(--primary)", color: "white", border: "none", padding: "8px 16px", borderRadius: 6, cursor: "pointer" };

export default function App() {
  const { name, logoUrl } = useTenant();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [msg, setMsg] = useState("");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetch(`${API}/api/me`, { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d && setUser(d));
    }
  }, []);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setMsg(data.message || "");
    if (res.ok && mode === "login") {
      localStorage.setItem("token", data.token);
      setUser(data.user);
    }
    if (res.ok && mode === "register") setMode("login");
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  const header = (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      {logoUrl && <img src={logoUrl} alt="logo" width="48" height="48" />}
      <h1 style={{ color: "var(--primary)", whiteSpace: "nowrap" }}>{name}</h1>
    </div>
  );

  if (user)
    return (
      <div style={{ padding: 40 }}>
        {header}
        <p>Welcome, {user.name} ({user.role})</p>
        <button style={btn} onClick={logout}>Log out</button>
        <Users me={user} />
      </div>
    );

  return (
    <form onSubmit={submit} style={{ padding: 40, maxWidth: 320 }}>
      {header}
      <h3>{mode === "login" ? "Log in" : "Register"}</h3>
      {mode === "register" && <input name="name" placeholder="Name" onChange={change} />}
      <br />
      <input name="email" placeholder="Email" onChange={change} />
      <br />
      <input name="password" type="password" placeholder="Password" onChange={change} />
      <br />
      <button style={btn} type="submit">{mode === "login" ? "Log in" : "Register"}</button>
      <p>{msg}</p>
      <a href="#" onClick={() => setMode(mode === "login" ? "register" : "login")}>
        {mode === "login" ? "Create an account" : "Back to log in"}
      </a>
    </form>
  );
}