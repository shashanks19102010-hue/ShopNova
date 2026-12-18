import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const variants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-200 focus-visible:ring-offset-2 active:translate-y-px disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-accent-500 text-white shadow-sm hover:bg-accent-600 hover:shadow-md",
        primary: "bg-brand-600 text-white shadow-sm hover:bg-brand-700 hover:shadow-md",
        outline: "border border-[#C7D3E4] bg-white text-[#24436D] hover:border-brand-400 hover:bg-brand-50",
        ghost: "text-[#334866] hover:bg-brand-50 hover:text-brand-700",
        destructive: "bg-rose-700 text-white hover:bg-rose-800"
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-3 text-xs",
        lg: "h-12 px-6 text-xs uppercase tracking-[.08em]",
        icon: "h-10 w-10"
      }
    },
    defaultVariants: { variant: "default", size: "default" }
  }
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof variants> { block?: boolean; }
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, block, ...props }, ref) => (
  <button ref={ref} className={cn(variants({ variant, size }), block && "w-full", className)} {...props} />
));
Button.displayName = "Button";
