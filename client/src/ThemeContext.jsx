import { createContext, useContext, useEffect, useState } from "react";

const API = `http://${window.location.hostname}:5000`;
const ThemeContext = createContext({ name: "Loading...", logoUrl: "" });

export const useTenant = () => useContext(ThemeContext);

export function ThemeProvider({ children }) {
  const [tenant, setTenant] = useState({ name: "Loading...", logoUrl: "" });

  useEffect(() => {
    fetch(`${API}/api/tenant`)
      .then((r) => r.json())
      .then((d) => {
        setTenant({ name: d.name || d.message, logoUrl: d.logoUrl || "" });
        if (d.primaryColor)
          document.documentElement.style.setProperty("--primary", d.primaryColor);
      })
      .catch(() => setTenant({ name: "Server not running", logoUrl: "" }));
  }, []);

  return <ThemeContext.Provider value={tenant}>{children}</ThemeContext.Provider>;
}