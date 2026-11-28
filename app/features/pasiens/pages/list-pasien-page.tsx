import {
    columnFilteringFeature,
    createColumnHelper,
    createFilteredRowModel,
    globalFilteringFeature,
    tableFeatures,
    useTable,
} from '@tanstack/react-table'
import axios from 'axios'
import {
    Activity,
    AlertCircle,
    BellRing,
    BookOpen,
    BriefcaseMedical,
    ChevronDown,
    CirclePlus,
    ClipboardCheck,
    ClipboardList,
    Copy,
    FileText,
    Info,
    MoreHorizontal,
    Pill,
    RefreshCw,
    Search,
    Stethoscope,
    UserCheck,
    Users,
    Volume2,
    Wrench,
    type LucideIcon,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { data, Link, useNavigate, useSearchParams } from 'react-router'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import { Input } from '~/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { apiInternal, type ApiErrorResponse } from '~/lib/axios'
import { ForbiddenException, HttpException } from '~/lib/exceptions'
import type { User } from '~/lib/types'
import type { Route } from './+types/list-pasien-page'
import { requireUserGroupIds } from '~/lib/guards'

type StatusPasien = 'belum' | 'sudah' | 'mutasi'
type StatusFilter = StatusPasien | 'semua'

export type Pasien = {
    medisId: string
    pasienId: string
    noAntri: string
    noRm: string
    nama: string
    umur: number
    alamat: string
    tipe: 'UMUM' | 'BPJS'
    antrian: number
    groupAntrian: string
    catatan: string
    status: StatusPasien
    keterangan?: string
    potensiPrb?: boolean
    srb?: boolean
    fixPrb?: boolean
    isPrioritas?: boolean
    isPrmrj?: boolean
    isTriaseEmpty?: boolean
    statusAntriCode?: string
    isResepProses?: boolean
}

type DokterOption = {
    drId: string
    name: string
    expStr: string
    expSip: string
}

type PoliOption = {
    poliId: string
    name: string
}

type NavTabItem = {
    id: string
    label: string
    icon?: LucideIcon
    iconClassName?: string
}

const primaryTabs: NavTabItem[] = [
    { id: 'list', label: 'Daftar Pasien', icon: Users, iconClassName: 'text-[#0F766E]' },
    { id: 'erm', label: 'ERM / SOAP', icon: BookOpen, iconClassName: 'text-[#0F766E]' },
    { id: 'cppt', label: 'CPPT', icon: CirclePlus, iconClassName: 'text-blue-600' },
    { id: 'vital-sign', label: 'Vital Sign', icon: Activity, iconClassName: 'text-emerald-600' },
    { id: 'tindakan', label: 'Tindakan & BHP', icon: BriefcaseMedical },
    { id: 'konsultasi', label: 'Konsultasi', icon: ClipboardCheck },
]

const secondaryModules: NavTabItem[] = [
    { id: 'ass-awal', label: 'Asesmen Awal', icon: ClipboardList },
    { id: 'triage', label: 'Triage', icon: BellRing, iconClassName: 'text-red-600' },
    { id: 'bhp', label: 'Input BHP Khusus', icon: Pill },
    { id: 'rujuk-bpjs', label: 'Rujuk BPJS' },
    { id: 'skdp', label: 'Surat Kontrol / SKDP' },
    { id: 'info-bpjs', label: 'Info Riwayat BPJS' },
    { id: 'ponek', label: 'PONEK', icon: Wrench },
    { id: 'odc', label: 'ODC (One Day Care)' },
    { id: 'inden-op', label: 'Inden Operasi' },
    { id: 'jadwal-op', label: 'Jadwal Operasi' },
    { id: 'cetak-asesmen', label: 'Cetak Asesmen' },
    { id: 'prmrj', label: 'Lihat PRMRJ' },
]

const dummyDokter: DokterOption[] = [
    { drId: 'DR001', name: 'dr. Ahmad Fauzi, Sp.PD', expStr: '12-12-2028', expSip: '10-10-2027' },
    { drId: 'DR002', name: 'dr. Siti Aminah, Sp.A', expStr: '05-08-2029', expSip: '20-06-2027' },
    { drId: 'DR003', name: 'dr. Budi Prasetyo, Sp.P', expStr: '15-03-2028', expSip: '01-11-2027' },
]

const dummyPoli: Record<string, PoliOption[]> = {
    DR001: [
        { poliId: 'PO01', name: 'KLINIK PENYAKIT DALAM' },
        { poliId: 'PO15', name: 'HEMODIALISA' },
    ],
    DR002: [{ poliId: 'PO02', name: 'KLINIK ANAK' }],
    DR003: [{ poliId: 'PO08', name: 'KLINIK PARU' }],
}

const dataPasien: Pasien[] = [
    {
        medisId: 'MED20261128001',
        pasienId: 'PAS001',
        noAntri: '3B',
        noRm: '135157',
        nama: 'Caesari Hidayatun Nurrohmah, NN',
        umur: 28,
        alamat: 'Tegalsari 20, Pakembinangun, Pakem, Sleman',
        tipe: 'UMUM',
        antrian: 3,
        groupAntrian: 'B',
        catatan: 'Catatan Dokter: Alergi : PRO OC',
        status: 'belum',
        isPrioritas: true,
        isTriaseEmpty: true,
    },
    {
        medisId: 'MED20261128002',
        pasienId: 'PAS002',
        noAntri: '1A',
        noRm: '135158',
        nama: 'Ahmad Fauzan Pratama',
        umur: 35,
        alamat: 'Condongcatur, Depok, Sleman',
        tipe: 'BPJS',
        antrian: 1,
        groupAntrian: 'A',
        catatan: 'Catatan Dokter: Riwayat hipertensi',
        status: 'belum',
        isPrioritas: false,
        isTriaseEmpty: false,
    },
    {
        medisId: 'MED20261128003',
        pasienId: 'PAS003',
        noAntri: '2A',
        noRm: '135159',
        nama: 'Siti Nurhaliza',
        umur: 24,
        alamat: 'Maguwoharjo, Depok, Sleman',
        tipe: 'UMUM',
        antrian: 2,
        groupAntrian: 'A',
        catatan: '',
        status: 'sudah',
        isPrioritas: false,
        isTriaseEmpty: false,
    },
    {
        medisId: 'MED20261128004',
        pasienId: 'PAS004',
        noAntri: '4B',
        noRm: '135160',
        nama: 'Muhammad Rizky Ramadhan',
        umur: 42,
        alamat: 'Kaliurang KM 12, Pakem, Sleman',
        tipe: 'BPJS',
        antrian: 4,
        groupAntrian: 'B',
        catatan: 'Catatan Dokter: Diabetes melitus tipe 2',
        status: 'belum',
        isPrioritas: true,
        isTriaseEmpty: false,
    },
    {
        medisId: 'MED20261128005',
        pasienId: 'PAS005',
        noAntri: '5A',
        noRm: '135161',
        nama: 'Dewi Anggraini',
        umur: 31,
        alamat: 'Seturan, Caturtunggal, Depok, Sleman',
        tipe: 'UMUM',
        antrian: 5,
        groupAntrian: 'A',
        catatan: '',
        status: 'belum',
        isPrioritas: false,
        isTriaseEmpty: true,
    },
    {
        medisId: 'MED20261128006',
        pasienId: 'PAS006',
        noAntri: '6B',
        noRm: '135162',
        nama: 'Budi Santoso',
        umur: 56,
        alamat: 'Ngaglik, Sleman',
        tipe: 'BPJS',
        antrian: 6,
        groupAntrian: 'B',
        catatan: 'Catatan Dokter: Keluhan nyeri sendi',
        status: 'belum',
        isPrioritas: true,
        isTriaseEmpty: false,
    },
    {
        medisId: 'MED20261128007',
        pasienId: 'PAS007',
        noAntri: '7A',
        noRm: '135163',
        nama: 'Nur Aisyah Putri',
        umur: 19,
        alamat: 'Mlati, Sleman',
        tipe: 'UMUM',
        antrian: 7,
        groupAntrian: 'A',
        catatan: '',
        status: 'sudah',
        isPrioritas: false,
        isTriaseEmpty: true,
    },
    {
        medisId: 'MED20261128008',
        pasienId: 'PAS008',
        noAntri: '8B',
        noRm: '135164',
        nama: 'Agus Setiawan',
        umur: 47,
        alamat: 'Gamping, Sleman',
        tipe: 'BPJS',
        antrian: 8,
        groupAntrian: 'B',
        catatan: 'Catatan Dokter: Batuk dan demam sejak 3 hari',
        status: 'belum',
        isPrioritas: false,
        isTriaseEmpty: false,
    },
    {
        medisId: 'MED20261128009',
        pasienId: 'PAS009',
        noAntri: '9A',
        noRm: '135165',
        nama: 'Rina Marlina',
        umur: 26,
        alamat: 'Sinduadi, Mlati, Sleman',
        tipe: 'UMUM',
        antrian: 9,
        groupAntrian: 'A',
        catatan: '',
        status: 'belum',
        isPrioritas: false,
        isTriaseEmpty: true,
    },
    {
        medisId: 'MED20261128010',
        pasienId: 'PAS010',
        noAntri: '10B',
        noRm: '135166',
        nama: 'Hendra Wijaya',
        umur: 39,
        alamat: 'Berbah, Sleman',
        tipe: 'BPJS',
        antrian: 10,
        groupAntrian: 'B',
        catatan: 'Catatan Dokter: Alergi obat golongan penisilin',
        status: 'belum',
        isPrioritas: true,
        isTriaseEmpty: false,
    },
    {
        medisId: 'MED20261128011',
        pasienId: 'PAS011',
        noAntri: '11A',
        noRm: '135167',
        nama: 'Fitri Handayani',
        umur: 33,
        alamat: 'Prambanan, Sleman',
        tipe: 'UMUM',
        antrian: 11,
        groupAntrian: 'A',
        catatan: '',
        status: 'sudah',
        isPrioritas: false,
        isTriaseEmpty: false,
    },
    {
        medisId: 'MED20261128012',
        pasienId: 'PAS012',
        noAntri: '12B',
        noRm: '135168',
        nama: 'Eko Saputra',
        umur: 51,
        alamat: 'Kalasan, Sleman',
        tipe: 'BPJS',
        antrian: 12,
        groupAntrian: 'B',
        catatan: 'Catatan Dokter: Riwayat asma',
        status: 'belum',
        isPrioritas: false,
        isTriaseEmpty: true,
    },
    {
        medisId: 'MED20261128013',
        pasienId: 'PAS013',
        noAntri: '13A',
        noRm: '135169',
        nama: 'Anisa Rahmawati',
        umur: 22,
        alamat: 'Depok, Sleman',
        tipe: 'UMUM',
        antrian: 13,
        groupAntrian: 'A',
        catatan: '',
        status: 'belum',
        isPrioritas: false,
        isTriaseEmpty: false,
    },
    {
        medisId: 'MED20261128014',
        pasienId: 'PAS014',
        noAntri: '14B',
        noRm: '135170',
        nama: 'Dimas Aditya Nugraha',
        umur: 29,
        alamat: 'Seyegan, Sleman',
        tipe: 'BPJS',
        antrian: 14,
        groupAntrian: 'B',
        catatan: 'Catatan Dokter: Keluhan sakit kepala',
        status: 'belum',
        isPrioritas: true,
        isTriaseEmpty: false,
    },
    {
        medisId: 'MED20261128015',
        pasienId: 'PAS015',
        noAntri: '15A',
        noRm: '135171',
        nama: 'Lestari Wulandari',
        umur: 44,
        alamat: 'Minggir, Sleman',
        tipe: 'UMUM',
        antrian: 15,
        groupAntrian: 'A',
        catatan: '',
        status: 'belum',
        isPrioritas: false,
        isTriaseEmpty: true,
    },
    {
        medisId: 'MED20261128016',
        pasienId: 'PAS016',
        noAntri: '16B',
        noRm: '135172',
        nama: 'Joko Susilo',
        umur: 63,
        alamat: 'Tempel, Sleman',
        tipe: 'BPJS',
        antrian: 16,
        groupAntrian: 'B',
        catatan: 'Catatan Dokter: Hipertensi dan kolesterol',
        status: 'sudah',
        isPrioritas: true,
        isTriaseEmpty: false,
    },
    {
        medisId: 'MED20261128017',
        pasienId: 'PAS017',
        noAntri: '17A',
        noRm: '135173',
        nama: 'Maya Puspitasari',
        umur: 27,
        alamat: 'Turi, Sleman',
        tipe: 'UMUM',
        antrian: 17,
        groupAntrian: 'A',
        catatan: '',
        status: 'belum',
        isPrioritas: false,
        isTriaseEmpty: false,
    },
    {
        medisId: 'MED20261128018',
        pasienId: 'PAS018',
        noAntri: '18B',
        noRm: '135174',
        nama: 'Wahyu Kurniawan',
        umur: 36,
        alamat: 'Moyudan, Sleman',
        tipe: 'BPJS',
        antrian: 18,
        groupAntrian: 'B',
        catatan: 'Catatan Dokter: Nyeri punggung bawah',
        status: 'belum',
        isPrioritas: false,
        isTriaseEmpty: true,
    },
    {
        medisId: 'MED20261128019',
        pasienId: 'PAS019',
        noAntri: '19A',
        noRm: '135175',
        nama: 'Indah Permatasari',
        umur: 30,
        alamat: 'Wedomartani, Ngemplak, Sleman',
        tipe: 'UMUM',
        antrian: 19,
        groupAntrian: 'A',
        catatan: '',
        status: 'belum',
        isPrioritas: true,
        isTriaseEmpty: false,
    },
    {
        medisId: 'MED20261128020',
        pasienId: 'PAS020',
        noAntri: '20B',
        noRm: '135176',
        nama: 'Rudi Hermawan',
        umur: 48,
        alamat: 'Cangkringan, Sleman',
        tipe: 'BPJS',
        antrian: 20,
        groupAntrian: 'B',
        catatan: 'Catatan Dokter: Pemeriksaan rutin',
        status: 'belum',
        isPrioritas: false,
        isTriaseEmpty: true,
    },
]

const statusConfig: Record<StatusPasien, { label: string; className: string }> = {
    belum: {
        label: 'Menunggu',
        className: 'border-amber-300/70 bg-amber-50 text-amber-700',
    },
    sudah: {
        label: 'Selesai',
        className: 'border-[#0F766E]/30 bg-[#CCFBF1]/70 text-[#0F766E]',
    },
    mutasi: {
        label: 'Mutasi Ranap',
        className: 'border-blue-300/70 bg-blue-50 text-blue-700',
    },
}

const features = tableFeatures({
    columnFilteringFeature,
    globalFilteringFeature,
    filteredRowModel: createFilteredRowModel(),
})

const columnHelper = createColumnHelper<typeof features, Pasien>()

export async function clientLoader() {
    try {
        await apiInternal.get('/sanctum/csrf-cookie')
        const response = await apiInternal.get('/api/auth/current-user')
        const user: User = response.data

        if (!requireUserGroupIds(user, ['admin', 'dokter', 'rinap', 'rjalan'])) {
            throw new ForbiddenException("Unauthorized, you don't have access to this resources")
        }

        return { currentUser: user }
    } catch (error) {
        if (axios.isAxiosError<ApiErrorResponse>(error)) {
            if (error.response) {
                throw data(error.response.data.message ? error.response.data.message : 'Something went wrong', {
                    status: error.response.data.status_code ? error.response.data.status_code : 500,
                })
            }
        }

        if (error instanceof HttpException) {
            throw data(error.message ? error.message : 'Something went wrong', {
                status: error.status_code ? error.status_code : 500,
            })
        }
    }
}

export function ListPasienPage({ loaderData }: Route.ComponentProps) {
    console.log({ currentUser: loaderData?.currentUser })

    const dokterList = loaderData?.dokterList ?? dummyDokter
    const poliMap = loaderData?.poliMap ?? dummyPoli
    const pasienList = loaderData?.pasienList ?? dataPasien
    const initialTanggal = loaderData?.tanggal ?? new Date().toISOString().split('T')[0]

    const [activeTab, setActiveTab] = useState<string>('list')
    const [selectedPasien, setSelectedPasien] = useState<Pasien | null>(null)
    const [selectedDokter, setSelectedDokter] = useState<string>(dokterList[0]?.drId ?? '')
    const [selectedPoli, setSelectedPoli] = useState<string>(poliMap[dokterList[0]?.drId ?? '']?.[0]?.poliId ?? '')
    const [tanggalPeriksa, setTanggalPeriksa] = useState<string>(initialTanggal)
    const [status, setStatus] = useState<StatusFilter>('belum')
    const [search, setSearch] = useState('')
    const [, setSearchParams] = useSearchParams()
    const navigate = useNavigate()

    const poliList = poliMap[selectedDokter] ?? []
    const activeDokterInfo = dokterList.find((d) => d.drId === selectedDokter)

    const handleDokterChange = (drId: string) => {
        setSelectedDokter(drId)
        setSelectedPoli(poliMap[drId]?.[0]?.poliId ?? '')
    }

    const handleOpenDetailPasien = useCallback(
        (pasien: Pasien, tabTarget: string = 'erm') => {
            setSelectedPasien(pasien)
            navigate(`/dashboard/pasien/${pasien.noRm}?tab=${tabTarget}`)
        },
        [navigate],
    )

    const handleTabClick = (tabId: string) => {
        if (tabId !== 'list' && !selectedPasien) {
            return
        }

        if (tabId === 'erm' && selectedPasien) {
            handleOpenDetailPasien(selectedPasien, 'erm')
            return
        }

        setActiveTab(tabId)
    }

    const columns = useMemo(
        () =>
            columnHelper.columns([
                columnHelper.accessor('noAntri', {
                    header: 'Antri',
                    cell: (info) => {
                        const p = info.row.original
                        const isCalled = p.statusAntriCode === '3'
                        return (
                            <span
                                className={`inline-flex min-w-10 items-center justify-center rounded border px-2 py-1 text-sm font-bold ${
                                    isCalled
                                        ? 'border-[#96B882] bg-[#BFD8AF] text-[#0F172A]'
                                        : 'border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A]'
                                }`}
                                title={isCalled ? 'Sedang Dipanggil / Status 3' : undefined}
                            >
                                {info.getValue()}
                            </span>
                        )
                    },
                }),
                columnHelper.accessor('noRm', {
                    header: 'No. RM',
                    cell: (info) => {
                        const p = info.row.original
                        return (
                            <div className="flex items-center gap-1">
                                <span
                                    className={`rounded px-2 py-0.5 font-mono text-sm font-semibold ${
                                        p.isPrioritas
                                            ? 'bg-yellow-200 text-yellow-950 ring-1 ring-yellow-400'
                                            : 'text-[#0F766E]'
                                    }`}
                                >
                                    {info.getValue()}
                                </span>
                            </div>
                        )
                    },
                }),
                columnHelper.accessor('nama', {
                    header: 'Nama Pasien',
                    cell: (info) => {
                        const p = info.row.original
                        return (
                            <div className="flex flex-col gap-1">
                                <span
                                    className="block max-w-68 truncate text-sm font-semibold text-[#0F172A]"
                                    title={`${info.getValue()} (${p.umur} Tahun)`}
                                >
                                    {info.getValue()} <span className="font-normal text-[#475569]">({p.umur} Th)</span>
                                </span>
                                {(p.isPrioritas ||
                                    p.fixPrb ||
                                    p.srb ||
                                    p.potensiPrb ||
                                    p.isTriaseEmpty ||
                                    p.isPrmrj) && (
                                    <div className="flex flex-wrap items-center gap-1">
                                        {p.isPrioritas && (
                                            <span className="rounded bg-yellow-100 px-1.5 py-0.5 text-[11px] font-bold text-yellow-800 ring-1 ring-yellow-300">
                                                PRIORITAS
                                            </span>
                                        )}
                                        {p.fixPrb && (
                                            <span className="rounded bg-cyan-100 px-1.5 py-0.5 text-[11px] font-bold text-cyan-800 ring-1 ring-cyan-300">
                                                FIX PRB
                                            </span>
                                        )}
                                        {p.srb && (
                                            <span className="rounded bg-green-100 px-1.5 py-0.5 text-[11px] font-bold text-green-800 ring-1 ring-green-300">
                                                SRB
                                            </span>
                                        )}
                                        {p.potensiPrb && (
                                            <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[11px] font-bold text-orange-800 ring-1 ring-orange-300">
                                                POTENSI PRB
                                            </span>
                                        )}
                                        {p.isPrmrj && (
                                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-bold text-amber-900 ring-1 ring-amber-300">
                                                PRMRJ
                                            </span>
                                        )}
                                        {p.isTriaseEmpty && (
                                            <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[11px] font-semibold text-teal-700 ring-1 ring-teal-300">
                                                BELUM TRIASE
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                        )
                    },
                }),
                columnHelper.accessor('alamat', {
                    header: 'Alamat',
                    cell: (info) => (
                        <span className="block max-w-64 truncate text-sm text-[#475569]" title={info.getValue()}>
                            {info.getValue()}
                        </span>
                    ),
                }),
                columnHelper.accessor('tipe', {
                    header: 'Penjamin',
                    cell: (info) => {
                        const p = info.row.original
                        const val = info.getValue()
                        const label = p.keterangan ? `${val} · ${p.keterangan}` : val
                        return (
                            <Badge
                                variant="outline"
                                className={
                                    val === 'BPJS'
                                        ? 'h-6 border-emerald-300/80 bg-emerald-50 px-2 text-xs font-semibold text-emerald-700'
                                        : 'h-6 border-[#DCE6E3] bg-[#F0F5F4] px-2 text-xs font-semibold text-[#475569]'
                                }
                            >
                                {label}
                            </Badge>
                        )
                    },
                }),
                columnHelper.accessor('status', {
                    header: 'Status',
                    cell: (info) => {
                        const p = info.row.original
                        const cfg = statusConfig[info.getValue()]
                        return (
                            <div className="flex items-center gap-1.5">
                                <Badge variant="outline" className={`h-6 px-2 text-xs font-semibold ${cfg.className}`}>
                                    {cfg.label}
                                </Badge>
                                {p.isResepProses && (
                                    <Badge
                                        variant="outline"
                                        className="h-6 border-lime-400 bg-lime-100 px-2 text-xs font-bold text-lime-900"
                                    >
                                        Resep
                                    </Badge>
                                )}
                            </div>
                        )
                    },
                }),
                columnHelper.accessor('catatan', {
                    header: 'Catatan Klinis',
                    cell: (info) => {
                        const val = info.getValue()
                        const isWarning = val.toLowerCase().includes('alergi')
                        return (
                            <div className="flex max-w-60 items-center gap-1.5">
                                {isWarning ? <AlertCircle className="h-4 w-4 shrink-0 text-red-600" /> : null}
                                <span
                                    className={`truncate text-sm ${
                                        isWarning ? 'font-medium text-red-700' : 'text-[#475569]'
                                    }`}
                                    title={val}
                                >
                                    {val}
                                </span>
                            </div>
                        )
                    },
                }),
                columnHelper.display({
                    id: 'actions',
                    header: () => <span className="sr-only">Aksi</span>,
                    cell: ({ row }) => {
                        const pasien = row.original

                        return (
                            <div onClick={(e) => e.stopPropagation()} className="flex items-center justify-end gap-1.5">
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => handleOpenDetailPasien(pasien, 'erm')}
                                    className="h-8 gap-1.5 bg-[#0F766E] px-3 text-xs font-semibold text-white hover:bg-[#115E59]"
                                >
                                    <Stethoscope className="h-3.5 w-3.5" />
                                    Periksa
                                </Button>

                                <DropdownMenu>
                                    <DropdownMenuTrigger
                                        render={
                                            <Button
                                                variant="ghost"
                                                className="h-8 w-8 p-0 text-[#475569] hover:bg-[#CCFBF1]/60 hover:text-[#0F766E]"
                                            />
                                        }
                                    >
                                        <span className="sr-only">Buka menu</span>
                                        <MoreHorizontal className="h-4 w-4" />
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-48">
                                        <DropdownMenuGroup>
                                            <DropdownMenuLabel className="text-xs text-[#475569]">
                                                RM: {pasien.noRm}
                                            </DropdownMenuLabel>
                                            <DropdownMenuItem
                                                onClick={() => navigator.clipboard.writeText(pasien.noRm)}
                                                className="gap-2 text-xs"
                                            >
                                                <Copy className="h-4 w-4" />
                                                Copy No. RM
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem className="gap-2 text-xs">
                                                <UserCheck className="h-4 w-4" />
                                                Panggil Pasien
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                render={<Link to={`/dashboard/pasien/${pasien.noRm}?tab=erm`} />}
                                                className="gap-2 text-xs font-medium text-[#0F766E]"
                                            >
                                                <FileText className="h-4 w-4" />
                                                Buka Detail Pasien
                                            </DropdownMenuItem>
                                        </DropdownMenuGroup>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        )
                    },
                }),
            ]),
        [handleOpenDetailPasien],
    )

    const counts = useMemo(
        () => ({
            belum: pasienList.filter((p) => p.status === 'belum').length,
            sudah: pasienList.filter((p) => p.status === 'sudah').length,
            mutasi: pasienList.filter((p) => p.status === 'mutasi').length,
            semua: pasienList.length,
        }),
        [pasienList],
    )

    const filteredData = useMemo(
        () => (status === 'semua' ? pasienList : pasienList.filter((pasien) => pasien.status === status)),
        [pasienList, status],
    )

    const table = useTable({
        features,
        columns,
        data: filteredData,
        state: { globalFilter: search },
        onGlobalFilterChange: (value) => setSearch(typeof value === 'function' ? value(search) : value),
    })

    const rows = table.getRowModel().rows

    const handleRefresh = () => {
        setStatus('belum')
        setSearch('')
        setSelectedPasien(null)
    }

    useEffect(() => {
        setSearchParams({ lyt: 'true' })
    }, [setSearchParams])

    const filterTabs: { id: StatusFilter; label: string; count: number }[] = [
        { id: 'belum', label: 'Belum', count: counts.belum },
        { id: 'sudah', label: 'Sudah', count: counts.sudah },
        { id: 'mutasi', label: 'Ranap', count: counts.mutasi },
        { id: 'semua', label: 'Semua', count: counts.semua },
    ]

    const allTabs = [...primaryTabs, ...secondaryModules]
    const currentTabObj = allTabs.find((t) => t.id === activeTab)
    const isSecondaryActive = secondaryModules.some((m) => m.id === activeTab)

    return (
        <div className="flex h-full w-full flex-col bg-[#F8FAFC] select-none">
            {/* Navigasi Tab Inti Dokter + Dropdown Lainnya + Aksi Instan */}
            <div className="flex items-center justify-between border-b border-[#DCE6E3] bg-white px-4">
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                    {primaryTabs.map((tab) => {
                        const Icon = tab.icon
                        const isActive = activeTab === tab.id
                        const isDisabled = tab.id !== 'list' && !selectedPasien

                        return (
                            <button
                                key={tab.id}
                                type="button"
                                disabled={isDisabled}
                                title={isDisabled ? 'Pilih pasien pada daftar terlebih dahulu' : undefined}
                                onClick={() => handleTabClick(tab.id)}
                                className={`relative flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-3 text-xs font-medium transition-colors ${
                                    isDisabled
                                        ? 'cursor-not-allowed border-transparent text-[#94A3B8] opacity-50'
                                        : isActive
                                          ? 'border-[#0F766E] bg-[#CCFBF1]/25 font-semibold text-[#0F766E]'
                                          : 'border-transparent text-[#475569] hover:bg-[#F0F5F4] hover:text-[#0F172A]'
                                }`}
                            >
                                {Icon ? (
                                    <Icon
                                        className={`h-4 w-4 ${
                                            isDisabled
                                                ? 'text-[#94A3B8]'
                                                : isActive
                                                  ? 'text-[#0F766E]'
                                                  : tab.iconClassName || 'text-[#475569]'
                                        }`}
                                    />
                                ) : null}
                                <span>{tab.label}</span>
                            </button>
                        )
                    })}

                    {/* Dropdown Modul Sekunder / Keperawatan */}
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            disabled={!selectedPasien}
                            render={
                                <button
                                    type="button"
                                    disabled={!selectedPasien}
                                    title={!selectedPasien ? 'Pilih pasien pada daftar terlebih dahulu' : undefined}
                                    className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-3 text-xs font-medium transition-colors ${
                                        !selectedPasien
                                            ? 'cursor-not-allowed border-transparent text-[#94A3B8] opacity-50'
                                            : isSecondaryActive
                                              ? 'border-[#0F766E] bg-[#CCFBF1]/25 font-semibold text-[#0F766E]'
                                              : 'border-transparent text-[#475569] hover:bg-[#F0F5F4] hover:text-[#0F172A]'
                                    }`}
                                />
                            }
                        >
                            <span>{isSecondaryActive ? currentTabObj?.label : 'Modul Lainnya'}</span>
                            <ChevronDown className="h-4 w-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-56 max-h-80 overflow-y-auto">
                            <DropdownMenuGroup>
                                <DropdownMenuLabel className="text-xs text-[#475569]">
                                    Penunjang & Administrasi
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                {secondaryModules.map((mod) => {
                                    const Icon = mod.icon
                                    return (
                                        <DropdownMenuItem
                                            key={mod.id}
                                            onClick={() => handleTabClick(mod.id)}
                                            className="gap-2 text-xs"
                                        >
                                            {Icon ? (
                                                <Icon className={`h-4 w-4 ${mod.iconClassName || 'text-[#475569]'}`} />
                                            ) : (
                                                <span className="w-4" />
                                            )}
                                            <span>{mod.label}</span>
                                        </DropdownMenuItem>
                                    )
                                })}
                            </DropdownMenuGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

                {/* Sisi Kanan: Pasien Terpilih & Tombol Panggil Antrian Instan */}
                <div className="ml-3 flex shrink-0 items-center gap-2.5">
                    {selectedPasien ? (
                        <div className="hidden items-center gap-2 rounded-md border border-[#0F766E]/25 bg-[#CCFBF1]/50 px-3 py-1.5 xl:flex">
                            <span className="font-mono text-xs font-bold text-[#0F766E]">{selectedPasien.noRm}</span>
                            <span className="max-w-40 truncate text-xs font-semibold text-[#0F172A]">
                                {selectedPasien.nama}
                            </span>
                        </div>
                    ) : null}

                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={!selectedPasien}
                        onClick={() =>
                            selectedPasien &&
                            alert(`Memanggil antrian ${selectedPasien.noAntri} - ${selectedPasien.nama}`)
                        }
                        className="h-8 gap-1.5 border-amber-300 bg-amber-50 px-3 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-40"
                    >
                        <Volume2 className="h-4 w-4 text-amber-600" />
                        <span className="hidden sm:inline">Panggil Antrian</span>
                    </Button>
                </div>
            </div>

            {/* Konten Tab Aktif */}
            {activeTab === 'list' ? (
                <div className="flex min-h-0 flex-1 flex-col gap-3 p-4">
                    {/* Toolbar 1 Baris Terpadu */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-[#DCE6E3] bg-white p-2.5 shadow-2xs">
                        {/* Kiri: Filter Status */}
                        <div className="flex items-center gap-1 rounded-md bg-[#F0F5F4] p-1">
                            {filterTabs.map((tab) => {
                                const isActive = status === tab.id
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => setStatus(tab.id)}
                                        className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-all ${
                                            isActive
                                                ? 'bg-[#0F766E] text-white shadow-2xs'
                                                : 'text-[#475569] hover:text-[#0F172A]'
                                        }`}
                                    >
                                        <span>{tab.label}</span>
                                        <span
                                            className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                                                isActive ? 'bg-white/20 text-white' : 'bg-[#DCE6E3]/80 text-[#0F172A]'
                                            }`}
                                        >
                                            {tab.count}
                                        </span>
                                    </button>
                                )
                            })}
                        </div>

                        {/* Kanan: Pencarian, Legenda Popover & Refresh */}
                        <div className="flex items-center gap-2">
                            <div className="relative w-60 xl:w-68">
                                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569]" />
                                <Input
                                    placeholder="Cari nama / No. RM..."
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    className="h-9 border-[#DCE6E3] bg-[#F0F5F4] pl-9 pr-12 text-xs text-[#0F172A] shadow-none focus-visible:bg-white"
                                />
                                <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-[#475569]">
                                    {rows.length}
                                </span>
                            </div>

                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    render={
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            title="Keterangan Indikator & STR/SIP"
                                            className="h-9 w-9 border-[#DCE6E3] bg-white text-[#475569] hover:bg-[#CCFBF1]/50 hover:text-[#0F766E]"
                                        />
                                    }
                                >
                                    <Info className="h-4 w-4" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-64 p-2.5 text-xs">
                                    <DropdownMenuGroup>
                                        <DropdownMenuLabel className="px-1 py-1 text-xs text-[#475569]">
                                            Keterangan Indikator Klinis
                                        </DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        <div className="space-y-2 py-1.5 text-xs">
                                            <div className="flex items-center justify-between">
                                                <span className="rounded bg-yellow-100 px-1.5 py-0.5 text-[11px] font-bold text-yellow-800">
                                                    PRIORITAS
                                                </span>
                                                <span className="text-[#475569]">Pasien Prioritas</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[11px] font-bold text-orange-800">
                                                    POTENSI PRB
                                                </span>
                                                <span className="text-[#475569]">Potensi Rujuk Balik</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="rounded bg-cyan-100 px-1.5 py-0.5 text-[11px] font-bold text-cyan-800">
                                                    FIX PRB
                                                </span>
                                                <span className="text-[#475569]">Peserta PRB Aktif</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="rounded bg-green-100 px-1.5 py-0.5 text-[11px] font-bold text-green-800">
                                                    SRB
                                                </span>
                                                <span className="text-[#475569]">Surat Rujuk Balik</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[11px] font-semibold text-teal-700">
                                                    BELUM TRIASE
                                                </span>
                                                <span className="text-[#475569]">Belum Input Triase</span>
                                            </div>
                                        </div>
                                        {activeDokterInfo && (
                                            <>
                                                <DropdownMenuSeparator />
                                                <div className="px-1 pt-1.5 text-xs text-rose-700">
                                                    <div>STR Exp: {activeDokterInfo.expStr}</div>
                                                    <div>SIP Exp: {activeDokterInfo.expSip}</div>
                                                </div>
                                            </>
                                        )}
                                    </DropdownMenuGroup>
                                </DropdownMenuContent>
                            </DropdownMenu>

                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                title="Reset Filter"
                                onClick={handleRefresh}
                                className="h-9 w-9 border-[#DCE6E3] bg-white text-[#475569] hover:bg-[#CCFBF1]/50 hover:text-[#0F766E]"
                            >
                                <RefreshCw className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Tabel Data Pasien */}
                    <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-[#DCE6E3] bg-white shadow-2xs">
                        <Table>
                            <TableHeader className="sticky top-0 z-10 bg-[#EEF4F2]">
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <TableRow
                                        key={headerGroup.id}
                                        className="h-10 border-[#DCE6E3] hover:bg-transparent"
                                    >
                                        {headerGroup.headers.map((header) => (
                                            <TableHead
                                                key={header.id}
                                                className="h-10 px-3.5 text-xs font-bold text-[#0F172A]"
                                            >
                                                {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableHeader>
                            <TableBody>
                                {rows.length ? (
                                    rows.map((row) => {
                                        const isSelected = selectedPasien?.noRm === row.original.noRm
                                        return (
                                            <TableRow
                                                key={row.id}
                                                onClick={() => setSelectedPasien(row.original)}
                                                onDoubleClick={() => handleOpenDetailPasien(row.original, 'erm')}
                                                className={`h-12 cursor-pointer border-[#DCE6E3] transition-colors ${
                                                    isSelected ? 'bg-[#CCFBF1]/60 font-medium' : 'hover:bg-[#CCFBF1]/30'
                                                }`}
                                            >
                                                {row.getAllCells().map((cell) => (
                                                    <TableCell key={cell.id} className="px-3.5 py-2">
                                                        <table.FlexRender cell={cell} />
                                                    </TableCell>
                                                ))}
                                            </TableRow>
                                        )
                                    })
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={columns.length}
                                            className="h-36 text-center text-sm text-[#475569]"
                                        >
                                            Tidak ada data pasien yang sesuai filter.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            ) : (
                <div className="flex min-h-0 flex-1 flex-col p-4">
                    <div className="flex flex-1 flex-col items-center justify-center gap-3.5 rounded-lg border border-[#DCE6E3] bg-white p-6 text-center shadow-2xs">
                        <div className="rounded-full bg-[#CCFBF1]/60 p-3.5 text-[#0F766E]">
                            {currentTabObj?.icon ? (
                                <currentTabObj.icon className="h-7 w-7" />
                            ) : (
                                <FileText className="h-7 w-7" />
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <h3 className="text-base font-bold text-[#0F172A]">Modul {currentTabObj?.label}</h3>
                            {selectedPasien ? (
                                <p className="text-sm text-[#475569]">
                                    Menampilkan form{' '}
                                    <span className="font-semibold text-[#0F172A]">{currentTabObj?.label}</span> untuk
                                    pasien{' '}
                                    <span className="font-semibold text-[#0F766E]">
                                        {selectedPasien.nama} ({selectedPasien.noRm})
                                    </span>
                                    .
                                </p>
                            ) : (
                                <p className="text-sm text-[#475569]">
                                    Silakan pilih pasien pada tab{' '}
                                    <span className="font-semibold text-[#0F766E]">Daftar Pasien</span> terlebih dahulu.
                                </p>
                            )}
                        </div>
                        <div className="flex items-center gap-2.5 pt-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setActiveTab('list')}
                                className="h-9 border-[#DCE6E3] bg-[#F0F5F4] px-3.5 text-xs font-medium text-[#0F172A]"
                            >
                                Kembali ke Daftar Pasien
                            </Button>
                            {selectedPasien ? (
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => handleOpenDetailPasien(selectedPasien, activeTab)}
                                    className="h-9 bg-[#0F766E] px-3.5 text-xs font-semibold text-white hover:bg-[#115E59]"
                                >
                                    Buka Detail Pasien Lengkap
                                </Button>
                            ) : null}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ListPasienPage
