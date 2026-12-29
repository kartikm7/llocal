import { VariantProps, cva } from 'class-variance-authority'
import React, { ComponentProps, ReactNode, useState } from 'react'
import { cn } from '@renderer/utils/utils'
import { IoIosArrowDown } from 'react-icons/io'
import { PiCircleNotch } from 'react-icons/pi'

const AccordionVariants = cva('', {
  variants: {
    variant: {
      base: 'w-full p-2 rounded-xl cursor-pointer transition-all'
    }
  },
  defaultVariants: {
    variant: 'base'
  }
})
interface AccordionProps extends ComponentProps<'div'>, VariantProps<typeof AccordionVariants> {
  title: ReactNode
  content?: string
  loading?: boolean
  initialOpen?: boolean
  running?: boolean
  icon?: ReactNode
  titleClassName?: string
  contentClassName?: string
}

interface AccordionTitleProps extends ComponentProps<'div'> {
  title: ReactNode
  loading: boolean
  open: boolean
  icon?: ReactNode
}

export const AccordionTitle = ({
  title,
  loading,
  open,
  icon,
  className,
  ...props
}: AccordionTitleProps): React.ReactElement => {
  return (
    <p role="button" className={cn('flex items-center gap-2', className)} {...props}>
      <span className="flex items-center gap-2">
        {icon}
        {loading && <PiCircleNotch className="animate-spin" size={14} />}
        <span>{title}</span>
      </span>
      <span className={`transition-all ${open && 'rotate-180'} `}>
        <IoIosArrowDown />
      </span>
    </p>
  )
}

export const Accordion = ({
  title,
  content = '',
  running = false,
  loading = false,
  initialOpen = undefined,
  icon = undefined,
  titleClassName,
  contentClassName,
  className,
  variant,
  children = undefined,
  ...props
}: AccordionProps): React.ReactElement => {
  const [open, setOpen] = useState(initialOpen)
  return (
    <div className={cn(AccordionVariants({ variant, className }))} {...props}>
      <AccordionTitle
        title={title}
        loading={loading}
        open={open ?? running}
        icon={icon}
        className={titleClassName}
        onClick={(e) => {
          e.preventDefault()
          setOpen((pre) => !pre)
        }}
      />
      <div
        className={`grid overflow-hidden transition-all duration-300 ${(open ?? running) ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        {/* decoration lives on the inner wrapper: when the row is 0fr it is clipped, so a closed accordion measures zero */}
        <div
          className={cn(
            'overflow-hidden border-l-[1px] border-opacity-50 p-2 py-1',
            contentClassName
          )}
        >
          {children || content}
        </div>
      </div>
    </div>
  )
}