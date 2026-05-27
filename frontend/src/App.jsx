import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BatteryCharging,
  Bot,
  Camera,
  Check,
  ChevronRight,
  Cpu,
  Gauge,
  GraduationCap,
  Languages,
  Lock,
  Menu,
  MessageCircle,
  Moon,
  PackageCheck,
  Radar,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  Wrench,
  X
} from "lucide-react";
import { api, assetUrl } from "./api";

const INR = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const whatsapp = import.meta.env.VITE_WHATSAPP_NUMBER || "6383366458";
const whatsappLink = whatsapp.startsWith("91") ? whatsapp : `91${whatsapp}`;
const contactEmail = import.meta.env.VITE_CONTACT_EMAIL || "ashwinsathishkumar846@gmail.com";

const droneCategories = [
  "All",
  "DJI Air Series",
  "DJI Mini Series",
  "DJI Mavic Series",
  "DJI Inspire Series",
  "FPV Drones",
  "Agriculture Drones",
  "Camera Drones"
];

const accessoryCategories = ["Batteries", "Chargers", "Drone Cameras", "Propellers", "Cleaning Kits", "Drone Parts", "Controllers", "Landing Gear"];

const fallbackProducts = [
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
].map(([name, type, category, priceMin, priceMax, stock, featured], index) => ({
  _id: `fallback-${index}`,
  name,
  type,
  category,
  priceMin,
  priceMax,
  stock,
  featured,
  availability: stock <= 3 ? "Limited parts availability" : "Parts available",
  image: [
    "https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1200&q=80",
    "https://images.unsplash.com/photo-1527977966376-1c8408f9f108?auto=format&fit=crop&w=1200&q=80"
  ][index % 3],
  description: "Supported service model with inspection, diagnostics, calibration, repair, and maintenance guidance."
}));

const fallbackServices = [
  ["Drone Repair", Wrench, "Diagnostics, motor repair, arm replacement, and crash restoration.", "Available today"],
  ["Battery Replacement", BatteryCharging, "Battery health checks, cell balancing, and safe replacement.", "Same day"],
  ["Camera Calibration", Camera, "Gimbal alignment, focus tuning, and lens inspection.", "Available today"],
  ["Firmware Updates", Cpu, "Safe firmware updates, controller sync, and app setup.", "30 min slot"],
  ["Drone Cleaning", Sparkles, "Precision body, vent, lens, and propeller cleaning.", "Walk-in"],
  ["Spare Parts Replacement", Settings, "Original-quality propellers, shells, arms, boards, and landing gear.", "On request"],
  ["Flight Testing", Radar, "Pre-delivery flight checks and post-repair stability testing.", "By booking"],
  ["Training & Demo", GraduationCap, "Beginner flight demo, safety briefing, and camera workflow guidance.", "Weekend slots"]
].map(([title, Icon, description, availability]) => ({ _id: title, title, Icon, description, availability }));

const iconMap = { Wrench, BatteryCharging, Camera, Cpu, Sparkles, Settings, Radar, GraduationCap };
const fade = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-90px" }, transition: { duration: 0.7 } };

function priceRange(item) {
  return `${INR.format(item.priceMin)} - ${INR.format(item.priceMax)}`;
}

function Toast({ toast, onClose }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div initial={{ opacity: 0, y: -18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} className="fixed right-4 top-24 z-50 rounded-xl border border-cyan-300/25 bg-slate-950/90 px-5 py-4 text-sm shadow-glow backdrop-blur">
          <button className="absolute right-2 top-2 text-slate-400" onClick={onClose} aria-label="Close notification"><X size={14} /></button>
          <strong className="block text-cyan-200">{toast.title}</strong>
          <span className="text-slate-300">{toast.message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Navbar({ theme, setTheme, lang, setLang }) {
  const [open, setOpen] = useState(false);
  const links = [
    ["Models", "drones"],
    ["Parts", "accessories"],
    ["Services", "services"],
    ["Tracking", "tracking"],
    ["Diagnostics", "compare"],
    ["Admin", "admin"]
  ];
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-slate-950/60 backdrop-blur-2xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <a href="#home" className="flex items-center gap-3 font-black tracking-tight">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950"><Radar size={22} /></span>
          <span>DJI Dronic World</span>
        </a>
        <div className="hidden items-center gap-7 text-sm text-slate-300 md:flex">
          {links.map(([label, target]) => <a key={target} href={`#${target}`} className="transition hover:text-cyan-200">{label}</a>)}
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <button className="grid h-10 w-10 place-items-center rounded-full glass" onClick={() => setLang(lang === "EN" ? "HI" : "EN")} title="Switch language"><Languages size={18} /></button>
          <button className="grid h-10 w-10 place-items-center rounded-full glass" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} title="Toggle theme">{theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}</button>
        </div>
        <button className="grid h-10 w-10 place-items-center rounded-full glass md:hidden" onClick={() => setOpen(!open)} aria-label="Open menu"><Menu /></button>
      </nav>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden border-t border-white/10 bg-slate-950/90 md:hidden">
            <div className="grid gap-2 px-4 py-4">
              {links.map(([label, target]) => <a key={target} onClick={() => setOpen(false)} href={`#${target}`} className="rounded-lg px-3 py-3 text-slate-200 hover:bg-white/10">{label}</a>)}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero() {
  return (
    <section id="home" className="relative min-h-screen overflow-hidden px-4 pt-28">
      <div className="absolute left-1/2 top-24 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full border border-cyan-300/15" />
      <div className="mx-auto grid max-w-7xl items-center gap-12 py-10 lg:grid-cols-[1.02fr_0.98fr]">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-100"><Sparkles size={16} /> Premium drone service center</span>
          <h1 className="mt-7 max-w-4xl text-5xl font-black leading-tight tracking-normal md:text-7xl">
            <span className="gradient-text">Welcome to DJI Dronic World 🚁</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">Your one-stop solution for drone repair, calibration, firmware updates, spare parts replacement, cleaning, testing, and service tracking.</p>
          <div className="mt-9 flex flex-wrap gap-4">
            <a href="#services" className="gradient-button rounded-full px-6 py-3 font-bold shadow-glow">Book Service</a>
            <a href="#drones" className="rounded-full border border-white/15 px-6 py-3 font-bold text-slate-100 transition hover:border-cyan-300/50 hover:bg-white/10">Supported Models</a>
            <a href="#contact" className="rounded-full border border-white/15 px-6 py-3 font-bold text-slate-100 transition hover:border-emerald-300/50 hover:bg-white/10">Contact</a>
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1 }} className="relative min-h-[430px]">
          <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-cyan-400/20 via-transparent to-emerald-400/20 blur-2xl" />
          <div className="glass relative overflow-hidden rounded-[1.5rem] p-5">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-300 to-emerald-300" />
            <div className="scan-line absolute left-0 top-0 h-24 w-full bg-gradient-to-b from-cyan-300/0 via-cyan-300/20 to-cyan-300/0" />
            <img className="drone-float h-[360px] w-full rounded-2xl object-cover" src="https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1400&q=85" alt="Premium drone in flight" />
            <div className="mt-5 grid grid-cols-3 gap-3 text-center text-sm">
              {["Repair Lab", "Calibration", "Live Tracking"].map((item) => <div key={item} className="rounded-xl bg-white/5 p-3 text-cyan-100">{item}</div>)}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function ProductCard({ item, onEnquire }) {
  return (
    <motion.article {...fade} className="group glass overflow-hidden rounded-2xl transition duration-300 hover:-translate-y-2 hover:border-cyan-300/50 hover:shadow-glow">
      <div className="relative aspect-[4/3] overflow-hidden">
        <img className="h-full w-full object-cover transition duration-500 group-hover:scale-110" src={assetUrl(item.image)} alt={item.name} />
        <span className="absolute left-4 top-4 rounded-full bg-slate-950/75 px-3 py-1 text-xs text-cyan-100 backdrop-blur">{item.category}</span>
      </div>
      <div className="p-5">
        <h3 className="text-xl font-bold">{item.name}</h3>
        <p className="mt-2 line-clamp-2 min-h-[3rem] text-sm leading-6 text-slate-300">{item.description}</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <strong className="text-cyan-200">{priceRange(item)}</strong>
          <span className={`rounded-full px-3 py-1 text-xs ${item.stock <= 3 ? "bg-amber-400/15 text-amber-200" : "bg-emerald-400/15 text-emerald-200"}`}>{item.availability || "In Stock"}</span>
        </div>
        <button onClick={() => onEnquire(item)} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-300/25 py-3 font-bold transition hover:bg-cyan-300/10">Book Inspection <ChevronRight size={18} /></button>
      </div>
    </motion.article>
  );
}

function Products({ products, onEnquire }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [visible, setVisible] = useState(6);

  const drones = useMemo(() => {
    return products
      .filter((p) => p.type === "drone")
      .filter((p) => category === "All" || p.category === category)
      .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => (sort === "low" ? a.priceMin - b.priceMin : sort === "high" ? b.priceMin - a.priceMin : Number(b.featured) - Number(a.featured)));
  }, [products, search, category, sort]);

  return (
    <section id="drones" className="px-4 py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow="Supported models" title="Drone models we service" copy="Search supported DJI and professional drone categories, view estimated service ranges, and book an inspection." />
        <div className="glass mb-8 grid gap-3 rounded-2xl p-3 md:grid-cols-[1fr_auto_auto]">
          <label className="flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3"><Search size={18} /><input className="w-full bg-transparent outline-none placeholder:text-slate-500" placeholder="Search drones" value={search} onChange={(e) => setSearch(e.target.value)} /></label>
          <select className="rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none" value={category} onChange={(e) => setCategory(e.target.value)}>{droneCategories.map((c) => <option key={c}>{c}</option>)}</select>
          <select className="rounded-xl border border-white/10 bg-slate-950/70 px-4 py-3 outline-none" value={sort} onChange={(e) => setSort(e.target.value)}><option value="featured">Priority</option><option value="low">Estimate: low to high</option><option value="high">Estimate: high to low</option></select>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {drones.slice(0, visible).map((item) => <ProductCard key={item._id} item={item} onEnquire={onEnquire} />)}
        </div>
        {visible < drones.length && <button className="mx-auto mt-10 block rounded-full border border-white/15 px-6 py-3 font-bold hover:bg-white/10" onClick={() => setVisible(visible + 3)}>Load more models</button>}
      </div>
    </section>
  );
}

function SectionHeading({ eyebrow, title, copy }) {
  return (
    <motion.div {...fade} className="mb-10 max-w-3xl">
      <span className="text-sm font-bold uppercase tracking-[0.28em] text-cyan-200">{eyebrow}</span>
      <h2 className="mt-3 text-3xl font-black tracking-normal md:text-5xl">{title}</h2>
      <p className="mt-4 leading-7 text-slate-300">{copy}</p>
    </motion.div>
  );
}

function Accessories({ products, onEnquire }) {
  const accessories = products.filter((p) => p.type === "accessory");
  return (
    <section id="accessories" className="px-4 py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow="Parts and accessories" title="Replacement parts and service essentials" copy="Batteries, chargers, propellers, controllers, cleaning kits, cameras, drone parts, and landing gear used for repairs and maintenance." />
        <div className="mb-6 flex gap-3 overflow-x-auto pb-2 hide-scrollbar">{accessoryCategories.map((c) => <span key={c} className="shrink-0 rounded-full border border-white/10 px-4 py-2 text-sm text-slate-300">{c}</span>)}</div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {accessories.map((item) => <ProductCard key={item._id} item={item} onEnquire={onEnquire} />)}
        </div>
      </div>
    </section>
  );
}

function Services({ services, onBook }) {
  return (
    <section id="services" className="px-4 py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow="Service center" title="Repair, calibration, maintenance, and testing" copy="A premium service workflow for diagnostics, maintenance, spare parts, firmware, camera calibration, flight testing, cleaning, and demos." />
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {services.map((service) => {
            const Icon = service.Icon || iconMap[service.icon] || Wrench;
            return (
              <motion.article {...fade} key={service._id} className="glass rounded-2xl p-5 transition hover:-translate-y-2 hover:border-emerald-300/50">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-300/15 text-emerald-200"><Icon /></div>
                <h3 className="mt-5 text-xl font-bold">{service.title}</h3>
                <p className="mt-3 min-h-[5rem] text-sm leading-6 text-slate-300">{service.description}</p>
                <span className="mt-3 inline-flex rounded-full bg-cyan-300/10 px-3 py-1 text-xs text-cyan-100">{service.availability}</span>
                <button onClick={() => onBook(service.title)} className="mt-5 w-full rounded-xl border border-white/15 py-3 font-bold hover:bg-white/10">Book Service</button>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Tracking() {
  const [id, setId] = useState("DJI2026");
  const [tracking, setTracking] = useState(null);
  const [error, setError] = useState("");
  const stages = tracking?.stages?.length ? tracking.stages : ["Ordered", "Packed", "Shipped", "Out for Delivery", "Delivered"].map((name) => ({ name, completed: false }));
  const complete = stages.filter((s) => s.completed).length;

  async function lookup(e) {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.get(`/tracking/${id}`);
      setTracking(data);
    } catch {
      setTracking({ currentStage: "Shipped", productName: "Demo shipment", stages: stages.map((s, i) => ({ ...s, completed: i <= 2 })) });
      setError("Demo mode shown. Start the SQLite backend for live tracking records.");
    }
  }

  return (
    <section id="tracking" className="px-4 py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow="Delivery tracking" title="Track every delivery stage" copy="Enter a tracking ID and watch the order move from placed to delivered." />
        <div className="glass rounded-2xl p-5 md:p-8">
          <form onSubmit={lookup} className="grid gap-3 md:grid-cols-[1fr_auto]">
            <input className="rounded-xl border border-white/10 bg-white/5 px-4 py-4 outline-none focus:border-cyan-300/50" value={id} onChange={(e) => setId(e.target.value)} placeholder="Enter tracking ID" />
            <button className="gradient-button rounded-xl px-6 py-4 font-black">Track Delivery</button>
          </form>
          {error && <p className="mt-4 text-sm text-amber-200">{error}</p>}
          <div className="mt-10">
            <div className="h-3 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-emerald-300" animate={{ width: `${Math.max(0, ((complete - 1) / 4) * 100)}%` }} /></div>
            <div className="mt-6 grid gap-4 md:grid-cols-5">
              {stages.map((stage) => <div key={stage.name} className={`rounded-xl border p-4 ${stage.completed ? "border-emerald-300/40 bg-emerald-300/10" : "border-white/10 bg-white/5"}`}><Check className={stage.completed ? "text-emerald-300" : "text-slate-500"} /><p className="mt-3 font-bold">{stage.name}</p></div>)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Compare({ products }) {
  const drones = products.filter((p) => p.type === "drone").slice(0, 4);
  return (
    <section id="compare" className="px-4 py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow="Diagnostics" title="Service estimate guide" copy="Compare common drone families by estimated service range, parts availability, and repair priority." />
        <div className="grid gap-4 md:grid-cols-4">
          {drones.map((item) => <div key={item._id} className="glass rounded-2xl p-5"><Gauge className="text-cyan-200" /><h3 className="mt-4 font-bold">{item.name}</h3><p className="mt-2 text-sm text-slate-300">{item.category}</p><p className="mt-4 text-cyan-200">{priceRange(item)}</p><p className="mt-2 text-sm text-emerald-200">Parts status: {item.availability}</p></div>)}
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  const reviews = ["Fast repair and honest pricing. My Mini was flight-ready the same evening.", "Camera calibration was clean, quick, and clearly explained.", "Tracking updates were clean, and the team helped with firmware setup."];
  return (
    <section className="px-4 py-20">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow="Reviews" title="Trusted by creators, teams, and pilots" copy="Customer feedback from repair, maintenance, calibration, and training visits." />
        <div className="grid gap-5 md:grid-cols-3">
          {reviews.map((review, index) => <motion.div {...fade} key={review} className="glass rounded-2xl p-6"><div className="text-2xl text-amber-300">★★★★★</div><p className="mt-5 leading-7 text-slate-300">{review}</p><p className="mt-5 font-bold">Customer {index + 1}</p></motion.div>)}
        </div>
      </div>
    </section>
  );
}

function EnquiryModal({ selected, onClose, setToast }) {
  const [form, setForm] = useState({ name: "", phone: "", productName: selected?.name || "", message: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => setForm((f) => ({ ...f, productName: selected?.name || "" })), [selected]);
  if (!selected) return null;

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/enquiries", form);
      setToast({ title: "Enquiry submitted", message: "Our team will contact you shortly." });
      onClose();
    } catch {
      setToast({ title: "Saved in demo mode", message: "Start the SQLite backend to store service bookings." });
      onClose();
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatePresence>
      <motion.div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/75 p-4 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <motion.form onSubmit={submit} initial={{ scale: 0.94 }} animate={{ scale: 1 }} className="glass w-full max-w-lg rounded-2xl p-6">
          <div className="mb-5 flex items-center justify-between"><h3 className="text-2xl font-black">Service Booking</h3><button type="button" onClick={onClose} aria-label="Close"><X /></button></div>
          {["name", "phone", "productName"].map((field) => <input key={field} required className="mb-3 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none" placeholder={field === "productName" ? "Drone model / service needed" : field === "phone" ? "Phone Number" : "Name"} value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} />)}
          <textarea required className="mb-4 min-h-28 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 outline-none" placeholder="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          <button disabled={loading} className="gradient-button w-full rounded-xl py-3 font-black">{loading ? "Submitting..." : "Submit Enquiry"}</button>
        </motion.form>
      </motion.div>
    </AnimatePresence>
  );
}

function Chatbot({ setToast }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{ role: "bot", text: "Hi, I can help with repair bookings, service estimates, parts availability, timings, and WhatsApp support." }]);
  const [text, setText] = useState("");

  function answer(value) {
    const lower = value.toLowerCase();
    if (lower.includes("price") || lower.includes("estimate") || lower.includes("cost")) return "Service estimates depend on damage and parts. Basic cleaning and firmware work start lower, while camera, gimbal, motor, and board repairs need inspection.";
    if (lower.includes("stock") || lower.includes("available") || lower.includes("parts")) return "Common batteries, propellers, controllers, landing gear, and cleaning parts are usually available. Rare parts may need ordering.";
    if (lower.includes("service") || lower.includes("repair")) return "Service timings are 10:00 AM to 7:00 PM. Repairs, cleaning, firmware, calibration, and demos are available.";
    if (lower.includes("contact") || lower.includes("whatsapp")) return `WhatsApp us at ${whatsapp} or email ${contactEmail} for quick service guidance.`;
    return "For repair, tracking, training, calibration, or parts replacement, share your drone model and issue. I can guide the next step.";
  }

  function send(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setMessages((m) => [...m, { role: "user", text }, { role: "bot", text: answer(text) }]);
    setText("");
  }

  return (
    <>
      <button onClick={() => setOpen(!open)} className="fixed bottom-6 right-6 z-40 grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950 shadow-glow" aria-label="Open chatbot"><Bot /></button>
      <a href={`https://wa.me/${whatsappLink}`} target="_blank" rel="noreferrer" className="fixed bottom-24 right-6 z-40 grid h-14 w-14 place-items-center rounded-full bg-emerald-500 text-white shadow-glow" aria-label="Open WhatsApp"><MessageCircle /></a>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 22 }} className="glass fixed bottom-24 right-4 z-50 w-[min(92vw,360px)] rounded-2xl p-4">
            <div className="mb-3 flex items-center justify-between"><strong>AI Drone Assistant</strong><button onClick={() => setToast({ title: "WhatsApp ready", message: `Use ${whatsapp} for live support.` })}><MessageCircle size={18} /></button></div>
            <div className="h-72 space-y-3 overflow-y-auto pr-1">{messages.map((m, i) => <p key={i} className={`rounded-xl px-3 py-2 text-sm ${m.role === "bot" ? "bg-white/10 text-slate-200" : "ml-10 bg-cyan-300/20 text-cyan-50"}`}>{m.text}</p>)}</div>
            <form onSubmit={send} className="mt-3 flex gap-2"><input value={text} onChange={(e) => setText(e.target.value)} className="min-w-0 flex-1 rounded-xl bg-white/10 px-3 py-2 outline-none" placeholder="Ask anything" /><button className="rounded-xl bg-cyan-300 px-3 font-bold text-slate-950">Send</button></form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Admin({ setToast }) {
  const [token, setToken] = useState(localStorage.getItem("dji_admin_token") || "");
  const [login, setLogin] = useState({ email: "ashwinsathishkumar846@gmail.com", password: "Admin@12345" });
  const [analytics, setAnalytics] = useState(null);
  const [enquiries, setEnquiries] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: "", type: "drone", category: "DJI Mini Series", priceMin: "", priceMax: "", stock: "", image: "", description: "" });

  async function adminLogin(e) {
    e.preventDefault();
    try {
      const { data } = await api.post("/auth/login", login);
      localStorage.setItem("dji_admin_token", data.token);
      setToken(data.token);
      setToast({ title: "Admin login successful", message: "Dashboard unlocked." });
    } catch {
      setToast({ title: "Login failed", message: "Start backend, seed admin, and check credentials." });
    }
  }

  async function loadAdmin() {
    if (!token) return;
    try {
      const [a, e, p] = await Promise.all([api.get("/analytics"), api.get("/enquiries"), api.get("/products?limit=100")]);
      setAnalytics(a.data);
      setEnquiries(e.data);
      setProducts(p.data.items);
    } catch {
      setAnalytics({ products: 15, drones: 7, accessories: 8, services: 8, enquiries: 0, tracking: 1, lowStock: 4 });
      setProducts(fallbackProducts);
    }
  }

  useEffect(() => { loadAdmin(); }, [token]);

  async function saveProduct(e) {
    e.preventDefault();
    const body = new FormData();
    Object.entries(form).forEach(([key, value]) => body.append(key, value));
    const file = e.currentTarget.imageFile.files[0];
    if (file) body.set("image", file);
    try {
      await api.post("/products", body);
      setToast({ title: "Service item added", message: "Service inventory updated." });
      setForm({ ...form, name: "", priceMin: "", priceMax: "", stock: "", image: "", description: "" });
      loadAdmin();
    } catch {
      setToast({ title: "Service item not saved", message: "Check backend connection and admin token." });
    }
  }

  async function removeProduct(id) {
    try {
      await api.delete(`/products/${id}`);
      setToast({ title: "Service item deleted", message: "Inventory item removed." });
      loadAdmin();
    } catch {
      setToast({ title: "Delete unavailable", message: "Live backend required for admin writes." });
    }
  }

  return (
    <section id="admin" className="px-4 py-24">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow="Admin panel" title="Secure service command center" copy="Manage supported models, parts status, service entries, bookings, tracking, and analytics from a premium dashboard." />
        {!token ? (
          <form onSubmit={adminLogin} className="glass max-w-md rounded-2xl p-6">
            <Lock className="mb-4 text-cyan-200" />
            <input className="mb-3 w-full rounded-xl bg-white/10 px-4 py-3 outline-none" value={login.email} onChange={(e) => setLogin({ ...login, email: e.target.value })} />
            <input type="password" className="mb-4 w-full rounded-xl bg-white/10 px-4 py-3 outline-none" value={login.password} onChange={(e) => setLogin({ ...login, password: e.target.value })} />
            <button className="gradient-button w-full rounded-xl py-3 font-black">Admin Login</button>
          </form>
        ) : (
          <div className="grid gap-6">
            <div className="grid gap-4 md:grid-cols-4">
              {Object.entries(analytics || {}).slice(0, 8).map(([k, v]) => <div key={k} className="glass rounded-2xl p-5"><p className="text-sm capitalize text-slate-400">{k}</p><strong className="mt-2 block text-3xl">{v}</strong></div>)}
            </div>
            <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
              <form onSubmit={saveProduct} className="glass rounded-2xl p-5">
                <h3 className="mb-4 text-xl font-bold">Add Service Item</h3>
                <div className="grid gap-3">
                  <input required className="rounded-xl bg-white/10 px-4 py-3 outline-none" placeholder="Drone model or part name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  <div className="grid gap-3 md:grid-cols-2"><select className="rounded-xl bg-slate-950/70 px-4 py-3" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}><option value="drone">Drone</option><option value="accessory">Accessory</option></select><input required className="rounded-xl bg-white/10 px-4 py-3 outline-none" placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
                  <div className="grid gap-3 md:grid-cols-3"><input required type="number" className="rounded-xl bg-white/10 px-4 py-3 outline-none" placeholder="Min price" value={form.priceMin} onChange={(e) => setForm({ ...form, priceMin: e.target.value })} /><input required type="number" className="rounded-xl bg-white/10 px-4 py-3 outline-none" placeholder="Max price" value={form.priceMax} onChange={(e) => setForm({ ...form, priceMax: e.target.value })} /><input required type="number" className="rounded-xl bg-white/10 px-4 py-3 outline-none" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></div>
                  <input className="rounded-xl bg-white/10 px-4 py-3 outline-none" placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-white/20 px-4 py-3 text-slate-300"><Upload size={18} /> Upload image <input name="imageFile" type="file" accept="image/*" className="hidden" /></label>
                  <textarea className="rounded-xl bg-white/10 px-4 py-3 outline-none" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                  <button className="gradient-button rounded-xl py-3 font-black">Save Service Item</button>
                </div>
              </form>
              <div className="glass rounded-2xl p-5">
                <h3 className="mb-4 text-xl font-bold">Inventory</h3>
                <div className="max-h-[480px] space-y-3 overflow-y-auto pr-1">
                  {products.map((p) => <div key={p._id} className="flex items-center justify-between gap-3 rounded-xl bg-white/5 p-3"><div><strong>{p.name}</strong><p className="text-sm text-slate-400">{p.category} · Stock {p.stock}</p></div><button onClick={() => removeProduct(p._id)} className="grid h-10 w-10 place-items-center rounded-lg bg-rose-400/10 text-rose-200"><Trash2 size={18} /></button></div>)}
                </div>
              </div>
            </div>
            <div className="glass rounded-2xl p-5">
              <h3 className="mb-4 text-xl font-bold">Enquiries</h3>
              <div className="grid gap-3 md:grid-cols-2">{enquiries.map((e) => <div key={e._id} className="rounded-xl bg-white/5 p-4"><strong>{e.name}</strong><p className="text-sm text-slate-300">{e.phone} · {e.productName}</p><p className="mt-2 text-sm text-slate-400">{e.message}</p></div>)}</div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer id="contact" className="border-t border-white/10 px-4 py-10">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-sm text-slate-400 md:flex-row">
        <p><strong className="text-slate-100">DJI Dronic World</strong> · Professional drone service center</p>
        <p>Open 10:00 AM - 7:00 PM · WhatsApp {whatsapp} · {contactEmail}</p>
      </div>
    </footer>
  );
}

export default function App() {
  const [theme, setTheme] = useState("dark");
  const [lang, setLang] = useState("EN");
  const [products, setProducts] = useState(fallbackProducts);
  const [services, setServices] = useState(fallbackServices);
  const [selected, setSelected] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    document.documentElement.classList.toggle("light", theme === "light");
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    Promise.all([api.get("/products?limit=100"), api.get("/services")])
      .then(([p, s]) => {
        setProducts(p.data.items.length ? p.data.items : fallbackProducts);
        setServices(s.data.length ? s.data : fallbackServices);
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <Navbar theme={theme} setTheme={setTheme} lang={lang} setLang={setLang} />
      <main>
        <Hero />
        <Products products={products} onEnquire={setSelected} />
        <Accessories products={products} onEnquire={setSelected} />
        <Services services={services} onBook={(name) => setSelected({ name })} />
        <Tracking />
        <Compare products={products} />
        <Testimonials />
        <Admin setToast={setToast} />
      </main>
      <Footer />
      <Chatbot setToast={setToast} />
      <EnquiryModal selected={selected} onClose={() => setSelected(null)} setToast={setToast} />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );
}
