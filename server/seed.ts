import { db } from "./db";
import { content, events, jobs } from "@shared/schema";
import { addDays, addHours, subDays } from "date-fns";

export async function seedDatabase() {
  console.log("Checking if seed data exists...");
  
  const existingContent = await db.select().from(content).limit(1);
  if (existingContent.length > 0) {
    console.log("Seed data already exists, skipping...");
    return;
  }

  console.log("Seeding database with demo data...");

  await db.insert(content).values([
    {
      title: "The Future of Remote Work: 2025 Trends",
      description: "Explore the key trends shaping remote work and how professionals can adapt to thrive in a distributed world.",
      body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit...",
      type: "article",
      minimumTier: "student",
      duration: 8,
      featured: true,
    },
    {
      title: "Building Executive Presence",
      description: "Learn the key elements of executive presence and how to develop them for career advancement.",
      body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit...",
      type: "article",
      minimumTier: "professional",
      duration: 12,
      featured: true,
    },
    {
      title: "Leadership in the AI Era",
      description: "A deep dive into how leaders can navigate the challenges and opportunities of AI transformation.",
      body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit...",
      type: "video",
      minimumTier: "executive",
      duration: 45,
      featured: true,
    },
    {
      title: "Negotiation Masterclass",
      description: "Essential negotiation strategies for salary discussions, deals, and everyday business interactions.",
      type: "webinar",
      minimumTier: "professional",
      duration: 60,
    },
    {
      title: "Building Your Personal Brand",
      description: "Strategies for establishing and growing your professional brand in the digital age.",
      type: "article",
      minimumTier: "student",
      duration: 10,
    },
    {
      title: "Effective Team Communication",
      description: "Master the art of clear, impactful communication within your team and across organizations.",
      type: "video",
      minimumTier: "student",
      duration: 25,
    },
    {
      title: "Strategic Thinking Workshop",
      description: "Develop your strategic thinking skills with practical frameworks and exercises.",
      type: "webinar",
      minimumTier: "professional",
      duration: 90,
    },
    {
      title: "Managing Up: Working with Executives",
      description: "Learn how to effectively communicate and build relationships with senior leadership.",
      type: "article",
      minimumTier: "professional",
      duration: 15,
    },
  ]);

  await db.insert(events).values([
    {
      title: "Monthly Networking Mixer",
      description: "Join fellow members for an evening of networking and connection building.",
      location: "Virtual - Zoom",
      isVirtual: true,
      meetingUrl: "https://zoom.us/example",
      startTime: addDays(new Date(), 5),
      endTime: addHours(addDays(new Date(), 5), 2),
      minimumTier: "student",
      capacity: 100,
      status: "upcoming",
    },
    {
      title: "Executive Roundtable: Q1 Strategy",
      description: "Exclusive discussion on Q1 strategies and market trends with industry executives.",
      location: "Private Virtual Meeting",
      isVirtual: true,
      startTime: addDays(new Date(), 10),
      endTime: addHours(addDays(new Date(), 10), 2),
      minimumTier: "executive",
      capacity: 20,
      status: "upcoming",
    },
    {
      title: "Career Development Workshop",
      description: "Interactive workshop on advancing your career in today's competitive market.",
      location: "Downtown Conference Center, San Francisco",
      isVirtual: false,
      startTime: addDays(new Date(), 14),
      endTime: addHours(addDays(new Date(), 14), 4),
      minimumTier: "professional",
      capacity: 50,
      status: "upcoming",
    },
    {
      title: "Tech Trends Webinar",
      description: "Stay ahead of the curve with insights into emerging technologies and their business impact.",
      isVirtual: true,
      meetingUrl: "https://zoom.us/webinar",
      startTime: addDays(new Date(), 3),
      endTime: addHours(addDays(new Date(), 3), 1.5),
      minimumTier: "student",
      capacity: 200,
      status: "upcoming",
    },
    {
      title: "Mentorship Matching Event",
      description: "Connect with mentors and mentees in our bi-annual matching event.",
      isVirtual: true,
      startTime: addDays(new Date(), 21),
      endTime: addHours(addDays(new Date(), 21), 3),
      minimumTier: "professional",
      capacity: 75,
      status: "upcoming",
    },
  ]);

  await db.insert(jobs).values([
    {
      title: "Senior Product Manager",
      company: "TechCorp Innovation",
      location: "San Francisco, CA (Hybrid)",
      type: "full_time",
      description: "Lead product strategy for our flagship B2B platform. 5+ years PM experience required.",
      requirements: "5+ years product management, B2B SaaS experience, strong analytical skills",
      salary: "$180,000 - $220,000",
      applicationUrl: "https://example.com/apply",
      postedById: "system",
      active: true,
    },
    {
      title: "Staff Software Engineer",
      company: "DataFlow Systems",
      location: "Remote (US)",
      type: "remote",
      description: "Build scalable data infrastructure for Fortune 500 clients. Strong distributed systems background needed.",
      requirements: "8+ years software engineering, distributed systems expertise, Python/Go",
      salary: "$200,000 - $280,000",
      applicationUrl: "https://example.com/apply",
      postedById: "system",
      active: true,
    },
    {
      title: "VP of Marketing",
      company: "Growth Ventures",
      location: "New York, NY",
      type: "full_time",
      description: "Lead marketing strategy for a high-growth fintech startup. Series B, $50M raised.",
      requirements: "10+ years marketing leadership, fintech experience preferred, MBA",
      salary: "$250,000 - $350,000 + equity",
      applicationUrl: "https://example.com/apply",
      postedById: "system",
      active: true,
    },
    {
      title: "UX Design Lead",
      company: "DesignFirst Agency",
      location: "Austin, TX (Hybrid)",
      type: "full_time",
      description: "Lead UX strategy for enterprise clients. Manage team of 5 designers.",
      requirements: "7+ years UX design, team leadership, enterprise software experience",
      salary: "$160,000 - $190,000",
      postedById: "system",
      active: true,
    },
    {
      title: "Fractional CFO",
      company: "Multiple Startups",
      location: "Remote",
      type: "contract",
      description: "Provide strategic financial leadership to 3-5 early-stage startups. 15-20 hrs/week.",
      requirements: "15+ years finance experience, startup experience, CPA preferred",
      salary: "$300 - $500/hour",
      postedById: "system",
      active: true,
    },
  ]);

  console.log("Database seeded successfully!");
}
