import { Badge } from "@/components/ui/badge";
import { Crown, Briefcase, GraduationCap } from "lucide-react";
import type { MembershipTier } from "@shared/schema";

interface TierBadgeProps {
  tier: MembershipTier;
  size?: "sm" | "default";
}

export function TierBadge({ tier, size = "default" }: TierBadgeProps) {
  const config = {
    student: {
      label: "Student",
      icon: GraduationCap,
      className: "tier-student",
    },
    professional: {
      label: "Professional",
      icon: Briefcase,
      className: "tier-professional",
    },
    executive: {
      label: "Executive",
      icon: Crown,
      className: "tier-executive",
    },
  };

  const { label, icon: Icon, className } = config[tier];

  return (
    <Badge 
      variant="secondary" 
      className={`${className} ${size === "sm" ? "text-xs" : ""}`}
      data-testid={`badge-tier-${tier}`}
    >
      <Icon className={size === "sm" ? "h-3 w-3 mr-1" : "h-3.5 w-3.5 mr-1.5"} />
      {label}
    </Badge>
  );
}
