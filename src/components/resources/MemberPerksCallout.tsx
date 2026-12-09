import { Link } from "react-router-dom";
import { Lock, LogIn, Mail } from "lucide-react";
import AnimatedSection from "@/components/AnimatedSection";
import { Button } from "@/components/ui/button";

const PAY_DUES_URL = "https://clubs.byu.edu/link/club/18295873486206095";

interface MemberPerksCalloutProps {
  isLoggedIn: boolean;
}

/**
 * Shown on /resources to anyone who isn't a verified PMA member. The library is
 * public; this names what paying dues adds on top: partner discount codes and
 * 1:1 time with the presidency.
 */
const MemberPerksCallout = ({ isLoggedIn }: MemberPerksCalloutProps) => (
  <AnimatedSection animation="fade-in">
    <section aria-labelledby="member-perks-title" className="max-w-6xl mx-auto mb-12">
      <div className="rounded-xl border border-primary/20 bg-card p-5 md:p-8 flex flex-col md:flex-row md:items-center gap-6">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Lock className="w-4 h-4 text-primary" aria-hidden="true" />
            <h2 id="member-perks-title" className="text-lg font-bold text-card-foreground">
              Members get more
            </h2>
          </div>
          <p className="text-sm md:text-base text-muted-foreground">
            The library is free for everyone. PMA members also get partner discounts (90 free minutes on PMF Labs, a $50
            Leland coaching credit) and 1:1 time with the presidency.
          </p>
          {isLoggedIn && (
            <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
              <Mail className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                <span className="font-semibold text-foreground">Already paid?</span> We approve members in batches. If
                it's been a few days, email{" "}
                <a href="mailto:byupmsociety@gmail.com" className="font-semibold text-primary underline">
                  byupmsociety@gmail.com
                </a>
                .
              </span>
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 md:w-auto">
          {!isLoggedIn && (
            <Button asChild variant="outline">
              <Link to="/auth">
                <LogIn className="w-4 h-4 mr-2" />
                Member login
              </Link>
            </Button>
          )}
          <Button onClick={() => window.open(PAY_DUES_URL, "_blank", "noopener,noreferrer")}>Join PMA (Pay Dues)</Button>
        </div>
      </div>
    </section>
  </AnimatedSection>
);

export default MemberPerksCallout;
