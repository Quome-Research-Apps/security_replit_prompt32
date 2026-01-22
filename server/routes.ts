import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { 
  MEMBERSHIP_TIERS, 
  type MembershipTier,
  insertJobSchema,
  insertMemberProfileSchema,
} from "@shared/schema";
import { addYears } from "date-fns";
import { z } from "zod";

const subscribeSchema = z.object({
  tier: z.enum(["student", "professional", "executive"]),
});

const profileUpdateSchema = z.object({
  title: z.string().max(100).optional().nullable(),
  company: z.string().max(100).optional().nullable(),
  bio: z.string().max(500).optional().nullable(),
  location: z.string().max(100).optional().nullable(),
  linkedinUrl: z.string().url().optional().nullable().or(z.literal("")),
  websiteUrl: z.string().url().optional().nullable().or(z.literal("")),
  isPublic: z.boolean().optional(),
  skills: z.array(z.string()).optional(),
});

const createJobSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  company: z.string().min(1, "Company is required").max(200),
  location: z.string().min(1, "Location is required").max(200),
  type: z.enum(["full_time", "part_time", "contract", "remote"]),
  description: z.string().min(10, "Description must be at least 10 characters").max(5000),
  requirements: z.string().max(5000).optional().nullable(),
  salary: z.string().max(100).optional().nullable(),
  applicationUrl: z.string().url().optional().nullable().or(z.literal("")),
});

function getUserTierLevel(membership: { tier: MembershipTier } | null | undefined): number {
  if (!membership) return 0;
  return MEMBERSHIP_TIERS[membership.tier].level;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  app.get("/api/membership", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const membership = await storage.getMembership(userId);
      res.json(membership || null);
    } catch (error) {
      console.error("Error fetching membership:", error);
      res.status(500).json({ message: "Failed to fetch membership" });
    }
  });

  app.post("/api/membership/subscribe", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const validation = subscribeSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid request", errors: validation.error.errors });
      }
      
      const { tier } = validation.data;

      const existing = await storage.getMembership(userId);
      
      if (existing) {
        const updated = await storage.updateMembership(existing.id, {
          tier,
          status: "active",
          endDate: addYears(new Date(), 1),
        });
        return res.json(updated);
      }

      const membership = await storage.createMembership({
        userId,
        tier,
        status: "active",
        startDate: new Date(),
        endDate: addYears(new Date(), 1),
        autoRenew: true,
      });
      
      res.json(membership);
    } catch (error) {
      console.error("Error creating membership:", error);
      res.status(500).json({ message: "Failed to create membership" });
    }
  });

  app.get("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const profile = await storage.getProfile(userId);
      res.json(profile || null);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.put("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const validation = profileUpdateSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid request", errors: validation.error.errors });
      }
      
      const profile = await storage.updateProfile(userId, {
        ...validation.data,
        linkedinUrl: validation.data.linkedinUrl || null,
        websiteUrl: validation.data.websiteUrl || null,
        userId,
      });
      
      res.json(profile);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  app.get("/api/content", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const membership = await storage.getMembership(userId);
      const userTierLevel = getUserTierLevel(membership);
      
      const allContent = await storage.getAllContent();
      
      const filteredContent = allContent.map(item => {
        const requiredLevel = MEMBERSHIP_TIERS[item.minimumTier].level;
        const canAccess = userTierLevel >= requiredLevel;
        
        if (canAccess) {
          return item;
        }
        
        return {
          ...item,
          body: null,
          videoUrl: null,
        };
      });
      
      res.json(filteredContent);
    } catch (error) {
      console.error("Error fetching content:", error);
      res.status(500).json({ message: "Failed to fetch content" });
    }
  });

  app.get("/api/content/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const item = await storage.getContent(id);
      
      if (!item) {
        return res.status(404).json({ message: "Content not found" });
      }
      
      const membership = await storage.getMembership(userId);
      const userTierLevel = getUserTierLevel(membership);
      const requiredLevel = MEMBERSHIP_TIERS[item.minimumTier].level;
      
      if (userTierLevel < requiredLevel) {
        return res.status(403).json({ 
          message: "Upgrade your membership to access this content",
          requiredTier: item.minimumTier,
        });
      }
      
      res.json(item);
    } catch (error) {
      console.error("Error fetching content:", error);
      res.status(500).json({ message: "Failed to fetch content" });
    }
  });

  app.get("/api/jobs", async (req, res) => {
    try {
      const allJobs = await storage.getAllJobs(true);
      res.json(allJobs);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      res.status(500).json({ message: "Failed to fetch jobs" });
    }
  });

  app.post("/api/jobs", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const membership = await storage.getMembership(userId);
      if (!membership || MEMBERSHIP_TIERS[membership.tier].level < 2) {
        return res.status(403).json({ message: "Professional membership required to post jobs" });
      }

      const validation = createJobSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ message: "Invalid request", errors: validation.error.errors });
      }

      const jobData = {
        ...validation.data,
        applicationUrl: validation.data.applicationUrl || null,
        requirements: validation.data.requirements || null,
        salary: validation.data.salary || null,
        postedById: userId,
        active: true,
      };
      
      const job = await storage.createJob(jobData);
      res.json(job);
    } catch (error) {
      console.error("Error creating job:", error);
      res.status(500).json({ message: "Failed to create job" });
    }
  });

  app.get("/api/events", async (req, res) => {
    try {
      const allEvents = await storage.getAllEvents();
      res.json(allEvents);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.get("/api/events/registrations", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const registrations = await storage.getEventRegistrations(userId);
      res.json(registrations);
    } catch (error) {
      console.error("Error fetching registrations:", error);
      res.status(500).json({ message: "Failed to fetch registrations" });
    }
  });

  app.post("/api/events/:id/register", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const eventId = req.params.id;
      
      const event = await storage.getEvent(eventId);
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }

      const membership = await storage.getMembership(userId);
      if (!membership) {
        return res.status(403).json({ message: "Membership required to register for events" });
      }

      const userLevel = MEMBERSHIP_TIERS[membership.tier].level;
      const requiredLevel = MEMBERSHIP_TIERS[event.minimumTier].level;
      
      if (userLevel < requiredLevel) {
        return res.status(403).json({ message: "Your membership tier does not have access to this event" });
      }

      const registration = await storage.registerForEvent({
        eventId,
        userId,
      });
      
      res.json(registration);
    } catch (error) {
      console.error("Error registering for event:", error);
      res.status(500).json({ message: "Failed to register for event" });
    }
  });

  app.delete("/api/events/:id/register", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const eventId = req.params.id;
      
      await storage.unregisterFromEvent(eventId, userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error unregistering from event:", error);
      res.status(500).json({ message: "Failed to unregister from event" });
    }
  });

  app.get("/api/directory", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const membership = await storage.getMembership(userId);
      if (!membership) {
        return res.status(403).json({ message: "Membership required to access directory" });
      }

      const members = await storage.getDirectoryMembers();
      const publicMembers = members.filter(m => m.profile?.isPublic !== false);
      
      res.json(publicMembers);
    } catch (error) {
      console.error("Error fetching directory:", error);
      res.status(500).json({ message: "Failed to fetch directory" });
    }
  });

  return httpServer;
}
