import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from './utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 cursor-pointer',
  {
    variants: {
      variant: {
        primary: 'bg-brand-900 text-canvas hover:bg-brand-800 shadow-sm hover:shadow-md',
        accent: 'bg-accent text-brand-950 hover:bg-accent-dark shadow-sm hover:shadow-md',
        outline: 'border border-line bg-white/70 text-brand-900 hover:bg-secondary/70',
        ghost: 'text-brand-900 hover:bg-secondary/70',
        dark: 'bg-brand-950 text-canvas hover:bg-brand-900',
        link: 'text-brand-800 underline-offset-4 hover:underline px-0',
      },
      size: {
        sm: 'h-9 px-4 text-xs',
        md: 'h-11 px-5',
        lg: 'h-13 px-7 text-[15px]',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
    );
  },
);
Button.displayName = 'Button';
