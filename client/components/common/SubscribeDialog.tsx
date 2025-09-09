import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { track, identify } from "@/lib/analytics";

const DESTS = [
  "Caribbean",
  "Alaska",
  "Mediterranean",
  "Hawaii",
  "Northern Europe",
  "Asia",
  "Greek Isles",
  "Australia",
];

const STORAGE_KEY = "voyage_newsletter_prefs_v1";

export default function SubscribeDialog() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const { email, selected } = JSON.parse(saved);
        if (email) setEmail(email);
        if (Array.isArray(selected)) setSelected(selected);
      }
    } catch {}
  }, []);

  const toggle = (d: string) => {
    setSelected((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ email, selected }));
    } catch {}
    identify(email, { email, destinations: selected });
    track("Newsletter Subscribed", { email, destinations: selected });
    try {
      const sid = sessionStorage.getItem("voyage_session_id") || "";
      sessionStorage.setItem("voyage_last_subscribed_session", sid);
    } catch {}
    try { window.dispatchEvent(new Event("voyage:subscribed")); } catch {}
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary">Subscribe</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg z-[1100]">
        <form onSubmit={onSubmit}>
          <DialogHeader>
            <DialogTitle>Subscribe to VoyageCruise</DialogTitle>
            <DialogDescription>
              Get cruise deals and inspiration. Choose destinations you care about.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 space-y-4">
            <div>
              <label className="block text-sm font-medium">Email</label>
              <Input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <p className="text-sm font-medium">Destinations</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {DESTS.map((d) => (
                  <label key={d} className="flex items-center gap-2 text-sm">
                    <Checkbox checked={selected.includes(d)} onCheckedChange={() => toggle(d)} />
                    <span>{d}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter className="mt-6">
            <Button type="submit">Subscribe</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
