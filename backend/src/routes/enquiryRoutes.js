import express from "express";
import { body, validationResult } from "express-validator";
import { protect } from "../middleware/auth.js";
import { enquiriesRepo } from "../repositories/sqliteRepository.js";

const router = express.Router();
const validators = [
  body("name").trim().isLength({ min: 2 }),
  body("phone").trim().matches(/^[0-9+\-\s]{7,16}$/),
  body("productName").trim().isLength({ min: 2 }),
  body("message").trim().isLength({ min: 5, max: 1000 })
];

router.post("/", validators, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Invalid enquiry input", errors: errors.array() });
  const enquiry = enquiriesRepo.create(req.body);
  res.status(201).json({ message: "Enquiry submitted", enquiry });
});

router.get("/", protect, async (_req, res) => {
  res.json(enquiriesRepo.list());
});

router.patch("/:id", protect, async (req, res) => {
  const enquiry = enquiriesRepo.updateStatus(req.params.id, req.body.status);
  if (!enquiry) return res.status(404).json({ message: "Enquiry not found" });
  res.json(enquiry);
});

export default router;
