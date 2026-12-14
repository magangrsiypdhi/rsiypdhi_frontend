// import { useQuery } from '@tanstack/react-query'
// import { useTable } from '@tanstack/react-table'
// import {
//     ArrowRightLeft,
//     CheckCircle2,
//     ChevronLeft,
//     ChevronRight,
//     Clock,
//     Search,
//     Users,
//     X,
//     type LucideIcon,
// } from 'lucide-react'
// import { useState } from 'react'
// import { useNavigate } from 'react-router'
// import { Button } from '~/components/ui/button'
// import { Input } from '~/components/ui/input'
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
// import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
// import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
// import { columns, type Pasien } from './columns'
// import { fetchData } from './fetch-data'
// import { features } from './table-features'

// type FilterTabId = 'belum' | 'sudah' | 'mutasi' | 'semua'
// type FilterTabItem = {
//     id: FilterTabId
//     label: string
//     count: number
//     icon: LucideIcon
// }

// export function DataTable() {
//     // use state
//     const navigate = useNavigate()
//     const { searchParams, setSearchParams } = useReduceQueryParams()
//     const [globalFilter, setGlobalFilter] = useState('')
//     const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })

//     // tanstack
//     const {
//         data: pasienData,
//         isLoading: isPasienDataLoading,
//         isError: isPasienDataError,
//     } = useQuery({
//         queryFn: async () => {
//             return fetchData()
//         },
//         queryKey: ['list-pasien', searchParams.get('periksa')],
//     })

//     const table = useTable({
//         features,
//         data: pasienData ?? [],
//         columns: columns,
//         state: { pagination, globalFilter },

//         manualPagination: true,
//         onPaginationChange: setPagination,

//         onGlobalFilterChange: setGlobalFilter,
//         globalFilterFn: (row, _columnId, filterValue) => {
//             const query = String(filterValue ?? '')
//                 .trim()
//                 .toLowerCase()

//             if (!query) return true

//             const pasien = row.original as unknown as Pasien

//             return [
//                 pasien.antri,
//                 pasien.noRm,
//                 pasien.nama,
//                 pasien.umur,
//                 pasien.alamat,
//                 pasien.penjamin,
//                 pasien.status,
//                 pasien.catatanKlinis?.teks,
//                 pasien.isPrioritas ? 'prioritas' : '',
//                 pasien.belumTriase ? 'belum triase' : '',
//                 pasien.catatanKlinis?.isAlergi ? 'alergi' : '',
//             ].some((part) => part?.toLowerCase().includes(query))
//         },
//     })

//     const filterTabs: FilterTabItem[] = [
//         { id: 'belum', label: 'Belum Diperiksa', count: 16, icon: Clock },
//         { id: 'sudah', label: 'Sudah Diperiksa', count: 4, icon: CheckCircle2 },
//         { id: 'mutasi', label: 'Pasien Mutasi Ranap', count: 0, icon: ArrowRightLeft },
//         { id: 'semua', label: 'Semua', count: 20, icon: Users },
//     ]

//     return (
//         <div className="flex min-h-0 flex-1 flex-col gap-2.5">
//             {/* filter bar */}
//             <Tabs defaultValue="belum3" className="shrink-0">
//                 <TabsList className="ring ring-black/10">
//                     {filterTabs.map((tab) => {
//                         return (
//                             <TabsTrigger
//                                 onClick={() => {
//                                     setSearchParams((old) => ({
//                                         ...Object.fromEntries(old),
//                                         periksa: tab.id,
//                                     }))
//                                 }}
//                                 key={tab.id}
//                                 value={tab.id}
//                             >
//                                 <tab.icon className="size-4" />
//                                 {tab.label}
//                             </TabsTrigger>
//                         )
//                     })}
//                 </TabsList>
//             </Tabs>

//             <div className="flex w-full shrink-0 flex-wrap items-center justify-between gap-2">
//                 <div className="relative w-full max-w-sm">
//                     <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
//                     <Input
//                         value={globalFilter ?? ''}
//                         onChange={(e) => setGlobalFilter(e.target.value)}
//                         placeholder="Cari antri, no. RM, nama, alamat, catatan..."
//                         className="h-8 pr-7 pl-8 text-xs bg-muted/50"
//                     />
//                     {globalFilter && (
//                         <Button
//                             type="button"
//                             variant="ghost"
//                             size="icon-xs"
//                             onClick={() => setGlobalFilter('')}
//                             aria-label="Hapus pencarian"
//                             className="absolute top-1/2 right-1 -translate-y-1/2"
//                         >
//                             <X className="h-3.5 w-3.5 text-muted-foreground" />
//                         </Button>
//                     )}
//                 </div>

//                 <Tabs defaultValue="selanjutnya">
//                     <TabsList className="select-none">
//                         <TabsTrigger
//                             disabled={!table.getCanPreviousPage()}
//                             onClick={() => table.previousPage()}
//                             value="sebelumnya"
//                         >
//                             <div className="flex items-center">
//                                 <ChevronLeft className="size-4" />
//                                 Sebelumnya
//                             </div>
//                         </TabsTrigger>
//                         <TabsTrigger
//                             disabled={!table.getCanNextPage()}
//                             onClick={() => table.nextPage()}
//                             value="selanjutnya"
//                         >
//                             <div className="flex items-center">
//                                 Selanjutnya
//                                 <ChevronRight className="size-4" />
//                             </div>
//                         </TabsTrigger>
//                     </TabsList>
//                 </Tabs>
//             </div>

//             <div className="min-h-0 flex-1 overflow-auto rounded-lg border **:data-[slot=table-container]:overflow-visible">
//                 <Table>
//                     <TableHeader className="sticky top-0 z-10 bg-muted">
//                         {table.getHeaderGroups().map((headerGroup) => (
//                             <TableRow key={headerGroup.id}>
//                                 {headerGroup.headers.map((header) => (
//                                     <TableHead className="px-4 text-sm tracking-tight" key={header.id}>
//                                         {header.isPlaceholder ? null : <table.FlexRender header={header} />}
//                                     </TableHead>
//                                 ))}
//                             </TableRow>
//                         ))}
//                     </TableHeader>

//                     <TableBody>
//                         {table.getRowModel().rows?.length ? (
//                             table.getRowModel().rows.map((row) => (
//                                 <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
//                                     {row.getVisibleCells().map((cell) => {
//                                         return (
//                                             <TableCell
//                                                 onDoubleClick={() => {
//                                                     navigate(`/dashboard/pasien/${(row.original as Pasien).noRm}`)
//                                                 }}
//                                                 className="cursor-pointer px-2.5 select-none"
//                                                 key={cell.id}
//                                             >
//                                                 <table.FlexRender cell={cell} />
//                                             </TableCell>
//                                         )
//                                     })}
//                                 </TableRow>
//                             ))
//                         ) : (
//                             <TableRow>
//                                 <TableCell colSpan={columns.length} className="h-24 px-2.5 text-center">
//                                     No results.
//                                 </TableCell>
//                             </TableRow>
//                         )}
//                     </TableBody>
//                 </Table>
//             </div>
//         </div>
//     )
// }