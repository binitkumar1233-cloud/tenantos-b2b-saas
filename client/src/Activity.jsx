import { useEffect, useState } from "react";

const API = `http://${window.location.hostname}:5000`;

const cell = { textAlign: "left", padding: "8px 10px", borderBottom: "1px solid #e5e7eb" };

export default function Activity() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState("Loading...");

  const load = async () => {
    setMsg("Loading...");
    try {
      const res = await fetch(`${API}/api/activity`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setItems([]);
        setMsg(data.message || "Could not load the activity log");
        return;
      }
      setItems(data);
      setMsg(data.length ? "" : "No activity yet. Change something, then come back.");
    } catch (e) {
      setMsg("Cannot reach the server");
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="card">
      <h3>Activity log</h3>
      <p>The last 100 changes made in this company.</p>
      <button className="btn" onClick={load}>Refresh</button>
      <p className="msg">{msg}</p>

      {items.length > 0 && (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={cell}>When</th>
              <th style={cell}>Who</th>
              <th style={cell}>What happened</th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a._id}>
                <td style={cell}>{new Date(a.createdAt).toLocaleString()}</td>
                <td style={cell}>
                  {a.userName} <span className={`badge ${a.role}`}>{a.role}</span>
                  <div style={{ fontSize: "12px", color: "#6b7280" }}>{a.userEmail}</div>
                </td>
                <td style={cell}>{a.action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}