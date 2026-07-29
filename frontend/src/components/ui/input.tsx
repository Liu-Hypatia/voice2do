import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-11 w-full rounded-lg border bg-card/80 px-4 text-sm outline-none transition placeholder:text-muted-foreground/72 focus:border-primary/35 focus:ring-4 focus:ring-primary/10",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";
