import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function SearchBar() {
  const navigate = useNavigate();
  const currentMonthIndex = new Date().getMonth();
  const monthOptions = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => (currentMonthIndex + i) % 12);
  }, [currentMonthIndex]);

  const [form, setForm] = useState({
    destination: "Caribbean",
    month: months[currentMonthIndex],
    duration: "6-9 nights",
    guests: 2,
  });

  const update = (key: keyof typeof form, value: any) =>
    setForm((f) => ({ ...f, [key]: value }));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      destination: form.destination,
      month: form.month,
      duration: form.duration,
      guests: String(form.guests),
    });
    track("Search Submitted", {
      destination: form.destination,
      month: form.month,
      duration: form.duration,
      guests: form.guests,
    });
    navigate(`/search?${params.toString()}`);
  };

  return (
    <form
      onSubmit={onSubmit}
      className="w-full rounded-xl bg-white/90 backdrop-blur-md shadow-xl ring-1 ring-black/5 p-4 md:p-5"
    >
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold uppercase tracking-wide text-foreground/70 mb-1">
            Destination
          </label>
          <select
            value={form.destination}
            onChange={(e) => update("destination", e.target.value)}
            className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {[
              "Caribbean",
              "Europe",
              "Alaska",
              "Mediterranean",
              "Asia",
              "Australia & New Zealand",
            ].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-foreground/70 mb-1">
            Month
          </label>
          <select
            value={form.month}
            onChange={(e) => update("month", e.target.value)}
            className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {monthOptions.map((m) => (
              <option key={m} value={months[m]}>
                {months[m]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-foreground/70 mb-1">
            Duration
          </label>
          <select
            value={form.duration}
            onChange={(e) => update("duration", e.target.value)}
            className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {["3-5 nights", "6-9 nights", "10+ nights"].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-foreground/70 mb-1">
            Guests
          </label>
          <input
            type="number"
            min={1}
            max={16}
            value={form.guests}
            onChange={(e) => update("guests", Number(e.target.value))}
            className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>
      <div className="mt-3 flex justify-end">
        <Button type="submit" className="w-full md:w-auto">Search Cruises</Button>
      </div>
    </form>
  );
}
