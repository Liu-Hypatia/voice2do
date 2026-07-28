import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "w-full resize-none rounded-lg border bg-background px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-muted-foreground focus:ring-2 focus:ring-primary",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
