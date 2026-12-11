import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import userRouter from "./router/userRoutes.js";
import ownerRouter from "./router/ownerRoutes.js";
import bookingRouter from "./router/bookingRoutes.js";
import adminRouter from './router/adminRoutes.js';
import locationRouter from './router/locationRoutes.js';
import notificationRouter from './router/notificationRoutes.js';
import kycRouter from './router/kycRoutes.js';
import paymentRouter from './router/paymentRoutes.js';
import superAdminRouter from './router/superAdminRoutes.js';
import reviewRouter from './router/reviewRoutes.js';
import { ensureAdminExists } from './config/seedSuperAdmin.js';
import { ensureLocationsSeeded } from './config/seedLocations.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });


// Initialize Express app
const app = express();
const PORT = process.env.PORT || 4000;

const configuredOrigins = (process.env.CLIENT_URL || process.env.FRONTEND_URL || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const defaultLocalOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:4173",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
  "http://127.0.0.1:4173",
];

const isOriginAllowed = (origin) => {
  if (!origin) return true;
  if (defaultLocalOrigins.includes(origin)) return true;
  if (configuredOrigins.some((allowed) => origin === allowed || origin.startsWith(allowed))) return true;
  if (origin.endsWith('.vercel.app') || origin.endsWith('.onrender.com') || origin.endsWith('.netlify.app')) return true;
  return false;
};

let dbReady = false;

const corsOptions = {
  origin: (origin, callback) => {
    if (isOriginAllowed(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
};

app.use((req, res, next) => {
  const origin = req.headers.origin;

  if (isOriginAllowed(origin) && origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
  }

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.use(helmet({
  crossOriginResourcePolicy: false,
  contentSecurityPolicy: false,
}));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' },
});

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware
app.use(cors(corsOptions));
app.use(cookieParser());
app.use(generalLimiter);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));
app.use('/api/user/login', authLimiter);
app.use('/api/admin/login', authLimiter);
app.get("/", (_req, res) => {
  res.json({
    name: "Tractor Rental Platform API",
    status: "running",
    database: dbReady ? "connected" : "connecting",
    version: "1.0.0"
  });
});

app.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    database: dbReady ? "connected" : "connecting",
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

// Fail fast with 503 if MongoDB is not connected instead of buffering for 10s
app.use("/api", (_req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: "Database connection is not ready. Check MONGODB_URI and MongoDB Atlas Network Access.",
    });
  }
  next();
});
app.use("/api/user", userRouter);
app.use("/api/owner", ownerRouter);
app.use("/api/booking", bookingRouter);
app.use("/api/superadmin", superAdminRouter);
app.use("/api/admin", adminRouter);
app.use("/api/locations", locationRouter);
app.use("/api/notifications", notificationRouter);
app.use("/api/kyc", kycRouter);
app.use("/api/payments", paymentRouter);
app.use("/api/reviews", reviewRouter);

// Centralized error handler (never leak stack traces in production)
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err.message);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'Uploaded file exceeds the 5 MB size limit.' });
  }
  return res.status(err.status || 500).json({
    success: false,
    message: err.message || 'An unexpected server error occurred.',
  });
});


app.listen(PORT, () => {
  console.log(`Server is running on Ashu Singh http://localhost:${PORT}`);
});


// Do not block the HTTP server while MongoDB connects. Requests that need the
// database will return an error until the database connection is available.
connectDB()
  .then(async () => {
    dbReady = true;
    await ensureAdminExists();
    await ensureLocationsSeeded();
  })
  .catch((error) => {
    console.error("Database connection failed:", error.message);
  });

