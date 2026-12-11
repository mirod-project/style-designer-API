// Reads the settings. Values come from the ".env" file (if it exists) or from the system.
import path from "node:path";
import { fileURLToPath } from "node:url";

try {
    process.loadEnvFile(); // loads backend/.env into process.env
} catch {
    // no .env file: the defaults below are used
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."); // the backend folder

export const config = {
    port: Number(process.env.PORT) || 3001,
    host: process.env.HOST || "127.0.0.1",
    allowedOrigins: (process.env.ALLOWED_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean),
    adminKey: process.env.ADMIN_KEY || "",

    dbFile: path.join(root, "data", "app.db"), // the database is just this one file
    uploadsDir: path.join(root, "uploads"), // the product photos
    maxPhotoBytes: 5 * 1024 * 1024, // same 5 MB limit as the frontend
};
