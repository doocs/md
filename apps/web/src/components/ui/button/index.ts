import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'

export { default as Button } from './Button.vue'

export const buttonVariants = cva(
  `inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50`,
  {
    variants: {
      variant: {
        default: `border border-transparent bg-primary text-primary-foreground hover:bg-primary/90`,
        destructive:
          `border border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/90`,
        outline:
          `border border-input bg-background hover:bg-accent hover:text-accent-foreground`,
        secondary:
          `border border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80`,
        ghost: `border border-transparent hover:bg-accent hover:text-accent-foreground`,
        link: `text-primary underline-offset-4 hover:underline`,
      },
      size: {
        default: `h-10 px-4 py-2`,
        xs: `h-7 rounded px-2`,
        sm: `h-9 rounded-md px-3`,
        lg: `h-11 rounded-md px-8`,
        icon: `h-10 w-10`,
      },
    },
    defaultVariants: {
      variant: `default`,
      size: `default`,
    },
  },
)

export type ButtonVariants = VariantProps<typeof buttonVariants>
