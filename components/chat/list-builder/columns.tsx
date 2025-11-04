'use client'

import React from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { useChatStore } from '@/store/chatStore'
import Link from 'next/link'
import { Checkbox } from '@/components/ui/checkbox'
import { format } from 'date-fns'
import { DynamicHeader } from './DynamicHeader'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'
import { SchemaColumnType } from '../chat.types'
import { RowHeightValue } from '@/types/data-grid'
import { getLineCount } from '@/utils/table'

const PulseLoading = () => {
  return (
    <p className="flex gap-1 items-center animate-pulse">
      <span className="animate-ping size-1 bg-green-600 rounded-full mx-1" />
      Reading
    </p>
  )
}

// removed static header; using DynamicHeader

const toTitle = (key: string) => {
  if (!key) return ''
  return key
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .replace(/\b\w/g, s => s.toUpperCase())
}

const ensureProtocol = (url?: string) => {
  if (!url) return undefined
  const u = url.trim()
  return u.startsWith('http') ? u : `https://${u}`
}

export const generateColumns = (
  type: 'company' | 'investor' | 'transaction' | 'people',
  rowHeight: RowHeightValue,
  isStreaming: boolean,
  schemaColumnsInput: SchemaColumnType[]
): ColumnDef<any>[] => {
  let columns: ColumnDef<any>[] = [
    {
      id: 'select',
      size: 50,
      maxSize: 50,
      header: ({ table }) => (
        <div className="flex justify-center items-center">
          <Checkbox
            checked={table.getIsAllPageRowsSelected()}
            onCheckedChange={value => table.toggleAllPageRowsSelected(!!value)}
            aria-label="Select all"
            disabled={isStreaming}
            className={isStreaming ? 'cursor-not-allowed' : 'cursor-pointer'}
          />
        </div>
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={value => row.toggleSelected(!!value)}
          aria-label="Select row"
          disabled={isStreaming}
          className={isStreaming ? 'cursor-not-allowed' : 'cursor-pointer'}
        />
      ),
    },
    {
      id: 'rowNumber',
      size: 50,
      maxSize: 50,
      header: () => <p className="w-full text-center">#</p>,
      cell: ({ row }) => (
        <div className="text-center font-medium tabular-nums">{row.index + 1}</div>
      ),
    },
  ]

  const { setIsAddColumnSheetOpen } = useChatStore()
  const schemaColumns = Array.isArray(schemaColumnsInput) ? (schemaColumnsInput as any[]) : []

  // icon mapping now handled inside DynamicHeader

  const sorted = [...schemaColumns].sort(
    (a, b) => (a?.column_position || 0) - (b?.column_position || 0)
  )

  console.log({ sorted })

  const dynamicCols: ColumnDef<any>[] = sorted.map((schema: SchemaColumnType) => {
    const key = (schema?.key || '').toString()
    const label = schema?.column_name || toTitle(key)
    const dataType = (schema?.data_type || '').toString().toLowerCase()
    const meta = schema?.metadata || {}

    if (!key) {
      return {
        id: `col_${Math.random().toString(36).slice(2)}`,
        header: () => <span />,
        cell: () => <span />,
      }
    }

    if (dataType === 'url') {
      return {
        accessorKey: key,
        header: ({ column }) => (
          <DynamicHeader
            label={label}
            iconKey={meta.icon}
            sortable={!!meta.sortable}
            filterable={!!meta.filterable}
            column={column}
          />
        ),
        cell: ({ row }) => {
          const url = ensureProtocol(row?.original?.[key])
          return url ? (
            <Link href={url} target="_blank" className="text-blue-600 hover:underline truncate">
              {row?.original?.[key]}
            </Link>
          ) : (
            <span className="text-muted-foreground">-</span>
          )
        },
      }
    }

    if (dataType === 'number') {
      return {
        accessorKey: key,
        header: ({ column }) => (
          <DynamicHeader
            label={label}
            iconKey={meta.icon}
            sortable={!!meta.sortable}
            filterable={!!meta.filterable}
            column={column}
          />
        ),
        cell: ({ row }) => {
          const val = row?.original?.[key]
          return (
            <span className="block h-full whitespace-normal">
              {typeof val === 'number'
                ? new Intl.NumberFormat().format(val)
                : val || <span className="text-muted-foreground">n/a</span>}
            </span>
          )
        },
      }
    }

    if (dataType === 'date' || dataType === 'datetime') {
      return {
        accessorKey: key,
        header: ({ column }) => (
          <DynamicHeader
            label={label}
            iconKey={meta.icon}
            sortable={!!meta.sortable}
            filterable={!!meta.filterable}
            column={column}
          />
        ),
        cell: ({ row }) => {
          const val = row?.original?.[key]
          return val ? (
            <span>{format(val, 'DD/MM/YYYY')}</span>
          ) : (
            <span className="text-muted-foreground">n/a</span>
          )
        },
        size: 120,
        maxSize: 140,
      }
    }

    return {
      accessorKey: key,
      header: ({ column }) => (
        <DynamicHeader
          label={label}
          iconKey={meta.icon}
          sortable={!!meta.sortable}
          filterable={!!meta.filterable}
          column={column}
        />
      ),
      cell: ({ row }) => (
        <span
          className={` whitespace-pre-line align-top`}
          style={{
            WebkitLineClamp: getLineCount(rowHeight),
            WebkitBoxOrient: 'vertical',
            display: '-webkit-box',
            overflow: 'hidden',
          }}
        >
          {row?.original?.[key] || <span className="text-muted-foreground size-full">n/a</span>}
        </span>
      ),
      size: 120,
    }
  })

  const addColumns: ColumnDef<any>[] = [
    {
      id: 'addColumn',
      header: () => (
        <Button
          variant="ghost"
          size="icon"
          className="w-full h-7 text-center disabled:cursor-not-allowed "
          disabled={isStreaming}
          onClick={() => setIsAddColumnSheetOpen(true)}
        >
          <Plus />
        </Button>
      ),
      cell: () => <p className="w-full text-center"></p>,
      minSize: 90,
      size: 90,
      maxSize: 90,
    },
  ]

  return [...columns, ...dynamicCols, ...addColumns]
}
