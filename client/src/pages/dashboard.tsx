import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { TierBadge } from "@/components/tier-badge";
import { Link } from "wouter";
import {
  BookOpen,
  Video,
  Briefcase,
  Calendar,
  Users,
  ArrowRight,
  Clock,
  Play,
  MapPin,
  TrendingUp,
  Bell,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Content, Job, Event, Membership } from "@shared/schema";
import { format } from "date-fns";

interface DashboardProps {
  membership: Membership | null;
}

export default function Dashboard({ membership }: DashboardProps) {
  const { data: recentContent, isLoading: contentLoading } = useQuery<Content[]>({
    queryKey: ["/api/content", { limit: 3 }],
  });

  const { data: upcomingEvents, isLoading: eventsLoading } = useQuery<Event[]>({
    queryKey: ["/api/events", { limit: 3, status: "upcoming" }],
  });

  const { data: recentJobs, isLoading: jobsLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs", { limit: 3 }],
  });

  const stats = [
    { label: "Articles Read", value: "24", icon: BookOpen, change: "+5 this week" },
    { label: "Events Attended", value: "8", icon: Calendar, change: "+2 this month" },
    { label: "Connections", value: "156", icon: Users, change: "+12 new" },
    { label: "Job Applications", value: "3", icon: Briefcase, change: "2 in review" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-dashboard-title">Welcome Back!</h1>
          <p className="text-muted-foreground">
            Here's what's happening in your professional community
          </p>
        </div>
        {membership && (
          <div className="flex items-center gap-2">
            <TierBadge tier={membership.tier} />
            {membership.endDate && (
              <span className="text-sm text-muted-foreground">
                Renews {format(new Date(membership.endDate), "MMM d, yyyy")}
              </span>
            )}
          </div>
        )}
      </div>

      {!membership && (
        <Card className="border-primary/50 bg-primary/5">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Bell className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">Complete Your Membership</h3>
                  <p className="text-sm text-muted-foreground">
                    Unlock all features by selecting a membership plan
                  </p>
                </div>
              </div>
              <Button asChild data-testid="button-upgrade-membership">
                <Link href="/membership">Choose a Plan</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} data-testid={`card-stat-${stat.label.toLowerCase().replace(" ", "-")}`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <stat.icon className="h-5 w-5 text-muted-foreground" />
                <TrendingUp className="h-4 w-4 text-emerald-500" />
              </div>
              <div className="mt-4">
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
              <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            <div>
              <CardTitle className="text-lg">Latest Content</CardTitle>
              <CardDescription>Recently published articles and videos</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/content" data-testid="link-view-all-content">
                View All
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {contentLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-start gap-4">
                    <Skeleton className="h-12 w-12 rounded" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentContent && recentContent.length > 0 ? (
              <div className="space-y-4">
                {recentContent.map((item) => (
                  <ContentItem key={item.id} content={item} />
                ))}
              </div>
            ) : (
              <EmptyState message="No content available yet" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
            <div>
              <CardTitle className="text-lg">Upcoming Events</CardTitle>
              <CardDescription>Don't miss these opportunities</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/events" data-testid="link-view-all-events">
                View All
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {eventsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-start gap-4">
                    <Skeleton className="h-12 w-12 rounded" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : upcomingEvents && upcomingEvents.length > 0 ? (
              <div className="space-y-4">
                {upcomingEvents.map((event) => (
                  <EventItem key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <EmptyState message="No upcoming events" />
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
          <div>
            <CardTitle className="text-lg">Latest Job Opportunities</CardTitle>
            <CardDescription>New positions from top companies</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/jobs" data-testid="link-view-all-jobs">
              View All
              <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {jobsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-start gap-4">
                  <Skeleton className="h-12 w-12 rounded" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : recentJobs && recentJobs.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {recentJobs.map((job) => (
                <JobItem key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <EmptyState message="No job listings available" />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ContentItem({ content }: { content: Content }) {
  const isVideo = content.type === "video" || content.type === "webinar";

  return (
    <Link href={`/content/${content.id}`}>
      <div className="flex items-start gap-4 p-2 -mx-2 rounded-lg hover-elevate cursor-pointer" data-testid={`card-content-${content.id}`}>
        <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
          {isVideo ? (
            <Play className="h-5 w-5 text-muted-foreground" />
          ) : (
            <BookOpen className="h-5 w-5 text-muted-foreground" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-medium truncate">{content.title}</h4>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="secondary" className="text-xs">
              {content.type}
            </Badge>
            {content.duration && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {content.duration} min
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

function EventItem({ event }: { event: Event }) {
  return (
    <Link href={`/events/${event.id}`}>
      <div className="flex items-start gap-4 p-2 -mx-2 rounded-lg hover-elevate cursor-pointer" data-testid={`card-event-${event.id}`}>
        <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
          <Calendar className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-medium truncate">{event.title}</h4>
          <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>{format(new Date(event.startTime), "MMM d, h:mm a")}</span>
            {event.isVirtual && (
              <Badge variant="outline" className="text-xs">Virtual</Badge>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

function JobItem({ job }: { job: Job }) {
  return (
    <Link href={`/jobs/${job.id}`}>
      <div className="p-4 rounded-lg border hover-elevate cursor-pointer" data-testid={`card-job-${job.id}`}>
        <h4 className="font-medium truncate">{job.title}</h4>
        <p className="text-sm text-muted-foreground truncate">{job.company}</p>
        <div className="flex items-center gap-2 mt-2">
          <MapPin className="h-3 w-3 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">{job.location}</span>
        </div>
        <Badge variant="secondary" className="mt-2 text-xs">
          {job.type.replace("_", " ")}
        </Badge>
      </div>
    </Link>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="text-center py-8 text-muted-foreground">
      <p>{message}</p>
    </div>
  );
}
