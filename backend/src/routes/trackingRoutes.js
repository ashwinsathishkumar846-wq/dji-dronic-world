import express from "express";
import { body, validationResult } from "express-validator";
import { protect } from "../middleware/auth.js";
import { trackingRepo } from "../repositories/sqliteRepository.js";

const router = express.Router();
const stageNames = ["Ordered", "Packed", "Shipped", "Out for Delivery", "Delivered"];

function buildStages(currentStage) {
  const currentIndex = stageNames.indexOf(currentStage);
  return stageNames.map((name, index) => ({
    name,
    completed: index <= currentIndex,
    timestamp: index <= currentIndex ? new Date() : null
  }));
}

router.get("/:trackingId", async (req, res) => {
  const item = trackingRepo.findByTrackingId(req.params.trackingId);
  if (!item) return res.status(404).json({ message: "Tracking ID not found" });
  res.json(item);
});

router.get("/", protect, async (_req, res) => {
  res.json(trackingRepo.list());
});

router.post(
  "/",
  protect,
  [body("trackingId").trim().isLength({ min: 4 }), body("currentStage").isIn(stageNames)],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: "Invalid tracking input", errors: errors.array() });
    const payload = { ...req.body, trackingId: req.body.trackingId.toUpperCase(), stages: buildStages(req.body.currentStage) };
    const item = trackingRepo.upsert(payload);
    res.status(201).json(item);
  }
);

export default router;
