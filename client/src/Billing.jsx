import { useEffect, useState } from "react";

const API = `http://${window.location.hostname}:5000`;

export default function Billing() {
  const [data, setData] = useState(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };

  const load = async () => {
    const res = await fetch(`${API}/api/billing`, { headers });
    const d = await res.json();
    if (res.ok) setData(d);
    else setMsg(d.message || "Could not load billing");
  };

  useEffect(() => {
    load();
  }, []);

  const act = async (path) => {
    setBusy(true);
    setMsg("");
    const res = await fetch(`${API}/api/billing/${path}`, { method: "POST", headers });
    const d = await res.json();
    await load(); // wait until the table is refreshed
    setMsg(d.message || (res.ok ? "Done" : "Something went wrong"));
    setBusy(false);
  };

  if (!data) return <div className="card">{msg || "Loading billing..."}</div>;

  const metered = data.plan === "metered";

  return (
    <div className="card">
      <h3>Billing</h3>
      {data.mode === "simulated" && (
        <p className="msg">Simulated mode: no real Stripe account is used.</p>
      )}

      <table className="table">
        <tbody>
          <tr>
            <td>Plan</td>
            <td><span className="badge">{metered ? "Metered (pay per use)" : "Free"}</span></td>
          </tr>
          <tr>
            <td>Billing provider</td>
            <td>{data.mode === "stripe" ? "Stripe (test)" : "Simulated Stripe"}</td>
          </tr>
          <tr>
            <td>Customer ID</td>
            <td>{data.customerId || "-"}</td>
          </tr>
          <tr>
            <td>API requests counted</td>
            <td><b>{data.usage}</b></td>
          </tr>
          <tr>
            <td>Sent to billing provider</td>
            <td>{data.reported}</td>
          </tr>
          <tr>
            <td>Waiting to be sent</td>
            <td>{data.pending}</td>
          </tr>
          <tr>
            <td>Price per request</td>
            <td>${data.pricePerRequest.toFixed(2)}</td>
          </tr>
          <tr>
            <td>Estimated cost</td>
            <td><b>${data.estimatedCost.toFixed(2)}</b></td>
          </tr>
        </tbody>
      </table>

      <p>
        {!metered && (
          <button className="btn" disabled={busy} onClick={() => act("subscribe")}>
            Start metered plan
          </button>
        )}
        {metered && (
          <>
            <button className="btn" disabled={busy} onClick={() => act("sync")}>
              Sync now
            </button>{" "}
            <button className="btn" disabled={busy} onClick={() => act("cancel")}>
              Cancel plan
            </button>
          </>
        )}{" "}
        <button className="btn" onClick={load}>Refresh</button>
      </p>
      <p className="msg">{msg}</p>
      <p className="msg">The server sends new usage to the billing provider automatically every 2 minutes.</p>
    </div>
  );
}