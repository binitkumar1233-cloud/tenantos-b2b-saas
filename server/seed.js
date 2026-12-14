require("dotenv").config();
const mongoose = require("mongoose");
const Tenant = require("./models/Tenant");

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Tenant.deleteMany({});
  await Tenant.create([
    { name: "Company A", subdomain: "company-a", dbName: "tenant_company_a", primaryColor: "#2563eb", logoUrl: "/logo-a.svg" },
    { name: "Company B", subdomain: "company-b", dbName: "tenant_company_b", primaryColor: "#16a34a", logoUrl: "/logo-b.svg" },
  ]);
  console.log("Companies added");
  await mongoose.disconnect();
}
seed();