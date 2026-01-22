import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";

export const membershipTierEnum = pgEnum("membership_tier", ["student", "professional", "executive"]);
export const contentTypeEnum = pgEnum("content_type", ["article", "video", "webinar"]);
export const jobTypeEnum = pgEnum("job_type", ["full_time", "part_time", "contract", "remote"]);
export const eventStatusEnum = pgEnum("event_status", ["upcoming", "live", "completed", "cancelled"]);

export const memberships = pgTable("memberships", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  tier: membershipTierEnum("tier").notNull().default("student"),
  status: text("status").notNull().default("active"),
  startDate: timestamp("start_date").notNull().defaultNow(),
  endDate: timestamp("end_date").notNull(),
  autoRenew: boolean("auto_renew").default(true),
});

export const memberProfiles = pgTable("member_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  title: text("title"),
  company: text("company"),
  bio: text("bio"),
  location: text("location"),
  linkedinUrl: text("linkedin_url"),
  websiteUrl: text("website_url"),
  isPublic: boolean("is_public").default(true),
  skills: text("skills").array(),
});

export const content = pgTable("content", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  body: text("body"),
  type: contentTypeEnum("type").notNull(),
  minimumTier: membershipTierEnum("minimum_tier").notNull().default("student"),
  thumbnailUrl: text("thumbnail_url"),
  videoUrl: text("video_url"),
  duration: integer("duration"),
  authorId: varchar("author_id"),
  publishedAt: timestamp("published_at").defaultNow(),
  featured: boolean("featured").default(false),
});

export const jobs = pgTable("jobs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  company: text("company").notNull(),
  location: text("location").notNull(),
  type: jobTypeEnum("type").notNull(),
  description: text("description").notNull(),
  requirements: text("requirements"),
  salary: text("salary"),
  applicationUrl: text("application_url"),
  postedById: varchar("posted_by_id").notNull(),
  postedAt: timestamp("posted_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
  active: boolean("active").default(true),
});

export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  location: text("location"),
  isVirtual: boolean("is_virtual").default(false),
  meetingUrl: text("meeting_url"),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  minimumTier: membershipTierEnum("minimum_tier").notNull().default("student"),
  capacity: integer("capacity"),
  status: eventStatusEnum("status").notNull().default("upcoming"),
  thumbnailUrl: text("thumbnail_url"),
});

export const eventRegistrations = pgTable("event_registrations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventId: varchar("event_id").notNull(),
  userId: varchar("user_id").notNull(),
  registeredAt: timestamp("registered_at").defaultNow(),
  attended: boolean("attended").default(false),
});

export const membershipRelations = relations(memberships, ({ one }) => ({
  profile: one(memberProfiles, {
    fields: [memberships.userId],
    references: [memberProfiles.userId],
  }),
}));

export const eventRegistrationRelations = relations(eventRegistrations, ({ one }) => ({
  event: one(events, {
    fields: [eventRegistrations.eventId],
    references: [events.id],
  }),
}));

export const insertMembershipSchema = createInsertSchema(memberships).omit({ id: true });
export const insertMemberProfileSchema = createInsertSchema(memberProfiles).omit({ id: true });
export const insertContentSchema = createInsertSchema(content).omit({ id: true });
export const insertJobSchema = createInsertSchema(jobs).omit({ id: true, postedAt: true });
export const insertEventSchema = createInsertSchema(events).omit({ id: true });
export const insertEventRegistrationSchema = createInsertSchema(eventRegistrations).omit({ id: true, registeredAt: true });

export type Membership = typeof memberships.$inferSelect;
export type InsertMembership = z.infer<typeof insertMembershipSchema>;
export type MemberProfile = typeof memberProfiles.$inferSelect;
export type InsertMemberProfile = z.infer<typeof insertMemberProfileSchema>;
export type Content = typeof content.$inferSelect;
export type InsertContent = z.infer<typeof insertContentSchema>;
export type Job = typeof jobs.$inferSelect;
export type InsertJob = z.infer<typeof insertJobSchema>;
export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type EventRegistration = typeof eventRegistrations.$inferSelect;
export type InsertEventRegistration = z.infer<typeof insertEventRegistrationSchema>;

export const MEMBERSHIP_TIERS = {
  student: { name: "Student", price: 50, level: 1 },
  professional: { name: "Professional", price: 200, level: 2 },
  executive: { name: "Executive", price: 500, level: 3 },
} as const;

export type MembershipTier = keyof typeof MEMBERSHIP_TIERS;
