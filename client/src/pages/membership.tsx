import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TierBadge } from "@/components/tier-badge";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  CheckCircle, 
  CreditCard, 
  Calendar,
  ArrowRight,
  Sparkles,
  Crown,
  Briefcase,
  GraduationCap,
} from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import type { Membership, MembershipTier } from "@shared/schema";
import { MEMBERSHIP_TIERS } from "@shared/schema";
import { format, addYears } from "date-fns";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface MembershipPageProps {
  membership: Membership | null;
}

export default function MembershipPage({ membership }: MembershipPageProps) {
  const [selectedTier, setSelectedTier] = useState<MembershipTier | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const subscribeMutation = useMutation({
    mutationFn: async (tier: MembershipTier) => {
      return apiRequest("POST", "/api/membership/subscribe", { tier });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/membership"] });
      setIsDialogOpen(false);
      toast({
        title: "Membership activated!",
        description: "Welcome to ProConnect. Your membership is now active.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to process subscription. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSelectPlan = (tier: MembershipTier) => {
    setSelectedTier(tier);
    setIsDialogOpen(true);
  };

  const handleConfirmSubscription = () => {
    if (selectedTier) {
      subscribeMutation.mutate(selectedTier);
    }
  };

  const tierIcons: Record<MembershipTier, any> = {
    student: GraduationCap,
    professional: Briefcase,
    executive: Crown,
  };

  const tierFeatures: Record<MembershipTier, string[]> = {
    student: [
      "Access to all articles",
      "Watch recorded webinars",
      "Browse job listings",
      "Basic directory access",
      "Monthly newsletter",
    ],
    professional: [
      "Everything in Student",
      "Live webinar access",
      "Post job listings",
      "Full directory access",
      "Priority event registration",
      "Direct messaging",
    ],
    executive: [
      "Everything in Professional",
      "Executive roundtables",
      "1-on-1 mentorship matching",
      "Featured profile placement",
      "Early access to new features",
      "Exclusive executive events",
    ],
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-membership-title">Membership</h1>
        <p className="text-muted-foreground">
          Manage your membership and subscription
        </p>
      </div>

      {membership && (
        <Card className="border-primary/50 bg-primary/5" data-testid="card-current-membership">
          <CardHeader className="flex flex-row items-center gap-4 pb-2">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">Current Membership</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <TierBadge tier={membership.tier} />
                <Badge variant={membership.status === "active" ? "default" : "secondary"}>
                  {membership.status}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mt-4">
              <div>
                <p className="text-sm text-muted-foreground">Annual Price</p>
                <p className="text-lg font-semibold">${MEMBERSHIP_TIERS[membership.tier].price}/year</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Member Since</p>
                <p className="text-lg font-semibold">
                  {format(new Date(membership.startDate), "MMM d, yyyy")}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Renewal Date</p>
                <p className="text-lg font-semibold">
                  {format(new Date(membership.endDate), "MMM d, yyyy")}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Auto-Renew</p>
                <p className="text-lg font-semibold">{membership.autoRenew ? "Enabled" : "Disabled"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        {(Object.keys(MEMBERSHIP_TIERS) as MembershipTier[]).map((tier) => {
          const config = MEMBERSHIP_TIERS[tier];
          const Icon = tierIcons[tier];
          const isCurrentTier = membership?.tier === tier;
          const isUpgrade = membership && MEMBERSHIP_TIERS[tier].level > MEMBERSHIP_TIERS[membership.tier].level;
          const isDowngrade = membership && MEMBERSHIP_TIERS[tier].level < MEMBERSHIP_TIERS[membership.tier].level;
          const isProfessional = tier === "professional";

          return (
            <Card 
              key={tier} 
              className={`relative ${isProfessional ? "border-primary shadow-lg" : ""}`}
              data-testid={`card-tier-${tier}`}
            >
              {isProfessional && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground">Most Popular</Badge>
                </div>
              )}
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`h-12 w-12 rounded-lg flex items-center justify-center ${
                    tier === "student" ? "bg-emerald-100 dark:bg-emerald-900/30" :
                    tier === "professional" ? "bg-blue-100 dark:bg-blue-900/30" :
                    "bg-purple-100 dark:bg-purple-900/30"
                  }`}>
                    <Icon className={`h-6 w-6 ${
                      tier === "student" ? "text-emerald-600 dark:text-emerald-400" :
                      tier === "professional" ? "text-blue-600 dark:text-blue-400" :
                      "text-purple-600 dark:text-purple-400"
                    }`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{config.name}</h3>
                    <p className="text-sm text-muted-foreground">Level {config.level}</p>
                  </div>
                </div>

                <div className="mb-6">
                  <span className="text-4xl font-bold">${config.price}</span>
                  <span className="text-muted-foreground">/year</span>
                </div>

                <ul className="space-y-3 mb-6">
                  {tierFeatures[tier].map((feature, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {isCurrentTier ? (
                  <Button className="w-full" variant="outline" disabled data-testid={`button-current-${tier}`}>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Current Plan
                  </Button>
                ) : isDowngrade ? (
                  <Button className="w-full" variant="outline" disabled data-testid={`button-downgrade-${tier}`}>
                    Contact Support
                  </Button>
                ) : (
                  <Button 
                    className="w-full" 
                    variant={isProfessional ? "default" : "outline"}
                    onClick={() => handleSelectPlan(tier)}
                    data-testid={`button-select-${tier}`}
                  >
                    {isUpgrade ? "Upgrade" : "Get Started"}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              {membership ? "Upgrade" : "Subscribe to"} {selectedTier && MEMBERSHIP_TIERS[selectedTier].name}
            </DialogTitle>
            <DialogDescription>
              {membership 
                ? "You're upgrading your membership. The difference will be prorated."
                : "Start your annual membership today."}
            </DialogDescription>
          </DialogHeader>
          
          {selectedTier && (
            <div className="space-y-4">
              <div className="p-4 bg-muted rounded-lg">
                <div className="flex justify-between items-center">
                  <span>Annual Membership</span>
                  <span className="font-semibold">${MEMBERSHIP_TIERS[selectedTier].price}</span>
                </div>
                <div className="flex justify-between items-center text-sm text-muted-foreground mt-2">
                  <span>Valid until</span>
                  <span>{format(addYears(new Date(), 1), "MMM d, yyyy")}</span>
                </div>
              </div>

              <div className="text-sm text-muted-foreground">
                <p>By continuing, you agree to our terms of service. Your membership will automatically renew each year.</p>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleConfirmSubscription}
              disabled={subscribeMutation.isPending}
              data-testid="button-confirm-subscribe"
            >
              {subscribeMutation.isPending ? "Processing..." : "Confirm & Pay"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
