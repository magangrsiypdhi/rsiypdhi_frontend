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
    Search,
    FolderHeart,
    MailCheck,
    Briefcase,
} from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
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
    type PasienAntrianItem,
    type PosisiPasien,
    type RawatType,
    type RekamMedisSectionType,
    type RiwayatKunjunganItem,
    type SuratSectionType,
} from './type/detail-pasien.types'
import EntryPemeriksaanTab, { type CopyPayload } from './tabs/entry-pemeriksaan-tab'
import RekamMedisTab from './tabs/rekam-medis-tab'
import SuratMedisTab from './tabs/surat-medis'

type ExtendedIdentitasPasien = IdentitasPasien & {
    PEKERJAAN?: string
    AGAMA?: string
    BB?: string | number
    TB?: string | number
}

type ExtendedPasienAntrianItem = PasienAntrianItem & {
    PEKERJAAN?: string
    AGAMA?: string
    BB?: string | number
    TB?: string | number
}

function AvatarSiluetPasien({ gender }: { gender?: string }) {
    const normalized = (gender || '').trim().toUpperCase()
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
            <svg
                viewBox="0 0 64 64"
                className="h-full w-full"
                aria-label="Siluet Perempuan Berhijab"
            >
                <circle cx="32" cy="32" r="32" fill="#B5757C" />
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
            <svg
                viewBox="0 0 64 64"
                className="h-full w-full"
                aria-label="Siluet Pria Berpeci"
            >
                <circle cx="32" cy="32" r="32" fill="#5E9490" />
                {/* Peci */}
                <path d="M21 19.5c0-3.6 5-6 11-6s11 2.4 11 6v4H21v-4z" fill="#09090B" />
                {/* Wajah */}
                <circle cx="32" cy="30" r="8.8" fill="#D6C7B2" />
                {/* Bahu */}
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

    const [listPasien, setListPasien] = useState<ExtendedPasienAntrianItem[]>([])
    const [searchPasien, setSearchPasien] = useState('')
    const [cpptList, setCpptList] = useState<CpptItem[]>([])
    const [fileScanList, setFileScanList] = useState<FileScanItem[]>([])
    const [riwayatResep, setRiwayatResep] = useState<{ tanggal: string; keterangan: string; detail: string }[]>([])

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
        // TODO: Fetch daftar antrean pasien, riwayat kunjungan, CPPT, dan file scan dari API
        setListPasien([])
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

    const handleSelectPasien = (pasien: ExtendedPasienAntrianItem) => {
        setState((prev) => ({
            ...prev,
            activeTrxId: pasien.TRX_ID,
            selectedTrxId: pasien.TRX_ID,
            perawatan: pasien.RAWAT,
            selectedRawat: pasien.RAWAT,
            tanggal: pasien.TANGGAL,
            poliId: pasien.POLI_ID,
            nmPoli: pasien.POLI,
            frame8Visible: pasien.RAWAT === 'RI',
            identitas: {
                NO_RM: pasien.NO_RM,
                NAME: pasien.NAME,
                TGL_LAHIR: pasien.TGL_LAHIR,
                UMUR: pasien.UMUR,
                ADDRESS: pasien.ADDRESS,
                GENDER: pasien.GENDER,
                PEKERJAAN: pasien.PEKERJAAN || '',
                AGAMA: pasien.AGAMA || '',
                BB: pasien.BB ?? '',
                TB: pasien.TB ?? '',
                asuransi: pasien.asuransi,
                ASURANSI_POLIS: pasien.ASURANSI_POLIS,
                ALERGI: pasien.ALERGI,
            },
            posisi: {
                ANTRIAN: pasien.ANTRIAN,
                KAMAR_ID: pasien.KAMAR_ID,
                DPJP: pasien.DPJP,
                DOKTER: pasien.DOKTER,
                POLI: pasien.POLI,
                POLI_ID: pasien.POLI_ID,
                ID_BPJS_DR: pasien.ID_BPJS_DR,
            },
        }))
        showNotice(`Pasien aktif: ${pasien.NAME}`)
    }

    const loadRiwayat = useCallback((filterDokter: boolean) => {
        // TODO: Panggil endpoint riwayat kunjungan dengan parameter filterDokter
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

    const filteredPasien = listPasien.filter((item) => {
        const keyword = searchPasien.trim().toLowerCase()
        if (!keyword) return true
        return (
            item.NAME.toLowerCase().includes(keyword) ||
            item.NO_RM.toLowerCase().includes(keyword) ||
            item.ANTRIAN.toLowerCase().includes(keyword)
        )
    })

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

    const bbDisplay = identitas.BB !== undefined && identitas.BB !== '' ? `${identitas.BB}Kg` : '0Kg'
    const tbDisplay = identitas.TB !== undefined && identitas.TB !== '' ? `${identitas.TB}CM` : '0CM'

    return (
        <div className="h-dvh max-h-full w-full overflow-hidden bg-[#E5EDEB] text-[#0F172A] flex flex-col">
            {/* FIXED TOP HEADER: BANNER PASIEN + NAVIGATION TABS */}
            <div className="shrink-0 z-20 bg-[#E5EDEB] px-4 lg:px-5 pt-3 flex flex-col gap-2">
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
                                        {identitas.AGAMA || '-'}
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
                                            {identitas.NAME || 'Belum ada pasien dipilih'}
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

                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-0.5 text-xs">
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

                                {klinis.hasOperasi && (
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
                                )}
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

                {/* NAVIGATION TABS: ENTRY PEMERIKSAAN, REKAM MEDIS, SURAT */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#9FB3AE]">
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
                            onClick={() => updateState({ activeMainTab: 'rekam_medis' })}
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
                                {pemeriksaanTerakhir.Rawat}: {pemeriksaanTerakhir.TEMPAT} ({pemeriksaanTerakhir.DateTime})
                            </span>
                        </button>
                    ) : null}
                </div>
            </div>

            {/* MAIN BODY: LIST PASIEN DI KIRI + TAB AKTIF DI KANAN */}
            <div className="flex-1 min-h-0 w-full px-4 lg:px-5 pt-2.5 pb-3 grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-3 overflow-y-auto lg:overflow-hidden">
                {/* TABLE LIST PASIEN */}
                <Card className={`${entryCardBaseClass} h-full min-h-[220px] lg:min-h-0 flex flex-col overflow-hidden`}>
                    <CardHeader className={entryCardHeaderClass}>
                        <div className="flex items-center gap-1.5">
                            <Users className="h-3.5 w-3.5 text-[#0F766E]" />
                            <CardTitle className="text-xs font-bold text-[#0F172A]">List Pasien</CardTitle>
                        </div>
                        <Badge className="h-5 px-1.5 text-[10px] bg-[#CCFBF1] text-[#0F766E] hover:bg-[#CCFBF1]">
                            {filteredPasien.length}
                        </Badge>
                    </CardHeader>
                    <div className="p-2 border-b border-[#DCE6E3] bg-[#F8FAFC] shrink-0">
                        <div className="relative">
                            <Search className="h-3.5 w-3.5 text-[#475569] absolute left-2.5 top-1/2 -translate-y-1/2" />
                            <Input
                                value={searchPasien}
                                onChange={(e) => setSearchPasien(e.target.value)}
                                placeholder="Cari nama, RM, antrean..."
                                className="h-7 pl-7 text-[11px] bg-white border-[#DCE6E3] text-[#0F172A] shadow-none"
                            />
                        </div>
                    </div>
                    <div className="flex-1 min-h-0 overflow-y-auto">
                        <Table>
                            <TableHeader className="sticky top-0 bg-[#EEF4F2] z-10">
                                <TableRow className="h-7 border-[#DCE6E3] hover:bg-transparent">
                                    <TableHead className="h-7 px-2 text-[10px] font-bold text-[#0F172A] w-14">
                                        Antrean
                                    </TableHead>
                                    <TableHead className="h-7 px-2 text-[10px] font-bold text-[#0F172A]">
                                        Pasien
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredPasien.length ? (
                                    filteredPasien.map((pasien) => {
                                        const isSelected = identitas.NO_RM === pasien.NO_RM
                                        return (
                                            <TableRow
                                                key={pasien.NO_RM}
                                                onClick={() => handleSelectPasien(pasien)}
                                                className={`cursor-pointer border-[#DCE6E3] transition-colors ${
                                                    isSelected
                                                        ? 'bg-[#CCFBF1]/85 text-[#0F766E]'
                                                        : 'hover:bg-[#F0F5F4] text-[#0F172A]'
                                                }`}
                                            >
                                                <TableCell className="px-2 py-2 align-top">
                                                    <span className="inline-block rounded bg-[#0F766E]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#0F766E]">
                                                        {pasien.ANTRIAN}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="px-2 py-2">
                                                    <div className="text-[11px] font-bold leading-tight truncate max-w-[165px]">
                                                        {pasien.NAME}
                                                    </div>
                                                    <div className="flex items-center justify-between gap-1 mt-0.5 text-[10px] text-[#475569]">
                                                        <span>RM {pasien.NO_RM}</span>
                                                        <span className="font-medium text-[#0F766E]">
                                                            {pasien.STATUS_LAYANAN}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={2} className="py-6 text-center text-[11px] text-[#475569]">
                                            Belum ada data antrean pasien
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </Card>

                {/* KONTEN TAB TERPISAH */}
                <div className="min-h-0 h-full flex flex-col overflow-hidden">
                    {activeMainTab === 'entry' && (
                        <EntryPemeriksaanTab
                            pasienId={pasienId}
                            perawatan={perawatan}
                            onProses={ONPROSES}
                            nmDokter={NM_DOKTER}
                            identitas={identitas}
                            posisi={posisi}
                            klinis={klinis}
                            copyPayload={copyPayload}
                            riwayatResep={riwayatResep}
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
                            onCancel={() => {
                                updateState({ activeMainTab: 'rekam_medis' })
                                setActiveRekamMedisSection('ringkasan')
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
                            selectedTrxId={selectedTrxId}
                            isSameDoctor={isSameDoctor}
                            justMyDoctor={justMyDoctor}
                            onToggleJustMyDoctor={(checked) => {
                                updateState({ justMyDoctor: checked })
                                loadRiwayat(checked)
                            }}
                            identitas={identitas}
                            posisi={posisi}
                            klinis={klinis}
                            riwayatList={riwayatList}
                            cpptList={cpptList}
                            fileScanList={fileScanList}
                            frame8Visible={frame8Visible}
                            onCloseFrame8={() => updateState({ frame8Visible: false })}
                            onSelectRiwayatRow={handleRowClick}
                            onCopyToEntry={handleCopyMode}
                            onOpenModal={(data) => updateState({ frBesar: data })}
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
                            onSelectSection={setActiveSuratSection}
                            identitas={identitas}
                            posisi={posisi}
                            klinis={klinis}
                            nmDokter={NM_DOKTER}
                            onOpenPreview={(data) => updateState({ frBesar: data })}
                        />
                    )}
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
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => updateState({ modalCatatan: false })}
                        >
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
