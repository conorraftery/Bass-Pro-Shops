import { Link } from "react-router-dom";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground mt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider opacity-90">Plan</h3>
            <ul className="mt-4 space-y-2 text-sm opacity-90">
              <li><Link to="/deals" className="hover:underline">Cruise Deals</Link></li>
              <li><Link to="/destinations" className="hover:underline">Destinations</Link></li>
              <li><Link to="/ships" className="hover:underline">Our Ships</Link></li>
              <li><Link to="/explore" className="hover:underline">Why VoyageCruise</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider opacity-90">Before you sail</h3>
            <ul className="mt-4 space-y-2 text-sm opacity-90">
              <li><Link to="/explore" className="hover:underline">Travel Requirements</Link></li>
              <li><Link to="/explore" className="hover:underline">Shore Excursions</Link></li>
              <li><Link to="/explore" className="hover:underline">Beverage Packages</Link></li>
              <li><Link to="/explore" className="hover:underline">Specialty Dining</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider opacity-90">Support</h3>
            <ul className="mt-4 space-y-2 text-sm opacity-90">
              <li><Link to="/explore" className="hover:underline">Contact Us</Link></li>
              <li><Link to="/explore" className="hover:underline">FAQ</Link></li>
              <li><Link to="/explore" className="hover:underline">Accessibility</Link></li>
              <li><Link to="/explore" className="hover:underline">Travel Insurance</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider opacity-90">Connect</h3>
            <div className="mt-4 flex items-center gap-3">
              <a href="#" aria-label="Facebook" className="opacity-90 hover:opacity-100"><Facebook className="h-5 w-5" /></a>
              <a href="#" aria-label="Instagram" className="opacity-90 hover:opacity-100"><Instagram className="h-5 w-5" /></a>
              <a href="#" aria-label="Twitter" className="opacity-90 hover:opacity-100"><Twitter className="h-5 w-5" /></a>
              <a href="#" aria-label="YouTube" className="opacity-90 hover:opacity-100"><Youtube className="h-5 w-5" /></a>
            </div>
            <p className="mt-6 text-sm opacity-80">© {new Date().getFullYear()} VoyageCruise. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
