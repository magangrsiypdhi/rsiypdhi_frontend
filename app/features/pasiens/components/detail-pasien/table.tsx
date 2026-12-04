'use client'

import { useTable, type ColumnDef, type RowData } from '@tanstack/react-table'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'

import { type Dispatch } from 'react'
import { features, type DataTableFeatures } from './table-features'

interface DataTableProps<TData extends RowData> {
    columns: ColumnDef<DataTableFeatures, TData>[]
    data: TData[]
    // globalFilter: string
    // setGlobalFilter: Dispatch<React.SetStateAction<string>>
}

export function DataTable<TData extends RowData>({
    columns,
    data,
    // globalFilter,
    // setGlobalFilter,
}: DataTableProps<TData>) {
    // const navigate = useNavigate()
    // const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([])

    const table = useTable({
        features,
        data,
        columns,
        state: {
            // globalFilter,
        },
        // onGlobalFilterChange: setGlobalFilter,
    })

    return (
        <div className="w-full min-w-0">
            <div className="flex items-center justify-end space-x-2">
                <div className="flex items-center bg-muted/50 p-1 rounded-t-md border-t border-x divide-x">
                    <span
                        onClick={() => table.previousPage()}
                        className={`px-2 text-xs cursor-pointer select-none ${!table.getCanPreviousPage() ? 'text-black/50' : 'text-black'}`}
                    >
                        Sebelumnya
                    </span>
                    <span
                        onClick={() => table.nextPage()}
                        className={`px-2 text-xs cursor-pointer select-none ${!table.getCanNextPage() ? 'text-black/50' : 'text-black'}`}
                    >
                        Selanjutnya
                    </span>
                </div>
            </div>

            <div className="overflow-hidden rounded-b-md rounded-l-md border">
                <Table>
                    <TableHeader className="bg-muted/50">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead className="text-sm px-4 tracking-tight" key={header.id}>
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
                                                onDoubleClick={() => {}}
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
        </div>
    )
}
