import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface PaidResourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  resourceTitle: string;
  resourceUrl: string;
}

// Partner discounts for BYU students. PMA no longer has paid membership, so the
// codes are open to everyone; partners check for a BYU email on their side.
const PARTNER_PERKS: Record<string, { description: string; benefit: string; code: string }> = {
  "PMF Labs": {
    description:
      "An AI mock interviewer for PM interviews. Practice real company questions and get scored feedback.",
    benefit: "90 minutes of free credits and 75% off a purchase.",
    code: "BYU2025",
  },
  "Leland+": {
    description: "Recruiting courses and coaching from working PMs.",
    benefit: "$50 coaching credit.",
    code: "BYU-PMA-50",
  },
};

const PaidResourceModal = ({ isOpen, onClose, resourceTitle, resourceUrl }: PaidResourceModalProps) => {
  const perk = PARTNER_PERKS[resourceTitle];
  if (!perk) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-xl font-bold">{resourceTitle}</DialogTitle>
          <DialogDescription className="text-sm">{perk.description}</DialogDescription>
        </DialogHeader>

        <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-2">
          <p className="font-semibold text-sm text-foreground">{perk.benefit}</p>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">Code</span>
            <Badge variant="outline" className="font-mono text-sm px-3 py-1 bg-background border-primary/30 select-all">
              {perk.code}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">Sign up with your BYU email so the code works.</p>
        </div>

        <div className="flex gap-3 pt-1">
          <Button asChild className="flex-1">
            <a href={resourceUrl} target="_blank" rel="noopener noreferrer">
              Visit {resourceTitle}
            </a>
          </Button>
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PaidResourceModal;
