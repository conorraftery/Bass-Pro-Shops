import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Menu, X, ShoppingCart } from "lucide-react";
import { track } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";

const navItems = [
  { to: "/destinations", label: "Destinations" },
  { to: "/ships", label: "Ships" },
  { to: "/deals", label: "Deals" },
  { to: "/explore", label: "Explore" },
];

function CartCountBadge(){
  const { totalItems } = useCart();
  if (!totalItems) return null;
  return (
    <span className="absolute -right-2 -top-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] px-1">
      {totalItems}
    </span>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-white/70 backdrop-blur-md border-b border-white/30 shadow-[0_1px_0_0_rgba(255,255,255,0.1)] dark:bg-background/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground font-black tracking-tight">VC</span>
              <span className="sr-only">VoyageCruise</span>
            </Link>
            <Link to="/" className="hidden sm:block text-lg font-semibold tracking-tight text-primary">VoyageCruise</Link>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => track("Nav Click", { label: item.label, path: item.to, position: "header" })}
                className={({ isActive }) =>
                  cn(
                    "text-sm font-medium text-foreground/80 hover:text-foreground transition-colors",
                    isActive && "text-primary",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/cart" className="relative inline-flex items-center justify-center rounded-md border px-3 py-2 text-sm" onClick={() => track("Nav Click", { label: "Cart", path: "/cart", position: "header" })}>
              <ShoppingCart className="h-4 w-4" />
              <CartCountBadge />
              <span className="sr-only">Cart</span>
            </Link>
            <Button variant="ghost" asChild>
              <Link to="/explore" onClick={() => track("CTA", { label: "Sign in", location: "header" })}>Sign in</Link>
            </Button>
            <Button asChild>
              <Link to="/deals" onClick={() => track("CTA", { label: "Find a Cruise", location: "header" })}>Find a Cruise</Link>
            </Button>
          </div>

          <div className="md:hidden flex items-center gap-2">
            <Link to="/cart" className="relative inline-flex h-10 w-10 items-center justify-center rounded-md border" onClick={() => track("Nav Click", { label: "Cart", path: "/cart", position: "mobile" })}>
              <ShoppingCart className="h-5 w-5" />
              <CartCountBadge />
            </Link>
            <button
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-border text-foreground"
              aria-label="Toggle menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="md:hidden pb-4">
            <nav className="grid gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => { track("Nav Click", { label: item.label, path: item.to, position: "mobile" }); setOpen(false); }}
                  className={({ isActive }) =>
                    cn(
                      "block rounded-md px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground",
                      isActive && "text-primary",
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Button variant="ghost" asChild>
                  <Link to="/explore" onClick={() => { track("CTA", { label: "Sign in", location: "mobile" }); setOpen(false); }}>Sign in</Link>
                </Button>
                <Button asChild>
                  <Link to="/deals" onClick={() => { track("CTA", { label: "Find a Cruise", location: "mobile" }); setOpen(false); }}>Find a Cruise</Link>
                </Button>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
