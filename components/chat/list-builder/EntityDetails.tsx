'use client'
import React from 'react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { EntityData, Evaluation, Reference } from '../chat.types'
import { CheckCircle2, Link as LinkIcon } from 'lucide-react'
import Image from 'next/image'
import { useTableMatrix } from '../TableMatrixContext'
import { cn } from '@/lib/utils'
import { useChatStore } from '@/store/chatStore'
import { AnimatePresence } from 'framer-motion'

interface EntityPopupProps {
  // isOpen: boolean
  // onClose: () => void
  // entity: EntityData | null
}

export const EntityPopup: React.FC<EntityPopupProps> = () => {
  const { isEntityPopupOpen, entityData, closeEntityPopup } = useTableMatrix()
  const { isCopilotOpen } = useChatStore()

  if (!isEntityPopupOpen || !entityData) return null
  const evaluations = entityData.EVALUATIONS || []
  console.log(isCopilotOpen, 'isCopilotOpen')
  const fallbackUrl = `https://ui-avatars.com/api/?name=${entityData.NAME}&background=random`
  return (
    <AnimatePresence>
      {isEntityPopupOpen && (
        <motion.div
          className={cn(
            'absolute  bottom-0 z-50 flex items-end',
            'md:inset-y-0 md:h-full md:w-[30%]',
            {
              'right-0': !isCopilotOpen,
              'left-0': isCopilotOpen,
            }
          )}
          onClick={closeEntityPopup}
          initial={{
            opacity: 0,
            x: 'var(--source-initial-x)',
            y: 'var(--source-initial-y)',
          }}
          animate={{
            opacity: 1,
            x: 0,
            y: 0,
          }}
          exit={{
            opacity: 0,
            x: 'var(--source-initial-x)',
            y: 'var(--source-initial-y)',
          }}
          transition={{ duration: 0.2 }}
        >
          <div
            className="relative bg-white w-full h-[70%] shadow-[0_-10px_10px_0px] shadow-gray-300 md:shadow-lg md:h-full flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-2.5 border-b sticky top-0 bg-white flex-shrink-0">
              <div className="flex items-start gap-3">
                <Image
                  src={entityData.LOGO || 'https://via.placeholder.com/32x32'}
                  alt={`${entityData.NAME || 'Company'} logo`}
                  width={32}
                  height={32}
                  onError={e => {
                    ;(e.currentTarget as HTMLImageElement).src = fallbackUrl
                  }}
                  className="rounded-sm overflow-hidden"
                  unoptimized={true}
                />

                <h2 className="font-semibold text-lg">{entityData.NAME || 'Profile'}</h2>
              </div>
              <Button size="xs" onClick={closeEntityPopup} aria-label="Close" variant="secondary">
                <XMarkIcon className="" />
              </Button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 custom-scrollbar-hide min-h-0">
              {entityData.DESCRIPTION && (
                <div className="mb-6">
                  <h3 className="font-semibold text-md text-gray-800 mb-2">Relevance Summary</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{entityData.DESCRIPTION}</p>
                </div>
              )}

              {evaluations.length > 0 ? (
                <div className="space-y-4 pt-6 border-t">
                  <h3 className="font-semibold text-md text-gray-800">Criteria Evaluation</h3>
                  {evaluations.map((evaluation: any, index: number) => (
                    <div key={index} className="bg-gray-50/70 border rounded-lg p-4">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />

                        <div>
                          <h4 className="font-semibold text-gray-900">{evaluation.criterion}</h4>
                          <p className="text-sm text-gray-600 mt-1">{evaluation.reasoning}</p>
                        </div>
                      </div>

                      {evaluation.references && evaluation.references.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <h5 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                            Sources
                          </h5>
                          <div className="space-y-2">
                            {evaluation.references.map((ref: any, refIndex: number) => (
                              <div key={refIndex} className="flex items-center gap-2">
                                <LinkIcon className="h-4 w-4 text-gray-400 flex-shrink-0" />
                                <a
                                  href={ref.URL}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-blue-600 hover:underline truncate"
                                >
                                  {ref.title || ref.url}
                                </a>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="pt-6 border-t">
                  <p className="text-sm text-gray-500">No evaluation criteria available.</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
