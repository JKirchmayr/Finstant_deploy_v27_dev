import React from 'react'
import { motion } from 'framer-motion'
import { ListBulletIcon } from '@heroicons/react/24/outline'
import { Skeleton } from '../ui/skeleton'
import { Loader2, TableProperties } from 'lucide-react'

type InlineListCardProps = {
  title?: string
  itemCount?: number
  type?: string
  onClick?: () => void
  isStreaming: boolean
  isLoading?: boolean
}

export const InlineListCard = ({
  title,
  itemCount,
  onClick,
  isStreaming,
  isLoading = false,
}: InlineListCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={`relative flex w-full items-center gap-1 p-2 bg-accent overflow-hidden rounded-lg ${
        !isStreaming ? 'cursor-pointer hover:bg-accent/80' : 'cursor-default'
      } transition-colors`}
      role="button"
      tabIndex={isStreaming ? -1 : 0}
      onClick={onClick}
    >
      <div className="flex items-center gap-1.5 min-w-sm relative">
        <TableProperties className="h-4 w-4" />
        {/* ✅ Ensure truncation within bounds */}
        <div className="flex flex-col min-w-0 overflow-hidden">
          <p className="text-sm font-medium text-gray-900 truncate" title={title}>
            {title || 'Untitled List'}
          </p>
          {/* {itemCount !== undefined && (
            <p className="text-xs text-gray-500 truncate">~{itemCount} items</p>
          )} */}
          {isLoading && (
            <div className="absolute inset-y-0 right-0 bg-accent flex items-center ">
              <Loader2 className="size-4 animate-spin" />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
