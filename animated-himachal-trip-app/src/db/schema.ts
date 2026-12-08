import { boolean, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

// Trip memories: each row is a photo link (Google Drive / Apple iCloud / direct image URL)
export const memories = pgTable("memories", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  spot: text("spot").notNull(),
  note: text("note"),
  link: text("link").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// One row per payment proof. fileName = "<Name>_<NN>.<ext>", proof stored as base64 in the DB.
// The one-time code is shown once; it unlocks the plan only once.
export const accessCodes = pgTable("access_codes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  fileBase: text("file_base").notNull().unique(), // e.g. Pratik_27
  fileName: text("file_name").notNull(), // e.g. Pratik_27.jpg
  mime: text("mime").notNull(),
  proofData: text("proof_data").notNull(), // base64
  code: text("code").notNull().unique(),
  used: boolean("used").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// The travellers. faceId = file name inside public/photos (e.g. "pratik.jpg").
export const travelers = pgTable("travelers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  faceId: text("face_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const MAX_TRAVELERS = 8;
