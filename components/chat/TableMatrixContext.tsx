import { RowHeightValue } from '@/types/data-grid'
import { createContext, useContext, useState } from 'react'
import { EntityData } from '@/components/chat/chat.types'

export type Employee = any

interface TableMatrixContextType {
  rowHeight: RowHeightValue
  setRowHeight: (height: RowHeightValue) => void
  isAddColumnSheetOpen: boolean
  setIsAddColumnSheetOpen: (open: boolean) => void

  isEntityPopupOpen: boolean
  entityData: EntityData | null
  openEntityPopup: (data: EntityData) => void
  closeEntityPopup: () => void

  isEmployeePopupOpen: boolean
  employeeData: Employee | null
  openEmployeePopup: (data: Employee) => void
  closeEmployeePopup: () => void
}
export const TableMatrixContext = createContext<TableMatrixContextType | undefined>(undefined)

export const TableMatrixProvider = ({ children }: { children: React.ReactNode }) => {
  const [rowHeight, setRowHeight] = useState<RowHeightValue>('short')
  const [isAddColumnSheetOpen, setIsAddColumnSheetOpen] = useState<boolean>(false)

  const [isEntityPopupOpen, setIsEntityPopupOpen] = useState(false)
  const [entityData, setEntityData] = useState<EntityData | null>(null)

  const [isEmployeePopupOpen, setIsEmployeePopupOpen] = useState(false)
  const [employeeData, setEmployeeData] = useState<Employee | null>(null)
  return (
    <TableMatrixContext.Provider
      value={{
        rowHeight,
        setRowHeight,
        isAddColumnSheetOpen,
        setIsAddColumnSheetOpen,
        isEntityPopupOpen,
        entityData,
        openEntityPopup: data => {
          setEntityData(data)
          setIsEntityPopupOpen(true)
        },
        closeEntityPopup: () => {
          setEntityData(null)
          setIsEntityPopupOpen(false)
        },

        isEmployeePopupOpen,
        employeeData,
        openEmployeePopup: data => {
          setEmployeeData(data)
          setIsEmployeePopupOpen(true)
        },
        closeEmployeePopup: () => {
          setEmployeeData(null)
          setIsEmployeePopupOpen(false)
        },
      }}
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
