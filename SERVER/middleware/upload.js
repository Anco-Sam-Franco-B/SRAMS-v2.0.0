import fs from "fs";
import path from "path";
import multer from "multer";

// ==========================================
// Create uploads directory if it doesn't exist
// ==========================================
const UPLOAD_DIR = path.join(process.cwd(), "uploads");

if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

// ==========================================
// Allowed MIME Types
// ==========================================
const ALLOWED_TYPES = {
    image: [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
    ],

    document: [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "text/csv",
    ],

    any: [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "text/csv",
    ],
};

// ==========================================
// Maximum File Sizes
// ==========================================
const MAX_SIZES = {
    image: 5 * 1024 * 1024, // 5 MB
    document: 10 * 1024 * 1024, // 10 MB
    any: 10 * 1024 * 1024,
};

// ==========================================
// Disk Storage
// ==========================================
const storage = multer.diskStorage({
    destination(req, file, cb) {
        let folder = "others";

        if (file.mimetype.startsWith("image/")) {
            folder = "images";
        } else {
            folder = "documents";
        }

        const uploadPath = path.join(UPLOAD_DIR, folder);

        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }

        cb(null, uploadPath);
    },

    filename(req, file, cb) {
        const ext = path.extname(file.originalname);

        const filename =
            Date.now() +
            "-" +
            Math.round(Math.random() * 1e9) +
            ext;

        cb(null, filename);
    },
});

// ==========================================
// File Filter
// ==========================================
function fileFilter(category = "any") {
    return (req, file, cb) => {
        if (ALLOWED_TYPES[category].includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(
                new Error(
                    `File type ${file.mimetype} is not allowed.`
                )
            );
        }
    };
}

// ==========================================
// Upload Middlewares
// ==========================================
export const uploadImage = multer({
    storage,
    limits: {
        fileSize: MAX_SIZES.image,
    },
    fileFilter: fileFilter("image"),
});

export const uploadDocument = multer({
    storage,
    limits: {
        fileSize: MAX_SIZES.document,
    },
    fileFilter: fileFilter("document"),
});

export const uploadAny = multer({
    storage,
    limits: {
        fileSize: MAX_SIZES.any,
    },
    fileFilter: fileFilter("any"),
});

// ==========================================
// Error Handler
// ==========================================
export function handleMulterError(err, req, res, next) {
    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                success: false,
                message: "File size exceeds the allowed limit.",
            });
        }

        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }

    if (err) {
        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }

    next();
}