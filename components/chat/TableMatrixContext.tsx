import { RowHeightValue } from '@/types/data-grid'
import { createContext, useContext, useState } from 'react'

interface TableMatrixContextType {
  rowHeight: RowHeightValue
  setRowHeight: (height: RowHeightValue) => void
  isAddColumnSheetOpen: boolean
  setIsAddColumnSheetOpen: (open: boolean) => void
}
export const TableMatrixContext = createContext<TableMatrixContextType | undefined>(undefined)

export const TableMatrixProvider = ({ children }: { children: React.ReactNode }) => {
  const [rowHeight, setRowHeight] = useState<RowHeightValue>('short')
  const [isAddColumnSheetOpen, setIsAddColumnSheetOpen] = useState<boolean>(false)
  return (
    <TableMatrixContext.Provider
      value={{ rowHeight, setRowHeight, isAddColumnSheetOpen, setIsAddColumnSheetOpen }}
    >
      {children}
    </TableMatrixContext.Provider>
  )
}

export const useTableMatrix = () => {
  const context = useContext(TableMatrixContext)
  if (!context) {
    throw new Error('useTableMatrix must be used within a TableMatrixProvider')
  }
  return context
}
