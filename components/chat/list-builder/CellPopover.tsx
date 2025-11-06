'use client'

import React from 'react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { ExternalLink, Globe } from 'lucide-react'
import Image from 'next/image'

interface CellPopoverProps {
  trigger: React.ReactNode
  children: React.ReactNode
  triggerClassName?: string
  contentClassName?: string
  side?: 'top' | 'right' | 'bottom' | 'left'
  align?: 'start' | 'center' | 'end'
  matchWidth?: boolean
  contentProps?: React.ComponentProps<typeof PopoverContent>
}

export function CellPopover({
  trigger,
  children,
  triggerClassName,
  contentClassName,
  side = 'right',
  align = 'start',
  matchWidth = true,
  contentProps,
}: CellPopoverProps) {
  const [popoverWidth, setPopoverWidth] = React.useState(0)
  const triggerRef = React.useRef<HTMLDivElement>(null)

  const handleOpenChange = (open: boolean) => {
    if (open && triggerRef.current && matchWidth) {
      setPopoverWidth(triggerRef.current.getBoundingClientRect().width)
    }
  }

  return (
    <Popover onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <div ref={triggerRef} className={cn('cursor-pointer', triggerClassName)}>
          {trigger}
        </div>
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align={align}
        style={matchWidth && popoverWidth > 0 ? { width: `${popoverWidth}px` } : undefined}
        className={cn(
          'min-w-xs break-words border border-border shadow-[0_10px_30px_-5px_rgba(0,0,0,0.11)] text-xs rounded-sm bg-accent p-1 whitespace-pre-wrap',
          contentClassName
        )}
        {...contentProps}
      >
        {children}
      </PopoverContent>
    </Popover>
  )
}

interface SourceInfoPopoverProps {
  trigger: React.ReactNode
  source: {
    reasoning?: string
    snippet?: string
    url?: string
  }
  triggerClassName?: string
  ensureProtocol?: (url?: string) => string | undefined
}

export function SourceInfoPopover({
  trigger,
  source,
  triggerClassName,
  ensureProtocol,
}: SourceInfoPopoverProps) {
  const defaultEnsureProtocol = (url?: string) => {
    if (!url) return undefined
    const u = url.trim()
    return u.startsWith('http') ? u : `https://${u}`
  }

  const ensureProtocolFn = ensureProtocol || defaultEnsureProtocol

  const getDomain = (url?: string) => {
    if (!url) return ''
    try {
      const urlObj = new URL(ensureProtocolFn(url) || url)
      return urlObj.hostname.replace('www.', '')
    } catch {
      return url
    }
  }

  return (
    <CellPopover trigger={trigger} triggerClassName={triggerClassName} contentClassName="max-w-sm">
      <div className="space-y-1 ">
        {source.url && (
          <p className="p-1.5 rounded-sm bg-background">
            <Link
              href={ensureProtocolFn(source.url) || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 hover:underline flex items-center gap-1 break-all "
            >
              <Globe className="size-3 mt-0.5" /> {source.url}
            </Link>
          </p>
        )}
        {source.reasoning && (
          <div className="p-2 rounded-sm bg-background">
            <p className="font-semibold text-xs mb-1">Reasoning:</p>
            <p className="text-xs">{source.reasoning}</p>
          </div>
        )}
      </div>
    </CellPopover>
  )
}

interface DescriptionPopoverProps {
  description: string
  triggerClassName?: string
  textClassName?: string
  textStyle?: React.CSSProperties
  name?: string
}

export function DescriptionPopover({
  description,
  triggerClassName,
  textClassName,
  textStyle,
  name,
}: DescriptionPopoverProps) {
  return (
    <CellPopover
      trigger={
        <div className={cn('whitespace-pre-line align-top block', textClassName)} style={textStyle}>
          {description}
        </div>
      }
      triggerClassName={triggerClassName}
    >
      {name && <p className="font-semibold text-xs mb-1 p-1.5 rounded-sm bg-background">{name}</p>}
      <div className="bg-background p-2 rounded-sm">
        <p className="font-semibold text-xs mb-1">Description:</p>
        <p className="text-xs">{description}</p>
      </div>
    </CellPopover>
  )
}

interface CardPopoverProps {
  trigger: React.ReactNode
  children: React.ReactNode
  triggerClassName?: string
  contentClassName?: string
  side?: 'top' | 'right' | 'bottom' | 'left'
  align?: 'start' | 'center' | 'end'
  matchWidth?: boolean
  contentProps?: React.ComponentProps<typeof PopoverContent>
}

const cards = [
  {
    card_type: 'contact',
    logo: 'www.logurl.com',
    title: 'Max Mustermann',
    subtitle: 'Managing Partner',
    link: 'max@mustermann.com',
  },
  {
    card_type: 'contact',
    logo: 'www.logurl.com',
    title: 'Max Mustermann',
    subtitle: 'Managing Partner',
    link: 'max@mustermann.com',
  },
]

export function CardPopover({
  trigger,
  children,
  triggerClassName,
  contentClassName,
  contentProps,
}: CardPopoverProps) {
  return (
    <CellPopover
      trigger={trigger}
      triggerClassName={triggerClassName}
      contentClassName={contentClassName}
    >
      <div className="flex flex-col gap-2 p-2 bg-background">
        {cards.map(card => (
          <div key={card.title} className="flex flex-col gap-2 p-2 bg-background">
            <div className="flex flex-col gap-2">
              <Image src={card.logo || ''} alt={card.title} width={24} height={24} />
              <h3 className="text-sm font-semibold">{card.title}</h3>
              <p className="text-sm text-gray-500">{card.subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </CellPopover>
  )
}
