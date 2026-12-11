require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const tenant = require("./middleware/tenant");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.send("TenantOS API is running"));
app.get("/api/tenant", tenant, (req, res) => res.json({ name: req.tenant.name }));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT, () => console.log("Server running")))
  .catch((err) => console.error(err.message));