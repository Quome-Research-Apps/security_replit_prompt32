import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { TierBadge } from "@/components/tier-badge";
import { 
  Users, 
  Search, 
  MapPin, 
  Building, 
  Linkedin, 
  Globe,
  MessageSquare,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { MemberProfile, Membership, MembershipTier } from "@shared/schema";
import { MEMBERSHIP_TIERS } from "@shared/schema";
import { User } from "@shared/models/auth";

interface DirectoryProps {
  membership: Membership | null;
}

interface MemberWithProfile {
  user: User;
  profile: MemberProfile | null;
  membership: Membership | null;
}

export default function Directory({ membership }: DirectoryProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: members, isLoading } = useQuery<MemberWithProfile[]>({
    queryKey: ["/api/directory"],
  });

  const canViewDirectory = membership && MEMBERSHIP_TIERS[membership.tier].level >= 1;
  const canMessage = membership && MEMBERSHIP_TIERS[membership.tier].level >= 2;

  const filteredMembers = members?.filter((member) => {
    if (!member.profile?.isPublic) return false;
    const searchLower = searchQuery.toLowerCase();
    const name = `${member.user.firstName || ""} ${member.user.lastName || ""}`.toLowerCase();
    const title = member.profile?.title?.toLowerCase() || "";
    const company = member.profile?.company?.toLowerCase() || "";
    const location = member.profile?.location?.toLowerCase() || "";
    
    return (
      name.includes(searchLower) ||
      title.includes(searchLower) ||
      company.includes(searchLower) ||
      location.includes(searchLower)
    );
  });

  if (!canViewDirectory) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-directory-title">Member Directory</h1>
          <p className="text-muted-foreground">
            Connect with professionals in our community
          </p>
        </div>
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg mb-2">Membership Required</h3>
            <p className="text-muted-foreground mb-4">
              Join our community to access the member directory and connect with professionals
            </p>
            <Button asChild data-testid="button-join-directory">
              <a href="/membership">View Membership Plans</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-directory-title">Member Directory</h1>
        <p className="text-muted-foreground">
          Connect with {members?.length || 0} professionals in our community
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, title, company, or location..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search-directory"
        />
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <Skeleton className="h-16 w-16 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredMembers && filteredMembers.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredMembers.map((member) => (
            <MemberCard 
              key={member.user.id} 
              member={member} 
              canMessage={canMessage || false}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg mb-2">No members found</h3>
            <p className="text-muted-foreground">
              {searchQuery ? "Try adjusting your search" : "Be the first to complete your profile"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function MemberCard({ member, canMessage }: { member: MemberWithProfile; canMessage: boolean }) {
  const { user, profile, membership: memberMembership } = member;
  
  const getInitials = () => {
    if (user.firstName && user.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user.email) {
      return user.email[0].toUpperCase();
    }
    return "U";
  };

  return (
    <Card className="hover-elevate" data-testid={`card-member-${user.id}`}>
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={user.profileImageUrl || undefined} alt={user.firstName || "Member"} />
            <AvatarFallback className="bg-primary/10 text-primary text-lg font-medium">
              {getInitials()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">
              {user.firstName} {user.lastName}
            </h3>
            {profile?.title && (
              <p className="text-sm text-muted-foreground truncate">{profile.title}</p>
            )}
            {memberMembership && (
              <div className="mt-1">
                <TierBadge tier={memberMembership.tier} size="sm" />
              </div>
            )}
          </div>
        </div>

        {profile && (
          <div className="mt-4 space-y-2 text-sm">
            {profile.company && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Building className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{profile.company}</span>
              </div>
            )}
            {profile.location && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4 flex-shrink-0" />
                <span className="truncate">{profile.location}</span>
              </div>
            )}
            {profile.skills && profile.skills.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {profile.skills.slice(0, 3).map((skill, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">
                    {skill}
                  </Badge>
                ))}
                {profile.skills.length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{profile.skills.length - 3}
                  </Badge>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex gap-2 mt-4">
          {profile?.linkedinUrl && (
            <Button variant="outline" size="icon" asChild>
              <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" data-testid={`link-linkedin-${user.id}`}>
                <Linkedin className="h-4 w-4" />
              </a>
            </Button>
          )}
          {profile?.websiteUrl && (
            <Button variant="outline" size="icon" asChild>
              <a href={profile.websiteUrl} target="_blank" rel="noopener noreferrer" data-testid={`link-website-${user.id}`}>
                <Globe className="h-4 w-4" />
              </a>
            </Button>
          )}
          {canMessage && (
            <Button variant="outline" size="icon" data-testid={`button-message-${user.id}`}>
              <MessageSquare className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
