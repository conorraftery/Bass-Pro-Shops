import SearchBar from "@/components/common/SearchBar";
import { track, identify } from "@/lib/analytics";
import SafeImage from "@/components/common/SafeImage";

import { useCart } from "@/hooks/use-cart";
import { useProfileDestinations, matchDealsByDestinations } from "@/hooks/use-profile";
import { useNavigate, Link } from "react-router-dom";

export default function Index() {
  return (
    <div>
      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-0">
          <SafeImage
            src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=2940&auto=format&fit=crop"
            alt="Tropical island and cruise ship"
            className="h-[75vh] w-full object-cover"
            loading="eager"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/50" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-28 pb-16 md:pb-24">
          <div className="max-w-3xl text-white">
            <p className="text-sm font-semibold uppercase tracking-widest text-white/90">Limited-time offer</p>
            <h1 className="mt-3 text-4xl md:text-6xl font-extrabold leading-tight">
              Discover Your Ocean Escape
            </h1>
            <p className="mt-4 text-lg md:text-xl text-white/90 max-w-2xl">
              Flexible, freestyle cruising. Award-winning ships. Sail to over 450 destinations worldwide.
            </p>
          </div>
          <div className="mt-8 max-w-4xl">
            <SearchBar />
          </div>
        </div>
      </section>

      {/* Personalized For You */}
      <ForYou />

      {/* Deals */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Top Cruise Deals</h2>
          <Link to="/deals" className="text-sm font-medium text-primary hover:underline" onClick={() => track("CTA", { label: "View all deals", location: "deals_section_header" })}>View all deals</Link>
        </div>
        <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
          {deals.map((deal) => (
            <DealCard key={deal.title} deal={deal} section="deals" />
          ))}
        </div>
      </section>

      {/* Destinations */}
      <section className="bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Sail To Iconic Destinations</h2>
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {destinations.map((d) => (
              <button
                type="button"
                key={d.name}
                className="group relative overflow-hidden rounded-xl"
                onClick={() => {
                  track("Destination Click", { type: "destination", name: d.name, slug: slugify(d.name) });
                  try {
                    const KEY = "voyage_destination_counts";
                    const raw = sessionStorage.getItem(KEY);
                    const counts: Record<string, number> = raw ? JSON.parse(raw) : {};
                    counts[d.name] = (counts[d.name] || 0) + 1;
                    sessionStorage.setItem(KEY, JSON.stringify(counts));
                    let most = d.name;
                    let max = -1;
                    for (const [name, c] of Object.entries(counts)) {
                      if (c > max) { max = c; most = name; }
                    }
                    identify({ most_frequent_destination_viewed: most });
                  } catch {}
                }}
              >
                <SafeImage src={d.image} alt={d.name} className="h-40 md:h-56 w-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" decoding="async" />
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors" />
                <div className="absolute inset-x-0 bottom-0 p-3 md:p-4 text-white">
                  <p className="text-sm md:text-base font-semibold drop-shadow">{d.name}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid md:grid-cols-3 gap-6">
          {perks.map((p) => (
            <div
              key={p.title}
              role="button"
              tabIndex={0}
              onClick={() => track("Info Card Click", { type: "perk", title: p.title, kicker: p.kicker })}
              onKeyDown={(e) => { if (e.key === "Enter") track("Info Card Click", { type: "perk", title: p.title, kicker: p.kicker }); }}
              className="cursor-pointer rounded-xl border border-border bg-card p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <p className="text-sm font-semibold text-primary">{p.kicker}</p>
              <h3 className="mt-2 text-xl font-semibold">{p.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA banner */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <SafeImage src="https://images.unsplash.com/photo-1510151415696-4c2f0be9d8bf?q=80&w=2940&auto=format&fit=crop" alt="Ocean sunset" className="h-full w-full object-cover" loading="eager" decoding="async" />
          <div className="absolute inset-0 bg-primary/80 mix-blend-multiply" />
        </div>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 text-primary-foreground">
          <div className="max-w-3xl">
            <h3 className="text-2xl md:text-3xl font-bold">Ready to Sail?</h3>
            <p className="mt-2 text-white/90">Lock in limited-time offers and explore our most popular sailings. Sunshine and savings await.</p>
            <div className="mt-5">
              <Link to="/deals" className="inline-flex items-center rounded-md bg-white px-5 py-3 text-sm font-semibold text-primary shadow-sm hover:bg-white/90" onClick={() => track("CTA", { label: "See Cruise Deals", location: "cta_banner" })}>See Cruise Deals</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function slugify(input: string) {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function ForYou() {
  const { destinations, userId } = useProfileDestinations();
  if (!userId || !destinations || destinations.length === 0) return null;
  const picks = matchDealsByDestinations(deals, destinations);
  if (picks.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <div className="mb-2 text-sm text-muted-foreground">For You</div>
      <h2 className="text-2xl md:text-3xl font-bold tracking-tight">Trips we think you’ll love</h2>
      <p className="mt-1 text-sm text-muted-foreground">Based on your interests: {destinations.join(", ")}</p>
      <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-6">
        {picks.slice(0, 8).map((deal) => (
          <DealCard key={deal.title} deal={deal} section="for_you" />
        ))}
      </div>
    </section>
  );
}

function DealCard({ deal, section = "deals" }: { deal: { title: string; desc: string; nights: number; price: string; badge: string; image: string }; section?: "deals" | "for_you" }) {
  const { addItem } = useCart();
  const navigate = useNavigate();
  const priceNumber = parseFloat(deal.price.replace(/[^0-9.]/g, ""));
  const id = slugify(deal.title);
  const addToCart = () => {
    addItem({ id, title: deal.title, price: priceNumber, nights: deal.nights, image: deal.image });
  };

  const openDeal = () => {
    track("Deal Click", { type: "deal", id, title: deal.title, price: priceNumber, nights: deal.nights, section });
  };

  return (
    <article className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm cursor-pointer" onClick={openDeal} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") openDeal(); }}>
      <div className="relative">
        <SafeImage src={deal.image} alt="" className="h-44 w-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" decoding="async" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute bottom-2 left-2 rounded-md bg-white/90 px-2 py-1 text-xs font-semibold">{deal.badge}</div>
      </div>
      <div className="p-4">
        <h3 className="text-lg font-semibold leading-snug">{deal.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{deal.desc}</p>
        <div className="mt-3 flex items-center justify-between text-sm">
          <div>
            <span className="font-semibold text-primary">From {deal.price}</span>
            <span className="text-muted-foreground"> • {deal.nights} nights</span>
          </div>
          <button onClick={(e) => { e.stopPropagation(); addToCart(); }} className="inline-flex items-center rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90">
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}

const deals = [
  {
    title: "Caribbean Getaway from Miami",
    desc: "Bahamas, St. Thomas & Tortola",
    nights: 7,
    price: "$499",
    badge: "35% Off + Free at Sea",
    image:
      "https://images.unsplash.com/photo-1560264280-88b68371db39?q=80&w=2070&auto=format&fit=crop",
  },
  {
    title: "Explore the Mediterranean",
    desc: "Barcelona to Rome",
    nights: 9,
    price: "$749",
    badge: "Best Seller",
    image:
      "https://images.pexels.com/photos/3601424/pexels-photo-3601424.jpeg?auto=compress&cs=tinysrgb&w=2400",
  },
  {
    title: "Alaska Glacier Adventure",
    desc: "Seattle Roundtrip",
    nights: 7,
    price: "$699",
    badge: "Kids Sail Free",
    image:
      "https://images.pexels.com/photos/6451234/pexels-photo-6451234.jpeg?auto=compress&cs=tinysrgb&w=2400",
  },
  {
    title: "Greek Isles Discovery",
    desc: "Santorini, Mykonos & Crete",
    nights: 10,
    price: "$1,099",
    badge: "Limited Time",
    image:
      "https://images.pexels.com/photos/12848182/pexels-photo-12848182.jpeg?auto=compress&cs=tinysrgb&w=2400",
  },
];

const destinations = [
  {
    name: "Caribbean",
    image:
      "https://images.pexels.com/photos/457882/pexels-photo-457882.jpeg?auto=compress&cs=tinysrgb&w=2400",
  },
  {
    name: "Alaska",
    image:
      "https://images.pexels.com/photos/26618541/pexels-photo-26618541.jpeg?auto=compress&cs=tinysrgb&w=2400",
  },
  {
    name: "Mediterranean",
    image:
      "https://images.pexels.com/photos/161815/santorini-oia-greece-water-161815.jpeg?auto=compress&cs=tinysrgb&w=2400",
  },
  {
    name: "Hawaii",
    image:
      "https://images.unsplash.com/photo-1542259009477-d625272157b7?q=80&w=2570&auto=format&fit=crop",
  },
  {
    name: "Northern Europe",
    image:
      "https://images.unsplash.com/photo-1469796466635-455ede028aca?q=80&w=2574&auto=format&fit=crop",
  },
  {
    name: "Asia",
    image:
      "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?q=80&w=2574&auto=format&fit=crop",
  },
  {
    name: "Greek Isles",
    image:
      "https://images.pexels.com/photos/12848182/pexels-photo-12848182.jpeg?auto=compress&cs=tinysrgb&w=2400",
  },
  {
    name: "Australia",
    image:
      "https://images.pexels.com/photos/2193300/pexels-photo-2193300.jpeg?auto=compress&cs=tinysrgb&w=2400",
  },
];

const perks = [
  {
    kicker: "Free at Sea",
    title: "Choose up to 5 free offers",
    desc: "From open bar and specialty dining to excursion credits and Wi‑Fi, enjoy more included value on every sailing.",
  },
  {
    kicker: "Flexibility",
    title: "No fixed dining times",
    desc: "Dine when and where you want with no formal dress codes and a variety of cuisines from around the world.",
  },
  {
    kicker: "Award‑winning fleet",
    title: "Modern ships designed for fun",
    desc: "From top‑deck racing and waterparks to Broadway shows and spa retreats, there’s something for everyone.",
  },
];
