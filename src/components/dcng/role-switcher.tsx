import { Link, useLocation } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

const roles = [
  { to: "/", label: "Tenant View" },
  { to: "/landlord", label: "Landlord View" },
  { to: "/admin", label: "Admin View" },
] as const;

export function RoleSwitcher() {
  const { pathname } = useLocation();
  const active = pathname.startsWith("/landlord")
    ? "/landlord"
    : pathname.startsWith("/admin")
      ? "/admin"
      : "/";
  return (
    <nav
      aria-label="Demo role switcher"
      className="sticky top-0 z-40 bg-foreground px-3 py-2 text-background"
    >
      <div className="flex gap-1 rounded-full bg-background/10 p-1">
        {roles.map((r) => (
          <Link
            key={r.to}
            to={r.to}
            aria-current={active === r.to ? "page" : undefined}
            className={cn(
              "text-meta flex h-11 flex-1 items-center justify-center rounded-full font-semibold transition-colors",
              active === r.to
                ? "bg-background text-foreground shadow-sm"
                : "text-background/80 hover:bg-background/10",
            )}
          >
            {r.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
