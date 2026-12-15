import * as React from "react";
import { cn } from "@/lib/utils";
export function Panel({
  className,
  ...props
}: React.ComponentProps<"section">) {
  return <section className={cn("panel", className)} {...props} />;
}
