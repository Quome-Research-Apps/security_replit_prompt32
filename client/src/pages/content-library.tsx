import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TierBadge } from "@/components/tier-badge";
import { 
  BookOpen, 
  Video, 
  Play, 
  Clock, 
  Search, 
  Lock,
  Filter,
  Star,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Content, Membership, MembershipTier } from "@shared/schema";
import { MEMBERSHIP_TIERS } from "@shared/schema";
import { format } from "date-fns";
import { Link } from "wouter";

interface ContentLibraryProps {
  membership: Membership | null;
}

export default function ContentLibrary({ membership }: ContentLibraryProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeType, setActiveType] = useState<string>("all");

  const { data: contentList, isLoading } = useQuery<Content[]>({
    queryKey: ["/api/content"],
  });

  const filteredContent = contentList?.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = activeType === "all" || item.type === activeType;
    return matchesSearch && matchesType;
  });

  const canAccessContent = (tier: MembershipTier): boolean => {
    if (!membership) return false;
    const userLevel = MEMBERSHIP_TIERS[membership.tier].level;
    const requiredLevel = MEMBERSHIP_TIERS[tier].level;
    return userLevel >= requiredLevel;
  };

  const featuredContent = contentList?.filter((item) => item.featured);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-content-title">Content Library</h1>
        <p className="text-muted-foreground">
          Explore our collection of articles, videos, and webinars
        </p>
      </div>

      {featuredContent && featuredContent.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {featuredContent.slice(0, 3).map((item) => (
            <FeaturedContentCard 
              key={item.id} 
              content={item} 
              canAccess={canAccessContent(item.minimumTier)} 
            />
          ))}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search content..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-content"
          />
        </div>
        <Tabs value={activeType} onValueChange={setActiveType}>
          <TabsList>
            <TabsTrigger value="all" data-testid="tab-all">All</TabsTrigger>
            <TabsTrigger value="article" data-testid="tab-article">Articles</TabsTrigger>
            <TabsTrigger value="video" data-testid="tab-video">Videos</TabsTrigger>
            <TabsTrigger value="webinar" data-testid="tab-webinar">Webinars</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardContent className="p-0">
                <Skeleton className="h-40 w-full rounded-t-lg" />
                <div className="p-4 space-y-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredContent && filteredContent.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredContent.map((item) => (
            <ContentCard
              key={item.id}
              content={item}
              canAccess={canAccessContent(item.minimumTier)}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg mb-2">No content found</h3>
            <p className="text-muted-foreground">
              {searchQuery ? "Try adjusting your search terms" : "Check back soon for new content"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function FeaturedContentCard({ content, canAccess }: { content: Content; canAccess: boolean }) {
  const isVideo = content.type === "video" || content.type === "webinar";

  return (
    <Link href={`/content/${content.id}`}>
      <Card className="overflow-hidden hover-elevate cursor-pointer group" data-testid={`card-featured-${content.id}`}>
        <div className="relative h-48 bg-gradient-to-br from-primary/20 to-accent/20">
          {content.thumbnailUrl ? (
            <img 
              src={content.thumbnailUrl} 
              alt={content.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              {isVideo ? (
                <Play className="h-16 w-16 text-primary/50" />
              ) : (
                <BookOpen className="h-16 w-16 text-primary/50" />
              )}
            </div>
          )}
          <div className="absolute top-3 left-3">
            <Badge className="bg-primary text-primary-foreground">
              <Star className="h-3 w-3 mr-1" />
              Featured
            </Badge>
          </div>
          {!canAccess && (
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center">
              <div className="text-center">
                <Lock className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                <TierBadge tier={content.minimumTier} size="sm" />
              </div>
            </div>
          )}
        </div>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary">{content.type}</Badge>
            {content.duration && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {content.duration} min
              </span>
            )}
          </div>
          <h3 className="font-semibold group-hover:text-primary transition-colors line-clamp-2">
            {content.title}
          </h3>
        </CardContent>
      </Card>
    </Link>
  );
}

function ContentCard({ content, canAccess }: { content: Content; canAccess: boolean }) {
  const isVideo = content.type === "video" || content.type === "webinar";

  return (
    <Link href={`/content/${content.id}`}>
      <Card className="overflow-hidden hover-elevate cursor-pointer group h-full" data-testid={`card-content-${content.id}`}>
        <div className="relative h-32 bg-muted">
          {content.thumbnailUrl ? (
            <img 
              src={content.thumbnailUrl} 
              alt={content.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              {isVideo ? (
                <Play className="h-10 w-10 text-muted-foreground" />
              ) : (
                <BookOpen className="h-10 w-10 text-muted-foreground" />
              )}
            </div>
          )}
          {!canAccess && (
            <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center">
              <div className="text-center">
                <Lock className="h-6 w-6 mx-auto text-muted-foreground mb-1" />
                <TierBadge tier={content.minimumTier} size="sm" />
              </div>
            </div>
          )}
        </div>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="secondary" className="text-xs">{content.type}</Badge>
            {content.duration && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {content.duration} min
              </span>
            )}
          </div>
          <h3 className="font-medium group-hover:text-primary transition-colors line-clamp-2 mb-2">
            {content.title}
          </h3>
          {content.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">{content.description}</p>
          )}
          {content.publishedAt && (
            <p className="text-xs text-muted-foreground mt-2">
              {format(new Date(content.publishedAt), "MMM d, yyyy")}
            </p>
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
