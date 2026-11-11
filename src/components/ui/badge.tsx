import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/src/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold tracking-wide transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border border-[#FF6B00]/40 bg-[#FF6B00]/10 text-[#FFA149]",
        secondary:
          "border border-white/10 bg-white/[0.04] text-slate-300",
        destructive:
          "border border-red-500/40 bg-red-500/10 text-red-400",
        outline:
          "border border-white/15 text-slate-300",
        success:
          "border border-emerald-500/40 bg-emerald-500/10 text-emerald-400",
        cyan:
          "border border-cyan-500/40 bg-cyan-500/10 text-cyan-300",
        amber:
          "border border-amber-500/40 bg-amber-500/10 text-amber-300"
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  className?: string;
  children?: React.ReactNode;
}

export function Badge({ className, variant, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {children}
    </div>
  );
}

export { badgeVariants };
