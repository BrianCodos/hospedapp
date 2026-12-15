import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ContainerProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "section" | "main";
  size?: "wide" | "reading";
};
/** Shared page edges. Internal cards own their padding, never the page gutter. */
export function Container({
  as: Tag = "div",
  size = "wide",
  className,
  ...props
}: ContainerProps) {
  return (
    <Tag
      className={cn(
        "layout-container",
        size === "reading" && "layout-container-reading",
        className,
      )}
      {...props}
    />
  );
}
