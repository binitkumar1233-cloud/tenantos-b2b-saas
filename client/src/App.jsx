import { useEffect, useState } from "react";

export default function App() {
  const [name, setName] = useState("Loading...");

  useEffect(() => {
    fetch(`http://${window.location.hostname}:5000/api/tenant`)
      .then((res) => res.json())
      .then((data) => setName(data.name || data.message))
      .catch(() => setName("Server not running"));
  }, []);

  return <h1>{name}</h1>;
}