import dotenv from "dotenv";
import { connectDB, disconnectDB } from "./config/db.js";
import {
  categoriesRepo,
  clearBusinessData,
  productsRepo,
  servicesRepo,
  trackingRepo,
  usersRepo
} from "./repositories/sqliteRepository.js";

dotenv.config();

const categories = [
  "DJI Air Series",
  "DJI Mini Series",
  "DJI Mavic Series",
  "DJI Inspire Series",
  "FPV Drones",
  "Agriculture Drones",
  "Camera Drones"
];

const droneImages = [
  "https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=1200&q=80"
];

const products = [
  ["DJI Air Series Service", "drone", "DJI Air Series", 2500, 18000, 3, true],
  ["DJI Mini Series Service", "drone", "DJI Mini Series", 1500, 15000, 8, true],
  ["DJI Mavic Series Service", "drone", "DJI Mavic Series", 3500, 28000, 2, true],
  ["DJI Inspire Series Service", "drone", "DJI Inspire Series", 8000, 65000, 1, false],
  ["FPV Drone Service", "drone", "FPV Drones", 2500, 22000, 4, true],
  ["Agriculture Drone Service", "drone", "Agriculture Drones", 10000, 85000, 2, false],
  ["Camera Drone Service", "drone", "Camera Drones", 4000, 35000, 3, false],
  ["Intelligent Flight Battery", "accessory", "Batteries", 9500, 15000, 18, false],
  ["Triple Smart Charger Hub", "accessory", "Chargers", 7000, 12000, 11, false],
  ["4K Drone Camera Gimbal", "accessory", "Drone Cameras", 28000, 45000, 5, false],
  ["Low Noise Propeller Set", "accessory", "Propellers", 1200, 2500, 40, false],
  ["Precision Cleaning Kit", "accessory", "Cleaning Kits", 900, 1800, 25, false],
  ["Landing Gear Extension", "accessory", "Landing Gear", 2500, 4500, 14, false],
  ["RC Pro Controller", "accessory", "Controllers", 65000, 85000, 6, false],
  ["Drone Parts Repair Pack", "accessory", "Drone Parts", 3000, 9500, 21, false]
].map((item, index) => ({
  name: item[0],
  type: item[1],
  category: item[2],
  priceMin: item[3],
  priceMax: item[4],
  stock: item[5],
  featured: item[6],
  availability: item[5] <= 3 ? "Limited parts availability" : "Parts available",
  image: droneImages[index % droneImages.length],
  description: "Service estimate range for inspection, diagnostics, repair, calibration, cleaning, firmware, and testing.",
  specs: [
    { label: "Support", value: "Repair + service" },
    { label: "Warranty", value: "Store assisted" }
  ]
}));

const services = [
  ["Drone Repair", "Wrench", "Diagnostics, motor repair, arm replacement, and crash restoration.", "Available today"],
  ["Battery Replacement", "BatteryCharging", "Battery health checks, cell balancing, and safe replacement.", "Same day"],
  ["Camera Calibration", "Camera", "Gimbal alignment, focus tuning, and lens inspection.", "Available today"],
  ["Firmware Updates", "Cpu", "Safe firmware updates, controller sync, and app setup.", "30 min slot"],
  ["Drone Cleaning", "Sparkles", "Precision body, vent, lens, and propeller cleaning.", "Walk-in"],
  ["Spare Parts Replacement", "Settings", "Original-quality propellers, shells, arms, boards, and landing gear.", "On request"],
  ["Flight Testing", "Radar", "Pre-delivery flight checks and post-repair stability testing.", "By booking"],
  ["Training & Demo", "GraduationCap", "Beginner flight demo, safety briefing, and camera workflow guidance.", "Weekend slots"]
].map(([title, icon, description, availability]) => ({ title, icon, description, availability }));

async function seed() {
  await connectDB();
  clearBusinessData();
  categoriesRepo.insertMany(categories.map((name) => ({ name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-") })));
  products.forEach((product) => productsRepo.create(product));
  services.forEach((service) => servicesRepo.create(service));
  trackingRepo.upsert({
    trackingId: "DJI2026",
    customerName: "Demo Customer",
    productName: "DJI Mini Series Service",
    currentStage: "Shipped",
    stages: ["Ordered", "Packed", "Shipped", "Out for Delivery", "Delivered"].map((name, index) => ({
      name,
      completed: index <= 2,
      timestamp: index <= 2 ? new Date().toISOString() : null
    }))
  });

  const email = process.env.ADMIN_EMAIL || "ashwinsathishkumar846@gmail.com";
  usersRepo.deleteByEmail(email);
  await usersRepo.create({
    name: process.env.ADMIN_NAME || "Admin",
    email,
    password: process.env.ADMIN_PASSWORD || "Admin@12345",
    role: "admin"
  });

  await disconnectDB();
  console.log("SQLite seed complete");
}

seed().catch(async (error) => {
  console.error(error);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
