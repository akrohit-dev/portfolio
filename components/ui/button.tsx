import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "ghost" | "accent";
  size?: "sm" | "md" | "lg";
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  // Destructure asChild so it is never forwarded to the <button> DOM element
  ({ className, variant = "default", size = "md", asChild: _asChild, ...props }, ref) => {
    const variants = {
      default:
        "bg-accent text-background font-semibold hover:bg-accent-hover shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)]",
      outline:
        "border border-accent/60 text-accent bg-transparent hover:bg-accent/10",
      ghost: "text-text-secondary hover:text-text-primary hover:bg-surface-2",
      accent:
        "bg-transparent border border-border text-text-primary hover:border-accent/50 hover:bg-surface-2",
    };

    const sizes = {
      sm: "px-4 py-1.5 text-sm rounded-lg",
      md: "px-6 py-2.5 text-sm rounded-xl",
      lg: "px-8 py-3.5 text-base rounded-xl",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer font-medium disabled:opacity-50 disabled:cursor-not-allowed",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";

export { Button };
