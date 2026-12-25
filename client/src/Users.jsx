import { useEffect, useState } from "react";

const API = `http://${window.location.hostname}:5000`;
const BASE_ROLES = ["admin", "manager", "viewer"];
const input = { padding: 8, border: "1px solid #d1d5db", borderRadius: 6, fontSize: 14 };

export default function Users({ me, features }) {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState(BASE_ROLES);
  const [msg, setMsg] = useState("");
  const [invite, setInvite] = useState({ name: "", email: "", role: "viewer" });
  const [tempPassword, setTempPassword] = useState("");
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  const canRead = me.permissions?.includes("users:read");
  const canUpdate = me.permissions?.includes("users:update");
  const canInvite = me.permissions?.includes("users:invite") && features.invites;

  const load = () =>
    fetch(`${API}/api/users`, { headers })
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setUsers(d));

  const loadRoles = () =>
    fetch(`${API}/api/roles`, { headers })
      .then((r) => r.json())
      .then((d) => d.builtIn && setRoles([...d.builtIn, ...d.custom.map((r) => r.name)]));

  useEffect(() => {
    if (canRead) {
      load();
      loadRoles();
    }
  }, []);

  const changeRole = async (id, role) => {
    const res = await fetch(`${API}/api/users/${id}/role`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ role }),
    });
    const data = await res.json();
    setMsg(data.message || "");
    load();
  };

  const sendInvite = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/api/users/invite`, {
      method: "POST",
      headers,
      body: JSON.stringify(invite),
    });
    const data = await res.json();
    setMsg(data.message || "");
    setTempPassword(res.ok ? data.tempPassword : "");
    if (res.ok) {
      setInvite({ name: "", email: "", role: "viewer" });
      load();
    }
  };

  if (!canRead) return <div className="card">You don't have access to the users list.</div>;

  return (
    <div>
      {features.analytics && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ marginTop: 0 }}>Analytics (beta)</h3>
          <p style={{ margin: 0 }}>
            Total users: <b>{users.length}</b>
            {roles.map((r) => (
              <span key={r} style={{ marginLeft: 16 }}>
                {r}: <b>{users.filter((u) => u.role === r).length}</b>
              </span>
            ))}
          </p>
        </div>
      )}

      {canInvite && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ marginTop: 0 }}>Invite a new user</h3>
          <form onSubmit={sendInvite} style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              style={input}
              placeholder="Name"
              value={invite.name}
              onChange={(e) => setInvite({ ...invite, name: e.target.value })}
            />
            <input
              style={input}
              placeholder="Email"
              value={invite.email}
              onChange={(e) => setInvite({ ...invite, email: e.target.value })}
            />
            <select
              style={input}
              value={invite.role}
              onChange={(e) => setInvite({ ...invite, role: e.target.value })}
            >
              {roles.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            <button className="btn" type="submit">Invite</button>
          </form>
          {tempPassword && (
            <p style={{ background: "#ecfdf5", padding: 10, borderRadius: 6 }}>
              Share this temporary password with the user: <b>{tempPassword}</b>
            </p>
          )}
        </div>
      )}

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Team members ({users.length})</h3>
        <table className="table">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  {canUpdate && u._id !== me._id ? (
                    <select value={u.role} onChange={(e) => changeRole(u._id, e.target.value)}>
                      {roles.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  ) : (
                    <span className={`badge ${u.role}`}>{u.role}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="msg" style={{ textAlign: "left" }}>{msg}</p>
      </div>
    </div>
  );
}