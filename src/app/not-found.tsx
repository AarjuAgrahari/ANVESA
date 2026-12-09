import Link from "next/link";
import { Compass } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonStyle } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 sm:px-6">
      <EmptyState
        icon={<Compass className="h-6 w-6" aria-hidden="true" />}
        title="Coordinates Not Found"
        description="The research route you requested does not exist in this workspace."
        action={
          <Link
            href="/"
            className={buttonStyle({ variant: "primary", size: "md" })}
          >
            Return to Home
          </Link>
        }
      />
    </div>
  );
}
