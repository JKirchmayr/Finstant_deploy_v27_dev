import { cn } from '@/lib/utils'
import { ArrowUp, AtSign, ChevronDown, Loader2, Paperclip } from 'lucide-react'
import React from 'react'
import { useRef, useState, useEffect } from 'react'
import TextareaAutosize from 'react-textarea-autosize'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { useChatStore } from '@/store/chatStore'
import { Button } from '../ui/button'
import { ButtonGroup } from '../ui/button-group'

export const PromptField = ({
  handleSend,
  input,
  handleInputChange,
  isLoading,
  messages,
  onStop,
}: {
  handleSend: any
  input: string
  handleInputChange: any
  isLoading: any
  onStop: () => void
  messages: any
}) => {
  const { setInput } = useChatStore()
  const textareaRef = useRef<any>(null)
  const { activeTab, setActiveTab } = useChatStore()
  const [isTextareaFocused, setIsTextareaFocused] = useState(false)
  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${textarea.scrollHeight}px`
    }
  }, [input])

  const suggestionExamples = [
    'List investors investing in German SaaS companies',
    'Find IT services companies in Germany with <50 employees',
    'List M&A transactions in the German SaaS Industry',
  ]

  const internalHandleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    handleSend(e)
  }
  return (
    <div className="relative">
      <div
        className={cn(
          'absolute origin-bottom inset-x-0 top-0 z-40 transition-all duration-300 ease-out',
          {
            'hidden -translate-y-[calc(100%+1rem)]': !isTextareaFocused,
            'pointer-events-auto opacity-100 -translate-y-[calc(100%+0.25rem)]': isTextareaFocused,
          }
        )}
      >
        <div className="rounded-lg border border-border bg-background p-3">
          <p className="text-xs font-medium text-muted-foreground mb-1">Examples:</p>
          <ul className="space-y-1 text-xs text-foreground/80">
            {suggestionExamples.map(example => (
              <li
                key={example}
                className="border-b border-border/60 pb-1 last:border-none last:pb-0 cursor-pointer hover:bg-accent/50"
                onClick={() => {
                  setInput(example)
                }}
              >
                {example}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <form
        onSubmit={internalHandleSend}
        className="focus-within:border-gray-300 bg-background border-gray-300 relative rounded-xl border transition-shadow"
      >
        {/* <div className="px-3 pt-1">
          <div className="grid grid-cols-2 p-1 w-full rounded-md gap-2 bg-accent/60">
            <button
              type="button"
              className={cn(' h-7 rounded-md cursor-pointer hover:border border-border', {
                'shadow-[0px_0px_5px_2px_#cbd5e0] hover:bg-muted': activeTab === 'Companies',
              })}
              onClick={() => setActiveTab('Companies')}
            >
              Companies
            </button>
            <button
              type="button"
              className={cn(' h-7 rounded-md cursor-pointer hover:border border-border', {
                'shadow-[0px_0px_5px_2px_#cbd5e0] hover:bg-muted': activeTab === 'Investors',
              })}
              onClick={() => setActiveTab('Investors')}
            >
              Investors
            </button>
          </div>
        </div> */}
        <div className="@container/textarea bg-background relative z-10 grid min-h-[100px] rounded-xl overflow-hidden">
          <TextareaAutosize
            ref={textareaRef}
            value={input}
            onChange={handleInputChange}
            autoFocus
            minRows={5}
            maxRows={6}
            onFocus={() => setIsTextareaFocused(true)}
            onBlur={() => {
              setTimeout(() => {
                setIsTextareaFocused(false)
              }, 200)
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                internalHandleSend(e)
              }
            }}
            placeholder="Enter your prompt here..."
            data-enhancing="false"
            id="chat-main-textarea"
            name="content"
            className={cn(
              'resize-none max-h-34 overflow-auto w-full flex-1 p-3 pb-1.5 text-sm outline-none ring-0 placeholder:text-gray-500'
              // { "max-h-[150px]": messages.length > 0 }
            )}
          />
          <div className="flex justify-between gap-2 pb-2 px-2">
            <div className="ml-auto flex items-center gap-1">
              <button
                className="inline-flex shrink-0 cursor-pointer select-none items-center text-xs font-normal justify-center gap-1.5 whitespace-nowrap text-nowrap border-none outline-none transition-all  [&>svg]:pointer-events-none [&>svg]:size-4 [&_svg]:shrink-0  text-background bg-foreground hover:bg-gray-700 px-3 py-1 rounded"
                type={isLoading ? 'button' : 'submit'}
                disabled={!input.trim().length && !isLoading}
                onClick={isLoading ? onStop : internalHandleSend}
              >
                {isLoading ? (
                  <span className="flex items-center gap-1">
                    <Loader2 className="animate-spin size-4 [animation-duration:0.3s]" />
                    <span>Stop</span>
                  </span>
                ) : (
                  'Create List'
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
