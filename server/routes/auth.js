const router = require("express").Router();
const bcrypt = require("bcryptjs");
const { getPermissions } = require("../rbac");
const jwt = require("jsonwebtoken");
const { getTenantModels } = require("../db");

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ message: "All fields are required" });

  const { User } = getTenantModels(req.tenant);
  if (await User.findOne({ email }))
    return res.status(400).json({ message: "Email already registered" });

  const isFirst = (await User.countDocuments()) === 0;
  await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 10),
    role: isFirst ? "admin" : "viewer",
  });
  res.status(201).json({ message: "Registered. You can log in now." });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const { User } = getTenantModels(req.tenant);
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ message: "Wrong email or password" });

  const token = jwt.sign(
    { id: user._id, tenant: req.tenant.subdomain, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
  res.json({
    token,
    user: {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      permissions: await getPermissions(req.tenant, user.role),
    },
  });
});

module.exports = router;