'use client'

import { useTable, type ColumnDef, type RowData } from '@tanstack/react-table'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'

import { type Dispatch } from 'react'
import { useNavigate } from 'react-router'
import { Input } from '~/components/ui/input'
import type { Pasien } from './columns'
import { features, type DataTableFeatures } from './table-features'

interface DataTableProps<TData extends RowData> {
    columns: ColumnDef<DataTableFeatures, TData>[]
    data: TData[]
    globalFilter: string
    setGlobalFilter: Dispatch<React.SetStateAction<string>>
}

export function DataTable<TData extends RowData>({
    columns,
    data,
    globalFilter,
    setGlobalFilter,
}: DataTableProps<TData>) {
    const navigate = useNavigate()

    // const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])
    const table = useTable({
        features,
        data,
        columns,
        state: {
            globalFilter,
        },
        onGlobalFilterChange: setGlobalFilter,
    })

    return (
        <div className="overflow-hidden rounded-md border">
            <Table>
                <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => {
                                return (
                                    <TableHead className="text-sm px-2.5" key={header.id}>
                                        {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                                    </TableHead>
                                )
                            })}
                        </TableRow>
                    ))}
                </TableHeader>

                <TableBody>
                    {table.getRowModel().rows?.length ? (
                        table.getRowModel().rows.map((row) => (
                            <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
                                {row.getVisibleCells().map((cell) => {
                                    return (
                                        <TableCell
                                            onDoubleClick={() => {
                                                navigate(`/dashboard/pasien/${(row.original as Pasien).noRm}`)
                                            }}
                                            className="px-2.5 select-none cursor-pointer"
                                            key={cell.id}
                                        >
                                            <table.FlexRender cell={cell} />
                                        </TableCell>
                                    )
                                })}
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={columns.length} className="px-2.5 h-24 text-center">
                                No results.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    )
}
