import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SavedList } from '@/types/saved-list'
import { BanknotesIcon, BuildingOffice2Icon, UserGroupIcon } from '@heroicons/react/24/outline'
import { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { HandCoins, MoreVertical } from 'lucide-react'
import Link from 'next/link'
import ActionsBlock from './actions'

export const columns: ColumnDef<SavedList>[] = [
  {
    id: 'select',
    size: 50,
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllRowsSelected() || (table.getIsSomeRowsSelected() && 'indeterminate')}
        onCheckedChange={value => table.toggleAllRowsSelected(!!value)}
        onClick={e => e.stopPropagation()}
        aria-label="Select all"
        className="cursor-pointer"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={value => row.toggleSelected(!!value)}
        aria-label="Select row"
        onClick={e => e.stopPropagation()}
        className="cursor-pointer"
      />
    ),
  },
  {
    accessorKey: 'list_name',
    size: 400,
    header: ({ column }) => {
      return <div className="text-left">List Name</div>
    },
    cell: ({ row }) => {
      const name = row.getValue('list_name') || ''
      return (
        <span className="font-medium text-[14px] truncate break-all max-w-[200px]">
          {String(name)}
        </span>
      )
    },
    minSize: 500,
    maxSize: 500,
  },
  {
    accessorKey: 'list_type',
    size: 150,
    header: ({ column }) => {
      return <div className="text-left">Type</div>
    },
    cell: ({ row }) => {
      const nType = normalizeListType(row.original.list_type) || ''
      return (
        <Badge variant="secondary" className="font-medium">
          <ListTypeIcon type={nType} />
          <span className="capitalize">
            {nType !== 'unknown' ? nType : (row.original as any).list_type}
          </span>
        </Badge>
      )
    },
  },
  {
    accessorKey: 'item_count',
    size: 100,
    header: ({ column }) => {
      return <div className="text-left">List Items</div>
    },
    cell: ({ row }) => (
      <p className="font-medium ml-6 text-[13px]">{row.original.item_count || 0}</p>
    ),
  },
  {
    accessorKey: 'created_at',
    size: 150,
    header: ({ column }) => {
      return <div className="text-center ">Created On</div>
    },
    cell: ({ row }) => (
      <div className="text-center">
        <p className="font-medium text-[13px]">
          {format(new Date(row.getValue('created_at')), 'dd MMMM yyyy')}
        </p>
      </div>
    ),
  },
  {
    accessorKey: 'last_updated',
    size: 150,
    header: ({ column }) => {
      return (
        <div className="text-left flex items-center justify-center gap-2">
          {column.getCanSort() && (
            <button
              onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
              className="hover:bg-gray-100 rounded cursor-pointer"
            >
              <span className="mr-1">Last Updated</span>
              {column.getIsSorted() === 'asc' ? '↑' : column.getIsSorted() === 'desc' ? '↓' : '↕'}
            </button>
          )}
        </div>
      )
    },
    cell: ({ row }) => (
      <div className="text-center">
        <p className="font-medium text-[13px]">
          {format(new Date(row.getValue('last_updated')), 'dd MMMM yyyy')}
        </p>
      </div>
    ),
    enableSorting: true,
  },
  {
    id: 'actions',
    size: 80,
    enableHiding: false,
    cell: ({ row }) => {
      return (
        <div onClick={e => e.stopPropagation()}>
          <ActionsBlock list_id={row.original.saved_list_id} name={row.original.list_name} />
        </div>
      )
    },
  },
]

export type NormalizedType = 'company' | 'investor' | 'people' | 'transaction' | 'unknown'

const ListTypeIcon: React.FC<{ type: NormalizedType }> = ({ type }) => {
  if (type === 'company') {
    return <BuildingOffice2Icon className="" aria-hidden />
  }
  if (type === 'investor') {
    return <BanknotesIcon className="" aria-hidden />
  }
  if (type === 'people') {
    return <UserGroupIcon className="" aria-hidden />
  }
  if (type === 'transaction') {
    return <HandCoins className="" aria-hidden />
  }
  return <span className="inline-block h-6 w-6 rounded bg-gray-300" aria-hidden />
}

export const normalizeListType = (value?: string): NormalizedType => {
  const v = (value ?? '').toLowerCase()
  if (v.includes('company')) return 'company'
  if (v.includes('investor')) return 'investor'
  if (v.includes('people') || v.includes('person')) return 'people'
  if (v.includes('transaction') || v.includes('person')) return 'transaction'
  return 'unknown'
}
