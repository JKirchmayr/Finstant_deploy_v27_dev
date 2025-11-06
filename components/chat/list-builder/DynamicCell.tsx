'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { getLineCount } from '@/utils/table'
import { RowHeightValue } from '@/types/data-grid'
import { ExternalLink, Info } from 'lucide-react'
import { format } from 'date-fns'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { EntityData } from '../chat.types'
import { useTableMatrix } from '../TableMatrixContext'

function transformRowToEntityData(row: any): EntityData {
  const cells = row?.cells || {}
  const evaluation_data = row?.evaluation_data || {}

  // Find the cell IDs by their KEY.
  const nameCell = Object.values(cells).find((c: any) => c.key === 'NAME') as any
  const descCell = Object.values(cells).find((c: any) => c.key === 'DESCRIPTION') as any

  return {
    NAME: nameCell?.value || 'N/A',
    LOGO: nameCell?.logo || '',
    DESCRIPTION: descCell?.value || '',
    EVALUATIONS: evaluation_data?.evaluations || [],
  }
}

interface CellData {
  key: string
  value: any
  type: string
  logo?: string
  source?: {
    snippet?: string
    url?: string
    reasoning?: string
  }
}

interface DynamicCellProps {
  cell: CellData | null | undefined
  rowHeight: RowHeightValue
  className?: string
  isStreaming: boolean
  [key: string]: any
}

const ensureProtocol = (url?: string) => {
  if (!url) return undefined
  const u = url.trim()
  return u.startsWith('http') ? u : `https://${u}`
}

export function DynamicCell({
  cell,
  rowHeight,
  className,
  isStreaming,
  ...rest
}: DynamicCellProps) {
  const { openEntityPopup, openEmployeePopup } = useTableMatrix()
  const [imgError, setImgError] = useState(false)
  const lineCount = getLineCount(rowHeight)

  if (!cell || cell.value === null || cell.value === undefined || cell.value === '') {
    return <span className={cn('text-muted-foreground', className)}>-</span>
  }
  console.log('rest', { rest })

  const cellType = (cell.type || '').toLowerCase()
  const value = cell.value

  // URL type cell
  if (cellType === 'url') {
    const url = ensureProtocol(value)
    return (
      <Link
        href={url || '#'}
        target="_blank"
        rel="noopener noreferrer"
        className={cn('text-blue-600 hover:underline truncate flex items-center gap-1', className)}
      >
        {value}
        <ExternalLink className="size-3 shrink-0" />
      </Link>
    )
  }

  if (cell.key.toLowerCase() === 'employees' || cell.key === 'CONTACT_INFO') {
    return (
      <button
        onClick={() => openEmployeePopup(value)}
        className="text-blue-600 hover:underline text-left"
      >
        {Array.isArray(value) ? `${value.length} People` : value}
      </button>
    )
  }

  // Number type cell
  if (cellType === 'number') {
    return (
      <span className={cn('block h-full whitespace-normal tabular-nums', className)}>
        {typeof value === 'number'
          ? new Intl.NumberFormat().format(value)
          : value || <span className="text-muted-foreground">n/a</span>}
      </span>
    )
  }

  // Date/Datetime type cell
  if (cellType === 'date' || cellType === 'datetime') {
    try {
      const dateValue = typeof value === 'string' ? new Date(value) : value
      return (
        <span className={cn('tabular-nums', className)}>
          {dateValue ? (
            format(dateValue, 'dd/MM/yyyy')
          ) : (
            <span className="text-muted-foreground">n/a</span>
          )}
        </span>
      )
    } catch {
      return <span className={cn('text-muted-foreground', className)}>n/a</span>
    }
  }

  // String type with logo (typically NAME column)
  if ((cell.logo && cellType === 'string') || cell.key.toLowerCase() === 'name') {
    const fallbackUrl = `https://ui-avatars.com/api/?name=${value}&background=random`

    return (
      <button
        className={cn('flex items-center gap-2 text-left hover:underline', className)}
        onClick={() => {
          const entity = transformRowToEntityData(rest)
          openEntityPopup(entity)
        }}
      >
        <div className="relative shrink-0">
          <Image
            src={cell?.logo || `https://ui-avatars.com/api/?name=${value}&background=random`}
            alt={value || ''}
            width={24}
            height={24}
            className="rounded object-cover overflow-hidden"
            onError={e => {
              ;(e.currentTarget as HTMLImageElement).src = fallbackUrl
            }}
            unoptimized
          />
        </div>

        <span
          className="whitespace-pre-line align-top flex-1"
          style={{
            WebkitLineClamp: lineCount,
            WebkitBoxOrient: 'vertical',
            display: '-webkit-box',
            overflow: 'hidden',
          }}
        >
          {value}
        </span>
      </button>
    )
  }

  // String type with source information (typically cells with citations)
  if (cell.source && cell.source.url && cellType === 'string') {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={cn('flex items-start gap-2 group', className)}>
            <span
              className="whitespace-pre-line align-top flex-1"
              style={{
                WebkitLineClamp: lineCount,
                WebkitBoxOrient: 'vertical',
                display: '-webkit-box',
                overflow: 'hidden',
              }}
            >
              {value}
            </span>
            <Info className="size-3 shrink-0 mt-1 text-muted-foreground group-hover:text-foreground transition-colors" />
          </div>
        </TooltipTrigger>
        <TooltipContent side="left" className="max-w-sm">
          <div className="space-y-2">
            {cell.source.reasoning && (
              <div>
                <p className="font-semibold text-xs mb-1">Reasoning:</p>
                <p className="text-xs">{cell.source.reasoning}</p>
              </div>
            )}
            {cell.source.snippet && (
              <div>
                <p className="font-semibold text-xs mb-1">Source:</p>
                <p className="text-xs">{cell.source.snippet}</p>
              </div>
            )}
            {cell.source.url && (
              <Link
                href={ensureProtocol(cell.source.url) || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline flex items-center gap-1 mt-1"
              >
                View source <ExternalLink className="size-3" />
              </Link>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    )
  }

  if (cell.key.toLowerCase() === 'description' && typeof value === 'string') {
    const [popoverWidth, setPopoverWidth] = React.useState(0)
    const triggerRef = React.useRef<HTMLDivElement>(null)

    const handleOpenChange = (open: boolean) => {
      if (open && triggerRef.current) {
        setPopoverWidth(triggerRef.current.getBoundingClientRect().width)
      }
    }

    return (
      <Popover onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <div
            ref={triggerRef}
            className={cn('whitespace-pre-line align-top block cursor-pointer', className)}
            style={{
              WebkitLineClamp: lineCount,
              WebkitBoxOrient: 'vertical',
              display: '-webkit-box',
              overflow: 'hidden',
            }}
          >
            {value}
          </div>
        </PopoverTrigger>
        <PopoverContent
          side="right"
          align="start"
          // sideOffset={-26}
          // alignOffset={-16}
          style={{ width: `${popoverWidth}px` }}
          className="min-w-xs break-words shadow-none text-xs rounded-none p-3 whitespace-pre-wrap"
        >
          <p>{value}</p>
        </PopoverContent>
      </Popover>
    )
  }

  // Default string type

  return (
    <span
      className={cn('whitespace-pre-line align-top block', className)}
      style={{
        WebkitLineClamp: lineCount,
        WebkitBoxOrient: 'vertical',
        display: '-webkit-box',
        overflow: 'hidden',
      }}
    >
      {value}
    </span>
  )
}
