import { FlaskConical } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

interface SampleDataBadgeProps {
  label?: string;
}

export function SampleDataBadge({ label = "Sample Corpus" }: SampleDataBadgeProps) {
  return (
    <Badge tone="lavender" className="font-normal">
      <FlaskConical className="h-3 w-3" aria-hidden="true" />
      {label}
    </Badge>
  );
}
