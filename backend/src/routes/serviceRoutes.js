import express from "express";
import { body, validationResult } from "express-validator";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { servicesRepo } from "../repositories/sqliteRepository.js";

const router = express.Router();
const validators = [body("title").trim().isLength({ min: 2 }), body("description").trim().isLength({ min: 10 })];

router.get("/", async (_req, res) => {
  res.json(servicesRepo.list());
});

router.post("/", protect, upload.single("image"), validators, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Invalid service input", errors: errors.array() });
  const service = servicesRepo.create({ ...req.body, image: req.file ? `/uploads/${req.file.filename}` : req.body.image });
  res.status(201).json(service);
});

router.put("/:id", protect, upload.single("image"), validators, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Invalid service input", errors: errors.array() });
  const updates = { ...req.body };
  if (req.file) updates.image = `/uploads/${req.file.filename}`;
  const service = servicesRepo.update(req.params.id, updates);
  if (!service) return res.status(404).json({ message: "Service not found" });
  res.json(service);
});

router.delete("/:id", protect, async (req, res) => {
  servicesRepo.disable(req.params.id);
  res.json({ message: "Service disabled" });
});

export default router;
