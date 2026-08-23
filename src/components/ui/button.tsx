import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "soft" | "danger" | "outline";
  size?: "sm" | "md" | "lg" | "icon";
};

export function Button({
  className,
  variant = "ghost",
  size = "md",
  ...props
}: Props) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 ease-out disabled:opacity-40",
        size === "sm" && "h-8 rounded-lg px-3 text-xs",
        size === "md" && "h-10 rounded-xl px-4 text-sm",
        size === "lg" && "h-12 rounded-2xl px-5 text-sm",
        size === "icon" && "size-10 rounded-xl",
        variant === "primary" &&
          "bg-accent text-accent-fg hover:opacity-90",
        variant === "ghost" &&
          "text-muted hover:bg-ink/6 hover:text-ink",
        variant === "soft" &&
          "bg-accent-soft text-accent hover:opacity-90",
        variant === "danger" &&
          "text-danger hover:bg-danger/10",
        variant === "outline" &&
          "border border-border text-ink hover:bg-ink/5",
        className,
      )}
      {...props}
    />
  );
}
