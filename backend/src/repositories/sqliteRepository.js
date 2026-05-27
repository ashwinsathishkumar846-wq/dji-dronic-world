import bcrypt from "bcryptjs";
import { getDB } from "../config/db.js";

const now = () => new Date().toISOString();
const toBoolInt = (value) => (value === true || value === "true" || value === 1 || value === "1" ? 1 : 0);

function productFromRow(row) {
  if (!row) return null;
  return {
    _id: String(row.id),
    id: row.id,
    name: row.name,
    type: row.type,
    category: row.category,
    priceMin: row.price_min,
    priceMax: row.price_max,
    stock: row.stock,
    availability: row.availability,
    image: row.image,
    description: row.description,
    featured: Boolean(row.featured),
    specs: JSON.parse(row.specs || "[]"),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function serviceFromRow(row) {
  if (!row) return null;
  return {
    _id: String(row.id),
    id: row.id,
    title: row.title,
    icon: row.icon,
    description: row.description,
    availability: row.availability,
    image: row.image,
    active: Boolean(row.active),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function enquiryFromRow(row) {
  if (!row) return null;
  return {
    _id: String(row.id),
    id: row.id,
    name: row.name,
    phone: row.phone,
    productName: row.product_name,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function trackingFromRow(row) {
  if (!row) return null;
  return {
    _id: String(row.id),
    id: row.id,
    trackingId: row.tracking_id,
    customerName: row.customer_name,
    productName: row.product_name,
    currentStage: row.current_stage,
    stages: JSON.parse(row.stages || "[]"),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function userFromRow(row) {
  if (!row) return null;
  return {
    _id: String(row.id),
    id: row.id,
    name: row.name,
    email: row.email,
    password: row.password,
    role: row.role,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export const productsRepo = {
  list({ search = "", category = "", type = "", sort = "featured", page = 1, limit = 9 }) {
    const where = [];
    const params = {};
    if (category) {
      where.push("p.category = @category");
      params.category = category;
    }
    if (type) {
      where.push("p.type = @type");
      params.type = type;
    }
    if (search) {
      where.push("p.id IN (SELECT rowid FROM products_fts WHERE products_fts MATCH @search)");
      params.search = search
        .replace(/[^a-z0-9\s-]/gi, " ")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((term) => `${term}*`)
        .join(" OR ");
    }

    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const orderSql =
      sort === "low"
        ? "ORDER BY p.price_min ASC"
        : sort === "high"
          ? "ORDER BY p.price_min DESC"
          : sort === "newest"
            ? "ORDER BY p.created_at DESC"
            : "ORDER BY p.featured DESC, p.created_at DESC";

    const pageNumber = Math.max(1, Number(page));
    const pageSize = Math.max(1, Math.min(100, Number(limit)));
    const offset = (pageNumber - 1) * pageSize;
    const db = getDB();
    const total = db.prepare(`SELECT COUNT(*) AS count FROM products p ${whereSql}`).get(params).count;
    const rows = db.prepare(`SELECT p.* FROM products p ${whereSql} ${orderSql} LIMIT @limit OFFSET @offset`).all({
      ...params,
      limit: pageSize,
      offset
    });

    return { items: rows.map(productFromRow), total, page: pageNumber, pages: Math.ceil(total / pageSize) || 1 };
  },
  create(input) {
    const db = getDB();
    const result = db
      .prepare(
        `INSERT INTO products (name, type, category, price_min, price_max, stock, availability, image, description, featured, specs, updated_at)
         VALUES (@name, @type, @category, @priceMin, @priceMax, @stock, @availability, @image, @description, @featured, @specs, @updatedAt)`
      )
      .run({
        name: input.name,
        type: input.type,
        category: input.category,
        priceMin: Number(input.priceMin),
        priceMax: Number(input.priceMax),
        stock: Number(input.stock || 0),
        availability: input.availability || (Number(input.stock || 0) <= 3 ? `Only ${input.stock || 0} left` : "In Stock"),
        image: input.image || "",
        description: input.description || "",
        featured: toBoolInt(input.featured),
        specs: JSON.stringify(input.specs || []),
        updatedAt: now()
      });
    return this.findById(result.lastInsertRowid);
  },
  findById(id) {
    return productFromRow(getDB().prepare("SELECT * FROM products WHERE id = ?").get(id));
  },
  update(id, input) {
    const existing = this.findById(id);
    if (!existing) return null;
    getDB()
      .prepare(
        `UPDATE products SET name=@name, type=@type, category=@category, price_min=@priceMin, price_max=@priceMax,
         stock=@stock, availability=@availability, image=@image, description=@description, featured=@featured, specs=@specs,
         updated_at=@updatedAt WHERE id=@id`
      )
      .run({
        id,
        name: input.name,
        type: input.type,
        category: input.category,
        priceMin: Number(input.priceMin),
        priceMax: Number(input.priceMax),
        stock: Number(input.stock || 0),
        availability: input.availability || (Number(input.stock || 0) <= 3 ? `Only ${input.stock || 0} left` : "In Stock"),
        image: input.image || existing.image || "",
        description: input.description || "",
        featured: toBoolInt(input.featured),
        specs: JSON.stringify(input.specs || existing.specs || []),
        updatedAt: now()
      });
    return this.findById(id);
  },
  delete(id) {
    const existing = this.findById(id);
    if (!existing) return null;
    getDB().prepare("DELETE FROM products WHERE id = ?").run(id);
    return existing;
  },
  count(where = "") {
    return getDB().prepare(`SELECT COUNT(*) AS count FROM products ${where}`).get().count;
  }
};

export const servicesRepo = {
  list() {
    return getDB().prepare("SELECT * FROM services WHERE active = 1 ORDER BY created_at DESC").all().map(serviceFromRow);
  },
  create(input) {
    const result = getDB()
      .prepare(
        `INSERT INTO services (title, icon, description, availability, image, active, updated_at)
         VALUES (@title, @icon, @description, @availability, @image, @active, @updatedAt)`
      )
      .run({
        title: input.title,
        icon: input.icon || "Wrench",
        description: input.description,
        availability: input.availability || "Available today",
        image: input.image || "",
        active: input.active === false ? 0 : 1,
        updatedAt: now()
      });
    return this.findById(result.lastInsertRowid);
  },
  findById(id) {
    return serviceFromRow(getDB().prepare("SELECT * FROM services WHERE id = ?").get(id));
  },
  update(id, input) {
    const existing = this.findById(id);
    if (!existing) return null;
    getDB()
      .prepare(
        `UPDATE services SET title=@title, icon=@icon, description=@description, availability=@availability,
         image=@image, active=@active, updated_at=@updatedAt WHERE id=@id`
      )
      .run({
        id,
        title: input.title,
        icon: input.icon || existing.icon,
        description: input.description,
        availability: input.availability || existing.availability,
        image: input.image || existing.image,
        active: input.active === false ? 0 : 1,
        updatedAt: now()
      });
    return this.findById(id);
  },
  disable(id) {
    getDB().prepare("UPDATE services SET active = 0, updated_at = ? WHERE id = ?").run(now(), id);
  },
  countActive() {
    return getDB().prepare("SELECT COUNT(*) AS count FROM services WHERE active = 1").get().count;
  }
};

export const enquiriesRepo = {
  create(input) {
    const result = getDB()
      .prepare(
        `INSERT INTO enquiries (name, phone, product_name, message, status, updated_at)
         VALUES (@name, @phone, @productName, @message, 'new', @updatedAt)`
      )
      .run({ ...input, updatedAt: now() });
    return this.findById(result.lastInsertRowid);
  },
  list() {
    return getDB().prepare("SELECT * FROM enquiries ORDER BY created_at DESC").all().map(enquiryFromRow);
  },
  findById(id) {
    return enquiryFromRow(getDB().prepare("SELECT * FROM enquiries WHERE id = ?").get(id));
  },
  updateStatus(id, status) {
    getDB().prepare("UPDATE enquiries SET status = ?, updated_at = ? WHERE id = ?").run(status, now(), id);
    return this.findById(id);
  },
  count() {
    return getDB().prepare("SELECT COUNT(*) AS count FROM enquiries").get().count;
  }
};

export const trackingRepo = {
  findByTrackingId(trackingId) {
    return trackingFromRow(getDB().prepare("SELECT * FROM tracking WHERE tracking_id = ?").get(trackingId.toUpperCase()));
  },
  list() {
    return getDB().prepare("SELECT * FROM tracking ORDER BY updated_at DESC").all().map(trackingFromRow);
  },
  upsert(input) {
    const trackingId = input.trackingId.toUpperCase();
    const existing = this.findByTrackingId(trackingId);
    if (existing) {
      getDB()
        .prepare(
          `UPDATE tracking SET customer_name=@customerName, product_name=@productName, current_stage=@currentStage,
           stages=@stages, updated_at=@updatedAt WHERE tracking_id=@trackingId`
        )
        .run({
          trackingId,
          customerName: input.customerName || "",
          productName: input.productName || "",
          currentStage: input.currentStage,
          stages: JSON.stringify(input.stages || []),
          updatedAt: now()
        });
      return this.findByTrackingId(trackingId);
    }
    getDB()
      .prepare(
        `INSERT INTO tracking (tracking_id, customer_name, product_name, current_stage, stages, updated_at)
         VALUES (@trackingId, @customerName, @productName, @currentStage, @stages, @updatedAt)`
      )
      .run({
        trackingId,
        customerName: input.customerName || "",
        productName: input.productName || "",
        currentStage: input.currentStage,
        stages: JSON.stringify(input.stages || []),
        updatedAt: now()
      });
    return this.findByTrackingId(trackingId);
  },
  count() {
    return getDB().prepare("SELECT COUNT(*) AS count FROM tracking").get().count;
  }
};

export const usersRepo = {
  async create(input) {
    const password = await bcrypt.hash(input.password, 12);
    const result = getDB()
      .prepare("INSERT INTO users (name, email, password, role, updated_at) VALUES (?, ?, ?, ?, ?)")
      .run(input.name, input.email.toLowerCase(), password, input.role || "admin", now());
    return this.findById(result.lastInsertRowid);
  },
  findByEmail(email) {
    return userFromRow(getDB().prepare("SELECT * FROM users WHERE email = ?").get(email.toLowerCase()));
  },
  findById(id) {
    return userFromRow(getDB().prepare("SELECT * FROM users WHERE id = ?").get(id));
  },
  deleteByEmail(email) {
    getDB().prepare("DELETE FROM users WHERE email = ?").run(email.toLowerCase());
  },
  comparePassword(user, candidate) {
    return bcrypt.compare(candidate, user.password);
  }
};

export const categoriesRepo = {
  clear() {
    getDB().prepare("DELETE FROM categories").run();
  },
  insertMany(categories) {
    const stmt = getDB().prepare("INSERT INTO categories (name, slug, description, updated_at) VALUES (?, ?, ?, ?)");
    const tx = getDB().transaction((items) => {
      for (const item of items) stmt.run(item.name, item.slug, item.description || "", now());
    });
    tx(categories);
  }
};

export function clearBusinessData() {
  const db = getDB();
  db.exec("DELETE FROM categories; DELETE FROM products; DELETE FROM services; DELETE FROM enquiries; DELETE FROM tracking;");
}
