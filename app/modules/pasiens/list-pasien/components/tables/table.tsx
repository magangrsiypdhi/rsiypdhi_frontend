'use client'

import { useTable, type ColumnDef, type Row, type RowData } from '@tanstack/react-table'
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { type Dispatch } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import type { Pasien } from './columns'
import { features, type DataTableFeatures } from './table-features'

interface DataTableProps<TData extends RowData> {
    columns: ColumnDef<DataTableFeatures, TData>[]
    data: TData[]
    globalFilter: string
    setGlobalFilter: Dispatch<React.SetStateAction<string>>
}

function pasienGlobalFilterFn<TData extends RowData>(
    row: Row<DataTableFeatures, TData>,
    _columnId: string,
    filterValue: unknown,
): boolean {
    const query = String(filterValue ?? '')
        .trim()
        .toLowerCase()
    if (!query) return true

    const pasien = row.original as unknown as Pasien

    const searchableParts = [
        pasien.antri,
        pasien.noRm,
        pasien.nama,
        pasien.umur,
        pasien.alamat,
        pasien.penjamin,
        pasien.status,
        pasien.catatanKlinis?.teks,
        pasien.isPrioritas ? 'prioritas' : '',
        pasien.belumTriase ? 'belum triase' : '',
        pasien.catatanKlinis?.isAlergi ? 'alergi' : '',
    ]

    return searchableParts.some((part) => part?.toLowerCase().includes(query))
}

export function DataTable<TData extends RowData>({
    columns,
    data,
    globalFilter,
    setGlobalFilter,
}: DataTableProps<TData>) {
    const navigate = useNavigate()
    const table = useTable({
        features,
        data,
        columns,
        state: {
            globalFilter,
        },
        onGlobalFilterChange: setGlobalFilter,
        globalFilterFn: pasienGlobalFilterFn,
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

            <div className="overflow-hidden rounded-b-md rounded-l-md border">
                <Table>
                    <TableHeader className="bg-muted/50">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead className="px-4 text-sm tracking-tight" key={header.id}>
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
                                                className="cursor-pointer px-2.5 select-none"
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
                                <TableCell colSpan={columns.length} className="h-24 px-2.5 text-center">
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
