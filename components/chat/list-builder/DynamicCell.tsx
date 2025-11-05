'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { getLineCount } from '@/utils/table'
import { RowHeightValue } from '@/types/data-grid'
import { ExternalLink, Info } from 'lucide-react'
import { format } from 'date-fns'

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
}

const ensureProtocol = (url?: string) => {
  if (!url) return undefined
  const u = url.trim()
  return u.startsWith('http') ? u : `https://${u}`
}

export function DynamicCell({ cell, rowHeight, className }: DynamicCellProps) {
  if (!cell || cell.value === null || cell.value === undefined || cell.value === '') {
    return <span className={cn('text-muted-foreground', className)}>-</span>
  }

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
  if (cell.logo && cellType === 'string') {
    const lineCount = getLineCount(rowHeight)
    return (
      <div className={cn('flex items-center gap-2', className)}>
        {cell.logo && (
          <div className="relative shrink-0">
            <Image
              src={cell.logo}
              alt={value || ''}
              width={24}
              height={24}
              className="rounded object-cover"
              onError={e => {
                // Hide image on error
                e.currentTarget.style.display = 'none'
              }}
            />
          </div>
        )}
        <span
          className="whitespace-pre-line align-top flex-1"
          style={
            rowHeight === 'extra-tall'
              ? undefined
              : {
                  WebkitLineClamp: lineCount,
                  WebkitBoxOrient: 'vertical',
                  display: '-webkit-box',
                  overflow: 'hidden',
                }
          }
        >
          {value}
        </span>
      </div>
    )
  }

  // String type with source information (typically cells with citations)
  if (cell.source && cell.source.url && cellType === 'string') {
    const lineCount = getLineCount(rowHeight)
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className={cn('flex items-start gap-2 group', className)}>
            <span
              className="whitespace-pre-line align-top flex-1"
              style={
                rowHeight === 'extra-tall'
                  ? undefined
                  : {
                      WebkitLineClamp: lineCount,
                      WebkitBoxOrient: 'vertical',
                      display: '-webkit-box',
                      overflow: 'hidden',
                    }
              }
            >
              {value}
            </span>
            <Info className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground transition-colors" />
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

  // Default string type
  const lineCount = getLineCount(rowHeight)
  return (
    <span
      className={cn('whitespace-pre-line align-top block', className)}
      style={
        rowHeight === 'extra-tall'
          ? undefined
          : {
              WebkitLineClamp: lineCount,
              WebkitBoxOrient: 'vertical',
              display: '-webkit-box',
              overflow: 'hidden',
            }
      }
    >
      {value}
    </span>
  )
}
