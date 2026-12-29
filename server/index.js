require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const tenant = require("./middleware/tenant");
const auth = require("./middleware/auth");
const usage = require("./middleware/usage");
const { getTenantModels } = require("./db");
const { getPermissions } = require("./rbac");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.send("TenantOS API is running"));
app.get("/api/tenant", tenant, (req, res) =>
  res.json({ name: req.tenant.name, primaryColor: req.tenant.primaryColor, logoUrl: req.tenant.logoUrl })
);
app.use("/api/auth", tenant, require("./routes/auth"));
app.use("/api/users", tenant, auth, usage, require("./routes/users"));
app.use("/api/roles", tenant, auth, usage, require("./routes/roles"));
app.use("/api/features", tenant, auth, usage, require("./routes/features"));
app.use("/api/billing", tenant, auth, require("./routes/billing"));

app.get("/api/me", tenant, auth, usage, async (req, res) => {
  const { User } = getTenantModels(req.tenant);
  const user = await User.findById(req.user.id).select("-password");
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json({ ...user.toObject(), permissions: await getPermissions(req.tenant, user.role) });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT, () => console.log("Server running")))
  .catch((err) => console.error(err.message));