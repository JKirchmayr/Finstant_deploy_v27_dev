'use client'

import React, { useState, useEffect, useMemo } from 'react'
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  SortingState,
  getSortedRowModel,
} from '@tanstack/react-table'
import { useRouter, useSearchParams } from 'next/navigation'
import * as XLSX from 'xlsx'

import { useUserLists, useUpdateUserList, useUpdateUserListsBulk } from '@/queries/saved-lists'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Archive,
  Banknote,
  Building2Icon,
  Download,
  HandCoins,
  List,
  RefreshCcw,
  Trash,
  Users,
  WalletCards,
} from 'lucide-react'
import { UpdateUserListAction } from '@/services/saved-lists'
import { SavedList } from '@/types/saved-list'
import { toast } from 'sonner'
import { columns } from './columns'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { ButtonGroup } from '@/components/ui/button-group'
import { CreateNewList } from './create-list'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useAuthStore } from '@/store/authStore'
import { cn } from '@/lib/utils'

type TabTypes = 'all' | 'company' | 'investor' | 'people' | 'archive' | 'transaction'

const tabsList = [
  { value: 'all', label: 'All', icon: List },
  { value: 'company', label: 'Companies', icon: Building2Icon },
  { value: 'investor', label: 'Investors', icon: Banknote },
  { value: 'transaction', label: 'Transactions', icon: HandCoins },
  { value: 'people', label: 'People', icon: Users },
]

export const SavedListPage = () => {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<TabTypes>('all')
  const [rowSelection, setRowSelection] = useState<Record<string, boolean>>({})
  const [sorting, setSorting] = useState<SortingState>([])
  const [status, setStatus] = useState<'active' | 'archived'>('active')
  const [globalFilter, setGlobalFilter] = useState('')
  const { user } = useAuthStore()
  const userId = user?.user_id ?? ''
  const { data: apiResponse, isLoading } = useUserLists(userId, activeTab, status, 50)
  const { mutateAsync: updateUserLists, isPending: isUpdating } = useUpdateUserListsBulk()
  const isComponentLoading = isLoading
  const [activeCounts, setActiveCounts] = useState<{
    company: number
    investor: number
    people: number
    transaction: number
    all: number
  }>({
    company: 0,
    investor: 0,
    people: 0,
    transaction: 0,
    all: 0,
  })
  const [archivedCounts, setArchivedCounts] = useState<{
    company: number
    investor: number
    people: number
    transaction: number
    all: number
  }>({
    company: 0,
    investor: 0,
    people: 0,
    transaction: 0,
    all: 0,
  })

  const searchParams = useSearchParams()
  const statusParam = searchParams.get('status') as 'active' | 'archived'

  useEffect(() => {
    if (statusParam && statusParam !== status) {
      setStatus(statusParam as 'active' | 'archived')
    }
  }, [statusParam, status])

  const [displayedLists, setDisplayedLists] = useState<SavedList[]>([])

  useEffect(() => {
    if (!apiResponse?.lists) {
      setDisplayedLists([])
      return
    }

    let filtered = apiResponse.lists.filter((list: SavedList) => list.list_status === status)

    // Filter by tab type if not 'all'
    if (activeTab !== 'all') {
      filtered = filtered.filter((list: SavedList) => list.list_type === activeTab)
    }

    setDisplayedLists(filtered)
  }, [apiResponse?.lists, status, activeTab])

  useEffect(() => {
    if (!apiResponse?.count_active_lists) return
    setActiveCounts({
      company: apiResponse?.count_active_lists.company || 0,
      investor: apiResponse?.count_active_lists.investor || 0,
      people: apiResponse?.count_active_lists.people || 0,
      transaction: apiResponse?.count_active_lists.transaction || 0,
      all:
        apiResponse?.count_active_lists.company +
          apiResponse?.count_active_lists.investor +
          apiResponse?.count_active_lists.people +
          apiResponse?.count_active_lists.transaction || 0,
    })
  }, [apiResponse, status])

  useEffect(() => {
    if (!apiResponse?.count_archived_lists) return
    setArchivedCounts({
      company: apiResponse?.count_archived_lists.company || 0,
      investor: apiResponse?.count_archived_lists.investor || 0,
      people: apiResponse?.count_archived_lists.people || 0,
      transaction: apiResponse?.count_archived_lists.transaction || 0,
      all:
        apiResponse?.count_archived_lists.company +
          apiResponse?.count_archived_lists.investor +
          apiResponse?.count_archived_lists.people +
          apiResponse?.count_archived_lists.transaction || 0,
    })
  }, [apiResponse, status])

  const table = useReactTable({
    data: displayedLists,
    columns,
    state: { rowSelection, globalFilter, sorting },
    initialState: {
      pagination: { pageSize: 50 },
      sorting: [{ id: 'last_updated', desc: true }],
    },
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    autoResetPageIndex: false,
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    columnResizeMode: 'onChange',
  })

  useEffect(() => {
    table.resetRowSelection()
  }, [activeTab])

  const handleBulkAction = async (action: UpdateUserListAction) => {
    const selectedRows = table.getFilteredSelectedRowModel().rows
    const selectedIds = selectedRows.map(row => row.original.saved_list_id)

    if (selectedIds.length === 0) {
      toast.warning(`Please select items for ${action}.`, { position: 'top-center' })
      return
    }

    // Store original state for rollback
    const prevLists = [...displayedLists]

    // Optimistic UI updates
    if (action === 'delete') {
      // Optimistically remove rows from UI
      const newDisplayedLists = displayedLists.filter(
        item => !selectedIds.includes(item.saved_list_id)
      )
      setDisplayedLists(newDisplayedLists)
    } else if (action === 'archive') {
      // Optimistically mark as archived
      const newDisplayedLists = displayedLists.map(item =>
        selectedIds.includes(item.saved_list_id)
          ? { ...item, list_status: 'archived' as const }
          : item
      )
      setDisplayedLists(newDisplayedLists)
    } else if (action === 'reactivate') {
      // Optimistically mark as active
      const newDisplayedLists = displayedLists.map(item =>
        selectedIds.includes(item.saved_list_id)
          ? { ...item, list_status: 'active' as const }
          : item
      )
      setDisplayedLists(newDisplayedLists)
    }

    // Show loading toast
    const actionText =
      action === 'delete' ? 'Deleting' : action === 'archive' ? 'Archiving' : 'Reactivating'
    toast.loading(`${actionText} ${selectedIds.length} list(s)...`, {
      id: `bulk-${action}`,
      position: 'top-center',
    })

    try {
      await updateUserLists({
        userId,
        action,
        saved_list_ids: selectedIds,
      })

      // Success feedback
      toast.success(`Successfully ${action}d ${selectedIds.length} list(s)`, {
        id: `bulk-${action}`,
        position: 'top-center',
      })
      table.resetRowSelection()
    } catch (error) {
      // Rollback to previous UI state on error
      setDisplayedLists(prevLists)
      toast.error(`Failed to ${action} the selected list(s). Please try again.`, {
        id: `bulk-${action}`,
        position: 'top-center',
      })
      console.error(`Error performing bulk action '${action}':`, error)
    }
  }

  const isDisabled = !table.getSelectedRowModel().rows.length || isUpdating

  return (
    <div className="p-4 w-full mx-auto">
      <h1 className="text-xl font-semibold pb-2 ">Saved Lists</h1>

      <div className="pt-4 border-y-2">
        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            <Input
              placeholder="Search by name..."
              value={(table?.getColumn('list_name')?.getFilterValue() as string) ?? ''}
              onChange={e => {
                const value = e.target.value
                table.getColumn('list_name')?.setFilterValue(value || undefined)
              }}
              className="w-xs text-md font-semibold border-border focus-visible:ring-0 "
            />
            <div>
              <ToggleGroup
                type="single"
                variant="segmented"
                value={status}
                onValueChange={(value: 'archived' | 'active') => {
                  if (value) {
                    setStatus(value)
                    router.replace(`/saved-lists?status=${value}`)
                  }
                }}
              >
                <ToggleGroupItem className="flex-1 border cursor-pointer" value="active">
                  Active
                </ToggleGroupItem>
                <ToggleGroupItem className="flex-1 border cursor-pointer" value="archived">
                  Archive
                </ToggleGroupItem>
              </ToggleGroup>
            </div>
          </div>
          <CreateNewList
            onConfirm={() => {
              console.log({ [activeTab]: activeCounts[activeTab as keyof typeof activeCounts] })
              if (status === 'active') {
                setActiveCounts({
                  ...activeCounts,
                  [activeTab as keyof typeof activeCounts]:
                    activeCounts[activeTab as keyof typeof activeCounts] + 1,
                  all: activeCounts.all + 1,
                })
              }
              if (status === 'archived') {
                setArchivedCounts({
                  ...archivedCounts,
                  [activeTab as keyof typeof archivedCounts]:
                    archivedCounts[activeTab as keyof typeof archivedCounts] + 1,
                  all: archivedCounts.all + 1,
                })
              }
            }}
          >
            <Button>Create New List</Button>
          </CreateNewList>
        </div>

        <div className="flex justify-between items-center mt-4">
          <Tabs
            value={activeTab}
            onValueChange={value => {
              setActiveTab(value as TabTypes)
              table?.getColumn('list_name')?.setFilterValue('')
            }}
          >
            <TabsList className="h-auto gap-2 rounded-none border-b bg-transparent px-0 py-0.5 text-foreground">
              {tabsList.map(tab => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="relative gap-2 cursor-pointer after:absolute after:inset-x-0 after:bottom-0 after:-mb-1 after:h-0.5 hover:bg-accent hover:text-foreground data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:after:bg-primary data-[state=active]:hover:bg-accent"
                >
                  {tab.label}{' '}
                  {status === 'active' && (
                    <Badge variant="secondary" className="font-medium">
                      {activeCounts?.[tab.value as keyof typeof activeCounts] || 0}
                    </Badge>
                  )}
                  {status === 'archived' && (
                    <Badge variant="secondary" className="font-medium">
                      {archivedCounts?.[tab.value as keyof typeof archivedCounts] || 0}
                    </Badge>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      </div>

      <div
        className={cn('flex justify-between items-center py-2 pt-4 ', { 'opacity-0': isDisabled })}
      >
        {/* Action Buttons */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="xs"
            disabled={isDisabled}
            onClick={() => handleBulkAction('delete')}
          >
            <Trash className="h-4 w-4" />
            Delete
          </Button>
          {status !== 'archived' && (
            <Button
              variant="outline"
              size="xs"
              disabled={isDisabled}
              onClick={() => handleBulkAction('archive')}
            >
              <Archive className="h-4 w-4" />
              Archive
            </Button>
          )}
          {status === 'archived' && (
            <Button
              variant="outline"
              size="xs"
              disabled={isDisabled}
              onClick={() => handleBulkAction('reactivate')}
            >
              <RefreshCcw className="h-4 w-4" />
              Reactivate
            </Button>
          )}
        </div>
      </div>

      <div className="rounded-md border mt-2 ">
        <Table className="text-sm !w-full">
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map(header => {
                  return (
                    <TableHead key={header.id} style={{ width: header.getSize() }}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isComponentLoading ? (
              [...Array(10)].map((_, i) => (
                <TableRow key={i} className="border-b-0">
                  {columns.map((column, j) => (
                    <TableCell
                      key={j}
                      className="py-1.5 min-h-[40px] border-b px-4"
                      style={{ width: (column as any).size }}
                    >
                      <Skeleton className="w-full h-4 bg-gray-100" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map(row => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => {
                    router.push(
                      `/saved-lists/${row.original.saved_list_id}?title=${row.original.list_name}&type=${row.original.list_type}`
                    )
                  }}
                >
                  {row.getVisibleCells().map(cell => (
                    <TableCell
                      key={cell.id}
                      className="py-1.5 truncate break-all max-w-[200px]"
                      style={{ width: cell.column.getSize() }}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {apiResponse?.pagination?.has_more && (
        <div className="flex items-center justify-between space-x-2 py-4">
          <div className="flex-1 text-sm text-muted-foreground">
            {table.getFilteredSelectedRowModel().rows.length} of{' '}
            {table.getFilteredRowModel().rows.length} row(s) selected.
          </div>
          <div className="space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
