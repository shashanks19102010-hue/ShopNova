import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const variants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-200 disabled:pointer-events-none disabled:opacity-50", {
  variants: {
    variant: {
      default: "bg-brand-600 text-white hover:bg-brand-700",
      outline: "border border-[#c9c7bc] bg-transparent text-[#454a3d] hover:border-brand-500 hover:bg-brand-50",
      ghost: "text-[#5d6256] hover:bg-brand-50",
      destructive: "bg-rose-700 text-white hover:bg-rose-800"
    },
    size: {
      default: "h-10 px-4",
      sm: "h-9 px-3 text-[10px]",
      lg: "h-12 px-6 text-[10px] uppercase tracking-[.13em]",
      icon: "h-10 w-10"
    }
  },
  defaultVariants: { variant: "default", size: "default" }
});

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof variants> { block?: boolean; }
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, block, ...props }, ref) => (
  <button ref={ref} className={cn(variants({ variant, size }), block && "w-full", className)} {...props} />
));
Button.displayName = "Button";
