import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

// Varian mengikuti komponen Button di Figma: Style (primary/secondary/highlight/destructive) × Size (md/lg) × State.
// Hover/pressed dibuat lewat CSS (bukan varian Figma). Target sentuh minimal 44 px.
// Micro interaction: hover terangkat 1px + bayangan, ditekan mengecil ke 97%.
// `group/btn` dipakai ikon panah di dalam tombol (`group-hover/btn:translate-x-1`) agar ikut bergeser.
const buttonVariants = cva(
  'group/btn inline-flex items-center justify-center gap-2 rounded-md text-sm font-semibold transition-[color,background-color,border-color,box-shadow,translate,scale] duration-200 ease-lembut active:translate-y-0 active:scale-[0.97] active:shadow-none disabled:pointer-events-none disabled:border disabled:border-border-default disabled:bg-bg-card disabled:text-text-secondary',
  {
    variants: {
      variant: {
        primary:
          'bg-primary text-text-on-primary hover:-translate-y-px hover:bg-primary/90 hover:shadow-[0_8px_18px_-8px_rgb(107_62_38/0.6)] active:bg-primary/80',
        secondary: 'border border-primary bg-transparent text-primary hover:-translate-y-px hover:bg-bg-card',
        highlight:
          'bg-highlight text-text-on-primary hover:-translate-y-px hover:bg-highlight/90 hover:shadow-[0_8px_18px_-8px_rgb(158_59_36/0.6)] active:bg-highlight/80',
        destructive:
          'bg-error text-text-on-primary hover:-translate-y-px hover:bg-error/90 hover:shadow-[0_8px_18px_-8px_rgb(158_42_43/0.6)] active:bg-error/80',
      },
      size: { md: 'h-11 px-5', lg: 'h-13 px-6 text-base' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean
  loading?: boolean
}

export function Button({ className, variant, size, asChild, loading, children, disabled, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button'
  return (
    <Comp
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      aria-busy={loading}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {children}
        </>
      )}
    </Comp>
  )
}
