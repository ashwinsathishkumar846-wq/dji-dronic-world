import express from "express";
import { protect } from "../middleware/auth.js";
import { enquiriesRepo, productsRepo, servicesRepo, trackingRepo } from "../repositories/sqliteRepository.js";

const router = express.Router();

router.get("/", protect, async (_req, res) => {
  const products = productsRepo.count();
  const drones = productsRepo.count("WHERE type = 'drone'");
  const accessories = productsRepo.count("WHERE type = 'accessory'");
  const services = servicesRepo.countActive();
  const enquiries = enquiriesRepo.count();
  const tracking = trackingRepo.count();
  const lowStock = productsRepo.count("WHERE stock <= 3");
  res.json({ products, drones, accessories, services, enquiries, tracking, lowStock });
});

export default router;
