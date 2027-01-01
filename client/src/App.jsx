
import { useEffect, useState } from "react";
import { useTenant } from "./ThemeContext";
import Users from "./Users";
import Features from "./Features";
import Roles from "./Roles";
import Billing from "./Billing";
import Account from "./Account";

const API = `http://${window.location.hostname}:5000`;


const MENU = [
  { key: "team", label: "Team", permission: "users:read" },
  { key: "roles", label: "Roles", permission: "roles:manage" },
  { key: "settings", label: "Settings", permission: "settings:edit" },
  { key: "billing", label: "Billing", permission: "billing:edit" },
  { key: "account", label: "My Account", permission: null },
];

export default function App() {
  const { name, logoUrl } = useTenant();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [msg, setMsg] = useState("");
  const [user, setUser] = useState(null);
  const [features, setFeatures] = useState({ invites: true, analytics: false });
  const [rev, setRev] = useState(0);
  const [tab, setTab] = useState("team");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetch(`${API}/api/me`, { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => d && setUser(d));
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    fetch(`${API}/api/features`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setFeatures(d));
  }, [user]);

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
      setTab("team");
    }
    if (res.ok && mode === "register") setMode("login");
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  const brand = (
    <div className="brand">
      {logoUrl && <img src={logoUrl} alt="logo" width="40" height="40" />}
      <h1>{name}</h1>
    </div>
  );

  if (user) {
    const permissions = user.permissions || [];
    // keep only the links this user is allowed to see
    // (a link with no permission is shown to everyone)
    const links = MENU.filter((m) => !m.permission || permissions.includes(m.permission));
    // if the chosen tab is not allowed, show the first allowed one
    const current = links.find((l) => l.key === tab) ? tab : links[0]?.key;

    return (
      <div>
        <div className="topbar">
          {brand}
          <div className="userbox">
            <span>
              {user.name} <span className={`badge ${user.role}`}>{user.role}</span>
            </span>
            <button className="btn" onClick={logout}>Log out</button>
          </div>
        </div>

        <div className="nav">
          {links.map((l) => (
            <button
              key={l.key}
              className={current === l.key ? "active" : ""}
              onClick={() => setTab(l.key)}
            >
              {l.label}
            </button>
          ))}
        </div>

        <div className="page">
          {current === "team" && (
            <Users key={rev} me={user} features={features} />
          )}

          {current === "roles" && (
            <Roles me={user} onChange={() => setRev((r) => r + 1)} />
          )}

          {current === "settings" && (
            <Features me={user} features={features} onChange={setFeatures} />
          )}

          {current === "billing" && <Billing />}

          {current === "account" && (
            <Account
              me={user}
              onNameChange={(newName) => setUser({ ...user, name: newName })}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="center">
      <form className="card login" onSubmit={submit}>
        {brand}
        <h3>{mode === "login" ? "Log in" : "Create an account"}</h3>
        {mode === "register" && <input name="name" placeholder="Name" onChange={change} />}
        <input name="email" placeholder="Email" onChange={change} />
        <input name="password" type="password" placeholder="Password" onChange={change} />
        <button className="btn" type="submit">{mode === "login" ? "Log in" : "Register"}</button>
        <p className="msg">{msg}</p>
        <a href="#" onClick={() => setMode(mode === "login" ? "register" : "login")}>
          {mode === "login" ? "Create an account" : "Back to log in"}
        </a>
      </form>
    </div>
  );
}
