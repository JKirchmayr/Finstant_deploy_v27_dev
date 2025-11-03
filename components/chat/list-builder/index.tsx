'use client'

import React, { useMemo, useState } from 'react'
import { useChatStore } from '@/store/chatStore'
import { motion } from 'framer-motion'
import { ColumnDef } from '@tanstack/react-table'
import { AddColumnProvider } from '@/context/newColumn'
import ChatDataTable from './ChatDataTable'
import { generateColumns } from './columns' // UPDATE: Only import generateColumns
import { useIsMobile } from '@/hooks/use-mobile'
import ListPanel from './ListPanel'

interface ListBuilderProps {
  listData: any[]
  title: string
  type: 'company' | 'investor' | 'transaction' | 'people'
}

export default function ListBuilder({ listData, title, type }: ListBuilderProps) {
  return (
    <motion.div
      className="absolute right-0 top-0 z-30 flex h-full w-full flex-col border-l bg-background md:relative "
      // style={{ width: isMobile ? '100%' : !isCopilotOpen ? '100%' : '65%' }}
      initial={{ opacity: 0, x: 0 }}
      animate={{ opacity: 1 }}
      exit={{ x: '100%' }}
      // transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      // exit={{ opacity: 0, width: 0 }}
      // transition={{ duration: 0.1 }}
    >
      <ListPanel listData={listData} title={title} type={type} />
    </motion.div>
  )
}
