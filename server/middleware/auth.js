const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
  const token = (req.headers.authorization || "").replace("Bearer ", "");
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.tenant !== req.tenant.subdomain)
      return res.status(403).json({ message: "Token belongs to another company" });
    req.user = payload;
    next();
  } catch {
    res.status(401).json({ message: "Not logged in" });
  }
};