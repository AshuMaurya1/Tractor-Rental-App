import mongoose from "mongoose";

const safeEncodeCredential = (value) => {
  return String(value).replace(/%(?![0-9A-Fa-f]{2})|[@:/?#[\]\s]/g, (ch) =>
    encodeURIComponent(ch)
  );
};

export const normalizeMongoUri = (rawUri) => {
  if (!rawUri) return "";
  let uri = String(rawUri)
    .trim()
    .replace(/^MongoClient\(["']?/, "")
    .replace(/["']?\)?$/, "")
    .replace(/^["']|["']$/g, "")
    .trim();

  const match = uri.match(/^(mongodb(?:\+srv)?:\/\/)([^/?#]+)(.*)$/i);
  if (!match) return uri;

  const [, scheme, authority, rest] = match;
  const lastAt = authority.lastIndexOf("@");
  if (lastAt === -1) return uri;

  const creds = authority.slice(0, lastAt);
  const hostPart = authority.slice(lastAt + 1);
  const firstColon = creds.indexOf(":");
  if (firstColon === -1) {
    return `${scheme}${safeEncodeCredential(creds)}@${hostPart}${rest}`;
  }

  const rawUser = creds.slice(0, firstColon);
  const rawPass = creds.slice(firstColon + 1);
  return `${scheme}${safeEncodeCredential(rawUser)}:${safeEncodeCredential(rawPass)}@${hostPart}${rest}`;
};

const connectDB = async () => {
  try {
    const username = process.env.MONGODB_USERNAME?.trim();
    const password = process.env.MONGODB_PASSWORD?.trim();
    const rawUri = process.env.MONGODB_URI?.trim();

    if (!rawUri && (!username || !password)) {
      throw new Error("Set MONGODB_URI or both MONGODB_USERNAME and MONGODB_PASSWORD in Server/.env");
    }

    const finalUri = rawUri
      ? normalizeMongoUri(rawUri)
      : `mongodb+srv://${encodeURIComponent(username)}:${encodeURIComponent(password)}@cluster0.fjmhgli.mongodb.net`;

    await mongoose.connect(finalUri, {
      dbName: "tractor_rental",
      serverSelectionTimeoutMS: 10000,
    });
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    throw error;
  }
};

export default connectDB;
