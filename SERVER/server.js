import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import fs from "fs/promises";
import path from "path";
import { constants } from "fs";
import compression from "compression";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import StartupLoader from "./utils/startupLoader.js";
import jwt from "jsonwebtoken";
import transporter from "./config/mail.js";
import logger from "./config/logger.js";
import { sendStartupNotification } from "./utils/startupNotification.js";
import { initializeDatabase } from "./database/initDatabase.js";
import pool from "./config/db.js";
import swaggerSpec from "./config/swagger.js";
import "./cron/databaseBackup.js";
import sramsRoutes from "./routes/index.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import notificationService from "./services/notificationService.js";

dotenv.config();

const app = express();
const loader = new StartupLoader();

const strictCorsOptions = {
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
};

// ── Helper: run a promise with a timeout ──
function withTimeout(promise, ms, label) {
    return Promise.race([
        promise,
        new Promise((_, reject) =>
            setTimeout(() => reject(new Error(`${label} timed out after ${ms / 1000}s`)), ms)
        ),
    ]);
}

loader.add("Loading Environment Variables", async () => {
    if (!process.env.PORT) throw new Error("PORT missing");
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL missing");
});

loader.add("Checking PostgreSQL Connection", async () => {
    await pool.query("SELECT NOW()");
});

loader.add("Initializing Database Schema & Procedures", async () => {
    await initializeDatabase();
});

loader.add("Loading Middleware", async () => {
    app.use(compression());
    app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: false }));
    app.use(express.json({ limit: "10mb" }));
    app.use(express.urlencoded({ extended: true }));
    app.use(cors(strictCorsOptions));
    app.use(cookieParser());

    // ── Swagger UI ──
    app.use("/api/v1/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
        customSiteTitle: "SRAMS API Docs",
        customCss: ".swagger-ui .topbar { display: none }",
    }));

    // ── JSON spec endpoint for programmatic access ──
    app.get("/api/v1/docs.json", (req, res) => {
        res.setHeader("Content-Type", "application/json");
        res.send(swaggerSpec);
    });

    app.use("/api/v1", sramsRoutes);
    app.use(
        "/uploads",
        express.static(path.join(process.cwd(), "uploads"))
    );

    // Error handling middleware
    app.use(notFound);
    app.use(errorHandler);
});

loader.add("Loading Routes", async () => {
    app.get("/", (req, res) => {
        res.send("SRAMS API Running");
    });
});

loader.add("Checking Upload Folder", async () => {
    const uploadPath = path.join(process.cwd(), "uploads");
    try {
        await fs.access(uploadPath);
    } catch {
        await fs.mkdir(uploadPath, { recursive: true });
    }
    await fs.mkdir(uploadPath, { recursive: true });
    await fs.access(uploadPath, constants.W_OK);
});

loader.add("Checking SMTP Server", async () => {
    if (
        !process.env.SMTP_HOST ||
        !process.env.SMTP_PORT ||
        !process.env.SMTP_EMAIL ||
        !process.env.SMTP_PASSWORD
    ) {
        logger.warn("SMTP configuration is incomplete. Email features will be disabled.");
        return;
    }
    try {
        await withTimeout(transporter.verify(), 10000, "SMTP verification");
        logger.info("SMTP server verified successfully.");
    } catch (error) {
        logger.warn(`SMTP check failed: ${error.message}. Email features may not work.`);
    }
});

loader.add("Testing Email Service", async () => {
    if (process.env.NODE_ENV === "development") {
        try {
            await withTimeout(sendStartupNotification(), 10000, "Startup notification");
        } catch (error) {
            logger.warn(`Startup notification failed: ${error.message}`);
        }
    }
});

loader.add("Loading Winston Logger", async () => {
    if (!logger) throw new Error("Winston logger is not initialized.");
    logger.info("========================================");
    logger.info("SRAMS Logger Initialized");
    logger.info(`Environment: ${process.env.NODE_ENV}`);
    logger.info(`Started At: ${new Date().toISOString()}`);
    logger.info("========================================");
});

loader.add("Loading Authentication", async () => {
    const required = ["JWT_SECRET", "JWT_EXPIRES_IN", "REFRESH_TOKEN_SECRET", "REFRESH_TOKEN_EXPIRES_IN"];
    for (const env of required) {
        if (!process.env[env]) throw new Error(`${env} is missing in .env`);
    }
    const token = jwt.sign({ id: 1 }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
    jwt.verify(token, process.env.JWT_SECRET);
});

loader.add("Starting HTTP Server", async () => {
    const httpServer = createServer(app);
    const io = new Server(httpServer, {
        cors: {
            origin: process.env.CORS_ORIGIN || "http://localhost:5173",
            methods: ["GET", "POST"],
            credentials: true
        }
    });

    // Set up Socket.IO authentication and connection
    io.on("connection", (socket) => {
        logger.info(`Socket connected: ${socket.id}`);

        socket.on("authenticate", (token) => {
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                socket.userId = decoded.id;
                socket.join(`user:${decoded.id}`);
                logger.info(`Socket authenticated for user: ${decoded.id}`);
            } catch (error) {
                socket.disconnect();
            }
        });

        socket.on("disconnect", () => {
            logger.info(`Socket disconnected: ${socket.id}`);
        });
    });

    // Set up notification service with Socket.IO
    notificationService.setSocketIO(io);

    await new Promise((resolve) => {
        httpServer.listen(process.env.PORT, () => {
            logger.info(`Server running on port ${process.env.PORT}`);
            logger.info(`Socket.IO server running`);
            resolve();
        });
    });
});

await loader.run();
