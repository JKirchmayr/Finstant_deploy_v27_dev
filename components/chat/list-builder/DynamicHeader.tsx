import { Column } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ChevronsUpDown, EyeOff, Filter } from 'lucide-react'
import {
  Building2 as BuildingOffice2Icon,
  Globe as GlobeAltIcon,
  Users as UsersIcon,
  MapPin as MapPinIcon,
  Landmark as BanknotesIcon,
  Calendar as CalendarDaysIcon,
  Link as LinkIcon,
  AlignLeft as Bars3Icon,
} from 'lucide-react'

import { cn } from '@/lib/utils'

interface DynamicHeaderProps<TData, TValue> extends React.HTMLAttributes<HTMLDivElement> {
  column: Column<TData, TValue>
  label: string
  iconKey?: string
  sortable?: boolean
  filterable?: boolean
}

export function DynamicHeader<TData, TValue>({
  column,
  label,
  iconKey,
  sortable,
  filterable,
  className,
}: DynamicHeaderProps<TData, TValue>) {
  const iconFor = (key?: string, className = 'h-4 w-4') => {
    const map: Record<string, any> = {
      company: BuildingOffice2Icon,
      people: UsersIcon,
      web: GlobeAltIcon,
      pin: MapPinIcon,
      money: BanknotesIcon,
      calendar: CalendarDaysIcon,
      link: LinkIcon,
      text: Bars3Icon,
    }
    const IconComp = map[(key || '').toLowerCase()] || Bars3Icon
    return <IconComp className={className} />
  }

  const canSort = !!sortable && column.getCanSort()
  if (!canSort) {
    return (
      <div className={cn('flex flex-col gap-1', className)}>
        <div className="flex items-center gap-2">
          {iconFor(iconKey, 'size-4 shrink-0 ')}
          <span>{label}</span>
        </div>
        {/* {filterable && (
          <div className="inline-flex items-center gap-1">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" />
            <input
              className="h-7 w-full rounded border px-2 text-xs"
              placeholder={`Filter ${label}`}
              value={(column.getFilterValue() as string) ?? ''}
              onChange={e => column.setFilterValue(e.target.value)}
            />
          </div>
        )} */}
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col gap-1 relative', className)}>
      <div className="flex items-center gap-2">
        <div
          className="flex items-center gap-1 data-[state=open]:bg-accent h-8"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          {iconFor(iconKey)}
          <span className="ml-1">{label}</span>
          {column.getIsSorted() === 'desc' ? (
            <ArrowDown className=" size-4 shrink-0 text-muted-foreground/50 hover:text-muted-foreground hover:cursor-pointer" />
          ) : column.getIsSorted() === 'asc' ? (
            <ArrowUp className=" size-4 shrink-0 text-muted-foreground/50 hover:text-muted-foreground hover:cursor-pointer" />
          ) : (
            <ChevronsUpDown className=" size-4 shrink-0 text-muted-foreground/50 hover:text-muted-foreground hover:cursor-pointer" />
          )}
        </div>
      </div>
      {/* {filterable && (
        <div className="inline-flex items-center gap-1 absolute top-0 right-0">
          <Filter className="h-3.5 w-3.5 text-muted-foreground" />
          <input
            className="h-7 w-full rounded border px-2 text-xs"
            placeholder={`Filter ${label}`}
            value={(column.getFilterValue() as string) ?? ''}
            onChange={e => column.setFilterValue(e.target.value)}
          />
        </div>
      )} */}
    </div>
  )
}
