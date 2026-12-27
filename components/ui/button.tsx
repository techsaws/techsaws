import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
const buttonVariants = cva(
  "button-motion inline-flex items-center justify-center gap-4 rounded-lg border border-transparent text-sm font-semibold leading-[1.4] hover:-translate-y-0.5 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:[&_svg]:translate-x-0.5 hover:[&_svg]:-translate-y-0.5",
        outline:
          "border-border bg-transparent text-foreground hover:bg-secondary",
        ghost: "bg-transparent text-foreground hover:bg-secondary",
      },
      size: {
        default: "min-h-12 px-5 py-3.5",
        icon: "size-11 min-h-11 rounded-full p-0",
        small: "min-h-11 px-4 py-[0.65rem]",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
