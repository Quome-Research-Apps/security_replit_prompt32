import { 
  memberships, 
  memberProfiles, 
  content, 
  jobs, 
  events, 
  eventRegistrations,
  type Membership,
  type InsertMembership,
  type MemberProfile,
  type InsertMemberProfile,
  type Content,
  type InsertContent,
  type Job,
  type InsertJob,
  type Event,
  type InsertEvent,
  type EventRegistration,
  type InsertEventRegistration,
} from "@shared/schema";
import { users, type User } from "@shared/models/auth";
import { db } from "./db";
import { eq, and, desc, asc, gte, lte } from "drizzle-orm";

export interface IStorage {
  getMembership(userId: string): Promise<Membership | undefined>;
  createMembership(data: InsertMembership): Promise<Membership>;
  updateMembership(id: string, data: Partial<InsertMembership>): Promise<Membership | undefined>;
  
  getProfile(userId: string): Promise<MemberProfile | undefined>;
  createProfile(data: InsertMemberProfile): Promise<MemberProfile>;
  updateProfile(userId: string, data: Partial<InsertMemberProfile>): Promise<MemberProfile | undefined>;
  
  getAllContent(): Promise<Content[]>;
  getContent(id: string): Promise<Content | undefined>;
  createContent(data: InsertContent): Promise<Content>;
  
  getAllJobs(activeOnly?: boolean): Promise<Job[]>;
  getJob(id: string): Promise<Job | undefined>;
  createJob(data: InsertJob): Promise<Job>;
  
  getAllEvents(): Promise<Event[]>;
  getEvent(id: string): Promise<Event | undefined>;
  createEvent(data: InsertEvent): Promise<Event>;
  
  getEventRegistrations(userId: string): Promise<EventRegistration[]>;
  registerForEvent(data: InsertEventRegistration): Promise<EventRegistration>;
  unregisterFromEvent(eventId: string, userId: string): Promise<void>;
  
  getDirectoryMembers(): Promise<{ user: User; profile: MemberProfile | null; membership: Membership | null }[]>;
}

export class DatabaseStorage implements IStorage {
  async getMembership(userId: string): Promise<Membership | undefined> {
    const [membership] = await db
      .select()
      .from(memberships)
      .where(eq(memberships.userId, userId));
    return membership || undefined;
  }

  async createMembership(data: InsertMembership): Promise<Membership> {
    const [membership] = await db
      .insert(memberships)
      .values(data)
      .returning();
    return membership;
  }

  async updateMembership(id: string, data: Partial<InsertMembership>): Promise<Membership | undefined> {
    const [membership] = await db
      .update(memberships)
      .set(data)
      .where(eq(memberships.id, id))
      .returning();
    return membership || undefined;
  }

  async getProfile(userId: string): Promise<MemberProfile | undefined> {
    const [profile] = await db
      .select()
      .from(memberProfiles)
      .where(eq(memberProfiles.userId, userId));
    return profile || undefined;
  }

  async createProfile(data: InsertMemberProfile): Promise<MemberProfile> {
    const [profile] = await db
      .insert(memberProfiles)
      .values(data)
      .returning();
    return profile;
  }

  async updateProfile(userId: string, data: Partial<InsertMemberProfile>): Promise<MemberProfile | undefined> {
    const existing = await this.getProfile(userId);
    if (!existing) {
      const [profile] = await db
        .insert(memberProfiles)
        .values({ ...data, userId })
        .returning();
      return profile;
    }
    const [profile] = await db
      .update(memberProfiles)
      .set(data)
      .where(eq(memberProfiles.userId, userId))
      .returning();
    return profile || undefined;
  }

  async getAllContent(): Promise<Content[]> {
    return db
      .select()
      .from(content)
      .orderBy(desc(content.publishedAt));
  }

  async getContent(id: string): Promise<Content | undefined> {
    const [item] = await db
      .select()
      .from(content)
      .where(eq(content.id, id));
    return item || undefined;
  }

  async createContent(data: InsertContent): Promise<Content> {
    const [item] = await db
      .insert(content)
      .values(data)
      .returning();
    return item;
  }

  async getAllJobs(activeOnly = true): Promise<Job[]> {
    if (activeOnly) {
      return db
        .select()
        .from(jobs)
        .where(eq(jobs.active, true))
        .orderBy(desc(jobs.postedAt));
    }
    return db
      .select()
      .from(jobs)
      .orderBy(desc(jobs.postedAt));
  }

  async getJob(id: string): Promise<Job | undefined> {
    const [job] = await db
      .select()
      .from(jobs)
      .where(eq(jobs.id, id));
    return job || undefined;
  }

  async createJob(data: InsertJob): Promise<Job> {
    const [job] = await db
      .insert(jobs)
      .values(data)
      .returning();
    return job;
  }

  async getAllEvents(): Promise<Event[]> {
    return db
      .select()
      .from(events)
      .orderBy(asc(events.startTime));
  }

  async getEvent(id: string): Promise<Event | undefined> {
    const [event] = await db
      .select()
      .from(events)
      .where(eq(events.id, id));
    return event || undefined;
  }

  async createEvent(data: InsertEvent): Promise<Event> {
    const [event] = await db
      .insert(events)
      .values(data)
      .returning();
    return event;
  }

  async getEventRegistrations(userId: string): Promise<EventRegistration[]> {
    return db
      .select()
      .from(eventRegistrations)
      .where(eq(eventRegistrations.userId, userId));
  }

  async registerForEvent(data: InsertEventRegistration): Promise<EventRegistration> {
    const [registration] = await db
      .insert(eventRegistrations)
      .values(data)
      .returning();
    return registration;
  }

  async unregisterFromEvent(eventId: string, userId: string): Promise<void> {
    await db
      .delete(eventRegistrations)
      .where(
        and(
          eq(eventRegistrations.eventId, eventId),
          eq(eventRegistrations.userId, userId)
        )
      );
  }

  async getDirectoryMembers(): Promise<{ user: User; profile: MemberProfile | null; membership: Membership | null }[]> {
    const allUsers = await db.select().from(users);
    const results: { user: User; profile: MemberProfile | null; membership: Membership | null }[] = [];

    for (const user of allUsers) {
      const [profile] = await db
        .select()
        .from(memberProfiles)
        .where(eq(memberProfiles.userId, user.id));
      
      const [membership] = await db
        .select()
        .from(memberships)
        .where(eq(memberships.userId, user.id));

      results.push({
        user,
        profile: profile || null,
        membership: membership || null,
      });
    }

    return results;
  }
}

export const storage = new DatabaseStorage();
