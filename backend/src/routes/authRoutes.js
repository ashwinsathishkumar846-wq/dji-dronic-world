import express from "express";
import jwt from "jsonwebtoken";
import { body, validationResult } from "express-validator";
import { protect } from "../middleware/auth.js";
import { env } from "../config/env.js";
import { usersRepo } from "../repositories/sqliteRepository.js";

const router = express.Router();

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn
  });
}

router.post(
  "/login",
  [body("email").isEmail().normalizeEmail(), body("password").isLength({ min: 8 })],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: "Invalid login input", errors: errors.array() });

    const user = usersRepo.findByEmail(req.body.email);
    if (!user || !(await usersRepo.comparePassword(user, req.body.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({
      token: signToken(user),
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  }
);

router.get("/me", protect, (req, res) => {
  res.json({ user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role } });
});

export default router;
