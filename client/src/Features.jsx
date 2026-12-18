const API = `http://${window.location.hostname}:5000`;
const LABELS = { invites: "Invite users", analytics: "Analytics (beta)" };

export default function Features({ me, features, onChange }) {
  if (!me.permissions?.includes("settings:edit")) return null;

  const toggle = async (key) => {
    const res = await fetch(`${API}/api/features`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ [key]: !features[key] }),
    });
    const data = await res.json();
    if (res.ok) onChange(data);
  };

  return (
    <div className="card" style={{ marginBottom: 24 }}>
      <h3 style={{ marginTop: 0 }}>Feature flags</h3>
      {Object.keys(LABELS).map((key) => (
        <label key={key} style={{ display: "block", marginBottom: 8 }}>
          <input type="checkbox" checked={!!features[key]} onChange={() => toggle(key)} /> {LABELS[key]}
        </label>
      ))}
    </div>
  );
}