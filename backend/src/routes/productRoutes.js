import express from "express";
import { body, validationResult } from "express-validator";
import { protect } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { productsRepo } from "../repositories/sqliteRepository.js";

const router = express.Router();

const productValidators = [
  body("name").trim().isLength({ min: 2 }),
  body("type").isIn(["drone", "accessory"]),
  body("category").trim().isLength({ min: 2 }),
  body("priceMin").isFloat({ min: 0 }),
  body("priceMax").isFloat({ min: 0 }),
  body("stock").optional().isInt({ min: 0 })
];

router.get("/", async (req, res) => {
  const { search = "", category = "", type = "", sort = "featured", page = 1, limit = 9 } = req.query;
  res.json(productsRepo.list({ search, category, type, sort, page, limit }));
});

router.post("/", protect, upload.single("image"), productValidators, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Invalid product input", errors: errors.array() });

  const product = productsRepo.create({
    ...req.body,
    priceMin: Number(req.body.priceMin),
    priceMax: Number(req.body.priceMax),
    stock: Number(req.body.stock || 0),
    featured: req.body.featured === "true" || req.body.featured === true,
    image: req.file ? `/uploads/${req.file.filename}` : req.body.image
  });
  res.status(201).json(product);
});

router.put("/:id", protect, upload.single("image"), productValidators, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: "Invalid product input", errors: errors.array() });

  const updates = {
    ...req.body,
    priceMin: Number(req.body.priceMin),
    priceMax: Number(req.body.priceMax),
    stock: Number(req.body.stock || 0),
    featured: req.body.featured === "true" || req.body.featured === true
  };
  if (req.file) updates.image = `/uploads/${req.file.filename}`;

  const product = productsRepo.update(req.params.id, updates);
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json(product);
});

router.delete("/:id", protect, async (req, res) => {
  const product = productsRepo.delete(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });
  res.json({ message: "Product deleted" });
});

export default router;
