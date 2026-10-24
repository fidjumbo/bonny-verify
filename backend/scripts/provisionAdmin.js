import { connectDB, disconnectDB } from "../src/db/connect.js";
import { User } from "../src/models/User.js";

const [emailArg, roleArg = "superadmin"] = process.argv.slice(2);
const email = emailArg?.trim().toLowerCase();
const allowedRoles = new Set(["job_manager", "opportunity_manager", "admin", "superadmin"]);
if (!email || !allowedRoles.has(roleArg)) {
  console.error("Usage: node scripts/provisionAdmin.js <email> <job_manager|opportunity_manager|admin|superadmin>");
  process.exit(1);
}
try {
  await connectDB();
  const user = await User.findOne({ email, deletedAt: null });
  if (!user) throw new Error(`No user found for ${email}. Register the account first.`);
  user.role = roleArg;
  await user.save();
  console.log(`Assigned role '${roleArg}' to ${email}. Record this action in your operational audit process.`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await disconnectDB();
}
