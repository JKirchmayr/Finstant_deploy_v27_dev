'use client'

import React, { useMemo, useState } from 'react'
import { useChatStore } from '@/store/chatStore'
import { motion } from 'framer-motion'
import { ColumnDef } from '@tanstack/react-table'
import { AddColumnProvider } from '@/context/newColumn'
import ChatDataTable from './ChatDataTable'
import { generateColumns } from './columns' // UPDATE: Only import generateColumns
import { useIsMobile } from '@/hooks/use-mobile'
import MatrixDataTable from './MatrixDataTable'

interface ListBuilderProps {
  listData: any[]
  title: string
  type: 'company' | 'investor' | 'transaction' | 'people'
}

export default function ListPanel({ listData, title, type }: ListBuilderProps) {
  const [expand, setExpand] = useState<boolean>(false)
  const { isStreaming, activeList } = useChatStore()
  // console.log(listData)
  // console.log(activeList.isLoading)
  const columns = () => generateColumns(listData, type, expand, isStreaming)

  // console.log(columns())

  const handleExpand = () => setExpand(true)
  const handleCollapse = () => setExpand(false)

  return (
    <div className="flex-1 overflow-auto pt-3 pb-0 pl-0 pr-0">
      <AddColumnProvider>
        <MatrixDataTable
          data={listData}
          columns={columns()}
          isLoading={(isStreaming && listData.length === 0) || (activeList?.isLoading ?? false)}
          titleName={title}
          defaultPinnedColumns={['select', 'rowNumber', 'NAME']}
          expand={expand}
          handleExpand={handleExpand}
          handleCollapse={handleCollapse}
          // toggleExpand={toggleExpand}
        />
      </AddColumnProvider>
    </div>
  )
}
