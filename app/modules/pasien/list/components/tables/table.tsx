import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
    AlertCircleIcon,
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
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { api } from '~/lib/axios'
import type { UserAuth } from '~/lib/types'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'

export type CatatanKlinis = {
    teks: string
    isAlergi?: boolean
}

export type PasienMedis = {
    medis_id: string
    pasien_id: string
    antri: string
    antrian: number
    noRm: string
    nama: string
    umur: string
    isPrioritas: boolean
    belumTriase: boolean
    alamat: string
    penjamin: string
    statusAntri: number
    kategoriTab: 'belum' | 'sudah' | 'mutasi_ranap' | 'semua'
    catatanKlinis?: CatatanKlinis
}

type FilterTabId = 'belum' | 'sudah' | 'mutasi_ranap' | 'semua'
type FilterTabItem = {
    id: FilterTabId
    label: string
    icon: LucideIcon
}

const FILTER_TABS: FilterTabItem[] = [
    { id: 'belum', label: 'Belum Diperiksa', icon: Clock },
    { id: 'sudah', label: 'Sudah Diperiksa', icon: CheckCircle2 },
    { id: 'mutasi_ranap', label: 'Pasien Mutasi Ranap', icon: ArrowRightLeft },
    { id: 'semua', label: 'Semua', icon: Users },
]

function toTitleCase(value?: string | null): string {
    if (!value) return '-'
    const trimmed = value.trim()
    if (!trimmed || trimmed === '-') return '-'

    const keepUpper = new Set(['BPJS', 'RT', 'RW', 'KM', 'JL', 'GG', 'NO', 'RM'])

    return trimmed
        .toLowerCase()
        .split(/\s+/)
        .map((word) => {
            const clean = word.replace(/[^a-z0-9]/gi, '').toUpperCase()
            if (keepUpper.has(clean)) return word.toUpperCase()
            return word.charAt(0).toUpperCase() + word.slice(1)
        })
        .join(' ')
}

function parseCatatanKlinis(raw?: string | null): CatatanKlinis | undefined {
    if (!raw) return undefined
    const trimmed = raw.trim()
    if (!trimmed) return undefined

    const tanpaLabelKosong = trimmed
        .replace(/Catatan Dokter:\s*/gi, '')
        .replace(/Alergi\s*:\s*/gi, '')
        .replace(/Catatan\s*:\s*/gi, '')
        .trim()

    if (!tanpaLabelKosong) return undefined

    const alergiMatch = trimmed.match(/Alergi\s*:\s*(.+?)(?=\s*Catatan\s*:|$)/i)
    const isAlergi = Boolean(alergiMatch && alergiMatch[1].trim().length > 0 && alergiMatch[1].trim() !== '-')

    return {
        teks: trimmed,
        isAlergi,
    }
}

type DataTableProps = {
    userAuth: UserAuth
}

export function DataTable(props: DataTableProps) {
    const navigate = useNavigate()
    const { searchParams, setSearchParams } = useReduceQueryParams()

    const rawStatus = searchParams.get('status_periksa')
    const validTabs: FilterTabId[] = ['belum', 'sudah', 'mutasi_ranap', 'semua']
    const statusPeriksa: FilterTabId = validTabs.includes(rawStatus as FilterTabId) ? (rawStatus as FilterTabId) : 'semua'

    const page = Math.max(1, Number(searchParams.get('page') || 1))
    const perPage = Math.max(1, Number(searchParams.get('per_page') || 10))

    // _LATER && _HARDCODED
    const getDrId = props.userAuth.dr_id
    const getPoliId = props.userAuth.poliklinik?.poli_id

    // _LATER && _HARDCODED
    const tanggal = searchParams.get('tanggal') || '2019-07-23'
    const poliId = searchParams.get('poli_id') || 'PO03'
    const drId = searchParams.get('dr_id') || 'SPPD'

    const [searchInput, setSearchInput] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')

    useEffect(() => {
        if (!searchParams.get('status_periksa') || !searchParams.get('page') || !searchParams.get('per_page')) {
            setSearchParams((old) => ({
                ...Object.fromEntries(old),
                status_periksa: statusPeriksa,
                page: String(page),
                per_page: String(perPage),
            }))
        }
    }, [])

    useEffect(() => {
        const timer = setTimeout(() => {
            const nextSearch = searchInput.trim()
            if (nextSearch !== debouncedSearch) {
                setDebouncedSearch(nextSearch)
                setSearchParams((old) => ({
                    ...Object.fromEntries(old),
                    status_periksa: statusPeriksa,
                    page: '1',
                    per_page: String(perPage),
                }))
            }
        }, 350)

        return () => clearTimeout(timer)
    }, [searchInput])

    function updateQueryParams(updates: { status_periksa?: FilterTabId; page?: number; per_page?: number }) {
        setSearchParams((old) => ({
            ...Object.fromEntries(old),
            status_periksa: updates.status_periksa ?? statusPeriksa,
            page: String(updates.page ?? page),
            per_page: String(updates.per_page ?? perPage),
        }))
    }

    const {
        data: response,
        isLoading,
        isFetching,
    } = useQuery({
        queryKey: [
            'pasien-list',
            {
                status_periksa: statusPeriksa,
                tanggal,
                poli_id: poliId,
                dr_id: drId,
                search: debouncedSearch,
                page,
                per_page: perPage,
            },
        ],
        queryFn: async () => {
            const res = await api.get('/api/rawat-jalan/pasien/list', {
                params: {
                    status_periksa: statusPeriksa,
                    tanggal,
                    poli_id: poliId,
                    dr_id: drId,
                    search: debouncedSearch || undefined,
                    page,
                    per_page: perPage,
                },
            })
            return 'ok' in res ? res : res.data
        },
        placeholderData: keepPreviousData,
        staleTime: 30 * 1000,
    })

    const rows: PasienMedis[] = (response?.data ?? []).map((item: any) => {
        const penjaminRaw = String(item.tipe_pasien ?? 'Umum')

        return {
            medis_id: String(item.medis_id ?? ''),
            pasien_id: String(item.pasien_id ?? ''),
            antri: String(item.no_antri ?? '-'),
            antrian: Number(item.antrian ?? 0),
            noRm: String(item.no_rm ?? '-'),
            nama: toTitleCase(item.name),
            umur: String(item.umur ?? '-'),
            isPrioritas: Number(item.prioritas ?? 0) === 1,
            belumTriase: Number(item.belum_triase ?? 0) === 1,
            alamat: toTitleCase(item.address),
            penjamin: penjaminRaw.toUpperCase() === 'BPJS' ? 'BPJS' : toTitleCase(penjaminRaw),
            statusAntri: Number(item.status_antri ?? 0),
            kategoriTab: statusPeriksa,
            catatanKlinis: parseCatatanKlinis(item.catatan),
        }
    })

    const meta = response?.meta ?? { page, per_page: perPage, total: rows.length, last_page: 1 }
    const canPrev = page > 1
    const canNext = meta.last_page ? page < meta.last_page : rows.length === perPage

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-2.5">
            {/* Filter Tab */}
            <Tabs
                value={statusPeriksa}
                onValueChange={(val) => {
                    updateQueryParams({
                        status_periksa: val as FilterTabId,
                        page: 1,
                        per_page: perPage,
                    })
                }}
                className="shrink-0"
            >
                <TabsList className="ring ring-black/10">
                    {FILTER_TABS.map((tab) => (
                        <TabsTrigger key={tab.id} value={tab.id}>
                            <tab.icon className="size-4" />
                            {tab.label}
                        </TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>

            {/* Search & Pagination Controls */}
            <div className="flex w-full shrink-0 flex-wrap items-center justify-between gap-2">
                <div className="relative w-full max-w-sm">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Cari no. RM atau nama pasien..."
                        className="h-8 pr-7 pl-8 text-xs bg-muted/50"
                    />
                    {searchInput && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => setSearchInput('')}
                            aria-label="Hapus pencarian"
                            className="absolute top-1/2 right-1 -translate-y-1/2"
                        >
                            <X className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    {isFetching && !isLoading && (
                        <div className="flex items-center gap-1.5 text-muted-foreground text-xs mr-2">
                            <Loader2 className="size-4 animate-spin" />
                            Mengambil data...
                        </div>
                    )}

                    <div className="inline-flex items-center rounded-lg bg-muted p-0.5 select-none">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={!canPrev}
                            onClick={() => updateQueryParams({ page: Math.max(1, page - 1) })}
                            className="h-7 px-2.5 text-xs"
                        >
                            <ChevronLeft className="mr-1 size-4" />
                            Sebelumnya
                        </Button>
                        <span className="px-2 text-xs font-medium text-muted-foreground">Hal. {page}</span>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={!canNext}
                            onClick={() => updateQueryParams({ page: page + 1 })}
                            className="h-7 px-2.5 text-xs"
                        >
                            Selanjutnya
                            <ChevronRight className="ml-1 size-4" />
                        </Button>
                    </div>
                </div>
            </div>

            {/* Tabel Data */}
            <div className="relative min-h-0 flex-1 overflow-auto rounded-lg border **:data-[slot=table-container]:overflow-visible">
                {/* Top Loading Bar saat refetch data (isFetching) */}
                {isFetching && !isLoading && (
                    <div
                        role="progressbar"
                        aria-label="Memperbarui data pasien"
                        className="sticky top-0 left-0 z-20 h-0.5 w-full overflow-hidden bg-primary/15"
                    >
                        <div className="h-full w-1/3 animate-[loading-slide_1.1s_ease-in-out_infinite] bg-primary" />
                    </div>
                )}

                <Table>
                    <TableHeader className={`sticky ${isFetching && !isLoading ? 'top-0.5' : 'top-0'} z-10 bg-muted`}>
                        <TableRow>
                            <TableHead className="px-4 text-sm tracking-tight">No Antri</TableHead>
                            <TableHead className="px-4 text-sm tracking-tight">No. RM</TableHead>
                            <TableHead className="px-4 text-sm tracking-tight">Nama Pasien</TableHead>
                            <TableHead className="px-4 text-sm tracking-tight">Alamat</TableHead>
                            <TableHead className="px-4 text-sm tracking-tight">Tipe</TableHead>
                            <TableHead className="px-4 text-sm tracking-tight">Antrian</TableHead>
                            {/* <TableHead className="px-4 text-sm tracking-tight">Status</TableHead> */}
                            <TableHead className="px-4 text-sm tracking-tight">Catatan Klinis</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {isLoading ? (
                            Array.from({ length: 6 }).map((_, idx) => (
                                <TableRow key={`skeleton-${idx}`} className="animate-pulse">
                                    <TableCell className="px-2.5 py-3">
                                        <div className="mx-auto h-5 w-7 rounded-md bg-muted" />
                                    </TableCell>
                                    <TableCell className="px-2.5 py-3">
                                        <div className="h-4 w-16 rounded bg-muted" />
                                    </TableCell>
                                    <TableCell className="px-2.5 py-3">
                                        <div className="flex flex-col gap-1.5">
                                            <div className="h-4 w-36 rounded bg-muted" />
                                            <div className="h-3 w-20 rounded bg-muted/70" />
                                        </div>
                                    </TableCell>
                                    <TableCell className="px-2.5 py-3">
                                        <div className="h-3.5 w-40 rounded bg-muted" />
                                    </TableCell>
                                    <TableCell className="px-2.5 py-3">
                                        <div className="h-5 w-14 rounded-full bg-muted" />
                                    </TableCell>
                                    <TableCell className="px-2.5 py-3">
                                        <div className="h-5 w-20 rounded-full bg-muted" />
                                    </TableCell>
                                    <TableCell className="px-2.5 py-3">
                                        <div className="h-3.5 w-32 rounded bg-muted" />
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : rows.length > 0 ? (
                            rows.map((pasien, index) => {
                                const isBpjs = pasien.penjamin.toUpperCase() === 'BPJS'
                                const isSelesai = pasien.statusAntri === 2 || statusPeriksa === 'sudah'
                                // const statusBadge = getStatusBadge(pasien.statusAntri, statusPeriksa)

                                return (
                                    <TableRow
                                        key={`${pasien.pasien_id}-${index}`}
                                        onDoubleClick={() => navigate(`/dashboard/pasien/${pasien.pasien_id}`)}
                                        className="cursor-pointer select-none"
                                    >
                                        {/* Antri */}
                                        <TableCell className="px-2.5">
                                            <div className="inline-flex items-center justify-center min-w-9 rounded-md text-xs font-semibold text-neutral-700">
                                                {pasien.antri}
                                            </div>
                                        </TableCell>

                                        {/* No. RM */}
                                        <TableCell className="px-2.5">
                                            <span className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200/80 text-[10px] font-medium tracking-wide uppercase leading-none">
                                                {pasien.noRm}
                                            </span>
                                        </TableCell>

                                        {/* Nama Pasien */}
                                        <TableCell className="px-2.5">
                                            <div className="flex flex-col gap-1 max-w-57.5">
                                                <div className="text-sm tracking-tight text-neutral-800 truncate">
                                                    {pasien.nama}{' '}
                                                    {pasien.umur !== '-' && (
                                                        <span className="font-normal text-neutral-500 text-xs">({pasien.umur})</span>
                                                    )}
                                                </div>
                                                {(pasien.isPrioritas || pasien.belumTriase) && (
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        {pasien.isPrioritas && (
                                                            <span className="px-1.5 py-0.5 rounded bg-amber-100 border border-amber-200/80 text-[10px] font-bold tracking-wide text-amber-800 uppercase leading-none">
                                                                PRIORITAS
                                                            </span>
                                                        )}
                                                        {pasien.belumTriase && (
                                                            <span className="px-1.5 py-0.5 rounded bg-teal-50 border border-teal-200/80 text-[10px] font-medium tracking-wide text-teal-700 uppercase leading-none">
                                                                BELUM TRIASE
                                                            </span>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </TableCell>

                                        {/* Alamat */}
                                        <TableCell className="px-2.5">
                                            <p className="text-xs text-neutral-600 max-w-52.5 truncate">{pasien.alamat}</p>
                                        </TableCell>

                                        {/* Penjamin */}
                                        <TableCell className="px-2.5">
                                            <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                                                    isBpjs
                                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                                                        : 'bg-slate-100 text-slate-600 border-slate-200/80'
                                                }`}
                                            >
                                                {pasien.penjamin}
                                            </span>
                                        </TableCell>

                                        {/* Antrian */}
                                        <TableCell className="px-2.5">
                                            <span
                                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                                                    isSelesai
                                                        ? 'bg-teal-50 text-teal-700 border-teal-200/80'
                                                        : 'bg-amber-50 text-amber-700 border-amber-200/80'
                                                }`}
                                            >
                                                <span className={`size-1.5 rounded-full ${isSelesai ? 'bg-teal-500' : 'bg-amber-500'}`} />
                                                {pasien.antrian}
                                            </span>
                                        </TableCell>

                                        {/* Status */}
                                        {/* <TableCell className="px-2.5">
                                            <span
                                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${statusBadge.className}`}
                                            >
                                                {statusBadge.label}
                                            </span>
                                        </TableCell> */}

                                        {/* Catatan Klinis */}
                                        <TableCell className="px-2.5">
                                            {pasien.catatanKlinis && (
                                                <div
                                                    className={`flex items-center gap-1.5 text-xs max-w-55 ${
                                                        pasien.catatanKlinis.isAlergi ? 'text-red-600 font-medium' : 'text-neutral-600'
                                                    }`}
                                                >
                                                    {pasien.catatanKlinis.isAlergi && (
                                                        <AlertCircleIcon className="h-3.5 w-3.5 shrink-0 text-red-500" />
                                                    )}
                                                    <span className="truncate">{pasien.catatanKlinis.teks}</span>
                                                </div>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                )
                            })
                        ) : (
                            <TableRow>
                                <TableCell colSpan={7} className="h-24 px-2.5 text-center text-xs text-muted-foreground">
                                    Tidak ada data pasien.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
