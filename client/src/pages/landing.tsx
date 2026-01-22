import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { 
  Sparkles, 
  BookOpen, 
  Video, 
  Briefcase, 
  Calendar, 
  Users, 
  Shield, 
  ArrowRight,
  CheckCircle,
  Star,
} from "lucide-react";
import { MEMBERSHIP_TIERS } from "@shared/schema";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-background/80 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Sparkles className="h-5 w-5" />
              </div>
              <span className="font-semibold text-xl" data-testid="text-logo">ProConnect</span>
            </div>
            
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Features
              </a>
              <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Pricing
              </a>
              <a href="#testimonials" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Testimonials
              </a>
            </div>

            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Button variant="ghost" asChild data-testid="button-login">
                <a href="/api/login">Sign In</a>
              </Button>
              <Button asChild data-testid="button-get-started">
                <a href="/api/login">Get Started</a>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
                <Star className="h-3.5 w-3.5" />
                Trusted by 10,000+ professionals
              </div>
              
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
                Unlock Your{" "}
                <span className="text-primary">Professional</span>{" "}
                Potential
              </h1>
              
              <p className="text-lg text-muted-foreground max-w-lg">
                Join an exclusive community of ambitious professionals. Access premium content, 
                connect with industry leaders, and accelerate your career growth.
              </p>

              <div className="flex flex-wrap gap-4">
                <Button size="lg" asChild data-testid="button-hero-join">
                  <a href="/api/login">
                    Join the Community
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
                <Button size="lg" variant="outline" asChild data-testid="button-hero-learn">
                  <a href="#features">Learn More</a>
                </Button>
              </div>

              <div className="flex items-center gap-6 pt-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  Free trial available
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  Cancel anytime
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 via-transparent to-accent/20 rounded-3xl blur-3xl" />
              <div className="relative bg-card rounded-2xl border p-8 shadow-xl">
                <div className="grid grid-cols-2 gap-4">
                  <StatCard icon={BookOpen} label="Articles" value="500+" />
                  <StatCard icon={Video} label="Webinars" value="100+" />
                  <StatCard icon={Briefcase} label="Job Posts" value="1,200+" />
                  <StatCard icon={Users} label="Members" value="10K+" />
                </div>
                <div className="mt-6 pt-6 border-t">
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className="h-8 w-8 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 border-2 border-background"
                        />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Join thousands of professionals
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Access a comprehensive suite of resources designed to accelerate your professional growth
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon={BookOpen}
              title="Premium Articles"
              description="In-depth articles from industry experts covering the latest trends, strategies, and insights."
            />
            <FeatureCard
              icon={Video}
              title="Exclusive Webinars"
              description="Live and recorded sessions with thought leaders, including Q&A opportunities."
            />
            <FeatureCard
              icon={Briefcase}
              title="Job Board"
              description="Access exclusive job opportunities from top companies. Post jobs to reach qualified candidates."
            />
            <FeatureCard
              icon={Calendar}
              title="Networking Events"
              description="Virtual and in-person events to connect with professionals in your field."
            />
            <FeatureCard
              icon={Users}
              title="Member Directory"
              description="Connect with a curated network of professionals. Build meaningful relationships."
            />
            <FeatureCard
              icon={Shield}
              title="Career Resources"
              description="Templates, guides, and tools to help you advance your career."
            />
          </div>
        </div>
      </section>

      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold mb-4">
              Choose Your Membership
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Select the plan that best fits your professional journey
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <PricingCard
              tier="student"
              name={MEMBERSHIP_TIERS.student.name}
              price={MEMBERSHIP_TIERS.student.price}
              features={[
                "Access to all articles",
                "Watch recorded webinars",
                "Browse job listings",
                "Basic directory access",
                "Monthly newsletter",
              ]}
            />
            <PricingCard
              tier="professional"
              name={MEMBERSHIP_TIERS.professional.name}
              price={MEMBERSHIP_TIERS.professional.price}
              popular
              features={[
                "Everything in Student",
                "Live webinar access",
                "Post job listings",
                "Full directory access",
                "Priority event registration",
                "Direct messaging",
              ]}
            />
            <PricingCard
              tier="executive"
              name={MEMBERSHIP_TIERS.executive.name}
              price={MEMBERSHIP_TIERS.executive.price}
              features={[
                "Everything in Professional",
                "Executive roundtables",
                "1-on-1 mentorship matching",
                "Featured profile placement",
                "Early access to new features",
                "Exclusive executive events",
              ]}
            />
          </div>
        </div>
      </section>

      <section id="testimonials" className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold mb-4">
              What Our Members Say
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <TestimonialCard
              quote="ProConnect has been instrumental in my career growth. The networking events alone are worth the membership."
              author="Sarah Chen"
              role="Product Manager at TechCorp"
            />
            <TestimonialCard
              quote="I found my dream job through the exclusive job board. The quality of opportunities here is unmatched."
              author="Michael Roberts"
              role="Senior Developer"
            />
            <TestimonialCard
              quote="The executive roundtables have given me insights I couldn't find anywhere else. Highly recommended."
              author="Jennifer Walsh"
              role="VP of Marketing"
            />
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold mb-6">
            Ready to Accelerate Your Career?
          </h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join thousands of professionals who are already benefiting from ProConnect
          </p>
          <Button size="lg" asChild data-testid="button-cta-join">
            <a href="/api/login">
              Start Your Membership
              <ArrowRight className="ml-2 h-4 w-4" />
            </a>
          </Button>
        </div>
      </section>

      <footer className="border-t py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="font-semibold">ProConnect</span>
          </div>
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} ProConnect. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="text-center p-4 rounded-lg bg-muted/50">
      <Icon className="h-6 w-6 mx-auto mb-2 text-primary" />
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-sm text-muted-foreground">{label}</div>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, description }: { icon: any; title: string; description: string }) {
  return (
    <Card className="hover-elevate">
      <CardContent className="p-6">
        <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
          <Icon className="h-6 w-6 text-primary" />
        </div>
        <h3 className="font-semibold text-lg mb-2">{title}</h3>
        <p className="text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

function PricingCard({ 
  tier, 
  name, 
  price, 
  features, 
  popular = false 
}: { 
  tier: string;
  name: string; 
  price: number; 
  features: string[]; 
  popular?: boolean;
}) {
  return (
    <Card className={`relative ${popular ? "border-primary shadow-lg" : ""}`} data-testid={`card-pricing-${tier}`}>
      {popular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="bg-primary text-primary-foreground text-xs font-medium px-3 py-1 rounded-full">
            Most Popular
          </span>
        </div>
      )}
      <CardContent className="p-6">
        <h3 className="font-semibold text-xl mb-2">{name}</h3>
        <div className="mb-6">
          <span className="text-4xl font-bold">${price}</span>
          <span className="text-muted-foreground">/year</span>
        </div>
        <ul className="space-y-3 mb-6">
          {features.map((feature, i) => (
            <li key={i} className="flex items-start gap-2 text-sm">
              <CheckCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
        <Button 
          className="w-full" 
          variant={popular ? "default" : "outline"}
          asChild
          data-testid={`button-select-${tier}`}
        >
          <a href="/api/login">Get Started</a>
        </Button>
      </CardContent>
    </Card>
  );
}

function TestimonialCard({ quote, author, role }: { quote: string; author: string; role: string }) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex gap-1 mb-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Star key={i} className="h-4 w-4 fill-primary text-primary" />
          ))}
        </div>
        <p className="text-muted-foreground mb-4">"{quote}"</p>
        <div>
          <p className="font-medium">{author}</p>
          <p className="text-sm text-muted-foreground">{role}</p>
        </div>
      </CardContent>
    </Card>
  );
}
