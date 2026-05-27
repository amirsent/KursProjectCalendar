import { useState } from "react";
import { Business } from "../features/ui/types";

export function BusinessLogo({ business }: { business: Pick<Business, "name" | "logoUrl"> }) {
  const [failed, setFailed] = useState(false);
  const initials = business.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  if (failed || !business.logoUrl) {
    return <span className="logo-fallback">{initials || "BC"}</span>;
  }

  return <img src={business.logoUrl} alt={business.name} onError={() => setFailed(true)} />;
}
