import { useState } from "react";

const API = `http://${window.location.hostname}:5000`;

export default function Account({ me, onNameChange }) {
  const [name, setName] = useState(me.name);
  const [nameMsg, setNameMsg] = useState("");
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [pwMsg, setPwMsg] = useState("");

  const send = async (path, body) => {
    try {
      const res = await fetch(`${API}/api/account/${path}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(body),
      });
      const text = await res.text();
      let data = {};
      try {
        data = JSON.parse(text);
      } catch (e) {
        data = {};
      }
      return { ok: res.ok, data, message: data.message || `Server answered with error ${res.status}` };
    } catch (e) {
      return { ok: false, data: {}, message: "Cannot reach the server" };
    }
  };

  const saveName = async (e) => {
    e.preventDefault();
    const r = await send("profile", { name });
    setNameMsg(r.message);
    if (r.ok) onNameChange(r.data.name);
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) {
      setPwMsg("The new passwords do not match");
      return;
    }
    setPwMsg("Please wait...");
    const r = await send("password", {
      currentPassword: pw.currentPassword,
      newPassword: pw.newPassword,
    });
    setPwMsg(r.message);
    if (r.ok) setPw({ currentPassword: "", newPassword: "", confirm: "" });
  };

  return (
    <div>
      <div className="card">
        <h3>My account</h3>
        <p>
          <b>Email:</b> {me.email}
        </p>
        <p>
          <b>Role:</b> <span className={`badge ${me.role}`}>{me.role}</span>
        </p>
        <form onSubmit={saveName}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
          />
          <button className="btn" type="submit">Save name</button>
          <p className="msg">{nameMsg}</p>
        </form>
      </div>

      <div className="card">
        <h3>Change password</h3>
        <form onSubmit={savePassword}>
          <input
            type="password"
            placeholder="Current password"
            value={pw.currentPassword}
            onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })}
          />
          <input
            type="password"
            placeholder="New password (at least 6 characters)"
            value={pw.newPassword}
            onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
          />
          <input
            type="password"
            placeholder="Repeat the new password"
            value={pw.confirm}
            onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
          />
          <button className="btn" type="submit">Change password</button>
          <p className="msg">{pwMsg}</p>
        </form>
      </div>
    </div>
  );
}
