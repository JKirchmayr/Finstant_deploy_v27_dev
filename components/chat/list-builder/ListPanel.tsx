'use client'

import React, { useMemo, useState } from 'react'
import { useChatStore } from '@/store/chatStore'
import { motion } from 'framer-motion'
import { ColumnDef } from '@tanstack/react-table'
import { AddColumnProvider } from '@/context/newColumn'
import { generateColumns } from './columns'
import { useIsMobile } from '@/hooks/use-mobile'
import MatrixDataTable from './MatrixDataTable'
import { RowHeightValue } from '@/types/data-grid'

interface ListBuilderProps {
  listData: any[]
  title: string
  type: 'company' | 'investor' | 'transaction' | 'people'
}

export default function ListPanel({ listData, title, type }: ListBuilderProps) {
  const [rowHeight, setRowHeight] = useState<RowHeightValue>('short')
  const { isStreaming, activeList } = useChatStore()
  // console.log(listData)
  // console.log(activeList.isLoading)
  const columns = () => generateColumns(type, rowHeight, isStreaming, activeList.columns)

  const defaultPinnedColumns = useMemo(() => {
    const pinnedColumns = ['select', 'rowNumber']
    if (activeList.columns.length > 0) {
      const nameColumn = activeList.columns.find(column => column.column_id === 'c1')
      if (nameColumn) {
        pinnedColumns.push(nameColumn.key)
      }
    }
    return pinnedColumns
  }, [activeList.columns])

  const initialColumnVisibility = useMemo(() => {
    const visibility: Record<string, boolean> = {
      select: true,
      rowNumber: true,
    }
    for (const col of activeList.columns) {
      // TanStack: false => hidden, true/undefined => visible
      if (col && col.key) {
        if (col.default_visible === false) {
          visibility[col.key] = false
        } else {
          // leave as true/undefined to keep visible; setting true explicitly is fine
          visibility[col.key] = true
        }
      }
    }
    return visibility
  }, [activeList.columns])

  return (
    <div className="flex-1 overflow-auto pt-3 pb-0 pl-0 pr-0">
      <MatrixDataTable
        data={listData}
        columns={columns()}
        isLoading={(isStreaming && listData.length === 0) || (activeList?.isLoading ?? false)}
        // titleName={title}
        defaultPinnedColumns={defaultPinnedColumns}
        initialColumnVisibility={initialColumnVisibility}
        rowHeight={rowHeight}
        setRowHeight={setRowHeight}
      />
    </div>
  )
}
