import { useLocation } from "react-router-dom";

export default function Placeholder() {
  const location = useLocation();
  const path = location.pathname.replace(/^\//, "");
  const title = path ? path.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()) : "Page";

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="rounded-xl border border-border bg-card p-8 shadow-sm">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">
          This is a placeholder for the {title.toLowerCase()} page. Tell me what content you want here and I will build it out next. The global navigation and styles are already applied.
        </p>
      </div>
    </div>
  );
}
