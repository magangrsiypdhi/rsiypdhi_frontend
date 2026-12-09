'use client'

import { useTable, type ColumnDef, type RowData } from '@tanstack/react-table'
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import type { Dispatch } from 'react'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { features, type DataTableFeatures } from './table-features'

interface DataTableProps<TData extends RowData> {
    columns: ColumnDef<DataTableFeatures, TData>[]
    data: TData[]
    globalFilter: string
    setGlobalFilter: Dispatch<React.SetStateAction<string>>
    searchPlaceholder?: string
    onRowDoubleClick?: (row: TData) => void
}

export function DataTable<TData extends RowData>({
    columns,
    data,
    globalFilter,
    setGlobalFilter,
    searchPlaceholder = 'Cari no. surat, SEP asal, dokter, tanggal...',
    onRowDoubleClick,
}: DataTableProps<TData>) {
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
        <div className="flex flex-col gap-y-2">
            {/* filter bar */}
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
                <div className="relative w-full max-w-sm">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={globalFilter ?? ''}
                        onChange={(e) => setGlobalFilter(e.target.value)}
                        placeholder="Cari antri, no. RM, nama, alamat, catatan..."
                        className="h-8 pr-7 pl-8 text-xs bg-muted/50"
                    />
                    {globalFilter && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => setGlobalFilter('')}
                            aria-label="Hapus pencarian"
                            className="absolute top-1/2 right-1 -translate-y-1/2"
                        >
                            <X className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                    )}
                </div>

                <Tabs defaultValue="selanjutnya">
                    <TabsList>
                        <TabsTrigger
                            disabled={!table.getCanPreviousPage()}
                            onClick={() => table.previousPage()}
                            value="sebelumnya"
                        >
                            <ChevronLeft className="h-4 w-4" />
                            Sebelumnya
                        </TabsTrigger>
                        <TabsTrigger
                            disabled={!table.getCanNextPage()}
                            onClick={() => table.nextPage()}
                            value="selanjutnya"
                        >
                            Selanjutnya
                            <ChevronRight className="h-4 w-4" />
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            {/* table container */}
            <div className="overflow-x-auto rounded-b-lg rounded-l-lg border border-neutral-200 bg-white">
                <Table>
                    <TableHeader className="border-b border-neutral-200 bg-neutral-100/90">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id} className="border-neutral-200 hover:bg-transparent">
                                {headerGroup.headers.map((header) => (
                                    <TableHead
                                        key={header.id}
                                        className="h-10 px-4 text-xs font-semibold tracking-tight whitespace-nowrap text-neutral-800"
                                    >
                                        {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>

                    <TableBody className="divide-y divide-neutral-200/80 bg-white">
                        {table.getRowModel().rows?.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow
                                    key={row.id}
                                    data-state={row.getIsSelected() && 'selected'}
                                    onDoubleClick={() => onRowDoubleClick?.(row.original)}
                                    className={`border-neutral-200/80 transition-colors hover:bg-neutral-50/80 data-[state=selected]:bg-neutral-100/70 ${
                                        onRowDoubleClick ? 'cursor-pointer select-none' : ''
                                    }`}
                                >
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id} className="px-4 py-2.5 align-middle whitespace-nowrap">
                                            <table.FlexRender cell={cell} />
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow className="hover:bg-transparent">
                                <TableCell
                                    colSpan={columns.length}
                                    className="h-24 px-4 text-center text-xs text-neutral-500"
                                >
                                    Tidak ada data yang cocok.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
