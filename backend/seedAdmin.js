import "dotenv/config";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";

await connectDB();
const email = process.env.ADMIN_EMAIL?.toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env first.");
let admin = await User.findOne({ email });
if (admin) {
  admin.name = process.env.ADMIN_NAME || "Amardeep Admin";
  admin.role = "admin";
  admin.password = password;
  await admin.save();
  console.log("Existing account promoted/reset as admin.");
} else {
  admin = await User.create({ name: process.env.ADMIN_NAME || "Amardeep Admin", email, password, role: "admin" });
  console.log("Admin account created.");
}
console.log(`Admin email: ${email}`);
process.exit(0);
