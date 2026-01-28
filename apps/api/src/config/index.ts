import dotenv from "dotenv";

dotenv.config();

// Static project configuration
export const PROJECTS = {
  "chicago-visa": {
    slug: "chicago-visa",
    name: "Chicago Visa",
    apiUrl: process.env.CHICAGO_API_URL || "http://localhost:8002",
    adminUrl: process.env.CHICAGO_ADMIN_URL || "http://localhost:8001",
  },
  "jet-passport": {
    slug: "jet-passport",
    name: "Jet Passport",
    apiUrl: process.env.JET_API_URL || "http://localhost:4000",
    adminUrl: process.env.JET_ADMIN_URL || "http://localhost:3001",
  },
  "chicago-visa-passport": {
    slug: "chicago-visa-passport",
    name: "Chicago Visa Passport",
    apiUrl: process.env.CHICAGO_VISA_PASSPORT_API_URL || "http://localhost:8002",
    adminUrl: process.env.CHICAGO_VISA_PASSPORT_ADMIN_URL || "http://localhost:3001",
  },
} as const;

export type ProjectSlug = keyof typeof PROJECTS;

const config = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || "development",
  mongoUri: process.env.MONGO_URI || "mongodb://localhost:27017/sso-admin",
  jwt: {
    secret: process.env.JWT_SECRET || "your-secret-key",
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  },
  ssoApiKey: process.env.SSO_API_KEY || "sso-internal-api-key",
  rateLimiter: {
    windowMs: Number(process.env.RATE_LIMITER_WINDOW_MS) || 15 * 60 * 1000,
    maxRequests: Number(process.env.RATE_LIMITER_MAX_REQUESTS) || 100,
  },
};

export default config;
