import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TierBadge } from "@/components/tier-badge";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  Users, 
  Video as VideoIcon,
  Check,
  Lock,
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { Event, EventRegistration, Membership, MembershipTier } from "@shared/schema";
import { MEMBERSHIP_TIERS } from "@shared/schema";
import { format } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface EventsPageProps {
  membership: Membership | null;
}

export default function EventsPage({ membership }: EventsPageProps) {
  const [activeTab, setActiveTab] = useState<string>("upcoming");
  const { toast } = useToast();

  const { data: events, isLoading } = useQuery<Event[]>({
    queryKey: ["/api/events"],
  });

  const { data: registrations } = useQuery<EventRegistration[]>({
    queryKey: ["/api/events/registrations"],
  });

  const registerMutation = useMutation({
    mutationFn: async (eventId: string) => {
      return apiRequest("POST", `/api/events/${eventId}/register`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events/registrations"] });
      toast({
        title: "Registration successful",
        description: "You're now registered for this event.",
      });
    },
    onError: () => {
      toast({
        title: "Registration failed",
        description: "Unable to register. Please try again.",
        variant: "destructive",
      });
    },
  });

  const unregisterMutation = useMutation({
    mutationFn: async (eventId: string) => {
      return apiRequest("DELETE", `/api/events/${eventId}/register`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/events/registrations"] });
      toast({
        title: "Registration cancelled",
        description: "You've been unregistered from this event.",
      });
    },
  });

  const canAccessEvent = (tier: MembershipTier): boolean => {
    if (!membership) return false;
    const userLevel = MEMBERSHIP_TIERS[membership.tier].level;
    const requiredLevel = MEMBERSHIP_TIERS[tier].level;
    return userLevel >= requiredLevel;
  };

  const isRegistered = (eventId: string): boolean => {
    return registrations?.some((r) => r.eventId === eventId) ?? false;
  };

  const filteredEvents = events?.filter((event) => {
    if (activeTab === "upcoming") return event.status === "upcoming";
    if (activeTab === "live") return event.status === "live";
    if (activeTab === "past") return event.status === "completed";
    if (activeTab === "registered") return isRegistered(event.id);
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-events-title">Events</h1>
        <p className="text-muted-foreground">
          Network and learn at exclusive member events
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="upcoming" data-testid="tab-upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="live" data-testid="tab-live">Live Now</TabsTrigger>
          <TabsTrigger value="registered" data-testid="tab-registered">My Events</TabsTrigger>
          <TabsTrigger value="past" data-testid="tab-past">Past</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-0">
                <Skeleton className="h-40 w-full rounded-t-lg" />
                <div className="p-4 space-y-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-9 w-full" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredEvents && filteredEvents.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              canAccess={canAccessEvent(event.minimumTier)}
              isRegistered={isRegistered(event.id)}
              onRegister={() => registerMutation.mutate(event.id)}
              onUnregister={() => unregisterMutation.mutate(event.id)}
              isLoading={registerMutation.isPending || unregisterMutation.isPending}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <CalendarIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg mb-2">No events found</h3>
            <p className="text-muted-foreground">
              {activeTab === "registered" 
                ? "You haven't registered for any events yet" 
                : "Check back soon for new events"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

interface EventCardProps {
  event: Event;
  canAccess: boolean;
  isRegistered: boolean;
  onRegister: () => void;
  onUnregister: () => void;
  isLoading: boolean;
}

function EventCard({ event, canAccess, isRegistered, onRegister, onUnregister, isLoading }: EventCardProps) {
  const statusColors: Record<string, string> = {
    upcoming: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    live: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    completed: "bg-muted text-muted-foreground",
    cancelled: "bg-destructive/10 text-destructive",
  };

  const isPast = event.status === "completed" || event.status === "cancelled";

  return (
    <Card className="overflow-hidden" data-testid={`card-event-${event.id}`}>
      <div className="relative h-40 bg-gradient-to-br from-primary/20 to-accent/20">
        {event.thumbnailUrl ? (
          <img 
            src={event.thumbnailUrl} 
            alt={event.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            {event.isVirtual ? (
              <VideoIcon className="h-16 w-16 text-primary/50" />
            ) : (
              <CalendarIcon className="h-16 w-16 text-primary/50" />
            )}
          </div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge className={statusColors[event.status]}>
            {event.status === "live" ? "Live Now" : event.status}
          </Badge>
          {event.isVirtual && (
            <Badge variant="secondary">
              <VideoIcon className="h-3 w-3 mr-1" />
              Virtual
            </Badge>
          )}
        </div>
        {!canAccess && !isPast && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center">
            <div className="text-center">
              <Lock className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <TierBadge tier={event.minimumTier} size="sm" />
            </div>
          </div>
        )}
      </div>
      <CardContent className="p-4">
        <h3 className="font-semibold text-lg mb-2 line-clamp-1">{event.title}</h3>
        
        <div className="space-y-2 text-sm text-muted-foreground mb-4">
          <div className="flex items-center gap-2">
            <CalendarIcon className="h-4 w-4" />
            <span>{format(new Date(event.startTime), "EEEE, MMM d, yyyy")}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span>
              {format(new Date(event.startTime), "h:mm a")} - {format(new Date(event.endTime), "h:mm a")}
            </span>
          </div>
          {event.location && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              <span className="line-clamp-1">{event.location}</span>
            </div>
          )}
          {event.capacity && (
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              <span>{event.capacity} spots available</span>
            </div>
          )}
        </div>

        {!isPast && canAccess && (
          isRegistered ? (
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" disabled data-testid={`button-registered-${event.id}`}>
                <Check className="h-4 w-4 mr-2" />
                Registered
              </Button>
              <Button 
                variant="ghost" 
                onClick={onUnregister} 
                disabled={isLoading}
                data-testid={`button-cancel-${event.id}`}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button 
              className="w-full" 
              onClick={onRegister} 
              disabled={isLoading}
              data-testid={`button-register-${event.id}`}
            >
              Register Now
            </Button>
          )
        )}
        
        {isPast && (
          <Button variant="secondary" className="w-full" disabled>
            Event Ended
          </Button>
        )}
        
        {!canAccess && !isPast && (
          <Button variant="secondary" className="w-full" disabled>
            <Lock className="h-4 w-4 mr-2" />
            Upgrade to Access
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
