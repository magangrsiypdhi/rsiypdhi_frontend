import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useTable } from '@tanstack/react-table'
import {
    ArrowRightLeft,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock,
    Loader2,
    Search,
    Users,
    X,
    type LucideIcon,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import { columns, type Pasien } from './columns'
import { fetchData } from './fetch-data'
import { features } from './table-features'

type FilterTabId = 'belum' | 'sudah' | 'mutasi' | 'semua'
type FilterTabItem = {
    id: FilterTabId
    label: string
    count: number
    icon: LucideIcon
}

export function DataTable() {
    const queryClient = useQueryClient()
    const { searchParams, setSearchParams } = useReduceQueryParams()
    const [globalFilter, setGlobalFilter] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 300 })
    const [cachedCounts, setCachedCounts] = useState({
        belum: 0,
        sudah: 0,
        mutasi: 0,
        semua: 0,
    })

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(globalFilter.trim())
        }, 400)
        return () => clearTimeout(timer)
    }, [globalFilter])

    const rawTab = searchParams.get('periksa') as FilterTabId | null
    const activeTab: FilterTabId = rawTab && ['belum', 'sudah', 'mutasi', 'semua'].includes(rawTab) ? rawTab : 'belum'

    const poliId = searchParams.get('poli_id') || undefined
    const drId = searchParams.get('dr_id') || undefined
    const tanggal = searchParams.get('tanggal') || undefined

    const {
        data: response,
        isLoading,
        isFetching,
        isError,
        error,
    } = useQuery({
        queryKey: [
            'list-pasien',
            activeTab,
            pagination.pageIndex,
            pagination.pageSize,
            debouncedSearch,
            poliId,
            drId,
            tanggal,
        ],
        queryFn: ({ signal }) =>
            fetchData(
                {
                    periksa: activeTab,
                    page: pagination.pageIndex + 1,
                    perPage: pagination.pageSize,
                    search: debouncedSearch,
                    poliId,
                    drId,
                    tanggal,
                },
                signal,
            ),
        staleTime: 1_000_000,
        gcTime: 60_000,
        refetchOnWindowFocus: false,
    })

    useEffect(() => {
        if (response?.counts) {
            const total = response.counts.belum + response.counts.sudah + response.counts.mutasi + response.counts.semua

            if (total > 0 || !isFetching) {
                setCachedCounts(response.counts)
            }
        }
    }, [response?.counts, isFetching])

    const filteredData = useMemo(() => {
        const rows = response?.data ?? []
        if (activeTab === 'semua') return rows
        return rows.filter((item) => item.kategoriTab === activeTab)
    }, [response?.data, activeTab])

    const counts = response?.counts ?? cachedCounts

    const filterTabs: FilterTabItem[] = [
        { id: 'belum', label: 'Belum Diperiksa', count: counts.belum, icon: Clock },
        { id: 'sudah', label: 'Sudah Diperiksa', count: counts.sudah, icon: CheckCircle2 },
        { id: 'mutasi', label: 'Pasien Mutasi Ranap', count: counts.mutasi, icon: ArrowRightLeft },
        { id: 'semua', label: 'Semua', count: counts.semua, icon: Users },
    ]

    const handleTabChange = (val: string) => {
        if (val === activeTab) return
        queryClient.cancelQueries({ queryKey: ['list-pasien'] })
        setPagination((prev) => ({ ...prev, pageIndex: 0 }))
        setSearchParams((old) => ({
            ...Object.fromEntries(old),
            periksa: val,
        }))
    }

    const lastPage = response?.meta?.last_page ?? 1

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-2.5">
            <div className="flex shrink-0 items-center justify-between gap-2">
                <Tabs value={activeTab} onValueChange={handleTabChange}>
                    <TabsList className="ring ring-black/10">
                        {filterTabs.map((tab) => (
                            <TabsTrigger key={tab.id} value={tab.id} className="gap-1.5">
                                <tab.icon className="size-4" />
                                {tab.label}
                                <span className="ml-1 rounded-full bg-muted px-1.5 py-0.2 text-[11px] font-semibold">
                                    {tab.count}
                                </span>
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>

                {isFetching && !isLoading && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Memperbarui...</span>
                    </div>
                )}
            </div>

            <div className="flex w-full shrink-0 flex-wrap items-center justify-between gap-2">
                <div className="relative w-full max-w-sm">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={globalFilter}
                        onChange={(e) => {
                            setGlobalFilter(e.target.value)
                            setPagination((prev) => ({ ...prev, pageIndex: 0 }))
                        }}
                        placeholder="Cari antri, no. RM, nama, alamat..."
                        className="h-8 bg-muted/50 pr-7 pl-8 text-xs"
                    />
                    {globalFilter && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => {
                                setGlobalFilter('')
                                setDebouncedSearch('')
                                setPagination((prev) => ({ ...prev, pageIndex: 0 }))
                            }}
                            aria-label="Hapus pencarian"
                            className="absolute top-1/2 right-1 -translate-y-1/2"
                        >
                            <X className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                        Hal {pagination.pageIndex + 1} dari {lastPage}
                    </span>
                    <div className="flex items-center gap-1">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-8 gap-1 px-2.5 text-xs"
                            disabled={pagination.pageIndex <= 0}
                            onClick={() =>
                                setPagination((prev) => ({ ...prev, pageIndex: Math.max(0, prev.pageIndex - 1) }))
                            }
                        >
                            <ChevronLeft className="size-4" />
                            Sebelumnya
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-8 gap-1 px-2.5 text-xs"
                            disabled={pagination.pageIndex + 1 >= lastPage}
                            onClick={() => setPagination((prev) => ({ ...prev, pageIndex: prev.pageIndex + 1 }))}
                        >
                            Selanjutnya
                            <ChevronRight className="size-4" />
                        </Button>
                    </div>
                </div>
            </div>

            <PasienTableContent
                key={`${activeTab}-${pagination.pageIndex}-${debouncedSearch}`}
                activeTab={activeTab}
                data={filteredData}
                isLoading={isLoading}
                isError={isError}
                error={error}
            />
        </div>
    )
}

type PasienTableContentProps = {
    activeTab: FilterTabId
    data: Pasien[]
    isLoading: boolean
    isError: boolean
    error: unknown
}

function PasienTableContent({ activeTab, data, isLoading, isError, error }: PasienTableContentProps) {
    const navigate = useNavigate()

    const table = useTable({
        features,
        data,
        columns,
        getRowId: (row, index) => `${activeTab}-${row.id}-${index}`,
        manualPagination: true,
        manualFiltering: true,
    })

    return (
        <div className="min-h-0 flex-1 overflow-auto rounded-lg border **:data-[slot=table-container]:overflow-visible">
            <Table>
                <TableHeader className="sticky top-0 z-10 bg-muted">
                    {table.getHeaderGroups().map((headerGroup) => (
                        <TableRow key={headerGroup.id}>
                            {headerGroup.headers.map((header) => (
                                <TableHead className="px-4 text-sm tracking-tight" key={header.id}>
                                    {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                                </TableHead>
                            ))}
                        </TableRow>
                    ))}
                </TableHeader>

                <TableBody>
                    {isLoading ? (
                        <TableRow>
                            <TableCell
                                colSpan={columns.length}
                                className="h-24 px-2.5 text-center text-xs text-muted-foreground"
                            >
                                Memuat data pasien...
                            </TableCell>
                        </TableRow>
                    ) : isError ? (
                        <TableRow>
                            <TableCell
                                colSpan={columns.length}
                                className="h-24 px-2.5 text-center text-xs text-red-600"
                            >
                                Gagal memuat data: {error instanceof Error ? error.message : 'Terjadi kesalahan'}
                            </TableCell>
                        </TableRow>
                    ) : table.getRowModel().rows?.length ? (
                        table.getRowModel().rows.map((row) => (
                            <TableRow key={row.id} data-state={row.getIsSelected() && 'selected'}>
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell
                                        onDoubleClick={() => {
                                            navigate(`/dashboard/pasien/${(row.original as Pasien).noRm}`)
                                        }}
                                        className="cursor-pointer px-2.5 select-none"
                                        key={cell.id}
                                    >
                                        <table.FlexRender cell={cell} />
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={columns.length} className="h-24 px-2.5 text-center">
                                Tidak ada data pasien.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    )
}
