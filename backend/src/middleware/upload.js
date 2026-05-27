import multer from "multer";
import path from "path";
import { env } from "../config/env.js";

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, "uploads/"),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-z0-9.]+/gi, "-").toLowerCase();
    cb(null, `${Date.now()}-${safe}`);
  }
});

const fileFilter = (_req, file, cb) => {
  const allowed = [".jpg", ".jpeg", ".png", ".webp"];
  cb(null, allowed.includes(path.extname(file.originalname).toLowerCase()));
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: env.uploadMaxBytes }
});
