import { useEffect, useState } from "react";

const API = `http://${window.location.hostname}:5000`;
const ROLES = ["admin", "manager", "viewer"];

export default function Users({ me }) {
  const [users, setUsers] = useState([]);
  const [msg, setMsg] = useState("");
  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  const canRead = me.permissions?.includes("users:read");
  const canUpdate = me.permissions?.includes("users:update");

  const load = () =>
    fetch(`${API}/api/users`, { headers })
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setUsers(d));

  useEffect(() => {
    if (canRead) load();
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

  if (!canRead) return <p>You don't have access to the users list.</p>;

  return (
    <div style={{ marginTop: 24 }}>
      <h3>Team members</h3>
      <table border="1" cellPadding="8" style={{ borderCollapse: "collapse" }}>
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
                    {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                ) : (
                  u.role
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>{msg}</p>
    </div>
  );
}