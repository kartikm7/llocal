import { cn } from '@renderer/utils/utils'
import { ComponentProps } from 'react'
import { VariantProps, cva } from 'class-variance-authority'

const cardVariants = cva('backdrop-blur-lg p-5 rounded-2xl max-w-full', {
  variants: {
    variant: {
      default: 'bg-opacity-20 dark:bg-opacity-20 bg-foreground dark:bg-background',
      noBackground: ''
    }
  },
  defaultVariants: {
    variant: 'default'
  }
})

export interface CardProps extends ComponentProps<'div'>, VariantProps<typeof cardVariants> { }
export const Card = ({
  className,
  variant,
  children,
  ...props
}: CardProps): React.ReactElement => {
  return <div className={cn(cardVariants({ variant, className }))} {...props}>
    {children}
  </div>
}