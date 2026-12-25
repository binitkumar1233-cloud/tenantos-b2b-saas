import { useEffect, useState } from "react";

const API = `http://${window.location.hostname}:5000`;
const input = { padding: 8, border: "1px solid #d1d5db", borderRadius: 6, fontSize: 14 };

export default function Roles({ me, onChange }) {
  const [data, setData] = useState({ custom: [], allPermissions: [] });
  const [name, setName] = useState("");
  const [picked, setPicked] = useState([]);
  const [msg, setMsg] = useState("");
  const headers = {
    Authorization: `Bearer ${localStorage.getItem("token")}`,
    "Content-Type": "application/json",
  };

  const load = () =>
    fetch(`${API}/api/roles`, { headers })
      .then((r) => r.json())
      .then((d) => d.allPermissions && setData(d));

  useEffect(() => {
    if (me.permissions?.includes("roles:manage")) load();
  }, []);

  if (!me.permissions?.includes("roles:manage")) return null;

  const toggle = (p) =>
    setPicked(picked.includes(p) ? picked.filter((x) => x !== p) : [...picked, p]);

  const create = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/api/roles`, {
      method: "POST",
      headers,
      body: JSON.stringify({ name, permissions: picked }),
    });
    const d = await res.json();
    setMsg(d.message || "");
    if (res.ok) {
      setName("");
      setPicked([]);
      load();
      onChange();
    }
  };

  const remove = async (id) => {
    const res = await fetch(`${API}/api/roles/${id}`, { method: "DELETE", headers });
    const d = await res.json();
    setMsg(d.message || "");
    load();
    onChange();
  };

  return (
    <div className="card" style={{ marginBottom: 24 }}>
      <h3 style={{ marginTop: 0 }}>Custom roles</h3>
      <form onSubmit={create}>
        <input
          style={input}
          placeholder="Role name (for example support)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div style={{ margin: "12px 0" }}>
          {data.allPermissions.map((p) => (
            <label key={p} style={{ display: "inline-block", marginRight: 16, marginBottom: 6 }}>
              <input type="checkbox" checked={picked.includes(p)} onChange={() => toggle(p)} /> {p}
            </label>
          ))}
        </div>
        <button className="btn" type="submit">Create role</button>
      </form>
      <p className="msg" style={{ textAlign: "left" }}>{msg}</p>

      {data.custom.length > 0 && (
        <table className="table">
          <thead>
            <tr><th>Role</th><th>Permissions</th><th></th></tr>
          </thead>
          <tbody>
            {data.custom.map((r) => (
              <tr key={r._id}>
                <td><span className="badge">{r.name}</span></td>
                <td>{r.permissions.join(", ") || "none"}</td>
                <td><button className="btn" onClick={() => remove(r._id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}