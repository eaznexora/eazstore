import dns from "node:dns";
import mongoose from "mongoose";

/**
 * Connects to MongoDB Atlas using MONGO_URI from environment variables.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGO_URI or MONGODB_URI is not defined in environment variables.");
  }

  // Workaround for Windows Node.js c-ares returning ['127.0.0.1'] when no local DNS daemon listens on :53
  const dnsServers = dns.getServers();
  if (
    uri.startsWith("mongodb+srv://") &&
    (dnsServers.length === 0 ||
      dnsServers.every((s) => s === "127.0.0.1" || s === "::1"))
  ) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn.connection;
}
