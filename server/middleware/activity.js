const mongoose = require("mongoose");
const { getTenantModels} = require("../db");

const schema = new mongoose.Schema({
    userId: String,
    userName: String,
    userEmail: String,
    role: String,
    action: String,
    method: String,
    path: String,
    status: Number,
},
  { timestamps: true,}
);

function getActivityModel(tenant) {
    const conn = mongoose.connection.useDb(tenant.dbName, { useCache: true });
    return conn.models.Activity || conn.model("Activity", schema);
}

function describe(method, url) {
    const p = url.split("?", 1)[0].replace(/\+$/, "");
    if (p === "/api/account/password") return "Changed own Password";
    if (p === "/api/account/profile")  return "Changed own name";
    if (p.startsWith("/api/roles"))  return "Changed feature flags" 
    if (p === "/api/biling/subcribe") return "Started the metered plan";
    if (p === "/api/billing/cancel") return "Canceled the plan";
    if (p === "/api/billing/sync") return " Ran the billing sync";
    if (p.startsWith("/api/roles")) {
        if ( method === "POST") return "Created a role";
        if ( method === "DELETE") return "Deleted a role";

        return "Updated a role";
    }
    if (p.startWith("/api/users")) {
        if ( method === "POST") return "Invited a user";
        if ( method === "DELETE") return "Removed a user";
        return "Updated a user";
    }
    return `${method} ${p}`;
}

module.exports = (req,res,next) => {
     if (req.method === "GET") return next();

     res.on("finish", async ()=> {
        try {
            const { User} = getTenantModels(req.tenant);
            const me = await User.findById(req.user.id).select("name email role");
            const Activity = getActivityModel(req.tenant);
            await Activity.create({
                userId: me ? me.name : "Unknown",
                userEmail: me ? me.email : "",
                role: me ? me.role : "",
                action: describe(req.method, req.originalUrl),
                method: req.method,
                path: req.originalUrl.split("?")[0],
                status: res.statusCode,
            });
        }catch (err) {
            console.error("[activity] could not save:", err.message);
        }
     });

     next();

    
};

module.exports.getActivityModel = getActivityModel;