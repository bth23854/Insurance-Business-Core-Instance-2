import {
  pgTable, serial, varchar, text, integer, boolean,
  timestamp, decimal, pgEnum,
} from "drizzle-orm/pg-core";

export const roleEnum = pgEnum("user_role", [
  "admin", "client", "bloggueur", "journaliste",
  "ecole", "compagnie", "professionnel",
]);

// 1. users
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: roleEnum("role").default("client").notNull(),
  firstName: varchar("first_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  phone: varchar("phone", { length: 30 }),
  avatar: varchar("avatar", { length: 500 }),
  verified: boolean("verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 2. brokers
export const brokers = pgTable("brokers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  licenseNumber: varchar("license_number", { length: 100 }),
  companyName: varchar("company_name", { length: 200 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  verified: boolean("verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// 3. companies
export const companies = pgTable("companies", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  name: varchar("name", { length: 200 }).notNull(),
  registrationNumber: varchar("registration_number", { length: 100 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  logo: varchar("logo", { length: 500 }),
  verified: boolean("verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// 4. insurance_products
export const insuranceProducts = pgTable("insurance_products", {
  id: serial("id").primaryKey(),
  companyId: integer("company_id").references(() => companies.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 200 }).notNull(),
  type: varchar("type", { length: 100 }),
  description: text("description"),
  coverage: text("coverage"),
  priceMonthly: decimal("price_monthly", { precision: 12, scale: 2 }),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// 5. formations
export const formations = pgTable("formations", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 300 }).notNull(),
  description: text("description"),
  instructorId: integer("instructor_id").references(() => users.id),
  category: varchar("category", { length: 100 }),
  price: decimal("price", { precision: 12, scale: 2 }),
  duration: varchar("duration", { length: 50 }),
  level: varchar("level", { length: 50 }),
  imageUrl: varchar("image_url", { length: 500 }),
  published: boolean("published").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// 6. podcasts
export const podcasts = pgTable("podcasts", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 300 }).notNull(),
  description: text("description"),
  authorId: integer("author_id").references(() => users.id),
  audioUrl: varchar("audio_url", { length: 500 }),
  coverUrl: varchar("cover_url", { length: 500 }),
  durationSec: integer("duration_sec"),
  category: varchar("category", { length: 100 }),
  published: boolean("published").default(true),
  publishedAt: timestamp("published_at").defaultNow(),
});

// 7. blog_posts
export const blogPosts = pgTable("blog_posts", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 300 }).notNull(),
  content: text("content"),
  excerpt: text("excerpt"),
  authorId: integer("author_id").references(() => users.id),
  category: varchar("category", { length: 100 }),
  tags: text("tags"),
  imageUrl: varchar("image_url", { length: 500 }),
  published: boolean("published").default(false),
  views: integer("views").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 8. forums
export const forums = pgTable("forums", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 300 }).notNull(),
  description: text("description"),
  creatorId: integer("creator_id").references(() => users.id),
  category: varchar("category", { length: 100 }),
  pinned: boolean("pinned").default(false),
  closed: boolean("closed").default(false),
  postsCount: integer("posts_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// 9. forum_posts
export const forumPosts = pgTable("forum_posts", {
  id: serial("id").primaryKey(),
  forumId: integer("forum_id").references(() => forums.id, { onDelete: "cascade" }).notNull(),
  authorId: integer("author_id").references(() => users.id),
  content: text("content").notNull(),
  parentId: integer("parent_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// 10. chat_rooms
export const chatRooms = pgTable("chat_rooms", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  type: varchar("type", { length: 50 }).default("public"),
  createdAt: timestamp("created_at").defaultNow(),
});

// 11. chat_messages
export const chatMessages = pgTable("chat_messages", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").references(() => chatRooms.id, { onDelete: "cascade" }).notNull(),
  senderId: integer("sender_id").references(() => users.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// 12. promotions
export const promotions = pgTable("promotions", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 300 }).notNull(),
  description: text("description"),
  companyId: integer("company_id").references(() => companies.id),
  discountPercent: integer("discount_percent"),
  validFrom: timestamp("valid_from"),
  validUntil: timestamp("valid_until"),
  imageUrl: varchar("image_url", { length: 500 }),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// 13. notifications
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  title: varchar("title", { length: 300 }).notNull(),
  message: text("message"),
  type: varchar("type", { length: 50 }).default("info"),
  read: boolean("read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// 14. newsletters
export const newsletters = pgTable("newsletters", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 300 }).notNull(),
  content: text("content"),
  authorId: integer("author_id").references(() => users.id),
  published: boolean("published").default(false),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// 15. newsletter_subscriptions
export const newsletterSubscriptions = pgTable("newsletter_subscriptions", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).unique().notNull(),
  userId: integer("user_id").references(() => users.id),
  subscribedAt: timestamp("subscribed_at").defaultNow(),
  active: boolean("active").default(true),
});

// 16. user_documents
export const userDocuments = pgTable("user_documents", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  docType: varchar("doc_type", { length: 100 }).notNull(),
  fileUrl: varchar("file_url", { length: 500 }).notNull(),
  verified: boolean("verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});


// 18. subscriptions (souscriptions assurance)
export const subscriptions = pgTable("subscriptions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  productId: integer("product_id").references(() => insuranceProducts.id, { onDelete: "cascade" }).notNull(),
  status: varchar("status", { length: 50 }).default("pending").notNull(), // pending | active | cancelled | rejected
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  monthlyPremium: decimal("monthly_premium", { precision: 12, scale: 2 }),
  // personal info collected during form
  firstName: varchar("first_name", { length: 100 }),
  lastName: varchar("last_name", { length: 100 }),
  phone: varchar("phone", { length: 30 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  idNumber: varchar("id_number", { length: 100 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});
