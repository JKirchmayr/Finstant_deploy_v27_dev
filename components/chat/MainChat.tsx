'use client'
import React from 'react'
import { PromptField } from '@/components/chat/PromptField'
import { TabKey } from './Suggestions'
import { Messages } from './Messages'
import { useChatStore } from '@/store/chatStore'
import { AnimatePresence, motion } from 'framer-motion'
import ListBuilder from './list-builder'

interface MainChatProps {
  activeTab: TabKey
  handleSend: (e: React.FormEvent) => Promise<void>
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  handleStopStreaming: () => void
  setActiveTab: (tab: TabKey) => void
  endRef: React.RefObject<HTMLDivElement>
  streamingMessage: string
  userId: string
  isPending: boolean
}

export default function MainChat({
  activeTab,
  setActiveTab,
  handleSend,
  handleStopStreaming,
  endRef,
  streamingMessage,
  userId,
  isPending,
}: MainChatProps) {
  const {
    messages,
    input,
    setInput,
    isStreaming,
    activeListData,
    activeList,
    setIsListPanelOpen,
    isCopilotOpen,
  } = useChatStore()

  return (
    <div className="flex h-full overflow-hidden relative ">
      <AnimatePresence initial={false}>
        {isCopilotOpen && (
          <motion.div
            className="flex flex-col h-full min-h-0 "
            style={{ width: isCopilotOpen ? '35%' : '0%' }}
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: '35%' }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex-1 min-h-0 flex flex-col">
              <Messages
                messages={messages}
                isStreaming={isStreaming}
                streamingMessage={streamingMessage}
                endRef={endRef}
                userId={userId}
              />
            </div>
            <div className="flex-shrink-0 p-4 bg-background min-h-fit">
              <PromptField
                handleSend={handleSend}
                input={input}
                handleInputChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setInput(e.target.value)
                }
                isLoading={isStreaming}
                messages={messages}
                onStop={handleStopStreaming}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        <ListBuilder listData={activeListData} title={activeList.title} type={activeList.type} />
      </AnimatePresence>
    </div>
  )
}
