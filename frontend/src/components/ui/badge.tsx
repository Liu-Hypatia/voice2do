import { cn } from "@/lib/utils";

export function Badge({ className, variant = "default", ...props }: React.HTMLAttributes<HTMLSpanElement> & { variant?: "default" | "secondary" }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 items-center rounded-full px-3 text-xs font-medium",
        variant === "default" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
        className
      )}
      {...props}
    />
  );
}
