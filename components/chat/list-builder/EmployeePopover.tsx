'use client'

import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTableMatrix } from '../TableMatrixContext'
import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'

// This component is self-contained.
// It gets all its state from the context.
export const EmployeePopover = () => {
  const { isEmployeePopupOpen, employeeData, closeEmployeePopup } = useTableMatrix()

  // We'll assume 'employeeData' is an array for now
  // If it's not, we'll wrap it in an array
  const employees = Array.isArray(employeeData) ? employeeData : employeeData ? [employeeData] : []

  return (
    <AnimatePresence>
      {isEmployeePopupOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          // This backdrop will close the popup when clicked
          onClick={closeEmployeePopup}
          className="absolute inset-0 z-40 bg-black/20"
        >
          {/* This is the popover content. 
            We stop propagation so clicking the content doesn't close it.
          */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1.0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={e => e.stopPropagation()}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-sm rounded-lg bg-white p-4 shadow-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b">
              <h3 className="font-semibold">People</h3>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={closeEmployeePopup}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* List of People */}
            <div className="mt-4 max-h-60 overflow-y-auto pr-2 space-y-4">
              {employees.length > 0 ? (
                employees.map((person, index) => (
                  <div key={index} className="flex items-center gap-3">
                    {/* Circle Pic */}
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-blue-900/10 text-blue-900 font-medium">
                      {/* You can replace this with an Image tag if you have person.logo */}
                      Pic
                    </div>
                    {/* Info */}
                    <div>
                      <p className="font-semibold text-sm">{person.name || 'Max Mustermann'}</p>
                      <p className="text-muted-foreground text-xs">
                        {person.title || 'Managing Partner'}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {person.email || 'mm@investor.com'}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">No employee data available.</p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
