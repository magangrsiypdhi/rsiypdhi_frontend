import { useState, useEffect, useCallback } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router'
import {
    ArrowLeft,
    Printer,
    Hand,
    Save,
    User,
    Calendar,
    Stethoscope,
    ShieldCheck,
    Activity,
    AlertCircle,
    Building2,
    CheckCircle2,
    Scissors,
    Image as ImageIcon,
    Users,
    FolderHeart,
    MailCheck,
    Briefcase,
    History,
    FileText,
} from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Label } from '~/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog'
import { Input } from '~/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'
import {
    EMPTY_KLINIS,
    entryCardBaseClass,
    entryCardHeaderClass,
    type CpptItem,
    type FileScanItem,
    type FrBesarModalData,
    type IdentitasPasien,
    type KlinisData,
    type MainTabType,
    type PosisiPasien,
    type RawatType,
    type RekamMedisSectionType,
    type RiwayatKunjunganItem,
    type SuratSectionType,
} from './type/detail-pasien.types'
import EntryPemeriksaanTab, { type CopyPayload, type EntrySectionNavItem } from './tabs/entry-pemeriksaan-tab'
import RekamMedisTab from './tabs/rekam-medis-tab'
import SuratMedisTab from './tabs/surat-medis'

const DUMMY_RIWAYAT_LIST: RiwayatKunjunganItem[] = [
    {
        TRX_ID: 'RJ-20261130-0014',
        TANGGAL: '2026-11-30 08:05',
        RAWAT: 'RJ',
        TEMPAT: 'Poli Penyakit Dalam',
        DOKTER: 'dr. Hendra Wijaya, Sp.PD',
        DR_ID: 'DR001',
        KONSUL: false,
    },
    {
        TRX_ID: 'RJ-20261012-0089',
        TANGGAL: '2026-10-12 09:15',
        RAWAT: 'RJ',
        TEMPAT: 'Poli Umum',
        DOKTER: 'dr. Sinta Maharani',
        DR_ID: 'DR008',
        KONSUL: false,
    },
    {
        TRX_ID: 'RI-20260718-0005',
        TANGGAL: '2026-07-18 14:30',
        RAWAT: 'RI',
        TEMPAT: 'Bangsal Cempaka 3B',
        DOKTER: 'dr. Hendra Wijaya, Sp.PD',
        DR_ID: 'DR001',
        KONSUL: false,
    },
    {
        TRX_ID: 'RJ-20260718-0002',
        TANGGAL: '2026-07-18 11:10',
        RAWAT: 'RJ',
        TEMPAT: 'UGD',
        DOKTER: 'dr. Reza Mahendra',
        DR_ID: 'DR012',
        KONSUL: true,
    },
]

const DEFAULT_ENTRY_SECTIONS: EntrySectionNavItem[] = [
    { id: 'anamnesa', title: 'Anamnesa & Fisik', summary: 'Kosong', hasData: false },
    { id: 'vital', title: 'Vital Sign', summary: '0 parameter', hasData: false },
    { id: 'masalah', title: 'Permasalahan Medis', summary: '0 item', hasData: false },
    { id: 'diagnosa', title: 'Diagnosa & Prosedur', summary: '0 dx • 0 proc', hasData: false },
    { id: 'resep', title: 'Resep Obat', summary: '0 obat', hasData: false },
    { id: 'tatalaksana', title: 'Tata Laksana', summary: 'Kosong', hasData: false },
    { id: 'tindakan', title: 'Tindakan Billing', summary: '0 tindakan', hasData: false },
    { id: 'catatan', title: 'Catatan Penting & Status', summary: 'AKUT', hasData: false },
    { id: 'penunjang', title: 'Penunjang & Histori', summary: 'Penunjang', hasData: false },
]

type ExtendedIdentitasPasien = IdentitasPasien & {
    PEKERJAAN?: string
    AGAMA?: string
    BB?: string | number
    TB?: string | number
}

function AvatarSiluetPasien({ gender }: { gender?: string }) {
    const normalized = (gender || 'P').trim().toUpperCase()
    const isFemale =
        normalized === 'P' ||
        normalized === 'F' ||
        normalized === 'PEREMPUAN' ||
        normalized === 'WANITA' ||
        normalized === 'FEMALE'
    const isMale =
        normalized === 'L' ||
        normalized === 'M' ||
        normalized === 'LAKI-LAKI' ||
        normalized === 'PRIA' ||
        normalized === 'MALE'

    if (isFemale) {
        return (
            <svg viewBox="0 0 64 64" className="h-full w-full" aria-label="Siluet Perempuan Berhijab">
                <circle cx="32" cy="32" r="32" fill="#e79da8" />
                <path
                    d="M19 25C19 15.5 24.8 11 32 11C39.2 11 45 15.5 45 25L49 54C44.2 58.2 38.3 61 32 61C25.7 61 19.8 58.2 15 54L19 25Z"
                    fill="#09090B"
                />
                <path
                    d="M23.5 26.5C23.5 22.2 27.3 19.2 32 19.2C36.7 19.2 40.5 22.2 40.5 26.5V30.5C37.8 28.5 35 27.7 32 27.7C29 27.7 26.2 28.5 23.5 30.5V26.5Z"
                    fill="#A6967D"
                />
            </svg>
        )
    }

    if (isMale) {
        return (
            <svg viewBox="0 0 64 64" className="h-full w-full" aria-label="Siluet Pria Berpeci">
                <circle cx="32" cy="32" r="32" fill="#5E9490" />
                <path d="M21 19.5c0-3.6 5-6 11-6s11 2.4 11 6v4H21v-4z" fill="#09090B" />
                <circle cx="32" cy="30" r="8.8" fill="#D6C7B2" />
                <path d="M13 55c1.5-8.5 9-14 19-14s17.5 5.5 19 14c-5 4-11.7 6.5-19 6.5S18 59 13 55z" fill="#09090B" />
            </svg>
        )
    }

    return <User className="h-7 w-7 text-white/90" />
}

type PageState = {
    activeTrxId: string
    selectedTrxId: string
    perawatan: RawatType
    selectedRawat: RawatType
    tanggal: string
    doctorId: string
    selectedDrPemeriksa: string
    poliId: string
    nmPoli: string
    sKonsulID: string
    statusAntri: 0 | 1 | 2 | 3
    taskBpjsLog: string[]
    justMyDoctor: boolean
    activeMainTab: MainTabType
    identitas: ExtendedIdentitasPasien
    posisi: PosisiPasien
    pemeriksaanTerakhir: {
        TrxID: string
        Rawat: RawatType
        DateTime: string
        TEMPAT: string
        nmDokter: string
    } | null
    catatanPasien: string
    riwayatList: RiwayatKunjunganItem[]
    klinis: KlinisData
    frame8Visible: boolean
    frBesar: FrBesarModalData | null
    modalAlergi: boolean
    modalCatatan: boolean
    inputCatatan: string
}

export default function DetailPasienPage() {
    const params = useParams()
    const pasienId = params.pasienId || params.rmId || ''
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()

    const TRX_ID = searchParams.get('trx_id') || ''
    const Rawat = (searchParams.get('perawatan') as RawatType) || 'RJ'
    const DR_ID = searchParams.get('dr_id') || ''
    const NM_DOKTER = searchParams.get('nm_dokter') || ''
    const ONPROSES = searchParams.get('on_proses') !== 'false'
    const sKonsulID = searchParams.get('konsul_id') || ''
    const initialTabParam = searchParams.get('tab')

    const defaultMainTab: MainTabType =
        initialTabParam === 'erm' || initialTabParam === 'entry' || (TRX_ID !== '' && ONPROSES)
            ? 'entry'
            : 'rekam_medis'

    const [cpptList, setCpptList] = useState<CpptItem[]>([])
    const [fileScanList, setFileScanList] = useState<FileScanItem[]>([])
    const [riwayatResep, setRiwayatResep] = useState<{ tanggal: string; keterangan: string; detail: string }[]>([])

    const [activeEntrySection, setActiveEntrySection] = useState<string>('anamnesa')
    const [entryTanggal, setEntryTanggal] = useState(() => new Date().toISOString().slice(0, 10))
    const [entryJam, setEntryJam] = useState(() => new Date().toTimeString().slice(0, 5))
    const [entryNavSections, setEntryNavSections] = useState<EntrySectionNavItem[]>(DEFAULT_ENTRY_SECTIONS)
    const [sendToCppt, setSendToCppt] = useState(true)
    const [catatRiwayat, setCatatRiwayat] = useState(false)

    const [activeRekamMedisSection, setActiveRekamMedisSection] = useState<RekamMedisSectionType>('ringkasan')
    const [activeSuratSection, setActiveSuratSection] = useState<SuratSectionType>('sakit')
    const [copyPayload, setCopyPayload] = useState<CopyPayload>(null)

    const [state, setState] = useState<PageState>({
        activeTrxId: TRX_ID,
        selectedTrxId: TRX_ID,
        perawatan: Rawat,
        selectedRawat: Rawat,
        tanggal: '',
        doctorId: DR_ID,
        selectedDrPemeriksa: DR_ID,
        poliId: searchParams.get('poli_id') || '',
        nmPoli: '',
        sKonsulID,
        statusAntri: ONPROSES && Rawat === 'RJ' ? 1 : 0,
        taskBpjsLog: [],
        justMyDoctor: false,
        activeMainTab: defaultMainTab,
        identitas: {
            NO_RM: pasienId,
            NAME: '',
            TGL_LAHIR: '',
            UMUR: '',
            ADDRESS: '',
            GENDER: '',
            PEKERJAAN: '',
            AGAMA: '',
            BB: '',
            TB: '',
            asuransi: '',
            ASURANSI_POLIS: '',
            ALERGI: '',
        },
        posisi: {
            ANTRIAN: '',
            KAMAR_ID: '',
            DPJP: '',
            DOKTER: NM_DOKTER,
            POLI: '',
            POLI_ID: searchParams.get('poli_id') || '',
            ID_BPJS_DR: '',
        },
        pemeriksaanTerakhir: null,
        catatanPasien: '',
        riwayatList: [],
        klinis: EMPTY_KLINIS,
        frame8Visible: Rawat === 'RI',
        frBesar: null,
        modalAlergi: false,
        modalCatatan: false,
        inputCatatan: '',
    })

    const [formAlergi, setFormAlergi] = useState({
        jenis: 'Obat',
        agen: '',
        reaksi: '',
        keterangan: '',
    })

    const [saveToast, setSaveToast] = useState<{ text: string; variant?: 'success' | 'error' } | null>(null)

    const {
        activeTrxId,
        selectedTrxId,
        perawatan,
        tanggal: TGLP,
        selectedDrPemeriksa,
        justMyDoctor,
        activeMainTab,
        identitas,
        posisi,
        pemeriksaanTerakhir,
        riwayatList,
        klinis,
        frame8Visible,
        frBesar,
        modalAlergi,
        modalCatatan,
        inputCatatan,
    } = state

    const updateState = useCallback((patch: Partial<PageState>) => setState((prev) => ({ ...prev, ...patch })), [])

    const showNotice = useCallback((text: string, variant: 'success' | 'error' = 'success') => {
        setSaveToast({ text, variant })
        setTimeout(() => setSaveToast(null), 3000)
    }, [])

    useEffect(() => {
        setCpptList([])
        setFileScanList([])
        setRiwayatResep([])
    }, [pasienId, TRX_ID])

    useEffect(() => {
        if (ONPROSES && Rawat === 'RJ' && TRX_ID) {
            const nowStr = new Date().toISOString().slice(0, 19).replace('T', ' ')
            setState((prev) => ({
                ...prev,
                statusAntri: 1,
                taskBpjsLog: [...prev.taskBpjsLog, `Task 4 (Mulai Layanan Poli) @ ${nowStr}`],
            }))
        }
    }, [ONPROSES, Rawat, TRX_ID])

    useEffect(() => {
        if (initialTabParam === 'erm' || initialTabParam === 'entry') {
            updateState({ activeMainTab: 'entry' })
        }
    }, [initialTabParam, updateState])

    const loadRiwayat = useCallback((filterDokter: boolean) => {
        void filterDokter
    }, [])

    const handleRowClick = (row: RiwayatKunjunganItem) => {
        const isRanap = row.RAWAT === 'RI'
        updateState({
            selectedTrxId: row.TRX_ID,
            tanggal: row.TANGGAL,
            selectedRawat: row.RAWAT,
            selectedDrPemeriksa: row.DR_ID || '',
            frame8Visible: isRanap,
            activeMainTab: 'rekam_medis',
        })
        setActiveRekamMedisSection('ringkasan')
    }

    const handleCopyMode = (mode: 'subjektif' | 'fisik' | 'diagnosa' | 'procedure' | 'resep') => {
        setCopyPayload({ mode, timestamp: Date.now() })
        updateState({ activeMainTab: 'entry' })
    }

    const handleSimpanAlergi = () => {
        if (!formAlergi.agen.trim() || !formAlergi.reaksi.trim()) {
            showNotice('Nama pemicu alergi dan reaksi klinis wajib diisi.', 'error')
            return
        }

        const formattedAlergi = `[${formAlergi.jenis}] ${formAlergi.agen.toUpperCase()} (${formAlergi.reaksi.toUpperCase()})${
            formAlergi.keterangan ? ` • Ket: ${formAlergi.keterangan}` : ''
        }`
        const alergiGabungan = identitas.ALERGI ? `${identitas.ALERGI}\n${formattedAlergi}` : formattedAlergi

        setState((prev) => ({
            ...prev,
            identitas: { ...prev.identitas, ALERGI: alergiGabungan },
            modalAlergi: false,
        }))
        setFormAlergi({ jenis: 'Obat', agen: '', reaksi: '', keterangan: '' })
        showNotice('Data alergi pasien berhasil diperbarui.')
    }

    const handleSimpanCatatanDokter = () => {
        updateState({
            catatanPasien: inputCatatan.toUpperCase(),
            modalCatatan: false,
        })
        showNotice('Catatan dokter berhasil disimpan.')
    }

    const formatPemeriksaanText = () => {
        if (klinis.pemeriksaan) {
            const p = klinis.pemeriksaan
            return (
                `DOKTER: ${p.NAME || ''}\n\n${p.PEMERIKSAAN || ''}\n\n` +
                `• Anjuran Rehabilitasi: ${p.REHAB_ANJURAN || '-'}\n` +
                `• Evaluasi: ${p.REHAB_EVALUASI || '-'}\n` +
                `• Suspek Penyakit Akibat Kerja: ${p.REHAB_SUSPEK_PENYAKIT_KERJA || '-'}\n` +
                `• Frekuensi per Siklus: ${p.REHAB_FREKUENSI_TINDAKAN_SIKLUS || '-'}\n` +
                `• Tindakan Rehabilitasi: ${p.REHAB_TINDAKAN || '-'}`
            )
        }
        return 'Tidak ada pemeriksaan atau dokter tidak mengentry'
    }

    const formatTindakanText = () => {
        if (!klinis.tindakan.length) return 'Tidak Ada Tindakan'
        return klinis.tindakan
            .map(
                (t, i) =>
                    `${i + 1}. ${t.TINDAKAN_NAME} (${t.TINDAKAN})\n• Petugas : ${t.PETUGAS_NAME}\n• Ket : ${t.NOTE || '-'}\n• Waktu : ${t.DATE_TIME}`,
            )
            .join('\n\n')
    }

    const formatLabText = () => {
        if (!klinis.lab.length) return 'Tidak ada pemeriksaan Laboratorium'
        return klinis.lab
            .map(
                (l, i) =>
                    `${i + 1}. ${l.NAME} (${l.LAB_CODE})\n• HASIL :\n${(l.NOTE || '').split(',').join('\n')}\n• Dokter : ${l.DOKTER_NAME || '-'}\n• Waktu : ${l.MODIDATE}`,
            )
            .join('\n\n')
    }

    const formatRadText = () => {
        if (!klinis.rad.length) return 'Tidak ada pemeriksaan Radiologi'
        return klinis.rad
            .map(
                (r, i) =>
                    `${i + 1}. ${r.NAME} (${r.RADIO_ID})\n• HASIL :\n${r.NOTE || '-'}\n• Dokter : ${r.DOKTER_NAME || '-'}\n• Radiografer : ${r.PERAWAT_NAME || '-'}\n• Waktu : ${r.MODIDATE}`,
            )
            .join('\n\n')
    }

    const formatPenunjangText = () => {
        if (!klinis.penunjangLain.length) return 'Tidak Ada Penunjang Lain.'
        return klinis.penunjangLain
            .map(
                (p, i) =>
                    `${i + 1}. ${p.TINDAKAN}\n• KESIMPULAN :\n${p.KESIMPULAN || '-'}\n• Dokter Pengirim : ${p.DR_PENGIRIM || '-'}\n• Dokter Periksa : ${p.DR_PERIKSA || '-'}\n• Waktu : ${p.TGL_PERIKSA}`,
            )
            .join('\n\n')
    }

    const isSameDoctor = selectedDrPemeriksa === DR_ID

    const formatGenderLabel = (gender?: string) => {
        const normalized = (gender || '').trim().toUpperCase()
        if (!normalized) return '-'
        if (normalized === 'L' || normalized === 'M' || normalized === 'LAKI-LAKI' || normalized === 'PRIA') {
            return 'Laki-laki'
        }
        if (normalized === 'P' || normalized === 'F' || normalized === 'PEREMPUAN' || normalized === 'WANITA') {
            return 'Perempuan'
        }
        return gender || '-'
    }
    const getSapaanGender = (gender?: string) => {
        const g = (gender || 'P').trim().toUpperCase()
        if (g === 'P' || g === 'PEREMPUAN') return 'NN'
        if (g === 'L' || g === 'LAKI-LAKI' || g === 'LAKI LAKI') return 'TN'
        return ''
    }
    const bbDisplay = identitas.BB !== undefined && identitas.BB !== '' ? `${identitas.BB}Kg` : '0Kg'
    const tbDisplay = identitas.TB !== undefined && identitas.TB !== '' ? `${identitas.TB}CM` : '0CM'

    const rawRiwayatList = riwayatList.length ? riwayatList : DUMMY_RIWAYAT_LIST
    const dokterAktif = (NM_DOKTER || posisi.DOKTER || '').trim().toLowerCase()
    const activeRiwayatList = justMyDoctor
        ? rawRiwayatList.filter((item) => (item.DOKTER || '').trim().toLowerCase() === dokterAktif)
        : rawRiwayatList

    const todayDateStr = new Date().toISOString().slice(0, 10)
    const todayVisit = activeRiwayatList.find((item) => item.TANGGAL.startsWith(todayDateStr)) || activeRiwayatList[0]
    const currentSelectedTrxId = selectedTrxId || todayVisit?.TRX_ID || 'RJ-20261130-0014'

    const getRiwayatStatusStyle = (row?: RiwayatKunjunganItem) => {
        if (!row) {
            return {
                bgClass: 'bg-white',
                textClass: 'text-[#0F172A]',
                subTextClass: 'text-[#475569]',
            }
        }

        const rawatNormalized = (row.RAWAT || '').trim().toUpperCase()
        const tempatNormalized = (row.TEMPAT || '').trim().toUpperCase()
        const dokterRowNormalized = (row.DOKTER || '').trim().toLowerCase()

        if (rawatNormalized === 'RI') {
            return {
                bgClass: 'bg-green-500 hover:bg-green-500/90',
                textClass: 'text-[#0F172A]',
                subTextClass: 'text-[#0F172A]/85',
            }
        }

        if (tempatNormalized.includes('UGD') || tempatNormalized.includes('IGD') || rawatNormalized === 'UGD') {
            return {
                bgClass: 'bg-red-500 hover:bg-red-500/90',
                textClass: 'text-white',
                subTextClass: 'text-white/90',
            }
        }

        if (dokterAktif !== '' && dokterRowNormalized === dokterAktif) {
            return {
                bgClass: 'bg-yellow-300 hover:bg-yellow-300/90',
                textClass: 'text-[#0F172A]',
                subTextClass: 'text-[#0F172A]/85',
            }
        }

        return {
            bgClass: 'bg-white hover:bg-[#F0F5F4]',
            textClass: 'text-[#0F172A]',
            subTextClass: 'text-[#475569]',
        }
    }

    return (
        <div className="h-dvh max-h-full w-full overflow-hidden bg-[#E5EDEB] text-[#0F172A] flex flex-col">
            {/* FIXED TOP HEADER: BANNER DATA PASIEN */}
            <div className="shrink-0 z-20 bg-[#E5EDEB] px-4 lg:px-5 pt-3">
                <Card className="border-[#C59B27] shadow-sm bg-gradient-to-r from-[#0F766E] via-[#115E59] to-[#134E4A] text-white py-0 gap-0 overflow-hidden">
                    <CardContent className="p-3 lg:px-4 lg:py-2.5">
                        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                            <div className="flex items-start sm:items-center gap-3 min-w-0">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    className="h-9 w-9 rounded-lg border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white shrink-0"
                                    onClick={() => navigate(-1)}
                                    title="Kembali ke Daftar Pasien"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                </Button>

                                {/* FOTO PROFILE SILUET + AGAMA + BB/TB DI BAWAHNYA */}
                                <div className="flex flex-col items-center shrink-0">
                                    <div className="h-12 w-12 rounded-full bg-white/15 flex items-center justify-center shadow-xs ring-2 ring-[#C59B27] overflow-hidden">
                                        <AvatarSiluetPasien gender={identitas.GENDER} />
                                    </div>
                                    <span
                                        className="-mt-1.5 z-10 px-2 py-0.5 rounded-full bg-[#A7C4B5] text-[#0F3D2E] text-[9px] font-bold uppercase tracking-wide leading-none shadow-xs max-w-[82px] truncate"
                                        title={`Agama: ${identitas.AGAMA || '-'}`}
                                    >
                                        {identitas.AGAMA || 'islam'}
                                    </span>
                                    <span
                                        className="mt-1 px-2 py-0.5 rounded border border-[#FCA5A5] bg-[#FEE2E2]/95 text-[#991B1B] text-[10px] font-bold leading-none tracking-tight whitespace-nowrap"
                                        title="Berat Badan / Tinggi Badan"
                                    >
                                        {bbDisplay}/{tbDisplay}
                                    </span>
                                </div>

                                <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-base lg:text-lg font-bold text-white truncate">
                                            {identitas.NAME || 'Yanto Saputra'}
                                            {getSapaanGender(identitas.GENDER)
                                                ? `, ${getSapaanGender(identitas.GENDER)}`
                                                : ''}{' '}
                                            ({identitas.NO_RM || pasienId || '-'})
                                        </h2>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            className="h-5 text-[11px] px-2 border-[#C59B27]/80 bg-white/10 text-[#FEF3C7] hover:bg-white/20 hover:text-white"
                                            onClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: 'DETAIL SURAT ELIGIBILITAS PESERTA (SEP)',
                                                        text: `No. SEP      : ${klinis.nomorSep || '-'}\nTgl. SEP     : ${TGLP || '-'}\nNo. Kartu    : ${identitas.ASURANSI_POLIS || '-'}\nNama Peserta : ${identitas.NAME || '-'}\nPoli Tujuan  : ${posisi.POLI || '-'}\nDPJP         : ${posisi.DOKTER || '-'}\nDiagnosa Awal: ${klinis.diagnosa[0] || '-'}`,
                                                    },
                                                })
                                            }
                                        >
                                            Detail SEP
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            className="h-5 text-[11px] px-2 border-white/30 bg-white/10 text-white hover:bg-white/20"
                                            onClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: `CETAK RESUME MEDIS (${selectedTrxId || '-'})`,
                                                        text: `${formatPemeriksaanText()}\n\nDIAGNOSIS:\n${klinis.diagnosa.join('\n') || '-'}\n\nTERAPI / E RESEP:\n${klinis.resep || '-'}`,
                                                    },
                                                })
                                            }
                                        >
                                            <Printer className="h-3 w-3 mr-1" /> Cetak RM
                                        </Button>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-0.5 text-xs">
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-[#CCFBF1]/85 w-20 shrink-0 flex items-center gap-1">
                                                <User className="h-3.5 w-3.5 text-[#FDE68A]" /> No. RM
                                            </span>
                                            <span className="font-semibold text-white">
                                                : {identitas.NO_RM || pasienId || '-'}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-[#CCFBF1]/85 w-20 shrink-0 flex items-center gap-1">
                                                <Users className="h-3.5 w-3.5 text-[#FDE68A]" /> Gender
                                            </span>
                                            <span className="font-medium text-white">
                                                : {formatGenderLabel(identitas.GENDER)}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-[#CCFBF1]/85 w-20 shrink-0 flex items-center gap-1">
                                                <Calendar className="h-3.5 w-3.5 text-[#FDE68A]" /> Tgl Lahir
                                            </span>
                                            <span className="font-medium text-white truncate">
                                                : {identitas.TGL_LAHIR || '-'} ({identitas.UMUR || '-'})
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-[#CCFBF1]/85 w-20 shrink-0 flex items-center gap-1">
                                                <Briefcase className="h-3.5 w-3.5 text-[#FDE68A]" /> Pekerjaan
                                            </span>
                                            <span className="font-medium text-white truncate">
                                                : {identitas.PEKERJAAN || '-'}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-[#CCFBF1]/85 w-20 shrink-0 flex items-center gap-1">
                                                <ShieldCheck className="h-3.5 w-3.5 text-[#FDE68A]" /> Penjamin
                                            </span>
                                            <span className="font-medium text-white truncate">
                                                : {identitas.asuransi || '-'} ({identitas.ASURANSI_POLIS || '-'})
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-[#CCFBF1]/85 w-20 shrink-0 flex items-center gap-1">
                                                <AlertCircle className="h-3.5 w-3.5 text-[#FCA5A5]" /> Alergi
                                            </span>
                                            <div className="flex items-center gap-1.5 min-w-0">
                                                <span
                                                    className={`font-medium truncate max-w-[160px] ${
                                                        identitas.ALERGI
                                                            ? 'text-[#FECACA] font-semibold'
                                                            : 'text-[#CCFBF1]/85'
                                                    }`}
                                                    title={identitas.ALERGI || 'Tidak ada catatan alergi'}
                                                >
                                                    :{' '}
                                                    {identitas.ALERGI
                                                        ? identitas.ALERGI.split('\n')[0]
                                                        : 'Tidak ada alergi'}
                                                </span>
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant="outline"
                                                    className="h-5 px-1.5 text-[10px] bg-[#DC2626] border-[#FCA5A5]/70 text-white hover:bg-[#B91C1C] shrink-0"
                                                    onClick={() => {
                                                        setFormAlergi({
                                                            jenis: 'Obat',
                                                            agen: '',
                                                            reaksi: '',
                                                            keterangan: '',
                                                        })
                                                        updateState({ modalAlergi: true })
                                                    }}
                                                >
                                                    + Alergi
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-white/15 text-white border border-white/30">
                                    <Activity className="h-3.5 w-3.5 text-[#CCFBF1]" />
                                    {perawatan === 'RI'
                                        ? 'RAWAT INAP'
                                        : perawatan === 'RJ'
                                          ? 'RAWAT JALAN'
                                          : 'REKAM MEDIS'}
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#CCFBF1] text-[#0F766E] border border-[#CCFBF1]">
                                    <ShieldCheck className="h-3.5 w-3.5" />
                                    {identitas.asuransi || 'Umum'}
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#C59B27] text-white border border-[#FDE68A]/60 shadow-xs">
                                    <Building2 className="h-3.5 w-3.5 text-[#FEF3C7]" />
                                    {perawatan === 'RI'
                                        ? `Kamar ${posisi.KAMAR_ID || '-'}`
                                        : `${posisi.POLI || 'Poliklinik'} (${posisi.ANTRIAN || '-'})`}
                                </span>

                                <Button
                                    type="button"
                                    size="xs"
                                    variant="outline"
                                    className="h-7 px-2.5 text-xs bg-white/10 border-white/25 text-white hover:bg-white/20"
                                    onClick={() =>
                                        showNotice(`Token Jadwal Operasi dibuat untuk ${activeTrxId || '-'}.`)
                                    }
                                >
                                    <Scissors className="h-3.5 w-3.5 mr-1 text-[#FDE68A]" />
                                    Jadwal OP
                                </Button>

                                <Button
                                    type="button"
                                    size="xs"
                                    variant="outline"
                                    className="h-7 px-2.5 text-xs bg-white/15 border-[#FDE68A]/60 text-[#FEF3C7] hover:bg-white/25"
                                    onClick={() =>
                                        updateState({
                                            frBesar: {
                                                title: `GAMBAR HASIL OPERASI (${selectedTrxId || '-'})`,
                                                text: `Pasien: ${identitas.NAME || '-'} (${identitas.NO_RM || '-'})\nNo. Transaksi: ${selectedTrxId || '-'}`,
                                            },
                                        })
                                    }
                                >
                                    <ImageIcon className="h-3.5 w-3.5 mr-1" />
                                    Hasil OP
                                </Button>
                            </div>

                            <div className="bg-black/25 backdrop-blur-xs border border-white/20 rounded-xl px-3.5 py-2 text-xs space-y-0.5 shrink-0 min-w-[250px]">
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-[#CCFBF1]/80">Trx Aktif / Lihat</span>
                                    <span className="font-semibold text-white">
                                        : {activeTrxId || '-'}
                                        {selectedTrxId && selectedTrxId !== activeTrxId ? ` (${selectedTrxId})` : ''}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-[#CCFBF1]/80">Tanggal</span>
                                    <span className="font-medium text-white">: {TGLP || '-'}</span>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-[#CCFBF1]/80">{perawatan === 'RI' ? 'DPJP' : 'Dokter'}</span>
                                    <span className="font-semibold text-[#FEF3C7] truncate max-w-[165px]">
                                        : {perawatan === 'RI' ? posisi.DPJP || '-' : posisi.DOKTER || NM_DOKTER || '-'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* MAIN BODY: SISI KIRI DINAMIS SESUAI NAV TAB + SISI KANAN NAV TABS & KONTEN */}
            <div className="flex-1 min-h-0 w-full px-4 lg:px-5 pt-2.5 pb-3 grid grid-cols-1 md:grid-cols-[290px_1fr] gap-3 overflow-y-auto md:overflow-hidden">
                {/* KOLOM KIRI: DINAMIS SESUAI activeMainTab */}
                <div className="flex flex-col min-h-[220px] md:min-h-0 overflow-hidden">
                    {/* 1. SISI KIRI UNTUK TAB ENTRY PEMERIKSAAN: BAGIAN PENGISIAN */}
                    {activeMainTab === 'entry' && (
                        <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-hidden">
                            <Card className={`${entryCardBaseClass} shrink-0`}>
                                <CardHeader className={entryCardHeaderClass}>
                                    <div className="flex items-center gap-2 min-w-0">
                                        <span className="rounded bg-[#CCFBF1] px-1.5 py-0.5 text-[10px] font-bold text-[#0F766E] shrink-0">
                                            {identitas.NO_RM || pasienId}
                                        </span>
                                        <CardTitle className="text-xs font-bold text-[#0F172A] truncate uppercase">
                                            {identitas.NAME || 'Pasien'}
                                        </CardTitle>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className="h-5 px-1.5 text-[10px] font-semibold border-[#0F766E]/30 bg-[#CCFBF1]/60 text-[#0F766E] shrink-0"
                                    >
                                        {perawatan === 'RI' ? 'RAWAT INAP' : 'RAWAT JALAN'}
                                    </Badge>
                                </CardHeader>
                                <CardContent className="grid grid-cols-2 gap-2 px-3 py-2">
                                    <div className="flex items-center gap-1.5">
                                        <Label className="text-[11px] font-medium text-[#475569] shrink-0">Tgl</Label>
                                        <Input
                                            type="date"
                                            value={entryTanggal}
                                            onChange={(e) => setEntryTanggal(e.target.value)}
                                            className="h-7 border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                        />
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Label className="text-[11px] font-medium text-[#475569] shrink-0">Jam</Label>
                                        <Input
                                            type="time"
                                            value={entryJam}
                                            onChange={(e) => setEntryJam(e.target.value)}
                                            className="h-7 border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className={`${entryCardBaseClass} flex-1 min-h-0 flex flex-col overflow-hidden`}>
                                <div className="flex-1 overflow-y-auto">
                                    <Table>
                                        <TableHeader className="sticky top-0 bg-[#EEF4F2] z-10">
                                            <TableRow className="h-7 border-[#DCE6E3] hover:bg-transparent">
                                                <TableHead className="h-7 px-3 text-[11px] font-bold text-[#0F172A]">
                                                    Bagian Pengisian
                                                </TableHead>
                                                <TableHead className="h-7 px-3 text-right text-[11px] font-bold text-[#0F172A]">
                                                    Ringkasan
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {entryNavSections.map((row) => {
                                                const isSelected = activeEntrySection === row.id
                                                return (
                                                    <TableRow
                                                        key={row.id}
                                                        onClick={() => setActiveEntrySection(row.id)}
                                                        className={`h-9 cursor-pointer border-[#DCE6E3] transition-colors ${
                                                            isSelected
                                                                ? 'bg-[#CCFBF1]/80 font-semibold text-[#0F766E]'
                                                                : 'hover:bg-[#F0F5F4] text-[#0F172A]'
                                                        }`}
                                                    >
                                                        <TableCell className="px-3 py-1.5 text-[11px]">
                                                            <div className="flex items-center gap-2">
                                                                <span
                                                                    className={`h-2 w-2 rounded-full ${
                                                                        row.hasData ? 'bg-[#0F766E]' : 'bg-[#CBD5E1]'
                                                                    }`}
                                                                />
                                                                {row.title}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="px-3 py-1.5 text-right text-[10px] text-[#475569]">
                                                            {row.summary}
                                                        </TableCell>
                                                    </TableRow>
                                                )
                                            })}
                                        </TableBody>
                                    </Table>
                                </div>

                                <div className="border-t border-[#DCE6E3] bg-[#F8FAFC] p-2.5 flex flex-col gap-2 shrink-0">
                                    <div className="flex flex-col gap-1.5">
                                        <Label className="flex cursor-pointer items-center gap-2 text-[11px] font-normal text-[#0F172A]">
                                            <Checkbox
                                                checked={sendToCppt}
                                                onCheckedChange={(checked) => setSendToCppt(checked === true)}
                                                className="h-3.5 w-3.5"
                                            />
                                            Send to CPPT
                                        </Label>
                                        <Label className="flex cursor-pointer items-center gap-2 text-[11px] font-normal leading-tight text-[#0F172A]">
                                            <Checkbox
                                                checked={catatRiwayat}
                                                onCheckedChange={(checked) => setCatatRiwayat(checked === true)}
                                                className="h-3.5 w-3.5"
                                            />
                                            Catat di Riwayat Medis Penting (PRMRJ)
                                        </Label>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                updateState({ activeMainTab: 'rekam_medis' })
                                                setActiveRekamMedisSection('ringkasan')
                                            }}
                                            className="h-8 border-[#DCE6E3] bg-white text-[11px] font-medium text-[#475569] hover:bg-[#DCE6E3]/60"
                                        >
                                            Tutup Form
                                        </Button>
                                        <Button
                                            type="submit"
                                            form="entry-pemeriksaan-form"
                                            size="sm"
                                            className="h-8 bg-[#0F766E] hover:bg-[#115E59] text-white text-[11px] font-semibold"
                                        >
                                            <Save className="mr-1.5 h-3.5 w-3.5" />
                                            Simpan
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    )}

                    {/* 2. SISI KIRI UNTUK TAB REKAM MEDIS: RIWAYAT KUNJUNGAN */}
                    {activeMainTab === 'rekam_medis' && (
                        <Card className={`${entryCardBaseClass} flex-1 flex flex-col overflow-hidden`}>
                            <CardHeader
                                className={`${entryCardHeaderClass} flex-row items-center justify-between gap-2`}
                            >
                                <div className="flex items-center gap-1.5">
                                    <History className="h-3.5 w-3.5 text-[#0F766E]" />
                                    <CardTitle className="text-xs font-bold text-[#0F172A]">
                                        Riwayat Kunjungan
                                    </CardTitle>
                                </div>
                                <label className="flex items-center gap-1.5 text-[10px] font-medium text-[#475569] bg-white px-2 py-1 rounded border border-[#DCE6E3] cursor-pointer shrink-0">
                                    <Checkbox
                                        checked={justMyDoctor}
                                        onCheckedChange={(val) => {
                                            const checked = Boolean(val)
                                            updateState({ justMyDoctor: checked })
                                            loadRiwayat(checked)
                                        }}
                                        className="h-3 w-3"
                                    />
                                    <span>Dokter Saya</span>
                                </label>
                            </CardHeader>

                            {/* LEGENDA WARNA KONDISI */}
                            <div className="shrink-0 px-2.5 py-1.5 border-b border-[#DCE6E3] bg-[#F8FAFC] flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] text-[#475569]">
                                <span className="inline-flex items-center gap-1">
                                    <span className="h-2 w-2 rounded-xs bg-green-500 border border-black/15" />
                                    RI
                                </span>
                                <span className="inline-flex items-center gap-1">
                                    <span className="h-2 w-2 rounded-xs bg-white border border-[#9FB3AE]" />
                                    RJ
                                </span>
                                <span className="inline-flex items-center gap-1">
                                    <span className="h-2 w-2 rounded-xs bg-red-500 border border-black/15" />
                                    UGD
                                </span>
                                <span className="inline-flex items-center gap-1">
                                    <span className="h-2 w-2 rounded-xs bg-yellow-300 border border-black/15" />
                                    Dokter Aktif
                                </span>
                            </div>

                            <div className="flex-1 min-h-0 overflow-y-auto">
                                <Table>
                                    <TableHeader className="sticky top-0 bg-[#EEF4F2] z-10">
                                        <TableRow className="h-7 border-[#DCE6E3] hover:bg-transparent">
                                            <TableHead className="h-7 px-2.5 text-[10px] font-bold text-[#0F172A]">
                                                Tanggal / Unit
                                            </TableHead>
                                            <TableHead className="h-7 px-2.5 text-right text-[10px] font-bold text-[#0F172A]">
                                                Rawat
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {activeRiwayatList.length ? (
                                            activeRiwayatList.map((row) => {
                                                const isSelected = currentSelectedTrxId === row.TRX_ID
                                                const isToday = row.TANGGAL.startsWith(todayDateStr)
                                                const rowStyle = getRiwayatStatusStyle(row)
                                                return (
                                                    <TableRow
                                                        key={row.TRX_ID}
                                                        onClick={() => handleRowClick(row)}
                                                        className={`cursor-pointer border-[#DCE6E3] transition-colors ${rowStyle.bgClass} ${rowStyle.textClass} ${
                                                            isSelected ? 'ring-2 ring-inset ring-[#0F766E]' : ''
                                                        }`}
                                                    >
                                                        <TableCell className="px-2.5 py-2 align-top">
                                                            <div className="flex items-center gap-1 text-[11px] font-bold leading-tight">
                                                                {isToday && (
                                                                    <span className="px-1 py-0.2 rounded bg-[#0F766E] text-white text-[9px]">
                                                                        Hari Ini
                                                                    </span>
                                                                )}
                                                                <span>{row.TANGGAL}</span>
                                                            </div>
                                                            <div className="text-[11px] font-semibold mt-0.5 truncate max-w-[190px]">
                                                                {row.TEMPAT}
                                                            </div>
                                                            <div
                                                                className={`text-[10px] truncate max-w-[190px] ${rowStyle.subTextClass}`}
                                                            >
                                                                {row.DOKTER}
                                                            </div>
                                                            <div
                                                                className={`text-[9px] font-mono ${rowStyle.subTextClass}`}
                                                            >
                                                                {row.TRX_ID}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell className="px-2.5 py-2 text-right align-top">
                                                            <Badge
                                                                variant="outline"
                                                                className="h-5 px-1.5 text-[10px] font-bold bg-white/85 text-[#0F172A] border-black/20"
                                                            >
                                                                {row.RAWAT}
                                                            </Badge>
                                                        </TableCell>
                                                    </TableRow>
                                                )
                                            })
                                        ) : (
                                            <TableRow>
                                                <TableCell
                                                    colSpan={2}
                                                    className="py-6 text-center text-[11px] text-[#475569]"
                                                >
                                                    Tidak ada riwayat kunjungan
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </Card>
                    )}

                    {/* 3. SISI KIRI UNTUK TAB SURAT: JENIS SURAT */}
                    {activeMainTab === 'surat' && (
                        <Card className={`${entryCardBaseClass} flex-1 flex flex-col overflow-hidden`}>
                            <CardHeader className={entryCardHeaderClass}>
                                <CardTitle className="text-xs font-bold text-[#0F172A]">Jenis Surat</CardTitle>
                            </CardHeader>
                            <div className="flex-1 overflow-y-auto">
                                <Table>
                                    <TableHeader className="sticky top-0 bg-[#EEF4F2] z-10">
                                        <TableRow className="h-7 border-[#DCE6E3] hover:bg-transparent">
                                            <TableHead className="h-7 px-3 text-[11px] font-bold text-[#0F172A]">
                                                Nama Dokumen
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {[
                                            { id: 'sakit', title: 'Surat Keterangan Sakit' },
                                            { id: 'sehat', title: 'Surat Keterangan Sehat' },
                                            { id: 'rujukan', title: 'Surat Rujukan / Kontrol' },
                                        ].map((item) => {
                                            const isSelected = activeSuratSection === item.id
                                            return (
                                                <TableRow
                                                    key={item.id}
                                                    onClick={() => setActiveSuratSection(item.id as SuratSectionType)}
                                                    className={`h-9 cursor-pointer border-[#DCE6E3] transition-colors ${
                                                        isSelected
                                                            ? 'bg-[#CCFBF1]/80 font-semibold text-[#0F766E]'
                                                            : 'hover:bg-[#F0F5F4] text-[#0F172A]'
                                                    }`}
                                                >
                                                    <TableCell className="px-3 py-1.5 text-[11px]">
                                                        <div className="flex items-center gap-2">
                                                            <FileText className="h-3.5 w-3.5 text-[#0F766E]" />
                                                            {item.title}
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        </Card>
                    )}
                </div>

                {/* KOLOM KANAN: NAV TABS + KONTEN TAB AKTIF */}
                <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
                    {/* NAVIGATION TABS: ENTRY PEMERIKSAAN, REKAM MEDIS, SURAT */}
                    <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-[#9FB3AE]">
                        <div className="flex items-center gap-1 overflow-x-auto">
                            <button
                                type="button"
                                onClick={() => updateState({ activeMainTab: 'entry' })}
                                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap rounded-t-md ${
                                    activeMainTab === 'entry'
                                        ? 'border-[#0F766E] text-[#0F766E] bg-[#F9FBFA]'
                                        : 'border-transparent text-[#0F766E] hover:bg-[#CCFBF1]/40'
                                }`}
                            >
                                <Stethoscope className="h-4 w-4" />
                                {ONPROSES ? 'Entry Pemeriksaan' : 'Edit Pemeriksaan'}
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setActiveRekamMedisSection('ringkasan')
                                    updateState({ activeMainTab: 'rekam_medis' })
                                }}
                                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap rounded-t-md ${
                                    activeMainTab === 'rekam_medis'
                                        ? 'border-[#0F766E] text-[#0F766E] bg-[#F9FBFA]'
                                        : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F9FBFA]/50'
                                }`}
                            >
                                <FolderHeart className="h-4 w-4" />
                                Rekam Medis
                            </button>

                            <button
                                type="button"
                                onClick={() => updateState({ activeMainTab: 'surat' })}
                                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap rounded-t-md ${
                                    activeMainTab === 'surat'
                                        ? 'border-[#0F766E] text-[#0F766E] bg-[#F9FBFA]'
                                        : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F9FBFA]/50'
                                }`}
                            >
                                <MailCheck className="h-4 w-4" />
                                Surat
                            </button>
                        </div>

                        {saveToast ? (
                            <div
                                className={`flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold text-white shadow-xs ${
                                    saveToast.variant === 'error' ? 'bg-[#DC2626]' : 'bg-[#16A34A]'
                                }`}
                            >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>{saveToast.text}</span>
                            </div>
                        ) : pemeriksaanTerakhir ? (
                            <button
                                type="button"
                                onClick={() => {
                                    const isRanap = pemeriksaanTerakhir.Rawat === 'RI'
                                    updateState({
                                        selectedTrxId: pemeriksaanTerakhir.TrxID,
                                        selectedRawat: pemeriksaanTerakhir.Rawat,
                                        tanggal: pemeriksaanTerakhir.DateTime,
                                        frame8Visible: isRanap,
                                        activeMainTab: 'rekam_medis',
                                    })
                                    setActiveRekamMedisSection('ringkasan')
                                }}
                                className="text-xs text-[#475569] hover:text-[#0F766E] flex items-center gap-1.5 py-1 px-2.5 rounded-md bg-[#F9FBFA] hover:bg-[#CCFBF1]/50 border border-[#9FB3AE] transition-colors"
                            >
                                <span>Kunjungan Terakhir:</span>
                                <span className="font-semibold text-[#0F172A]">
                                    {pemeriksaanTerakhir.Rawat}: {pemeriksaanTerakhir.TEMPAT} (
                                    {pemeriksaanTerakhir.DateTime})
                                </span>
                            </button>
                        ) : null}
                    </div>

                    {/* AREA KONTEN TAB */}
                    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                        {activeMainTab === 'entry' && (
                            <EntryPemeriksaanTab
                                activeSection={activeEntrySection}
                                onSelectSection={setActiveEntrySection}
                                entryTanggal={entryTanggal}
                                entryJam={entryJam}
                                perawatan={perawatan}
                                onProses={ONPROSES}
                                nmDokter={NM_DOKTER}
                                posisi={posisi}
                                klinis={klinis}
                                copyPayload={copyPayload}
                                riwayatResep={riwayatResep}
                                onSummaryChange={setEntryNavSections}
                                onSaveSuccess={(updatedKlinis, logMessage) => {
                                    updateState({
                                        statusAntri: 2,
                                        taskBpjsLog: [...state.taskBpjsLog, logMessage],
                                        klinis: updatedKlinis,
                                        activeMainTab: 'rekam_medis',
                                    })
                                    setActiveRekamMedisSection('ringkasan')
                                    showNotice('Data pemeriksaan berhasil disimpan.')
                                }}
                                onOpenSurat={(jenis) => {
                                    setActiveSuratSection(jenis)
                                    updateState({ activeMainTab: 'surat' })
                                }}
                                onNotify={showNotice}
                            />
                        )}

                        {activeMainTab === 'rekam_medis' && (
                            <RekamMedisTab
                                activeSection={activeRekamMedisSection}
                                onSelectSection={setActiveRekamMedisSection}
                                activeTrxId={activeTrxId}
                                selectedTrxId={currentSelectedTrxId}
                                nmDokter={NM_DOKTER}
                                isSameDoctor={isSameDoctor}
                                identitas={identitas}
                                posisi={posisi}
                                klinis={klinis}
                                riwayatList={activeRiwayatList}
                                cpptList={cpptList}
                                fileScanList={fileScanList}
                                frame8Visible={frame8Visible}
                                onCloseFrame8={() => updateState({ frame8Visible: false })}
                                onCopyToEntry={handleCopyMode}
                                onOpenModal={(data) => updateState({ frBesar: data })}
                                onNotify={showNotice}
                                formatPemeriksaanText={formatPemeriksaanText}
                                formatTindakanText={formatTindakanText}
                                formatLabText={formatLabText}
                                formatRadText={formatRadText}
                                formatPenunjangText={formatPenunjangText}
                            />
                        )}

                        {activeMainTab === 'surat' && (
                            <SuratMedisTab
                                activeSection={activeSuratSection}
                                identitas={identitas}
                                posisi={posisi}
                                klinis={klinis}
                                nmDokter={NM_DOKTER}
                                onOpenPreview={(data) => updateState({ frBesar: data })}
                            />
                        )}
                    </div>
                </div>
            </div>

            {/* MODAL 1: ZOOM TEKS & PACS RADIOLOGI */}
            <Dialog open={Boolean(frBesar)} onOpenChange={() => updateState({ frBesar: null })}>
                <DialogContent className="max-w-2xl bg-[#F9FBFA] border-[#9FB3AE]">
                    <DialogHeader>
                        <DialogTitle className="text-[#0F172A]">{frBesar?.title}</DialogTitle>
                    </DialogHeader>
                    <Textarea
                        readOnly
                        value={frBesar?.text || ''}
                        className="field-sizing-fixed h-[40vh] font-sans text-sm leading-relaxed text-[#0F172A] bg-[#F0F5F4] border-[#DCE6E3] resize-none overflow-y-auto whitespace-pre-wrap"
                    />
                    {frBesar?.showRadGrid && klinis.rad.length > 0 && (
                        <div className="space-y-1.5">
                            <p className="text-xs font-bold text-[#0F766E]">
                                Klik pemeriksaan radiologi untuk membuka PACS Viewer:
                            </p>
                            <div className="rounded-md border border-[#DCE6E3] bg-white overflow-hidden">
                                <Table>
                                    <TableHeader className="bg-[#EEF4F2]">
                                        <TableRow>
                                            <TableHead className="text-xs">ID Rad</TableHead>
                                            <TableHead className="text-xs">Tindakan</TableHead>
                                            <TableHead className="text-xs text-right">Aksi</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {klinis.rad.map((r) => (
                                            <TableRow key={r.RADIO_ID}>
                                                <TableCell className="text-xs font-semibold">{r.RADIO_ID}</TableCell>
                                                <TableCell className="text-xs">{r.NAME}</TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        type="button"
                                                        size="xs"
                                                        className="bg-[#0F766E] text-white"
                                                        onClick={() =>
                                                            window.open(
                                                                `${klinis.teleRadBaseUrl}index.php/Pemeriksaan/tampilPemeriksaan/${pasienId}/${selectedTrxId}/${r.SEQ_NO}/${identitas.NO_RM}`,
                                                                '_blank',
                                                            )
                                                        }
                                                    >
                                                        Buka PACS
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* MODAL 2: TAMBAH ALERGI */}
            <Dialog open={modalAlergi} onOpenChange={(open) => updateState({ modalAlergi: open })}>
                <DialogContent className="max-w-lg p-0 overflow-hidden gap-0 bg-[#E5EDEB] border-[#9FB3AE]">
                    <DialogHeader className="bg-[#0F766E] text-white px-5 py-4 flex flex-row items-center gap-3.5 space-y-0">
                        <div className="h-10 w-10 rounded-full bg-white/15 border border-[#C59B27]/60 flex items-center justify-center shrink-0">
                            <Hand className="h-5 w-5 text-[#C59B27]" />
                        </div>
                        <div className="text-left">
                            <DialogTitle className="text-base font-semibold text-white">
                                Tambah Alergi Pasien
                            </DialogTitle>
                            <DialogDescription className="text-xs text-[#CCFBF1] mt-0.5">
                                Pencatatan riwayat pemicu &amp; alergi obat/non obat
                            </DialogDescription>
                        </div>
                    </DialogHeader>

                    <div className="p-4 space-y-3">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-[#0F172A]">Jenis Alergi *</label>
                            <Select
                                value={formAlergi.jenis}
                                onValueChange={(val) =>
                                    setFormAlergi((prev) => ({ ...prev, jenis: val ?? 'Obat', agen: '' }))
                                }
                            >
                                <SelectTrigger className="h-9 text-xs bg-white border-[#DCE6E3]">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Obat">Obat</SelectItem>
                                    <SelectItem value="Makanan">Makanan</SelectItem>
                                    <SelectItem value="Lingkungan">Lingkungan / Debu</SelectItem>
                                    <SelectItem value="Lainnya">Lainnya</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-[#0F766E]">Nama Pemicu *</label>
                            <Input
                                value={formAlergi.agen}
                                onChange={(e) => setFormAlergi((prev) => ({ ...prev, agen: e.target.value }))}
                                placeholder="Mis. Amoxicillin, Udang..."
                                className="h-9 text-xs bg-white border-[#DCE6E3]"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-[#0F172A]">Reaksi Alergi *</label>
                            <Textarea
                                value={formAlergi.reaksi}
                                onChange={(e) => setFormAlergi((prev) => ({ ...prev, reaksi: e.target.value }))}
                                placeholder="Mis. Ruam kemerahan, gatal, sesak..."
                                className="h-20 text-xs bg-white border-[#DCE6E3] resize-none"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-[#0F172A]">Keterangan Tambahan</label>
                            <Textarea
                                value={formAlergi.keterangan}
                                onChange={(e) => setFormAlergi((prev) => ({ ...prev, keterangan: e.target.value }))}
                                placeholder="Keterangan tambahan."
                                className="h-20 text-xs bg-white border-[#DCE6E3] resize-none"
                            />
                        </div>
                    </div>

                    <DialogFooter className="px-4 py-3 border-t border-[#9FB3AE] bg-[#F6F9F8] flex-row justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => updateState({ modalAlergi: false })}
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            className="bg-[#0F766E] hover:bg-[#115E59] text-white"
                            onClick={handleSimpanAlergi}
                        >
                            <Save className="h-3.5 w-3.5 mr-1.5" />
                            Simpan Alergi
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* MODAL 3: CATATAN DOKTER */}
            <Dialog open={modalCatatan} onOpenChange={(open) => updateState({ modalCatatan: open })}>
                <DialogContent className="max-w-md bg-[#F9FBFA] border-[#9FB3AE]">
                    <DialogHeader>
                        <DialogTitle className="text-[#0F172A]">Edit Catatan Penting Dokter</DialogTitle>
                    </DialogHeader>
                    <Textarea
                        value={inputCatatan}
                        onChange={(e) => updateState({ inputCatatan: e.target.value })}
                        className="h-32 bg-white border-[#DCE6E3] text-xs leading-relaxed text-[#0F172A] resize-none"
                    />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => updateState({ modalCatatan: false })}>
                            Batal
                        </Button>
                        <Button
                            type="button"
                            className="bg-[#0F766E] hover:bg-[#115E59] text-white"
                            onClick={handleSimpanCatatanDokter}
                        >
                            Simpan
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
