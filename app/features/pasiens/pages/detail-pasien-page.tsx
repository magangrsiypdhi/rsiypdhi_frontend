import { useState, useEffect, useCallback, type FormEvent } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router'
import {
    ArrowLeft,
    Plus,
    FileText,
    Printer,
    Hand,
    Pill,
    Info,
    Save,
    User,
    Calendar,
    Stethoscope,
    ShieldCheck,
    Activity,
    ClipboardList,
    FileSpreadsheet,
    History,
    ExternalLink,
    Maximize2,
    Copy,
    AlertCircle,
    Building2,
    Trash2,
    X,
} from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { ButtonGroup } from '~/components/ui/button-group'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Checkbox } from '~/components/ui/checkbox'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'

type RawatType = 'RJ' | 'RI'
type TabType = 'dokter' | 'coding'
type MainTabType = 'ringkasan' | 'penunjang' | 'riwayat' | 'filescan' | 'cppt' | 'icare' | 'entry'

type Masalah = { masalah: string; sasaran: string }
type DiagnosisEntry = { ps: 'P' | 'S' | 'DD'; diagnosis: string }
type ObatEntry = { nama: string; jumlah: string; aturan: string; catatan: string }

type PageState = {
    trxId: string
    rawat: RawatType
    tanggal: string
    doctorId: string
    justMyDoctor: boolean
    diagnosisTab: TabType
    procedureTab: TabType
    activeMainTab: MainTabType
    identitas: any
    posisi: any
    pemeriksaanTerakhir: any
    catatanPasien: string
    riwayatList: any[]
    klinis: any
    frame8Visible: boolean
    frBesar: {
        title: string
        text: string
        showRadGrid?: boolean
    } | null
    modalAlergi: boolean
    modalCatatan: boolean
    inputCatatan: string
    modalUnload: boolean
}

const DUMMY_IDENTITAS = {
    NO_RM: '00-48-29-15',
    NAME: 'Andi Kurniawan Pratama',
    TGL_LAHIR: '14 Mei 1988',
    UMUR: '38 Thn 6 Bln',
    asuransi: 'BPJS Kesehatan',
    ASURANSI_POLIS: '0001482910492',
    ALERGI: '[Obat] Amoxicillin 500mg (Ruam kemerahan dan gatal pada kulit)\n[Makanan] Udang Laut (Sesak ringan)',
}

const DUMMY_POSISI = {
    ANTRIAN: 'A-014',
    KAMAR_ID: 'Melati 302',
    DPJP: 'dr. Sari Putri, Sp.PD',
    DOKTER: 'dr. Sari Putri, Sp.PD',
    POLI: 'Poli Penyakit Dalam',
}

const DUMMY_RIWAYAT = [
    {
        TRX_ID: 'RJ-20261126-0014',
        TANGGAL: '26 Nov 2026 09:45',
        RAWAT: 'RJ',
        TEMPAT: 'Poli Penyakit Dalam',
        DOKTER: 'dr. Sari Putri, Sp.PD',
        DR_ID: 'DR001',
        KONSUL: false,
    },
    {
        TRX_ID: 'RJ-20261012-0089',
        TANGGAL: '12 Okt 2026 10:15',
        RAWAT: 'RJ',
        TEMPAT: 'Poli Penyakit Dalam',
        DOKTER: 'dr. Sari Putri, Sp.PD',
        DR_ID: 'DR001',
        KONSUL: false,
    },
    {
        TRX_ID: 'UGD-20260804-0007',
        TANGGAL: '04 Agu 2026 22:10',
        RAWAT: 'RJ',
        TEMPAT: 'UGD',
        DOKTER: 'dr. Hendra Wijaya',
        DR_ID: 'DR009',
        KONSUL: true,
    },
    {
        TRX_ID: 'RI-20260519-0031',
        TANGGAL: '19 Mei 2026 14:30',
        RAWAT: 'RI',
        TEMPAT: 'Bangsal Melati',
        DOKTER: 'dr. Sari Putri, Sp.PD',
        DR_ID: 'DR001',
        KONSUL: false,
    },
]

const DUMMY_KLINIS_MAP: Record<string, any> = {
    'RJ-20261126-0014': {
        pemeriksaan: {
            NAME: 'dr. Sari Putri, Sp.PD',
            PEMERIKSAAN:
                'S: Pasien mengeluh nyeri ulu hati sejak 3 hari lalu disertai mual terutama setelah makan pedas, demam disangkal.\n' +
                'O: KU: Sedang, Compos Mentis | TD: 125/80 mmHg | Nadi: 84 x/mnt | Suhu: 36,7 °C | RR: 18 x/mnt | Nyeri tekan epigastrium (+).\n' +
                'A: Dispepsia Fungsional + Riwayat Hipertensi Terkontrol.\n' +
                'P: Terapi medikamentosa oral, edukasi pola makan teratur, kontrol ulang 1 minggu.',
            REHAB_ANJURAN: 'Tidak diperlukan',
            REHAB_EVALUASI: 'Stabil',
            REHAB_SUSPEK_PENYAKIT_KERJA: 'Tidak',
            REHAB_FREKUENSI_TINDAKAN_SIKLUS: '-',
            REHAB_TINDAKAN: '-',
        },
        tindakan: [
            {
                TINDAKAN_NAME: 'Pemeriksaan Dokter Spesialis',
                TINDAKAN: 'TND-001',
                PETUGAS_NAME: 'dr. Sari Putri, Sp.PD',
                NOTE: 'Konsultasi dan pemeriksaan fisik lengkap',
                DATE_TIME: '26 Nov 2026 09:50',
            },
            {
                TINDAKAN_NAME: 'Rekam Jantung (EKG 12 Lead)',
                TINDAKAN: 'TND-042',
                PETUGAS_NAME: 'Ns. Rina Marlina, S.Kep',
                NOTE: 'Irama sinus normal, HR 82 bpm',
                DATE_TIME: '26 Nov 2026 10:02',
            },
        ],
        diagnosa: ['K30 - Functional dyspepsia', 'I10 - Essential (primary) hypertension'],
        diagnosaCoding: ['K30 - Dispepsia (Utama)', 'I10 - Hipertensi Esensial (Sekunder)'],
        prosedurDokter: [
            { NAMA: 'Electrocardiogram', ICD9: '89.52' },
            { NAMA: 'General Physical Examination', ICD9: '89.7' },
        ],
        prosedurCoding: [{ NAMA: 'Electrocardiogram (EKG)', ICD9: '89.52' }],
        lab: [
            {
                NAME: 'Darah Lengkap Otomatis',
                LAB_CODE: 'LAB-DL01',
                NOTE: 'Hemoglobin: 14.2 g/dL, Leukosit: 7.800 /uL, Trombosit: 265.000 /uL, Hematokrit: 42%',
                DOKTER_NAME: 'dr. Bambang Sutrisno, Sp.PK',
                MODIDATE: '26 Nov 2026 10:25',
            },
            {
                NAME: 'Gula Darah Sewaktu (GDS)',
                LAB_CODE: 'LAB-GD02',
                NOTE: 'Glukosa Sewaktu: 108 mg/dL (Normal < 140)',
                DOKTER_NAME: 'dr. Bambang Sutrisno, Sp.PK',
                MODIDATE: '26 Nov 2026 10:25',
            },
        ],
        rad: [
            {
                NAME: 'Rontgen Thorax PA',
                RADIO_ID: 'RAD-THX01',
                SEQ_NO: '1',
                NOTE: 'Cor: Bentuk dan ukuran normal. Pulmo: Tidak tampak infiltrat maupun efusi pleura. Kesan: Thorax dalam batas normal.',
                DOKTER_NAME: 'dr. Ratna Dewi, Sp.Rad',
                PERAWAT_NAME: 'Ahmad Fauzi, Amd.Rad',
                MODIDATE: '26 Nov 2026 10:40',
            },
        ],
        penunjangLain: [
            {
                TINDAKAN: 'USG Abdomen Atas',
                KESIMPULAN: 'Hepar, kandung empedu, pankreas, dan lien dalam batas normal. Tidak tampak batu empedu.',
                DR_PENGIRIM: 'dr. Sari Putri, Sp.PD',
                DR_PERIKSA: 'dr. Ratna Dewi, Sp.Rad',
                TGL_PERIKSA: '26 Nov 2026 11:00',
            },
        ],
        resep:
            'R/ Omeprazole 20 mg Caps No. XIV\n   S 2 dd 1 caps a.c. (30 menit sebelum makan)\n\n' +
            'R/ Sucralfate Suspensi 500mg/5ml Fls No. I\n   S 3 dd 1 Cth a.c.\n\n' +
            'R/ Amlodipine 5 mg Tab No. XXX\n   S 1 dd 1 tab (pagi hari)',
        hasResep: true,
        hasOperasi: true,
        teleRadBaseUrl: 'https://pacs.rs-simulasi.local/',
        tarif: {
            tarifRs: 485000,
            tarifCbg: 560000,
        },
    },
    'RJ-20261012-0089': {
        pemeriksaan: {
            NAME: 'dr. Sari Putri, Sp.PD',
            PEMERIKSAAN:
                'S: Kontrol rutin hipertensi, keluhan pusing berkurang.\n' +
                'O: TD: 130/80 mmHg | Nadi: 78 x/mnt | Suhu: 36,5 °C.\n' +
                'A: Hipertensi terkontrol.\n' +
                'P: Lanjutkan Amlodipine 5 mg 1x1.',
            REHAB_ANJURAN: '-',
            REHAB_EVALUASI: '-',
            REHAB_SUSPEK_PENYAKIT_KERJA: '-',
            REHAB_FREKUENSI_TINDAKAN_SIKLUS: '-',
            REHAB_TINDAKAN: '-',
        },
        tindakan: [
            {
                TINDAKAN_NAME: 'Pemeriksaan Dokter Spesialis',
                TINDAKAN: 'TND-001',
                PETUGAS_NAME: 'dr. Sari Putri, Sp.PD',
                NOTE: 'Kontrol rutin',
                DATE_TIME: '12 Okt 2026 10:20',
            },
        ],
        diagnosa: ['I10 - Essential (primary) hypertension'],
        diagnosaCoding: ['I10 - Hipertensi Esensial'],
        prosedurDokter: [],
        prosedurCoding: [],
        lab: [],
        rad: [],
        penunjangLain: [],
        resep: 'R/ Amlodipine 5 mg Tab No. XXX\n   S 1 dd 1 tab',
        hasResep: true,
        hasOperasi: false,
        teleRadBaseUrl: 'https://pacs.rs-simulasi.local/',
        tarif: {
            tarifRs: 210000,
            tarifCbg: 195000,
        },
    },
}

const initialVitalSignFields = [
    { label: 'Tensi', value: '149/50', unit: 'mmHg' },
    { label: 'Suhu', value: '38', unit: '°C' },
    { label: 'Nadi', value: '', unit: 'x/m' },
    { label: 'Resp', value: '18', unit: 'x/m' },
    { label: 'KU', value: '', unit: '' },
    { label: 'BB', value: '89', unit: 'kg' },
    { label: 'TB', value: '117', unit: 'cm' },
    { label: 'Nyeri', value: '', unit: '1-10' },
    { label: 'LK', value: '', unit: 'cm' },
    { label: 'Kesadaran', value: '', unit: '' },
    { label: 'Saturasi', value: '', unit: '%' },
]

const initialSubjektifFields = [
    { label: 'Riwayat Penyakit Sekarang', value: 'Nyeri kepala berdenyut, memberat saat aktivitas' },
    { label: 'Keluhan Utama', value: 'Nyeri kepala berulang sejak 1 minggu' },
    { label: 'Riwayat Penyakit Dahulu', value: 'Hipertensi (+) sejak 3 tahun, DM (-)' },
    { label: 'Riwayat Penyakit Keluarga', value: 'Hipertensi (+)' },
    { label: 'Alergi & Info Lain', value: 'Riwayat alergi obat disangkal' },
]

const initialObjektifFields = [
    { label: 'Kepala', value: 'CA(-/-) SI(-/-)' },
    { label: 'Leher', value: 'Lnn ttb. JVP tidak meningkat' },
    { label: 'Thorax', value: 'Simetris (+), Jejas (-)' },
    { label: 'Cor', value: 's1s2 Reg, Bising (-)' },
    { label: 'Pulmo', value: 'SDV (+/+) Rh(-/-) Whz(-/-)' },
    { label: 'Abdomen', value: 'supel (+) BU (+) N, NT (-), Hepar & splin ttb' },
    { label: 'Ekstremitas', value: 'akral hangat (+) nadi kuat (+) CRT<2' },
    { label: 'Status Lokalis', value: '-' },
]

const riwayatResepEntry = [
    {
        tanggal: '23 Nov 2026',
        keterangan: 'dr. Sari Putri, Sp.PD - POLI PENYAKIT DALAM',
        detail: 'R/ OMEPRAZOLE 20 MG (14) 2x1\nR/ SUCRALFATE SYR (1) 3x1',
    },
    {
        tanggal: '12 Okt 2026',
        keterangan: 'dr. Sari Putri, Sp.PD - KONTROL RUTIN',
        detail: 'R/ AMLODIPINE 5 MG (30) 1x1',
    },
    {
        tanggal: '05 Mar 2026',
        keterangan: 'dr. Sari Putri, Sp.PD - POLI PENYAKIT DALAM',
        detail: 'R/ PARACETAMOL 500 MG (10) 3x1',
    },
]

const aturanObatOptions = ['1x1', '1x2', '1x3', '2x1', '2x2', '2x3', '3x1', '3x2', '3x3']

const entryCardBaseClass = 'gap-0 border-[#9FB3AE] bg-[#F9FBFA] py-0 shadow-xs'
const entryCardHeaderClass =
    'flex flex-row items-center justify-between space-y-0 border-b border-[#DCE6E3] bg-[#EEF4F2] px-3 py-1.5 [.border-b]:pb-1.5'
const entryCardTitleClass = 'text-[11px] font-bold tracking-tight text-[#0F172A]'
const entryMicroLabelClass = 'text-[10px] font-medium text-[#475569]'
const entryCleanInputClass =
    'h-6 border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white focus-visible:ring-1'

export default function DetailPasienPage() {
    const params = useParams()
    const pasienId = params.pasienId || params.rmId || '00-48-29-15'
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const [activeSection, setActiveSection] = useState<string>('anamnesa')

    const TRX_ID = searchParams.get('trx_id') || 'RJ-20261126-0014'
    const Perawatan = (searchParams.get('perawatan') as RawatType) || 'RJ'
    const DR_ID = searchParams.get('dr_id') || 'DR001'
    const NM_DOKTER = searchParams.get('nm_dokter') || 'dr. Sari Putri, Sp.PD'
    const ONPROSES = searchParams.get('on_proses') !== 'false'

    const [state, setState] = useState<PageState>({
        trxId: TRX_ID,
        rawat: Perawatan,
        tanggal: '26 Nov 2026 09:45',
        doctorId: DR_ID,
        justMyDoctor: false,
        diagnosisTab: 'dokter',
        procedureTab: 'dokter',
        activeMainTab: 'ringkasan',
        identitas: DUMMY_IDENTITAS,
        posisi: DUMMY_POSISI,
        pemeriksaanTerakhir: {
            TrxID: 'RJ-20261012-0089',
            Rawat: 'RJ',
            DateTime: '12 Okt 2026',
            TEMPAT: 'Poli Penyakit Dalam',
            nmDokter: 'dr. Sari Putri, Sp.PD',
        },
        catatanPasien:
            'Pasien memiliki riwayat alergi berat terhadap golongan Penisilin (Amoxicillin). Hindari peresepan NSAID dosis tinggi karena keluhan dispepsia berulang.',
        riwayatList: DUMMY_RIWAYAT,
        klinis: DUMMY_KLINIS_MAP['RJ-20261126-0014'],
        frame8Visible: false,
        frBesar: null,
        modalAlergi: false,
        modalCatatan: false,
        inputCatatan: '',
        modalUnload: false,
    })

    const [formAlergi, setFormAlergi] = useState({
        jenis: 'Obat',
        agen: '',
        reaksi: '',
        keterangan: '',
    })

    // STATE FORM ENTRY PEMERIKSAAN (GABUNGAN TAMBAH REKAM MEDIS)
    const [entryTanggal, setEntryTanggal] = useState('2026-11-26')
    const [entryJam, setEntryJam] = useState('09:45')
    const [subjektifValues, setSubjektifValues] = useState<Record<string, string>>(() =>
        Object.fromEntries(initialSubjektifFields.map((f) => [f.label, f.value])),
    )
    const [objektifValues, setObjektifValues] = useState<Record<string, string>>(() =>
        Object.fromEntries(initialObjektifFields.map((f) => [f.label, f.value])),
    )
    const [vitalValues, setVitalValues] = useState<Record<string, string>>(() =>
        Object.fromEntries(initialVitalSignFields.map((f) => [f.label, f.value])),
    )

    const [masalah, setMasalah] = useState('')
    const [sasaran, setSasaran] = useState('')
    const [daftarMasalah, setDaftarMasalah] = useState<Masalah[]>([
        { masalah: 'pusing', sasaran: 'Gejala dan keluhan pusing membaik, denging bagian telinga' },
    ])
    const [sasaranUtama, setSasaranUtama] = useState('Gejala dan keluhan pusing membaik, denging bagian telinga')

    const [kasus, setKasus] = useState<'baru' | 'lama'>('baru')
    const [prioritas, setPrioritas] = useState<'primary' | 'secondary' | 'dd'>('primary')
    const [diagnosa, setDiagnosa] = useState('')
    const [daftarDiagnosa, setDaftarDiagnosa] = useState<DiagnosisEntry[]>([
        { ps: 'P', diagnosis: 'K30 - Functional dyspepsia' },
        { ps: 'S', diagnosis: 'I10 - Essential (primary) hypertension' },
    ])

    const [namaObat, setNamaObat] = useState('')
    const [jumlahObat, setJumlahObat] = useState('1')
    const [aturanObat, setAturanObat] = useState('1x1')
    const [catatanObat, setCatatanObat] = useState('')
    const [daftarObat, setDaftarObat] = useState<ObatEntry[]>([
        { nama: 'OMEPRAZOLE 20 MG CAPS', jumlah: '14', aturan: '2x1', catatan: '30 menit sebelum makan' },
        { nama: 'SUCRALFATE SYR 500MG/5ML', jumlah: '1', aturan: '3x1', catatan: '1 sendok takar a.c.' },
        { nama: 'AMLODIPINE 5 MG TAB', jumlah: '30', aturan: '1x1', catatan: 'Pagi hari' },
    ])

    const [preventif, setPreventif] = useState('Edukasi pola makan teratur, hindari pedas & asam')
    const [promotif, setPromotif] = useState('Kontrol tekanan darah rutin setiap bulan')
    const [rehabilitatif, setRehabilitatif] = useState('Tidak diperlukan')
    const [kuratifCatatan, setKuratifCatatan] = useState('Terapi medikamentosa oral dispepsia & hipertensi')
    const [kuratifResep, setKuratifResep] = useState('')
    const [penunjangText, setPenunjangText] = useState('Pemeriksaan Penunjang:')

    useEffect(() => {
        const ringkasan = daftarObat
            .map((o) => `R/ ${o.nama}, Jumlah: ${o.jumlah} (${o.aturan})${o.catatan ? ` - ${o.catatan}` : ''}`)
            .join('\n')
        setKuratifResep(ringkasan)
    }, [daftarObat])

    const [prosedur, setProsedur] = useState('')
    const [daftarProsedur, setDaftarProsedur] = useState<string[]>(['89.52 - Electrocardiogram'])

    const [tindakan, setTindakan] = useState('')
    const [daftarTindakan, setDaftarTindakan] = useState<string[]>([])
    const [peran, setPeran] = useState<'dokter' | 'perawat'>('dokter')

    const [catatanPentingEntry, setCatatanPentingEntry] = useState('')
    const [statusPasien, setStatusPasien] = useState<'akut' | 'kronis'>('akut')
    const [menuTab, setMenuTab] = useState<'penunjang' | 'menu-lain'>('menu-lain')
    const [selectedHistoriIdx, setSelectedHistoriIdx] = useState(0)
    const [sendToCppt, setSendToCppt] = useState(false)
    const [catatRiwayat, setCatatRiwayat] = useState(false)

    const {
        trxId: TrxID,
        rawat: Rawat,
        tanggal: TGLP,
        doctorId: sDrPemeriksa,
        justMyDoctor,
        diagnosisTab,
        procedureTab,
        activeMainTab,
        identitas,
        posisi,
        pemeriksaanTerakhir,
        catatanPasien,
        riwayatList,
        klinis,
        frame8Visible,
        frBesar,
        modalAlergi,
        modalCatatan,
        inputCatatan,
        modalUnload,
    } = state

    const updateState = (patch: Partial<PageState>) => setState((prev) => ({ ...prev, ...patch }))

    const loadRiwayat = useCallback(
        (filterDokter: boolean) => {
            const filtered = filterDokter ? DUMMY_RIWAYAT.filter((r) => r.DR_ID === DR_ID) : DUMMY_RIWAYAT
            updateState({ riwayatList: filtered })
        },
        [DR_ID],
    )

    const loadDetailKunjungan = useCallback((selectedId: string) => {
        const detail = DUMMY_KLINIS_MAP[selectedId] || DUMMY_KLINIS_MAP['RJ-20261126-0014']
        updateState({ klinis: detail })
    }, [])

    useEffect(() => {
        if (TrxID) {
            loadDetailKunjungan(TrxID)
        }
    }, [TrxID, loadDetailKunjungan])

    const handleRowClick = (row: any) => {
        updateState({
            trxId: row.TRX_ID,
            tanggal: row.TANGGAL,
            rawat: row.RAWAT,
            doctorId: row.DR_ID || '',
            frame8Visible: row.RAWAT === 'RI',
            activeMainTab: 'ringkasan',
        })
    }

    const handleOpenEntryTab = (copyResep = false) => {
        if (copyResep && klinis?.resep) {
            setKuratifResep(klinis.resep)
        }
        setCatatanPentingEntry(catatanPasien)
        updateState({ activeMainTab: 'entry' })
    }

    const handleCopyMode = (mode: 'subjektif' | 'fisik' | 'diagnosa' | 'procedure') => {
        if (mode === 'subjektif') {
            setSubjektifValues((prev) => ({
                ...prev,
                'Keluhan Utama':
                    'Pasien mengeluh nyeri ulu hati sejak 3 hari lalu disertai mual terutama setelah makan pedas, demam disangkal.',
            }))
        } else if (mode === 'fisik') {
            setVitalValues((prev) => ({
                ...prev,
                Tensi: '125/80',
                Nadi: '84',
                Suhu: '36.7',
                Resp: '18',
                KU: 'Sedang, Compos Mentis',
            }))
        } else if (mode === 'diagnosa' && klinis?.diagnosa?.length) {
            setDaftarDiagnosa(
                klinis.diagnosa.map((d: string, i: number) => ({
                    ps: i === 0 ? 'P' : 'S',
                    diagnosis: d,
                })),
            )
        } else if (mode === 'procedure' && klinis?.prosedurDokter?.length) {
            setDaftarProsedur(klinis.prosedurDokter.map((p: any) => (p.ICD9 ? `${p.ICD9} - ${p.NAMA}` : p.NAMA)))
        }
        updateState({ activeMainTab: 'entry' })
    }

    const tambahMasalah = () => {
        if (!masalah.trim()) return
        setDaftarMasalah([...daftarMasalah, { masalah, sasaran }])
        if (sasaran.trim()) setSasaranUtama(sasaran)
        setMasalah('')
        setSasaran('')
    }

    const hapusMasalah = (indexToRemove: number) => {
        setDaftarMasalah(daftarMasalah.filter((_, index) => index !== indexToRemove))
    }

    const tambahDiagnosa = () => {
        if (!diagnosa.trim()) return
        const ps = prioritas === 'primary' ? 'P' : prioritas === 'secondary' ? 'S' : 'DD'
        setDaftarDiagnosa([...daftarDiagnosa, { ps, diagnosis: diagnosa }])
        setDiagnosa('')
    }

    const hapusDiagnosa = (indexToRemove: number) => {
        setDaftarDiagnosa(daftarDiagnosa.filter((_, index) => index !== indexToRemove))
    }

    const tambahObat = (isRacikan = false) => {
        if (!namaObat.trim()) return
        setDaftarObat([
            ...daftarObat,
            {
                nama: isRacikan ? `[RACIKAN] ${namaObat}` : namaObat,
                jumlah: jumlahObat || '1',
                aturan: aturanObat || '1x1',
                catatan: catatanObat,
            },
        ])
        setNamaObat('')
        setCatatanObat('')
    }

    const hapusObat = (indexToRemove: number) => {
        setDaftarObat(daftarObat.filter((_, index) => index !== indexToRemove))
    }

    const tambahProsedur = () => {
        if (!prosedur.trim()) return
        setDaftarProsedur([...daftarProsedur, prosedur])
        setProsedur('')
    }

    const hapusProsedur = (indexToRemove: number) => {
        setDaftarProsedur(daftarProsedur.filter((_, index) => index !== indexToRemove))
    }

    const tambahTindakan = () => {
        if (!tindakan.trim()) return
        setDaftarTindakan([...daftarTindakan, `[${peran.toUpperCase()}] ${tindakan}`])
        setTindakan('')
    }

    const hapusTindakan = (indexToRemove: number) => {
        setDaftarTindakan(daftarTindakan.filter((_, index) => index !== indexToRemove))
    }

    const handleSimpanEntryForm = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const keluhanUtama = subjektifValues['Keluhan Utama'] || '-'
        const rps = subjektifValues['Riwayat Penyakit Sekarang'] || '-'
        const vitalRingkas = [
            vitalValues['KU'] ? `KU: ${vitalValues['KU']}` : '',
            vitalValues['Tensi'] ? `TD: ${vitalValues['Tensi']} mmHg` : '',
            vitalValues['Nadi'] ? `Nadi: ${vitalValues['Nadi']} x/mnt` : '',
            vitalValues['Suhu'] ? `Suhu: ${vitalValues['Suhu']} °C` : '',
            vitalValues['Resp'] ? `RR: ${vitalValues['Resp']} x/mnt` : '',
        ]
            .filter(Boolean)
            .join(' | ')

        const fisikRingkas = Object.entries(objektifValues)
            .filter(([, val]) => val && val !== '-')
            .map(([key, val]) => `${key}: ${val}`)
            .join(', ')

        const asesmenRingkas = daftarDiagnosa.map((d) => `[${d.ps}] ${d.diagnosis}`).join('; ') || 'Belum ada diagnosis'
        const planningRingkas = `${kuratifCatatan} | Preventif: ${preventif} | Promotif: ${promotif}`

        const gabunganSoap =
            `S: ${keluhanUtama} (${rps})\n` +
            `O: ${vitalRingkas}${fisikRingkas ? ` | ${fisikRingkas}` : ''}\n` +
            `A: ${asesmenRingkas} (Status: ${statusPasien.toUpperCase()})\n` +
            `P: ${planningRingkas}`

        const updatedTindakan = [
            ...(klinis?.tindakan || []),
            ...daftarTindakan.map((t, idx) => ({
                TINDAKAN_NAME: t,
                TINDAKAN: `TND-NEW-${idx + 1}`,
                PETUGAS_NAME: posisi?.DOKTER || NM_DOKTER,
                NOTE: `Input ${entryTanggal} ${entryJam}`,
                DATE_TIME: `${entryTanggal} ${entryJam}`,
            })),
        ]

        const updatedProsedur = daftarProsedur.map((p) => {
            const parts = p.split(' - ')
            return parts.length > 1 ? { ICD9: parts[0], NAMA: parts.slice(1).join(' - ') } : { ICD9: '', NAMA: p }
        })

        updateState({
            catatanPasien: catatanPentingEntry.trim() ? catatanPentingEntry : catatanPasien,
            klinis: {
                ...klinis,
                pemeriksaan: {
                    ...klinis?.pemeriksaan,
                    NAME: posisi?.DOKTER || NM_DOKTER,
                    PEMERIKSAAN: gabunganSoap,
                    REHAB_ANJURAN: rehabilitatif || '-',
                },
                diagnosa: daftarDiagnosa.map((d) => `${d.diagnosis} (${d.ps})`),
                prosedurDokter: updatedProsedur,
                tindakan: updatedTindakan,
                resep: kuratifResep.trim() ? kuratifResep : klinis?.resep,
                hasResep: Boolean(kuratifResep.trim()) || klinis?.hasResep,
            },
            activeMainTab: 'ringkasan',
        })
    }

    const handleSimpanAlergi = () => {
        if (!formAlergi.agen.trim() || !formAlergi.reaksi.trim()) {
            alert('Nama pemicu alergi dan reaksi klinis wajib diisi.')
            return
        }

        const formattedAlergi = `[${formAlergi.jenis}] ${formAlergi.agen} (${formAlergi.reaksi})${
            formAlergi.keterangan ? ` • Ket: ${formAlergi.keterangan}` : ''
        }`
        const alergiGabungan = identitas?.ALERGI ? `${identitas.ALERGI}\n${formattedAlergi}` : formattedAlergi

        setState((prev) => ({
            ...prev,
            identitas: { ...prev.identitas, ALERGI: alergiGabungan },
            modalAlergi: false,
        }))
        setFormAlergi({ jenis: 'Obat', agen: '', reaksi: '', keterangan: '' })
    }

    const handleSimpanCatatanDokter = () => {
        updateState({
            catatanPasien: inputCatatan,
            modalCatatan: false,
        })
    }

    const handleCommand19JadwalOp = () => {
        alert(`Simulasi membuka jadwal operasi untuk pasien ${identitas?.NAME || '-'}`)
    }

    const handleCmdClose = () => {
        if (ONPROSES) {
            updateState({ modalUnload: true })
            updateState({ modalUnload: true })
        } else {
            navigate(-1)
        }
    }

    const handleConfirmUnload = (action: 'yes' | 'no') => {
        updateState({ modalUnload: false })
        alert(
            action === 'yes'
                ? 'Status pasien ditandai: SUDAH SELESAI DIPERIKSA.'
                : 'Status pasien ditandai: BELUM SELESAI DIPERIKSA.',
        )
    }

    const formatPemeriksaanText = () => {
        if (!klinis) return ''
        if (klinis.pemeriksaan) {
            const p = klinis.pemeriksaan
            return (
                `DOKTER: ${p.NAME || ''}\n\n${p.PEMERIKSAAN || ''}\n\n` +
                `Anjuran Rehabilitasi: ${p.REHAB_ANJURAN || ''}\n` +
                `Evaluasi: ${p.REHAB_EVALUASI || ''}\n` +
                `Suspek Penyakit Akibat Kerja: ${p.REHAB_SUSPEK_PENYAKIT_KERJA || ''}\n` +
                `Frekuensi per Siklus: ${p.REHAB_FREKUENSI_TINDAKAN_SIKLUS || ''}\n` +
                `Tindakan Rehabilitasi: ${p.REHAB_TINDAKAN || ''}`
            )
        }
        return 'Tidak ada pemeriksaan atau dokter tidak mengentry'
    }

    const formatTindakanText = () => {
        if (!klinis?.tindakan?.length) return 'Tidak Ada Tindakan'
        return klinis.tindakan
            .map(
                (t: any, i: number) =>
                    `${i + 1}. ${t.TINDAKAN_NAME} (${t.TINDAKAN})\nPetugas : ${t.PETUGAS_NAME}\nKet : ${t.NOTE || '-'}\nWaktu : ${t.DATE_TIME}`,
            )
            .join('\n\n')
    }

    const formatLabText = () => {
        if (!klinis?.lab?.length) return 'Tidak ada pemeriksaan Laboratorium'
        return klinis.lab
            .map(
                (l: any, i: number) =>
                    `${i + 1}. ${l.NAME} (${l.LAB_CODE})\nHASIL :\n${(l.NOTE || '').split(',').join('\n')}\nDokter : ${l.DOKTER_NAME || '-'}\nWaktu : ${l.MODIDATE}`,
            )
            .join('\n\n')
    }

    const formatRadText = () => {
        if (!klinis?.rad?.length) return 'Tidak ada pemeriksaan Radiologi'
        return klinis.rad
            .map(
                (r: any, i: number) =>
                    `${i + 1}. ${r.NAME} (${r.RADIO_ID})\nHASIL :\n${r.NOTE || '-'}\nDokter : ${r.DOKTER_NAME || '-'}\nRadiografer : ${r.PERAWAT_NAME || '-'}\nWaktu : ${r.MODIDATE}`,
            )
            .join('\n\n')
    }

    const formatPenunjangText = () => {
        if (!klinis?.penunjangLain?.length) return 'Tidak Ada Penunjang Lain.'
        return klinis.penunjangLain
            .map(
                (p: any, i: number) =>
                    `${i + 1}. ${p.TINDAKAN}\nKESIMPULAN :\n${p.KESIMPULAN || '-'}\nDokter Pengirim : ${p.DR_PENGIRIM || '-'}\nDokter Periksa : ${p.DR_PERIKSA || '-'}\nWaktu : ${p.TGL_PERIKSA}`,
            )
            .join('\n\n')
    }

    const tRS = klinis?.tarif?.tarifRs || 0
    const tCB = klinis?.tarif?.tarifCbg || 0
    const cbgBadgeClass =
        tRS > tCB
            ? 'bg-[#DC2626]/10 text-[#B91C1C] border-[#DC2626]/25'
            : tRS < tCB
              ? 'bg-[#16A34A]/10 text-[#15803D] border-[#16A34A]/25'
              : 'bg-[#F0F5F4] text-[#475569] border-[#DCE6E3]'

    const activeDiagnosaList = (diagnosisTab === 'dokter' ? klinis?.diagnosa : klinis?.diagnosaCoding) || []
    const activeProsedurList = (procedureTab === 'dokter' ? klinis?.prosedurDokter : klinis?.prosedurCoding) || []

    const initials = (identitas?.NAME || 'PS')
        .split(' ')
        .slice(0, 2)
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()

    return (
        <div className="h-dvh max-h-full w-full overflow-hidden bg-[#E5EDEB] text-[#0F172A] flex flex-col">
            {/* FIXED TOP HEADER: BANNER PASIEN + NAVIGATION TABS */}
            <div className="shrink-0 z-20 bg-[#E5EDEB] px-4 lg:px-5 pt-3 flex flex-col gap-2.5">
                {/* PATIENT BANNER CARD */}
                <Card className="border-[#C59B27] shadow-sm bg-gradient-to-r from-[#0F766E] via-[#115E59] to-[#134E4A] text-white py-0 gap-0 overflow-hidden">
                    <CardContent className="p-3.5 lg:px-4 lg:py-3">
                        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
                            {/* KIRI: TOMBOL KEMBALI + AVATAR + IDENTITAS PASIEN */}
                            <div className="flex items-start sm:items-center gap-3 min-w-0">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    className="h-9 w-9 rounded-lg border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white shrink-0"
                                    onClick={handleCmdClose}
                                    title="Kembali"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                </Button>

                                <div className="h-14 w-14 rounded-xl bg-white/15 backdrop-blur-xs text-white flex items-center justify-center text-lg font-bold shrink-0 shadow-xs ring-2 ring-[#C59B27]">
                                    {initials}
                                </div>

                                <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-base lg:text-lg font-bold text-white truncate">
                                            {identitas?.NAME || 'Memuat data pasien...'}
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
                                                        text: `No. SEP      : 0123R0011126V004821\nTgl. SEP     : 26 November 2026\nNo. Kartu    : ${identitas?.ASURANSI_POLIS}\nNama Peserta : ${identitas?.NAME}\nPoli Tujuan  : ${posisi?.POLI}\nDPJP         : ${posisi?.DOKTER}\nDiagnosa Awal: K30 - Functional dyspepsia`,
                                                    },
                                                })
                                            }
                                        >
                                            Detail SEP
                                        </Button>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-0.5 text-xs">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[#CCFBF1]/85 w-20 shrink-0 flex items-center gap-1">
                                                <User className="h-3.5 w-3.5 text-[#FDE68A]" /> No. RM
                                            </span>
                                            <span className="font-semibold text-white">
                                                : {identitas?.NO_RM || pasienId}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[#CCFBF1]/85 w-20 shrink-0 flex items-center gap-1">
                                                <Calendar className="h-3.5 w-3.5 text-[#FDE68A]" /> Tgl Lahir
                                            </span>
                                            <span className="font-medium text-white">
                                                : {identitas?.TGL_LAHIR || '-'} ({identitas?.UMUR || '-'})
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[#CCFBF1]/85 w-20 shrink-0 flex items-center gap-1">
                                                <ShieldCheck className="h-3.5 w-3.5 text-[#FDE68A]" /> Penjamin
                                            </span>
                                            <span className="font-medium text-white truncate">
                                                : {identitas?.asuransi || '-'} ({identitas?.ASURANSI_POLIS || '-'})
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[#CCFBF1]/85 w-20 shrink-0 flex items-center gap-1">
                                                <AlertCircle className="h-3.5 w-3.5 text-[#FCA5A5]" /> Alergi
                                            </span>
                                            <div className="flex items-center gap-1.5 min-w-0">
                                                <span
                                                    className={`font-medium truncate max-w-[220px] ${
                                                        identitas?.ALERGI
                                                            ? 'text-[#FECACA] font-semibold'
                                                            : 'text-[#CCFBF1]/85'
                                                    }`}
                                                    title={identitas?.ALERGI || 'Tidak ada catatan alergi'}
                                                >
                                                    :{' '}
                                                    {identitas?.ALERGI
                                                        ? identitas.ALERGI.split('\n')[0]
                                                        : 'Tidak ada alergi'}
                                                </span>
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    variant="outline"
                                                    className="h-5 px-1.5 text-[10px] bg-[#DC2626] border-[#FCA5A5]/70 text-white hover:bg-[#B91C1C]"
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

                            {/* TENGAH: STATUS PILLS */}
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-white/15 text-white border border-white/30">
                                    <Activity className="h-3.5 w-3.5 text-[#CCFBF1]" />
                                    {Rawat === 'RI' ? 'Rawat Inap' : 'Rawat Jalan'}
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#CCFBF1] text-[#0F766E] border border-[#CCFBF1]">
                                    <ShieldCheck className="h-3.5 w-3.5" />
                                    {identitas?.asuransi || 'Umum'}
                                </span>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-[#C59B27] text-white border border-[#FDE68A]/60 shadow-xs">
                                    <Building2 className="h-3.5 w-3.5 text-[#FEF3C7]" />
                                    {Rawat === 'RI' ? `Kamar ${posisi?.KAMAR_ID || '-'}` : posisi?.POLI || 'Poliklinik'}
                                </span>
                            </div>

                            {/* KANAN: METADATA KUNJUNGAN */}
                            <div className="bg-black/25 backdrop-blur-xs border border-white/20 rounded-xl px-3.5 py-2 text-xs space-y-0.5 shrink-0 min-w-[260px]">
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-[#CCFBF1]/80">No. Kunjungan</span>
                                    <span className="font-semibold text-white">: {TrxID || '-'}</span>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-[#CCFBF1]/80">Tanggal</span>
                                    <span className="font-medium text-white">: {TGLP || '-'}</span>
                                </div>
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-[#CCFBF1]/80">{Rawat === 'RI' ? 'DPJP' : 'Dokter'}</span>
                                    <span className="font-semibold text-[#FEF3C7] truncate max-w-[165px]">
                                        : {Rawat === 'RI' ? posisi?.DPJP || '-' : posisi?.DOKTER || NM_DOKTER || '-'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-4 pt-0.5">
                                    <span className="text-[#CCFBF1]/80">Status</span>
                                    <Badge
                                        variant="secondary"
                                        className={`text-[10px] font-semibold px-2 py-0 ${
                                            ONPROSES
                                                ? 'bg-[#16A34A] text-white hover:bg-[#16A34A]'
                                                : 'bg-[#CCFBF1] text-[#0F766E] hover:bg-[#CCFBF1]'
                                        }`}
                                    >
                                        {ONPROSES
                                            ? 'Dalam Pelayanan'
                                            : Rawat === 'RI'
                                              ? `Kamar ${posisi?.KAMAR_ID || '-'}`
                                              : `Antrian ${posisi?.ANTRIAN || '-'}`}
                                    </Badge>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* NAVIGATION TABS */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#9FB3AE]">
                    <div className="flex items-center gap-1 overflow-x-auto">
                        <button
                            type="button"
                            onClick={() => updateState({ activeMainTab: 'ringkasan' })}
                            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap rounded-t-md ${
                                activeMainTab === 'ringkasan'
                                    ? 'border-[#0F766E] text-[#0F766E] bg-[#F9FBFA]'
                                    : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F9FBFA]/50'
                            }`}
                        >
                            <ClipboardList className="h-4 w-4" />
                            Ringkasan Klinis
                        </button>
                        <button
                            type="button"
                            onClick={() => updateState({ activeMainTab: 'penunjang' })}
                            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap rounded-t-md ${
                                activeMainTab === 'penunjang'
                                    ? 'border-[#0F766E] text-[#0F766E] bg-[#F9FBFA]'
                                    : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F9FBFA]/50'
                            }`}
                        >
                            <FileSpreadsheet className="h-4 w-4" />
                            Laboratorium &amp; Radiologi
                            {(klinis?.lab?.length || 0) + (klinis?.rad?.length || 0) > 0 && (
                                <Badge className="h-4 px-1.5 text-[10px] bg-[#CCFBF1] text-[#0F766E] hover:bg-[#CCFBF1]">
                                    {(klinis?.lab?.length || 0) + (klinis?.rad?.length || 0)}
                                </Badge>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={() => updateState({ activeMainTab: 'riwayat' })}
                            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap rounded-t-md ${
                                activeMainTab === 'riwayat'
                                    ? 'border-[#0F766E] text-[#0F766E] bg-[#F9FBFA]'
                                    : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F9FBFA]/50'
                            }`}
                        >
                            <History className="h-4 w-4" />
                            Riwayat Kunjungan
                            <Badge variant="secondary" className="h-4 px-1.5 text-[10px] bg-[#CCFBF1] text-[#0F766E]">
                                {riwayatList.length}
                            </Badge>
                        </button>

                        <span className="h-4 w-px bg-[#9FB3AE]/70 mx-1 shrink-0" />

                        <button
                            type="button"
                            onClick={() => updateState({ activeMainTab: 'filescan' })}
                            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap rounded-t-md ${
                                activeMainTab === 'filescan'
                                    ? 'border-[#0F766E] text-[#0F766E] bg-[#F9FBFA]'
                                    : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F9FBFA]/50'
                            }`}
                        >
                            <FileText className="h-4 w-4" />
                            File Scan
                        </button>
                        <button
                            type="button"
                            onClick={() => updateState({ activeMainTab: 'cppt' })}
                            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap rounded-t-md ${
                                activeMainTab === 'cppt'
                                    ? 'border-[#0F766E] text-[#0F766E] bg-[#F9FBFA]'
                                    : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F9FBFA]/50'
                            }`}
                        >
                            <ClipboardList className="h-4 w-4" />
                            CPPT
                        </button>
                        <button
                            type="button"
                            onClick={() => updateState({ activeMainTab: 'icare' })}
                            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap rounded-t-md ${
                                activeMainTab === 'icare'
                                    ? 'border-[#0F766E] text-[#0F766E] bg-[#F9FBFA]'
                                    : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F9FBFA]/50'
                            }`}
                        >
                            <ExternalLink className="h-4 w-4" />
                            i-Care BPJS
                        </button>
                        <button
                            type="button"
                            disabled={!TrxID}
                            onClick={() => handleOpenEntryTab(false)}
                            className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap rounded-t-md ${
                                activeMainTab === 'entry'
                                    ? 'border-[#0F766E] text-[#0F766E] bg-[#F9FBFA]'
                                    : 'border-transparent text-[#0F766E] hover:bg-[#CCFBF1]/40'
                            }`}
                        >
                            <Plus className="h-4 w-4" />
                            {ONPROSES ? 'Entry Pemeriksaan' : 'Edit Pemeriksaan'}
                        </button>
                    </div>

                    {pemeriksaanTerakhir && (
                        <button
                            type="button"
                            onClick={() => {
                                updateState({
                                    trxId: pemeriksaanTerakhir.TrxID,
                                    rawat: pemeriksaanTerakhir.Rawat,
                                    tanggal: pemeriksaanTerakhir.DateTime,
                                    activeMainTab: 'ringkasan',
                                })
                            }}
                            className="text-[11px] text-[#475569] hover:text-[#0F766E] flex items-center gap-1.5 py-1 px-2.5 rounded-md bg-[#F9FBFA] hover:bg-[#CCFBF1]/50 border border-[#9FB3AE] transition-colors"
                        >
                            <span>Kunjungan Terakhir:</span>
                            <span className="font-semibold text-[#0F172A]">
                                {pemeriksaanTerakhir.TEMPAT} ({pemeriksaanTerakhir.DateTime})
                            </span>
                        </button>
                    )}
                </div>
            </div>

            {/* SCROLLABLE / FLEX TAB CONTENT AREA */}
            <div className="flex-1 min-h-0 w-full px-4 lg:px-5 pt-2.5 pb-3 flex flex-col overflow-hidden">
                {/* TAB 1: RINGKASAN KLINIS */}
                {activeMainTab === 'ringkasan' && (
                    <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 overflow-y-auto lg:overflow-hidden pr-0.5 lg:pr-0">
                        {/* KOLOM KIRI */}
                        <div className="lg:col-span-7 flex flex-col gap-3 lg:min-h-0">
                            <Card className="lg:flex-[1.3] lg:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                                <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <div className="h-7 w-7 rounded-lg bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
                                            <Stethoscope className="h-4 w-4" />
                                        </div>
                                        <CardTitle className="text-sm font-bold text-[#0F172A]">
                                            Pemeriksaan &amp; SOAP
                                        </CardTitle>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            className="h-7 text-[11px] bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E] hover:bg-[#CCFBF1]"
                                            onClick={() => handleCopyMode('subjektif')}
                                        >
                                            <Copy className="h-3 w-3 mr-1" /> Subjektif
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            className="h-7 text-[11px] bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E] hover:bg-[#CCFBF1]"
                                            onClick={() => handleCopyMode('fisik')}
                                        >
                                            <Copy className="h-3 w-3 mr-1" /> Objektif
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="ghost"
                                            className="h-7 w-7 p-0 text-[#475569] hover:text-[#0F766E] hover:bg-[#CCFBF1]/50"
                                            title="Perbesar Teks"
                                            onClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: 'PEMERIKSAAN',
                                                        text: formatPemeriksaanText(),
                                                    },
                                                })
                                            }
                                        >
                                            <Maximize2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="flex-1 min-h-0 p-3 flex flex-col">
                                    <div className="flex-1 min-h-0 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                        {formatPemeriksaanText()}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="lg:flex-1 lg:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                                <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <div className="h-7 w-7 rounded-lg bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
                                            <Activity className="h-4 w-4" />
                                        </div>
                                        <CardTitle className="text-sm font-bold text-[#0F172A]">
                                            Tindakan Medis
                                        </CardTitle>
                                    </div>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant="ghost"
                                        className="h-7 w-7 p-0 text-[#475569] hover:text-[#0F766E] hover:bg-[#CCFBF1]/50"
                                        onClick={() =>
                                            updateState({
                                                frBesar: {
                                                    title: 'TINDAKAN',
                                                    text: formatTindakanText(),
                                                },
                                            })
                                        }
                                    >
                                        <Maximize2 className="h-3.5 w-3.5" />
                                    </Button>
                                </CardHeader>
                                <CardContent className="flex-1 min-h-0 p-3 flex flex-col">
                                    <div className="flex-1 min-h-0 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                        {formatTindakanText()}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="lg:flex-1 lg:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                                <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <div className="h-7 w-7 rounded-lg bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
                                            <Pill className="h-4 w-4" />
                                        </div>
                                        <CardTitle className="text-sm font-bold text-[#0F172A]">e-Resep</CardTitle>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        {TRX_ID !== '' && (
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant="outline"
                                                disabled={!klinis?.hasResep}
                                                className="h-7 text-[11px] bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E] hover:bg-[#CCFBF1]"
                                                onClick={() => handleOpenEntryTab(true)}
                                            >
                                                <Copy className="h-3 w-3 mr-1" /> Gunakan Resep
                                            </Button>
                                        )}
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="ghost"
                                            className="h-7 w-7 p-0 text-[#475569] hover:text-[#0F766E] hover:bg-[#CCFBF1]/50"
                                            onClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: 'RESEP YANG DIBERIKAN',
                                                        text: klinis?.resep || '',
                                                    },
                                                })
                                            }
                                        >
                                            <Maximize2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="flex-1 min-h-0 p-3 flex flex-col">
                                    <div className="flex-1 min-h-0 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                        {klinis?.resep || 'Tidak ada resep obat pada kunjungan ini.'}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* KOLOM KANAN */}
                        <div className="lg:col-span-5 flex flex-col gap-3 lg:min-h-0">
                            <Card className="lg:flex-1 lg:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                                <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <div className="h-7 w-7 rounded-lg bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
                                            <FileSpreadsheet className="h-4 w-4" />
                                        </div>
                                        <CardTitle className="text-sm font-bold text-[#0F172A]">Diagnosis</CardTitle>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <ButtonGroup>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={diagnosisTab === 'dokter' ? 'secondary' : 'ghost'}
                                                className={`h-7 text-[11px] px-2 ${
                                                    diagnosisTab === 'dokter'
                                                        ? 'bg-[#CCFBF1] text-[#0F766E] hover:bg-[#CCFBF1]'
                                                        : 'text-[#475569]'
                                                }`}
                                                onClick={() => updateState({ diagnosisTab: 'dokter' })}
                                            >
                                                Dokter
                                            </Button>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={diagnosisTab === 'coding' ? 'secondary' : 'ghost'}
                                                className={`h-7 text-[11px] px-2 ${
                                                    diagnosisTab === 'coding'
                                                        ? 'bg-[#CCFBF1] text-[#0F766E] hover:bg-[#CCFBF1]'
                                                        : 'text-[#475569]'
                                                }`}
                                                onClick={() => updateState({ diagnosisTab: 'coding' })}
                                            >
                                                Coding
                                            </Button>
                                        </ButtonGroup>
                                        {TRX_ID !== '' && sDrPemeriksa === DR_ID && (
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant="outline"
                                                className="h-7 text-[11px] px-2 bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E] hover:bg-[#CCFBF1]"
                                                onClick={() => handleCopyMode('diagnosa')}
                                            >
                                                Salin
                                            </Button>
                                        )}
                                    </div>
                                </CardHeader>
                                <CardContent className="flex-1 min-h-0 p-3 overflow-y-auto">
                                    {activeDiagnosaList.length > 0 ? (
                                        <div className="space-y-1.5">
                                            {activeDiagnosaList.map((d: string, i: number) => (
                                                <div
                                                    key={i}
                                                    className="flex items-start gap-2.5 p-2 rounded-lg bg-[#F0F5F4] border border-[#DCE6E3] text-[13px]"
                                                >
                                                    <span className="px-2 py-0.5 rounded bg-[#CCFBF1] text-[#0F766E] font-semibold text-xs shrink-0">
                                                        #{i + 1}
                                                    </span>
                                                    <span className="text-[#0F172A] font-medium leading-snug">{d}</span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-[13px] text-[#475569] italic">
                                            Tidak ada diagnosa atau dokter belum mengisi.
                                        </p>
                                    )}
                                </CardContent>
                            </Card>

                            <Card className="lg:flex-1 lg:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                                <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <div className="h-7 w-7 rounded-lg bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center">
                                            <ClipboardList className="h-4 w-4" />
                                        </div>
                                        <CardTitle className="text-sm font-bold text-[#0F172A]">
                                            Prosedur (ICD 9)
                                        </CardTitle>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <ButtonGroup>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={procedureTab === 'dokter' ? 'secondary' : 'ghost'}
                                                className={`h-7 text-[11px] px-2 ${
                                                    procedureTab === 'dokter'
                                                        ? 'bg-[#CCFBF1] text-[#0F766E] hover:bg-[#CCFBF1]'
                                                        : 'text-[#475569]'
                                                }`}
                                                onClick={() => updateState({ procedureTab: 'dokter' })}
                                            >
                                                Dokter
                                            </Button>
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant={procedureTab === 'coding' ? 'secondary' : 'ghost'}
                                                className={`h-7 text-[11px] px-2 ${
                                                    procedureTab === 'coding'
                                                        ? 'bg-[#CCFBF1] text-[#0F766E] hover:bg-[#CCFBF1]'
                                                        : 'text-[#475569]'
                                                }`}
                                                onClick={() => updateState({ procedureTab: 'coding' })}
                                            >
                                                Coding
                                            </Button>
                                        </ButtonGroup>
                                        {TRX_ID !== '' && sDrPemeriksa === DR_ID && (
                                            <Button
                                                type="button"
                                                size="xs"
                                                variant="outline"
                                                disabled={!klinis?.prosedurDokter?.length}
                                                className="h-7 text-[11px] px-2 bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E] hover:bg-[#CCFBF1]"
                                                onClick={() => handleCopyMode('procedure')}
                                            >
                                                Salin
                                            </Button>
                                        )}
                                    </div>
                                </CardHeader>
                                <CardContent className="flex-1 min-h-0 p-3 overflow-y-auto">
                                    {activeProsedurList.length > 0 ? (
                                        <div className="space-y-1.5">
                                            {activeProsedurList.map((p: any, i: number) => (
                                                <div
                                                    key={i}
                                                    className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#F0F5F4] border border-[#DCE6E3] text-[13px]"
                                                >
                                                    <span className="text-[#0F172A] font-medium">{p.NAMA}</span>
                                                    {p.ICD9 && (
                                                        <Badge
                                                            variant="outline"
                                                            className="text-xs font-semibold bg-[#F9FBFA] border-[#0F766E]/30 text-[#0F766E]"
                                                        >
                                                            {p.ICD9}
                                                        </Badge>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="text-[13px] text-[#475569] italic">Tidak ada data prosedur.</p>
                                    )}
                                </CardContent>
                            </Card>

                            <Card className="lg:flex-1 lg:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                                <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <div className="h-7 w-7 rounded-lg bg-[#D97706]/15 text-[#B45309] flex items-center justify-center">
                                            <AlertCircle className="h-4 w-4" />
                                        </div>
                                        <CardTitle className="text-sm font-bold text-[#0F172A]">
                                            Catatan Penting &amp; Alergi
                                        </CardTitle>
                                    </div>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant="outline"
                                        className="h-7 text-[11px] bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E] hover:bg-[#CCFBF1]"
                                        onClick={() => {
                                            updateState({
                                                inputCatatan: catatanPasien,
                                                modalCatatan: true,
                                            })
                                        }}
                                    >
                                        Edit Catatan
                                    </Button>
                                </CardHeader>
                                <CardContent className="flex-1 min-h-0 p-3 space-y-2 text-[13px] leading-relaxed overflow-y-auto">
                                    {identitas?.ALERGI && (
                                        <div className="p-2.5 rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/25 text-[#991B1B] whitespace-pre-line">
                                            <p className="font-semibold text-[11px] uppercase tracking-wider text-[#B91C1C] mb-0.5">
                                                Riwayat Alergi Pasien
                                            </p>
                                            {identitas.ALERGI}
                                        </div>
                                    )}
                                    <div className="p-2.5 rounded-lg bg-[#D97706]/10 border border-[#D97706]/25 text-[#0F172A] whitespace-pre-wrap">
                                        {catatanPasien || 'Tidak ada catatan khusus dari dokter.'}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="shrink-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 overflow-hidden">
                                <CardHeader className="px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                                    <CardTitle className="text-sm font-bold text-[#0F172A]">
                                        Informasi Tarif &amp; Berkas
                                    </CardTitle>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant="outline"
                                        className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#1E293B] hover:bg-[#CCFBF1]/60 hover:text-[#0F766E]"
                                        onClick={() =>
                                            updateState({
                                                frBesar: {
                                                    title: `RINCIAN BILLING / TARIF (${TrxID})`,
                                                    text: `1. Jasa Konsultasi Spesialis : Rp 150.000\n2. Pemeriksaan EKG 12 Lead   : Rp 110.000\n3. Laboratorium Darah & GDS : Rp 125.000\n4. Farmasi & Obat Oral      : Rp 100.000\n----------------------------------------\nTotal Tarif RS              : Rp ${Number(tRS).toLocaleString('id-ID')}\nPaket Klaim InaCBG          : Rp ${Number(tCB).toLocaleString('id-ID')}`,
                                                },
                                            })
                                        }
                                    >
                                        Rincian Tarif
                                    </Button>
                                </CardHeader>
                                <CardContent className="p-3 space-y-2.5">
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="p-2 rounded-lg bg-[#F0F5F4] border border-[#DCE6E3]">
                                            <p className="text-[11px] text-[#475569]">Tarif Rumah Sakit</p>
                                            <p className="text-sm font-bold text-[#0F172A]">
                                                Rp {Number(tRS).toLocaleString('id-ID')}
                                            </p>
                                        </div>
                                        <div className={`p-2 rounded-lg border ${cbgBadgeClass}`}>
                                            <p className="text-[11px] opacity-85">Tarif InaCBG&apos;s</p>
                                            <p className="text-sm font-bold">
                                                Rp {Number(tCB).toLocaleString('id-ID')}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-1.5">
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            className="h-7 text-xs justify-start border-[#DCE6E3] bg-[#F0F5F4] text-[#1E293B] hover:bg-[#CCFBF1]/60 hover:text-[#0F766E]"
                                            onClick={() => updateState({ activeMainTab: 'penunjang' })}
                                        >
                                            Riwayat Penunjang
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            className="h-7 text-xs justify-start border-[#DCE6E3] bg-[#F0F5F4] text-[#1E293B] hover:bg-[#CCFBF1]/60 hover:text-[#0F766E]"
                                            onClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: 'HASIL MEDICAL CHECK UP (MCU)',
                                                        text: 'Paket MCU Eksekutif - 10 Jan 2026\nStatus Fisik: Fit to Work\nBMI: 23.4 kg/m2 (Normal)\nKolesterol Total: 188 mg/dL\nAsam Urat: 5.9 mg/dL',
                                                    },
                                                })
                                            }
                                        >
                                            Hasil MCU
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            disabled={!klinis?.hasOperasi}
                                            className="h-7 text-xs justify-start border-[#DCE6E3] bg-[#F0F5F4] text-[#1E293B] hover:bg-[#CCFBF1]/60 hover:text-[#0F766E]"
                                            onClick={() =>
                                                updateState({
                                                    frBesar: {
                                                        title: 'LAPORAN TINDAKAN OPERASI',
                                                        text: 'Tindakan: Appendectomy Laparoscopic (Riwayat 2024)\nOperator: dr. Budi Santoso, Sp.B\nAnestesi: General Anesthesia\nKondisi Pasca OP: Baik, tanpa komplikasi.',
                                                    },
                                                })
                                            }
                                        >
                                            Laporan Operasi
                                        </Button>
                                        <Button
                                            type="button"
                                            size="xs"
                                            variant="outline"
                                            className="h-7 text-xs justify-start border-[#DCE6E3] bg-[#F0F5F4] text-[#1E293B] hover:bg-[#CCFBF1]/60 hover:text-[#0F766E]"
                                            onClick={handleCommand19JadwalOp}
                                        >
                                            Jadwal Operasi
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                )}

                {/* TAB 2: LABORATORIUM, RADIOLOGI & PENUNJANG LAIN */}
                {activeMainTab === 'penunjang' && (
                    <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-3 gap-3 overflow-y-auto lg:overflow-hidden pr-0.5 lg:pr-0">
                        <Card className="lg:h-full lg:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                            <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                                <CardTitle className="text-sm font-bold text-[#0F172A]">Laboratorium</CardTitle>
                                <Button
                                    type="button"
                                    size="xs"
                                    variant="outline"
                                    className="h-7 text-xs border-[#DCE6E3] bg-[#F0F5F4] text-[#1E293B] hover:bg-[#CCFBF1]/60 hover:text-[#0F766E]"
                                    onClick={() =>
                                        updateState({
                                            frBesar: {
                                                title: 'CETAK HASIL LABORATORIUM',
                                                text: formatLabText(),
                                            },
                                        })
                                    }
                                >
                                    <Printer className="h-3.5 w-3.5 mr-1 text-[#0F766E]" /> Cetak
                                </Button>
                            </CardHeader>
                            <CardContent className="flex-1 min-h-0 p-3 flex flex-col">
                                <div className="flex-1 min-h-0 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                    {formatLabText()}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="lg:h-full lg:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                            <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                                <CardTitle className="text-sm font-bold text-[#0F172A]">Radiologi</CardTitle>
                                <div className="flex items-center gap-1.5">
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant="outline"
                                        className="h-7 text-xs bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E] hover:bg-[#CCFBF1]"
                                        onClick={() =>
                                            updateState({
                                                frBesar: {
                                                    title: 'HASIL RADIOLOGI & CITRA PACS',
                                                    text: formatRadText(),
                                                    showRadGrid: true,
                                                },
                                            })
                                        }
                                    >
                                        Lihat PACS
                                    </Button>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant="outline"
                                        className="h-7 text-xs border-[#DCE6E3] bg-[#F0F5F4] text-[#1E293B] hover:bg-[#CCFBF1]/60 hover:text-[#0F766E]"
                                        onClick={() =>
                                            updateState({
                                                frBesar: {
                                                    title: 'CETAK HASIL RADIOLOGI',
                                                    text: formatRadText(),
                                                },
                                            })
                                        }
                                    >
                                        <Printer className="h-3.5 w-3.5 mr-1 text-[#0F766E]" /> Cetak
                                    </Button>
                                </div>
                            </CardHeader>
                            <CardContent className="flex-1 min-h-0 p-3 flex flex-col">
                                <div className="flex-1 min-h-0 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                    {formatRadText()}
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="lg:h-full lg:min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                            <CardHeader className="shrink-0 px-4 py-2 border-b border-[#DCE6E3] bg-[#EEF4F2]">
                                <CardTitle className="text-sm font-bold text-[#0F172A]">Penunjang Lain</CardTitle>
                            </CardHeader>
                            <CardContent className="flex-1 min-h-0 p-3 flex flex-col">
                                <div className="flex-1 min-h-0 text-[13px] font-sans text-[#0F172A] leading-relaxed whitespace-pre-wrap bg-[#F0F5F4] rounded-lg p-3 border border-[#DCE6E3] overflow-y-auto">
                                    {formatPenunjangText()}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* TAB 3: RIWAYAT KUNJUNGAN */}
                {activeMainTab === 'riwayat' && (
                    <Card className="flex-1 min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                        <CardHeader className="shrink-0 px-4 py-2.5 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <CardTitle className="text-sm font-bold text-[#0F172A]">
                                    Riwayat Kunjungan &amp; Pemeriksaan Pasien
                                </CardTitle>
                                <p className="text-xs text-[#475569] mt-0.5">
                                    Klik salah satu baris kunjungan untuk memuat detail rekam medisnya.
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    className="h-8 text-xs border-[#DCE6E3] bg-[#F0F5F4] text-[#1E293B] hover:bg-[#CCFBF1]/60 hover:text-[#0F766E]"
                                    onClick={() => {
                                        updateState({ justMyDoctor: false })
                                        loadRiwayat(false)
                                    }}
                                >
                                    Tampilkan Semua Dokter
                                </Button>
                                <label className="flex items-center gap-2 text-xs text-[#475569] bg-[#F0F5F4] px-3 py-1.5 rounded-lg border border-[#DCE6E3] cursor-pointer">
                                    <Checkbox
                                        checked={justMyDoctor}
                                        onCheckedChange={(val) => {
                                            const checked = Boolean(val)
                                            updateState({ justMyDoctor: checked })
                                            loadRiwayat(checked)
                                        }}
                                    />
                                    <span>Hanya Dokter Saya</span>
                                </label>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 min-h-0 p-0 overflow-auto">
                            <Table>
                                <TableHeader className="bg-[#F0F5F4] sticky top-0 z-10">
                                    <TableRow className="border-[#DCE6E3]">
                                        <TableHead className="text-xs font-semibold text-[#0F172A]">
                                            No. Transaksi
                                        </TableHead>
                                        <TableHead className="text-xs font-semibold text-[#0F172A]">Tanggal</TableHead>
                                        <TableHead className="text-xs font-semibold text-[#0F172A] text-center">
                                            Jenis
                                        </TableHead>
                                        <TableHead className="text-xs font-semibold text-[#0F172A]">
                                            Unit / Poli
                                        </TableHead>
                                        <TableHead className="text-xs font-semibold text-[#0F172A]">
                                            Dokter Pemeriksa
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {riwayatList.map((row) => {
                                        const isSelected = row.TRX_ID === TrxID
                                        const isUGD = row.TEMPAT === 'UGD'
                                        const isSameDr = row.DOKTER === NM_DOKTER || row.DR_ID === DR_ID

                                        return (
                                            <TableRow
                                                key={row.TRX_ID}
                                                onClick={() => handleRowClick(row)}
                                                className={`cursor-pointer transition-colors border-[#DCE6E3] ${
                                                    isSelected ? 'bg-[#CCFBF1]/55 font-semibold' : 'hover:bg-[#F0F5F4]'
                                                }`}
                                            >
                                                <TableCell className="text-xs font-medium text-[#0F172A]">
                                                    {row.TRX_ID}
                                                </TableCell>
                                                <TableCell className="text-xs whitespace-nowrap text-[#0F172A]">
                                                    {row.TANGGAL}
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Badge
                                                        variant={isUGD ? 'destructive' : 'secondary'}
                                                        className={`text-[10px] ${
                                                            isUGD
                                                                ? 'bg-[#DC2626] text-white'
                                                                : 'bg-[#CCFBF1] text-[#0F766E]'
                                                        }`}
                                                    >
                                                        {row.RAWAT}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-xs text-[#0F172A]">
                                                    {row.TEMPAT}
                                                    {row.KONSUL ? ' (KONSUL)' : ''}
                                                </TableCell>
                                                <TableCell
                                                    className={`text-xs ${
                                                        isSameDr ? 'text-[#0F766E] font-medium' : 'text-[#475569]'
                                                    }`}
                                                >
                                                    {row.DOKTER}
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )}

                {/* TAB 4: FILE SCAN REKAM MEDIS */}
                {activeMainTab === 'filescan' && (
                    <Card className="flex-1 min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                        <CardHeader className="shrink-0 px-4 py-2.5 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                            <div>
                                <CardTitle className="text-sm font-bold text-[#0F172A]">
                                    Berkas Scan Rekam Medis ({identitas?.NO_RM})
                                </CardTitle>
                                <p className="text-xs text-[#475569] mt-0.5">
                                    Arsip dokumen fisik digitalisasi pasien.
                                </p>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 min-h-0 p-4 overflow-y-auto grid grid-cols-1 md:grid-cols-3 gap-3">
                            {[
                                {
                                    judul: 'Lembar Persetujuan Umum (General Consent)',
                                    tgl: '26 Nov 2026',
                                    unit: 'Pendaftaran Rawat Jalan',
                                    ket: 'Ditandatangani pasien saat registrasi kunjungan pertama.',
                                },
                                {
                                    judul: 'Surat Rujukan FKTP / Puskesmas',
                                    tgl: '26 Nov 2026',
                                    unit: 'Poli Penyakit Dalam',
                                    ket: 'Rujukan aktif BPJS Kesehatan berlaku hingga 24 Feb 2027.',
                                },
                                {
                                    judul: 'Hasil Pemeriksaan Laboratorium Luar',
                                    tgl: '18 Nov 2026',
                                    unit: 'Lab Klinik Mitra',
                                    ket: 'Lampiran hasil profil lipid dan fungsi hati.',
                                },
                            ].map((doc, idx) => (
                                <div
                                    key={idx}
                                    className="p-3.5 rounded-lg bg-[#F0F5F4] border border-[#DCE6E3] flex flex-col justify-between gap-3"
                                >
                                    <div className="space-y-1">
                                        <p className="text-xs font-semibold text-[#0F766E]">{doc.tgl}</p>
                                        <h3 className="text-sm font-bold text-[#0F172A]">{doc.judul}</h3>
                                        <p className="text-xs text-[#475569]">{doc.unit}</p>
                                        <p className="text-[13px] text-[#1E293B] pt-1 leading-relaxed">{doc.ket}</p>
                                    </div>
                                    <Button
                                        type="button"
                                        size="xs"
                                        variant="outline"
                                        className="w-fit h-7 text-xs border-[#DCE6E3] bg-[#F9FBFA] text-[#0F766E] hover:bg-[#CCFBF1]/60"
                                        onClick={() =>
                                            updateState({
                                                frBesar: {
                                                    title: doc.judul,
                                                    text: `Dokumen: ${doc.judul}\nTanggal Upload: ${doc.tgl}\nUnit: ${doc.unit}\n\nKeterangan:\n${doc.ket}`,
                                                },
                                            })
                                        }
                                    >
                                        Pratinjau Dokumen
                                    </Button>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}

                {/* TAB 5: CPPT */}
                {activeMainTab === 'cppt' && (
                    <Card className="flex-1 min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                        <CardHeader className="shrink-0 px-4 py-2.5 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                            <div>
                                <CardTitle className="text-sm font-bold text-[#0F172A]">
                                    Catatan Perkembangan Pasien Terintegrasi (CPPT)
                                </CardTitle>
                                <p className="text-xs text-[#475569] mt-0.5">
                                    Catatan kolaborasi dokter, perawat, dan tenaga kesehatan lainnya ({TrxID}).
                                </p>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 min-h-0 p-4 overflow-y-auto space-y-3">
                            {[
                                {
                                    waktu: '26 Nov 2026 09:55',
                                    profesi: 'Dokter Spesialis Penyakit Dalam',
                                    petugas: 'dr. Sari Putri, Sp.PD',
                                    isi: 'S: Mual dan perih epigastrium setelah makan pedas.\nO: Nyeri tekan epigastrium (+), bising usus normal.\nA: Dispepsia Fungsional.\nP: Omeprazole 2x20mg a.c., Sucralfate 3x1 Cth a.c., edukasi diet lambung.',
                                },
                                {
                                    waktu: '26 Nov 2026 09:45',
                                    profesi: 'Perawat Poliklinik',
                                    petugas: 'Ns. Rina Marlina, S.Kep',
                                    isi: 'S: Nyeri ulu hati skala 4, pasien tampak meringis ringan.\nO: TD 125/80 mmHg, Nadi 84 x/mnt, Suhu 36,7 °C, RR 18 x/mnt.\nA: Nyeri akut berhubungan dengan iritasi mukosa lambung.\nP: Observasi tanda vital, fasilitasi konsultasi DPJP.',
                                },
                            ].map((item, idx) => (
                                <div
                                    key={idx}
                                    className="p-3.5 rounded-lg bg-[#F0F5F4] border border-[#DCE6E3] space-y-1.5"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DCE6E3] pb-1.5">
                                        <div className="flex items-center gap-2">
                                            <Badge className="bg-[#CCFBF1] text-[#0F766E] hover:bg-[#CCFBF1] text-[11px]">
                                                {item.profesi}
                                            </Badge>
                                            <span className="text-xs font-bold text-[#0F172A]">{item.petugas}</span>
                                        </div>
                                        <span className="text-xs text-[#475569]">{item.waktu}</span>
                                    </div>
                                    <p className="text-[13px] text-[#0F172A] leading-relaxed whitespace-pre-wrap">
                                        {item.isi}
                                    </p>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                )}

                {/* TAB 6: i-CARE BPJS */}
                {activeMainTab === 'icare' && (
                    <Card className="flex-1 min-h-0 border-[#9FB3AE] shadow-sm bg-[#F9FBFA] py-0 gap-0 flex flex-col overflow-hidden">
                        <CardHeader className="shrink-0 px-4 py-2.5 border-b border-[#DCE6E3] bg-[#EEF4F2] flex flex-row items-center justify-between gap-2">
                            <div>
                                <CardTitle className="text-sm font-bold text-[#0F172A]">
                                    Riwayat Pelayanan BPJS Kesehatan (i-Care JKN)
                                </CardTitle>
                                <p className="text-xs text-[#475569] mt-0.5">
                                    No. Kartu Peserta: {identitas?.ASURANSI_POLIS || '-'}
                                </p>
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 min-h-0 p-4 overflow-y-auto space-y-3">
                            <div className="p-3.5 rounded-lg bg-[#F0F5F4] border border-[#DCE6E3] text-[13px] leading-relaxed space-y-1">
                                <p className="font-bold text-[#0F766E]">Status Kepesertaan JKN: AKTIF (Kelas 1)</p>
                                <p className="text-[#0F172A]">Faskes Tingkat Pertama: Puskesmas Mlati II</p>
                                <p className="text-[#0F172A]">
                                    Riwayat Rujukan Aktif: 0123R0011126V004821 (Poli Penyakit Dalam)
                                </p>
                            </div>
                            <div className="p-3.5 rounded-lg bg-[#F0F5F4] border border-[#DCE6E3] text-[13px] leading-relaxed space-y-1">
                                <p className="font-bold text-[#0F172A]">
                                    Riwayat Kunjungan Lintas Faskes (3 Bulan Terakhir)
                                </p>
                                <p className="text-[#475569]">
                                    • 12 Okt 2026 — RSUD Sleman (Poli Penyakit Dalam) — Diagnosa: I10
                                </p>
                                <p className="text-[#475569]">
                                    • 28 Sep 2026 — Puskesmas Mlati II (Poli Umum) — Diagnosa: K30
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* TAB 7: ENTRY / EDIT PEMERIKSAAN (FORM TAMBAH REKAM MEDIS 4 KOLOM) */}
                {activeMainTab === 'entry' && (
                    <form
                        onSubmit={handleSimpanEntryForm}
                        className="flex-1 min-h-0 grid grid-cols-1 gap-3 overflow-y-auto lg:grid-cols-[340px_1fr] xl:overflow-hidden select-none"
                    >
                        {/* ========================================================= */}
                        {/* KIRI: IDENTITAS RINGKAS & TABEL DAFTAR BAGIAN FORM        */}
                        {/* ========================================================= */}
                        <div className="flex flex-col gap-2 min-h-0">
                            <Card className={`${entryCardBaseClass} shrink-0`}>
                                <CardHeader className={entryCardHeaderClass}>
                                    <div className="flex items-center gap-2">
                                        <span className="rounded bg-[#CCFBF1] px-1.5 py-0.5 text-[10px] font-bold text-[#0F766E]">
                                            {identitas?.NO_RM || pasienId}
                                        </span>
                                        <CardTitle className="text-xs font-bold text-[#0F172A] truncate uppercase">
                                            {identitas?.NAME || 'Pasien'}
                                        </CardTitle>
                                    </div>
                                    <Badge
                                        variant="outline"
                                        className="h-5 px-1.5 text-[10px] font-semibold border-[#0F766E]/30 bg-[#CCFBF1]/60 text-[#0F766E]"
                                    >
                                        {Rawat === 'RI' ? 'RAWAT INAP' : 'RAWAT JALAN'}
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

                            {/* Tabel Navigasi Section */}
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
                                            {[
                                                {
                                                    id: 'anamnesa',
                                                    title: 'Anamnesa & Fisik',
                                                    summary: Object.values(subjektifValues).some(Boolean)
                                                        ? 'Terisi'
                                                        : 'Kosong',
                                                    hasData:
                                                        Object.values(subjektifValues).some(Boolean) ||
                                                        Object.values(objektifValues).some(Boolean),
                                                },
                                                {
                                                    id: 'vital',
                                                    title: 'Vital Sign',
                                                    summary: `${Object.values(vitalValues).filter(Boolean).length} parameter`,
                                                    hasData: Object.values(vitalValues).some(Boolean),
                                                },
                                                {
                                                    id: 'masalah',
                                                    title: 'Permasalahan Medis',
                                                    summary: `${daftarMasalah.length} item`,
                                                    hasData: daftarMasalah.length > 0 || Boolean(sasaranUtama),
                                                },
                                                {
                                                    id: 'diagnosa',
                                                    title: 'Diagnosa & Prosedur',
                                                    summary: `${daftarDiagnosa.length} dx • ${daftarProsedur.length} proc`,
                                                    hasData: daftarDiagnosa.length > 0 || daftarProsedur.length > 0,
                                                },
                                                {
                                                    id: 'resep',
                                                    title: 'Resep Obat',
                                                    summary: `${daftarObat.length} obat`,
                                                    hasData: daftarObat.length > 0,
                                                },
                                                {
                                                    id: 'tatalaksana',
                                                    title: 'Tata Laksana',
                                                    summary:
                                                        preventif || promotif || rehabilitatif || kuratifCatatan
                                                            ? 'Terisi'
                                                            : 'Kosong',
                                                    hasData: Boolean(
                                                        preventif || promotif || rehabilitatif || kuratifCatatan,
                                                    ),
                                                },
                                                {
                                                    id: 'tindakan',
                                                    title: 'Tindakan Billing',
                                                    summary: `${daftarTindakan.length} tindakan`,
                                                    hasData: daftarTindakan.length > 0,
                                                },
                                                {
                                                    id: 'catatan',
                                                    title: 'Catatan Penting & Status',
                                                    summary: statusPasien.toUpperCase(),
                                                    hasData: Boolean(catatanPentingEntry),
                                                },
                                                {
                                                    id: 'penunjang',
                                                    title: 'Penunjang & Histori',
                                                    summary: menuTab === 'penunjang' ? 'Penunjang' : 'Histori',
                                                    hasData: Boolean(penunjangText),
                                                },
                                            ].map((row) => {
                                                const isSelected = activeSection === row.id
                                                return (
                                                    <TableRow
                                                        key={row.id}
                                                        onClick={() => setActiveSection(row.id)}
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

                                {/* Footer Aksi Simpan Permanen */}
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
                                            onClick={() => updateState({ activeMainTab: 'ringkasan' })}
                                            className="h-8 border-[#DCE6E3] bg-white text-[11px] font-medium text-[#475569] hover:bg-[#DCE6E3]/60"
                                        >
                                            Tutup Form
                                        </Button>
                                        <Button
                                            type="submit"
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

                        {/* ========================================================= */}
                        {/* KANAN: FORM PENGISIAN DINAMIS SESUAI BARIS YANG DIKLIK    */}
                        {/* ========================================================= */}
                        <div className="flex flex-col min-h-0 overflow-y-auto">
                            {activeSection === 'anamnesa' && (
                                <Card className={`${entryCardBaseClass} flex-1 flex flex-col`}>
                                    <CardHeader className={entryCardHeaderClass}>
                                        <CardTitle className="text-xs font-bold text-[#0F172A]">
                                            Anamnesa &amp; Pemeriksaan Fisik
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="flex flex-col gap-3 p-3">
                                        <div className="space-y-2">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                                                Subjektif
                                            </span>
                                            <div className="grid grid-cols-1 gap-2">
                                                {initialSubjektifFields.map((field) => (
                                                    <div
                                                        key={field.label}
                                                        className="grid grid-cols-[120px_1fr] items-start gap-2"
                                                    >
                                                        <Label className="pt-1.5 text-[11px] text-[#475569]">
                                                            {field.label}
                                                        </Label>
                                                        <Textarea
                                                            rows={2}
                                                            value={subjektifValues[field.label] ?? ''}
                                                            onChange={(e) =>
                                                                setSubjektifValues((prev) => ({
                                                                    ...prev,
                                                                    [field.label]: e.target.value,
                                                                }))
                                                            }
                                                            className="resize-none border-[#DCE6E3] bg-[#F0F5F4] px-2.5 py-1.5 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="h-px bg-[#DCE6E3]" />

                                        <div className="space-y-2">
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                                                Obyektif • Pemeriksaan Fisik
                                            </span>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                {initialObjektifFields.map((field) => (
                                                    <div
                                                        key={field.label}
                                                        className="grid grid-cols-[110px_1fr] items-center gap-2"
                                                    >
                                                        <Label className="truncate text-[11px] text-[#475569]">
                                                            {field.label}
                                                        </Label>
                                                        <Input
                                                            value={objektifValues[field.label] ?? ''}
                                                            onChange={(e) =>
                                                                setObjektifValues((prev) => ({
                                                                    ...prev,
                                                                    [field.label]: e.target.value,
                                                                }))
                                                            }
                                                            className="h-7 border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                            <div className="flex gap-2 pt-2">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 text-[10px] font-medium border-[#DCE6E3] bg-[#F0F5F4] text-[#0F766E]"
                                                >
                                                    Pemeriksaan Lain
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 text-[10px] font-medium border-[#DCE6E3] bg-[#F0F5F4] text-[#0F766E]"
                                                >
                                                    Status Mental
                                                </Button>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {activeSection === 'vital' && (
                                <Card className={entryCardBaseClass}>
                                    <CardHeader className={entryCardHeaderClass}>
                                        <CardTitle className="text-xs font-bold text-[#0F172A]">Vital Sign</CardTitle>
                                    </CardHeader>
                                    <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3">
                                        {initialVitalSignFields.map((field) => (
                                            <div key={field.label} className="flex flex-col gap-1">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[11px] font-medium text-[#475569]">
                                                        {field.label}
                                                    </span>
                                                    {field.unit ? (
                                                        <span className="text-[10px] text-[#475569]/75">
                                                            {field.unit}
                                                        </span>
                                                    ) : null}
                                                </div>
                                                <Input
                                                    value={vitalValues[field.label] ?? ''}
                                                    onChange={(e) =>
                                                        setVitalValues((prev) => ({
                                                            ...prev,
                                                            [field.label]: e.target.value,
                                                        }))
                                                    }
                                                    placeholder="-"
                                                    className="h-7 border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                                />
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            )}

                            {activeSection === 'masalah' && (
                                <Card className={`${entryCardBaseClass} flex-1 flex flex-col`}>
                                    <CardHeader className={entryCardHeaderClass}>
                                        <CardTitle className="text-xs font-bold text-[#0F172A]">
                                            Permasalahan Medis &amp; Indikasi Rawat Inap
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="flex flex-col gap-3 p-3 flex-1">
                                        <div className="flex gap-2">
                                            <Input
                                                placeholder="Masalah medis"
                                                value={masalah}
                                                onChange={(e) => setMasalah(e.target.value)}
                                                className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                            />
                                            <Input
                                                placeholder="Sasaran"
                                                value={sasaran}
                                                onChange={(e) => setSasaran(e.target.value)}
                                                className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={tambahMasalah}
                                                className="h-7 shrink-0 px-2.5 text-[10px] font-medium bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E]"
                                            >
                                                <Plus className="mr-1 h-3.5 w-3.5" />
                                                Tambah
                                            </Button>
                                        </div>

                                        <div className="rounded-md border border-[#DCE6E3] overflow-hidden">
                                            <Table>
                                                <TableHeader className="bg-[#EEF4F2]">
                                                    <TableRow className="h-7 border-[#DCE6E3]">
                                                        <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                            Nama Masalah
                                                        </TableHead>
                                                        <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                            Sasaran
                                                        </TableHead>
                                                        <TableHead className="h-7 w-8 px-1" />
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {daftarMasalah.length ? (
                                                        daftarMasalah.map((item, index) => (
                                                            <TableRow
                                                                key={`${item.masalah}-${index}`}
                                                                className="h-7 border-[#DCE6E3]"
                                                            >
                                                                <TableCell className="px-2.5 py-1 text-[11px] font-medium text-[#0F172A]">
                                                                    {item.masalah}
                                                                </TableCell>
                                                                <TableCell className="px-2.5 py-1 text-[11px] text-[#475569]">
                                                                    {item.sasaran || '-'}
                                                                </TableCell>
                                                                <TableCell className="px-1 py-1 text-center">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => hapusMasalah(index)}
                                                                        className="inline-flex h-5 w-5 items-center justify-center rounded text-[#475569] hover:bg-[#DC2626]/10 hover:text-[#DC2626]"
                                                                    >
                                                                        <X className="h-3.5 w-3.5" />
                                                                    </button>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))
                                                    ) : (
                                                        <TableRow>
                                                            <TableCell
                                                                colSpan={3}
                                                                className="py-3 text-center text-[11px] text-[#475569]"
                                                            >
                                                                Belum ada permasalahan medis
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </div>

                                        <div className="space-y-1.5 mt-auto">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[11px] font-medium text-[#475569]">
                                                    Sasaran Utama
                                                </span>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="xs"
                                                    className="h-5 px-2 text-[10px] text-[#0F766E]"
                                                >
                                                    + Template
                                                </Button>
                                            </div>
                                            <Textarea
                                                rows={3}
                                                value={sasaranUtama}
                                                onChange={(e) => setSasaranUtama(e.target.value)}
                                                className="resize-none border-[#DCE6E3] bg-[#F0F5F4] p-2 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white"
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {activeSection === 'diagnosa' && (
                                <div className="flex flex-col gap-3">
                                    <Card className={entryCardBaseClass}>
                                        <CardHeader className={entryCardHeaderClass}>
                                            <CardTitle className="text-xs font-bold text-[#0F172A]">
                                                Diagnosa Dokter
                                            </CardTitle>
                                            <CardAction className="flex items-center gap-1.5">
                                                <div className="flex rounded-md bg-[#DCE6E3]/70 p-0.5">
                                                    {(['baru', 'lama'] as const).map((item) => (
                                                        <button
                                                            key={item}
                                                            type="button"
                                                            onClick={() => setKasus(item)}
                                                            className={`rounded px-2 py-0.5 text-[10px] font-medium capitalize ${
                                                                kasus === item
                                                                    ? 'bg-[#0F766E] text-white'
                                                                    : 'text-[#475569]'
                                                            }`}
                                                        >
                                                            {item}
                                                        </button>
                                                    ))}
                                                </div>
                                                <div className="flex rounded-md bg-[#DCE6E3]/70 p-0.5">
                                                    {(
                                                        [
                                                            { id: 'primary', label: 'Primary' },
                                                            { id: 'secondary', label: 'Secondary' },
                                                            { id: 'dd', label: 'DD' },
                                                        ] as const
                                                    ).map((item) => (
                                                        <button
                                                            key={item.id}
                                                            type="button"
                                                            onClick={() => setPrioritas(item.id)}
                                                            className={`rounded px-2 py-0.5 text-[10px] font-medium ${
                                                                prioritas === item.id
                                                                    ? 'bg-[#0F766E] text-white'
                                                                    : 'text-[#475569]'
                                                            }`}
                                                        >
                                                            {item.label}
                                                        </button>
                                                    ))}
                                                </div>
                                            </CardAction>
                                        </CardHeader>
                                        <CardContent className="flex flex-col gap-2 p-3">
                                            <div className="flex gap-2">
                                                <Input
                                                    placeholder="Cari kode ICD-10 atau nama diagnosis..."
                                                    value={diagnosa}
                                                    onChange={(e) => setDiagnosa(e.target.value)}
                                                    className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={tambahDiagnosa}
                                                    className="h-7 shrink-0 px-2.5 text-[10px] font-medium bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E]"
                                                >
                                                    <Plus className="mr-1 h-3.5 w-3.5" />
                                                    Tambah
                                                </Button>
                                            </div>
                                            <div className="rounded-md border border-[#DCE6E3] overflow-hidden">
                                                <Table>
                                                    <TableHeader className="bg-[#EEF4F2]">
                                                        <TableRow className="h-7 border-[#DCE6E3]">
                                                            <TableHead className="h-7 w-14 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                                Tipe
                                                            </TableHead>
                                                            <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                                Diagnosis
                                                            </TableHead>
                                                            <TableHead className="h-7 w-8 px-1" />
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {daftarDiagnosa.length ? (
                                                            daftarDiagnosa.map((item, index) => (
                                                                <TableRow
                                                                    key={`${item.diagnosis}-${index}`}
                                                                    className="h-7 border-[#DCE6E3]"
                                                                >
                                                                    <TableCell className="px-2.5 py-1">
                                                                        <span className="inline-flex rounded bg-[#CCFBF1] px-1.5 py-0.5 text-[10px] font-bold text-[#0F766E]">
                                                                            {item.ps}
                                                                        </span>
                                                                    </TableCell>
                                                                    <TableCell className="px-2.5 py-1 text-[11px] text-[#0F172A]">
                                                                        {item.diagnosis}
                                                                    </TableCell>
                                                                    <TableCell className="px-1 py-1 text-center">
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => hapusDiagnosa(index)}
                                                                            className="inline-flex h-5 w-5 items-center justify-center rounded text-[#475569] hover:bg-[#DC2626]/10 hover:text-[#DC2626]"
                                                                        >
                                                                            <X className="h-3.5 w-3.5" />
                                                                        </button>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))
                                                        ) : (
                                                            <TableRow>
                                                                <TableCell
                                                                    colSpan={3}
                                                                    className="py-3 text-center text-[11px] text-[#475569]"
                                                                >
                                                                    Belum ada diagnosis
                                                                </TableCell>
                                                            </TableRow>
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    <Card className={entryCardBaseClass}>
                                        <CardHeader className={entryCardHeaderClass}>
                                            <CardTitle className="text-xs font-bold text-[#0F172A]">
                                                Prosedur (ICD-9-CM)
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="flex flex-col gap-2 p-3">
                                            <div className="flex gap-2">
                                                <Input
                                                    placeholder="Kode / nama prosedur..."
                                                    value={prosedur}
                                                    onChange={(e) => setProsedur(e.target.value)}
                                                    className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={tambahProsedur}
                                                    className="h-7 shrink-0 px-2.5 text-[10px] font-medium bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E]"
                                                >
                                                    <Plus className="mr-1 h-3.5 w-3.5" />
                                                    Tambah
                                                </Button>
                                            </div>
                                            <div className="min-h-[36px] rounded-md border border-[#DCE6E3] bg-[#F0F5F4] p-2 text-[11px]">
                                                {daftarProsedur.length ? (
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {daftarProsedur.map((item, index) => (
                                                            <Badge
                                                                key={`${item}-${index}`}
                                                                variant="secondary"
                                                                className="h-5 gap-1 bg-white border border-[#DCE6E3] text-[#0F172A] px-2 text-[10px]"
                                                            >
                                                                <span>{item}</span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => hapusProsedur(index)}
                                                                    className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full text-[#475569] hover:text-[#DC2626]"
                                                                >
                                                                    <X className="h-2.5 w-2.5" />
                                                                </button>
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <span className="text-[#475569]">Belum ada prosedur</span>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            )}

                            {activeSection === 'resep' && (
                                <Card className={`${entryCardBaseClass} flex-1 flex flex-col`}>
                                    <CardHeader className={entryCardHeaderClass}>
                                        <CardTitle className="text-xs font-bold text-[#0F172A]">Resep Obat</CardTitle>
                                        <CardAction className="flex gap-1">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="xs"
                                                className="h-6 px-2 text-[10px] text-[#475569]"
                                            >
                                                Template
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="xs"
                                                className="h-6 px-2 text-[10px] text-[#475569]"
                                            >
                                                Copy
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="xs"
                                                className="h-6 px-2 text-[10px] text-[#0F766E]"
                                            >
                                                Simpan Template
                                            </Button>
                                        </CardAction>
                                    </CardHeader>
                                    <CardContent className="flex flex-col gap-2.5 p-3 flex-1">
                                        <div className="grid grid-cols-[1fr_64px_96px] gap-2">
                                            <Input
                                                placeholder="Nama obat & dosis..."
                                                value={namaObat}
                                                onChange={(e) => setNamaObat(e.target.value)}
                                                className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                            />
                                            <Input
                                                placeholder="Jml"
                                                value={jumlahObat}
                                                onChange={(e) => setJumlahObat(e.target.value)}
                                                className="h-7 text-center text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                            />
                                            <Select
                                                value={aturanObat}
                                                onValueChange={(value) => setAturanObat(value ?? '')}
                                            >
                                                <SelectTrigger className="!h-7 w-full border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[11px] shadow-none">
                                                    <SelectValue placeholder="Aturan" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {aturanObatOptions.map((opsi) => (
                                                        <SelectItem key={opsi} value={opsi} className="text-[11px]">
                                                            {opsi}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="flex gap-2">
                                            <Input
                                                placeholder="Catatan pemakaian (opsional)..."
                                                value={catatanObat}
                                                onChange={(e) => setCatatanObat(e.target.value)}
                                                className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => tambahObat(false)}
                                                className="h-7 shrink-0 px-2.5 text-[10px] font-medium bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E]"
                                            >
                                                <Plus className="mr-1 h-3.5 w-3.5" />
                                                Obat
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => tambahObat(true)}
                                                className="h-7 shrink-0 border-[#DCE6E3] bg-[#F0F5F4] px-2.5 text-[10px] font-medium text-[#0F172A]"
                                            >
                                                <Plus className="mr-1 h-3.5 w-3.5" />
                                                Racikan
                                            </Button>
                                        </div>

                                        <div className="rounded-md border border-[#DCE6E3] overflow-hidden flex-1">
                                            <Table>
                                                <TableHeader className="bg-[#EEF4F2]">
                                                    <TableRow className="h-7 border-[#DCE6E3]">
                                                        <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                            Nama
                                                        </TableHead>
                                                        <TableHead className="h-7 w-12 px-1 text-center text-[11px] font-semibold text-[#0F172A]">
                                                            Jml
                                                        </TableHead>
                                                        <TableHead className="h-7 w-16 px-1 text-center text-[11px] font-semibold text-[#0F172A]">
                                                            Aturan
                                                        </TableHead>
                                                        <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                            Catatan
                                                        </TableHead>
                                                        <TableHead className="h-7 w-8 px-1" />
                                                    </TableRow>
                                                </TableHeader>
                                                <TableBody>
                                                    {daftarObat.map((item, index) => (
                                                        <TableRow
                                                            key={`${item.nama}-${index}`}
                                                            className="h-7 border-[#DCE6E3]"
                                                        >
                                                            <TableCell className="px-2.5 py-1 text-[11px] font-medium text-[#0F172A]">
                                                                {item.nama}
                                                            </TableCell>
                                                            <TableCell className="px-1 py-1 text-center text-[11px] text-[#0F172A]">
                                                                {item.jumlah}
                                                            </TableCell>
                                                            <TableCell className="px-1 py-1 text-center text-[11px] font-medium text-[#0F766E]">
                                                                {item.aturan}
                                                            </TableCell>
                                                            <TableCell className="px-2.5 py-1 text-[11px] text-[#475569]">
                                                                {item.catatan || '-'}
                                                            </TableCell>
                                                            <TableCell className="px-1 py-1 text-center">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => hapusObat(index)}
                                                                    className="inline-flex h-5 w-5 items-center justify-center rounded text-[#475569] hover:bg-[#DC2626]/10 hover:text-[#DC2626]"
                                                                >
                                                                    <Trash2 className="h-3 w-3" />
                                                                </button>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {activeSection === 'tatalaksana' && (
                                <Card className={entryCardBaseClass}>
                                    <CardHeader className={entryCardHeaderClass}>
                                        <CardTitle className="text-xs font-bold text-[#0F172A]">Tata Laksana</CardTitle>
                                    </CardHeader>
                                    <CardContent className="flex flex-col gap-2.5 p-3">
                                        <div className="grid grid-cols-[90px_1fr] items-center gap-2">
                                            <Label className="text-[11px] text-[#475569]">Preventif</Label>
                                            <Input
                                                value={preventif}
                                                onChange={(e) => setPreventif(e.target.value)}
                                                className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                            />
                                        </div>
                                        <div className="grid grid-cols-[90px_1fr] items-center gap-2">
                                            <Label className="text-[11px] text-[#475569]">Promotif</Label>
                                            <Input
                                                value={promotif}
                                                onChange={(e) => setPromotif(e.target.value)}
                                                className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                            />
                                        </div>
                                        <div className="grid grid-cols-[90px_1fr] items-center gap-2">
                                            <Label className="text-[11px] text-[#475569]">Rehabilitatif</Label>
                                            <Input
                                                value={rehabilitatif}
                                                onChange={(e) => setRehabilitatif(e.target.value)}
                                                className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                            />
                                        </div>
                                        <div className="grid grid-cols-[90px_1fr] items-center gap-2">
                                            <Label className="text-[11px] text-[#475569]">Kuratif</Label>
                                            <Input
                                                value={kuratifCatatan}
                                                onChange={(e) => setKuratifCatatan(e.target.value)}
                                                className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                            />
                                        </div>
                                        <div className="grid grid-cols-[90px_1fr] items-start gap-2">
                                            <span />
                                            <Textarea
                                                rows={3}
                                                value={kuratifResep}
                                                onChange={(e) => setKuratifResep(e.target.value)}
                                                className="resize-none border-[#DCE6E3] bg-[#F0F5F4] p-2 text-[11px] text-[#0F172A] shadow-none"
                                            />
                                        </div>
                                        <div className="grid grid-cols-[90px_1fr] items-start gap-2">
                                            <Label className="pt-1.5 text-[11px] text-[#475569]">Penunjang</Label>
                                            <Textarea
                                                rows={2}
                                                value={penunjangText}
                                                onChange={(e) => setPenunjangText(e.target.value)}
                                                className="resize-none border-[#DCE6E3] bg-[#F0F5F4] p-2 text-[11px] text-[#0F172A] shadow-none"
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {activeSection === 'tindakan' && (
                                <Card className={entryCardBaseClass}>
                                    <CardHeader className={entryCardHeaderClass}>
                                        <CardTitle className="text-xs font-bold text-[#0F172A]">
                                            Tindakan Billing
                                        </CardTitle>
                                        <CardAction>
                                            <div className="flex rounded-md bg-[#DCE6E3]/70 p-0.5">
                                                {(['dokter', 'perawat'] as const).map((item) => (
                                                    <button
                                                        key={item}
                                                        type="button"
                                                        onClick={() => setPeran(item)}
                                                        className={`rounded px-2.5 py-0.5 text-[10px] font-medium capitalize ${
                                                            peran === item
                                                                ? 'bg-[#0F766E] text-white'
                                                                : 'text-[#475569]'
                                                        }`}
                                                    >
                                                        {item}
                                                    </button>
                                                ))}
                                            </div>
                                        </CardAction>
                                    </CardHeader>
                                    <CardContent className="flex flex-col gap-2.5 p-3">
                                        <div className="flex gap-2">
                                            <Input
                                                placeholder="Nama tindakan..."
                                                value={tindakan}
                                                onChange={(e) => setTindakan(e.target.value)}
                                                className="h-7 text-[11px] border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A] shadow-none"
                                            />
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={tambahTindakan}
                                                className="h-7 shrink-0 px-2.5 text-[10px] font-medium bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E]"
                                            >
                                                <Plus className="mr-1 h-3.5 w-3.5" />
                                                Tambah
                                            </Button>
                                        </div>
                                        <div className="rounded-md border border-[#DCE6E3] overflow-hidden">
                                            <Table>
                                                <TableBody>
                                                    {daftarTindakan.length ? (
                                                        daftarTindakan.map((item, index) => (
                                                            <TableRow
                                                                key={`${item}-${index}`}
                                                                className="h-7 border-[#DCE6E3]"
                                                            >
                                                                <TableCell className="px-2.5 py-1 text-[11px] text-[#0F172A]">
                                                                    {item}
                                                                </TableCell>
                                                                <TableCell className="w-8 px-1 py-1 text-center">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => hapusTindakan(index)}
                                                                        className="inline-flex h-5 w-5 items-center justify-center rounded text-[#475569] hover:bg-[#DC2626]/10 hover:text-[#DC2626]"
                                                                    >
                                                                        <X className="h-3.5 w-3.5" />
                                                                    </button>
                                                                </TableCell>
                                                            </TableRow>
                                                        ))
                                                    ) : (
                                                        <TableRow>
                                                            <TableCell
                                                                colSpan={2}
                                                                className="px-2.5 py-3 text-center text-[11px] text-[#475569]"
                                                            >
                                                                Belum ada tindakan
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {activeSection === 'catatan' && (
                                <div className="flex flex-col gap-3">
                                    <Card className="border-[#DC2626]/30 bg-[#DC2626]/5">
                                        <CardHeader className="border-b border-[#DC2626]/20 px-3 py-2">
                                            <CardTitle className="text-xs font-bold text-[#B91C1C]">
                                                Catatan Penting
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent className="p-3">
                                            <Textarea
                                                rows={4}
                                                value={catatanPentingEntry}
                                                onChange={(e) => setCatatanPentingEntry(e.target.value)}
                                                placeholder="Tulis peringatan klinis atau alergi khusus..."
                                                className="resize-none border-[#DC2626]/25 bg-white p-2 text-[11px] text-[#0F172A] shadow-none"
                                            />
                                        </CardContent>
                                    </Card>

                                    <Card className={entryCardBaseClass}>
                                        <CardContent className="flex items-center justify-between p-3">
                                            <span className="text-xs font-bold text-[#0F172A]">Status Pasien</span>
                                            <div className="flex rounded-md bg-[#DCE6E3]/70 p-0.5">
                                                {(['akut', 'kronis'] as const).map((item) => (
                                                    <button
                                                        key={item}
                                                        type="button"
                                                        onClick={() => setStatusPasien(item)}
                                                        className={`rounded px-4 py-1 text-[10px] font-medium capitalize ${
                                                            statusPasien === item
                                                                ? 'bg-[#0F766E] text-white'
                                                                : 'text-[#475569]'
                                                        }`}
                                                    >
                                                        {item}
                                                    </button>
                                                ))}
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            )}

                            {activeSection === 'penunjang' && (
                                <Card className={`${entryCardBaseClass} flex-1 flex flex-col`}>
                                    <CardHeader className={entryCardHeaderClass}>
                                        <div className="grid w-full grid-cols-2 rounded-md bg-[#DCE6E3]/70 p-0.5">
                                            {(
                                                [
                                                    { id: 'penunjang', label: 'Penunjang' },
                                                    { id: 'menu-lain', label: 'Menu Lain & Histori' },
                                                ] as const
                                            ).map((tab) => (
                                                <button
                                                    key={tab.id}
                                                    type="button"
                                                    onClick={() => setMenuTab(tab.id)}
                                                    className={`rounded py-1 text-[11px] font-medium ${
                                                        menuTab === tab.id
                                                            ? 'bg-[#0F766E] text-white'
                                                            : 'text-[#475569]'
                                                    }`}
                                                >
                                                    {tab.label}
                                                </button>
                                            ))}
                                        </div>
                                    </CardHeader>
                                    <CardContent className="flex flex-col gap-3 p-3 flex-1">
                                        {menuTab === 'penunjang' ? (
                                            <Textarea
                                                placeholder="Tulis hasil atau permintaan pemeriksaan penunjang..."
                                                className="min-h-[180px] resize-none border-[#DCE6E3] bg-[#F0F5F4] p-2.5 text-[11px] text-[#0F172A] shadow-none flex-1"
                                            />
                                        ) : (
                                            <>
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="space-y-1">
                                                        <p className="text-[11px] font-medium text-[#475569]">
                                                            Surat Keterangan
                                                        </p>
                                                        <div className="grid grid-cols-2 gap-1.5">
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                className="h-7 text-[10px] font-medium border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A]"
                                                            >
                                                                Sakit
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                className="h-7 text-[10px] font-medium border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A]"
                                                            >
                                                                Sehat
                                                            </Button>
                                                        </div>
                                                    </div>
                                                    <div className="space-y-1">
                                                        <p className="text-[11px] font-medium text-[#475569]">
                                                            Konsultasi
                                                        </p>
                                                        <div className="grid grid-cols-2 gap-1.5">
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                className="h-7 text-[10px] font-medium border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A]"
                                                            >
                                                                Lihat
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                className="h-7 text-[10px] font-medium border-[#DCE6E3] bg-[#F0F5F4] text-[#0F172A]"
                                                            >
                                                                Konsul
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex flex-col gap-2 flex-1">
                                                    <p className="text-[11px] font-medium text-[#475569]">
                                                        Histori Resep
                                                    </p>
                                                    <div className="max-h-36 overflow-y-auto rounded-md border border-[#DCE6E3]">
                                                        <Table>
                                                            <TableHeader className="sticky top-0 bg-[#EEF4F2]">
                                                                <TableRow className="h-7 border-[#DCE6E3]">
                                                                    <TableHead className="h-7 w-24 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                                        Tgl Periksa
                                                                    </TableHead>
                                                                    <TableHead className="h-7 px-2.5 text-[11px] font-semibold text-[#0F172A]">
                                                                        Keterangan
                                                                    </TableHead>
                                                                </TableRow>
                                                            </TableHeader>
                                                            <TableBody>
                                                                {riwayatResepEntry.map((item, idx) => (
                                                                    <TableRow
                                                                        key={item.tanggal}
                                                                        onClick={() => setSelectedHistoriIdx(idx)}
                                                                        className={`h-7 cursor-pointer border-[#DCE6E3] ${
                                                                            selectedHistoriIdx === idx
                                                                                ? 'bg-[#CCFBF1]/60 font-semibold text-[#0F766E]'
                                                                                : 'text-[#475569]'
                                                                        }`}
                                                                    >
                                                                        <TableCell className="px-2.5 py-1 text-[11px]">
                                                                            {item.tanggal}
                                                                        </TableCell>
                                                                        <TableCell className="truncate px-2.5 py-1 text-[11px]">
                                                                            {item.keterangan}
                                                                        </TableCell>
                                                                    </TableRow>
                                                                ))}
                                                            </TableBody>
                                                        </Table>
                                                    </div>
                                                    <div className="min-h-[60px] overflow-y-auto rounded-md border border-[#DCE6E3] bg-[#F0F5F4] p-2.5 text-[11px] text-[#0F172A] whitespace-pre-line flex-1">
                                                        {riwayatResepEntry[selectedHistoriIdx]?.detail ?? '-'}
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </form>
                )}
            </div>

            {/* OVERLAY RESUME RAWAT INAP */}
            {frame8Visible && (
                <div className="fixed inset-4 bg-[#F9FBFA] rounded-xl border border-[#9FB3AE] z-30 flex flex-col p-4 shadow-2xl">
                    <div className="flex items-center justify-between border-b border-[#DCE6E3] pb-3 mb-3">
                        <span className="font-bold text-sm text-[#0F766E]">RESUME MEDIS RAWAT INAP ({TrxID})</span>
                        <Button
                            type="button"
                            size="sm"
                            className="bg-[#DC2626] hover:bg-[#B91C1C] text-white"
                            onClick={() => updateState({ frame8Visible: false })}
                        >
                            Tutup
                        </Button>
                    </div>
                    <div className="flex-1 w-full border border-[#DCE6E3] rounded-lg p-5 bg-[#F0F5F4] overflow-y-auto font-sans text-[13px] leading-relaxed text-[#0F172A] space-y-2">
                        <p className="font-bold text-sm">RINGKASAN PULANG RAWAT INAP</p>
                        <p>No. Transaksi : {TrxID}</p>
                        <p>
                            Nama Pasien : {identitas?.NAME} ({identitas?.NO_RM})
                        </p>
                        <p>Tanggal Masuk : 19 Mei 2026 | Tanggal Keluar : 22 Mei 2026</p>
                        <p>Diagnosa Akhir: Demam Berdarah Dengue (A91)</p>
                        <p>Kondisi Pulang: Membaik, trombosit 168.000 /uL, bebas demam 48 jam.</p>
                    </div>
                </div>
            )}

            {/* MODAL 1: ZOOM TEKS & LINK PACS RADIOLOGI */}
            <Dialog open={Boolean(frBesar)} onOpenChange={() => updateState({ frBesar: null })}>
                <DialogContent className="max-w-2xl bg-[#F9FBFA] border-[#9FB3AE]">
                    <DialogHeader>
                        <DialogTitle className="text-[#0F172A]">{frBesar?.title}</DialogTitle>
                    </DialogHeader>
                    <Textarea
                        readOnly
                        value={frBesar?.text || ''}
                        className="field-sizing-fixed h-[45vh] font-sans text-[13px] leading-relaxed text-[#0F172A] bg-[#F0F5F4] border-[#DCE6E3] resize-none overflow-y-auto break-words whitespace-pre-wrap"
                    />
                    {frBesar?.showRadGrid && klinis?.rad?.length > 0 && (
                        <div className="border border-[#DCE6E3] bg-[#F0F5F4] rounded-md divide-y divide-[#DCE6E3] text-[13px] max-h-36 overflow-y-auto">
                            {klinis.rad.map((r: any) => (
                                <div
                                    key={`${r.RADIO_ID}_${r.SEQ_NO}`}
                                    onDoubleClick={() => alert(`Membuka viewer PACS untuk ${r.NAME} (${r.RADIO_ID})`)}
                                    className="p-2 hover:bg-[#CCFBF1]/50 cursor-pointer flex justify-between text-[#0F172A]"
                                    title="Klik ganda untuk membuka citra radiologi"
                                >
                                    <span className="font-semibold text-[#0F766E]">{r.RADIO_ID}</span>
                                    <span>{r.NAME}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* MODAL 2: TAMBAH CATATAN ALERGI */}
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

                    <div className="p-4 space-y-3 max-h-[75vh] overflow-y-auto">
                        <div className="rounded-lg border border-[#9FB3AE] bg-[#F9FBFA] p-3.5 space-y-3 shadow-xs">
                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold text-[#0F172A]">
                                    Jenis Alergi <span className="text-[#DC2626]">*</span>
                                </label>
                                <Select
                                    value={formAlergi.jenis}
                                    onValueChange={(val) =>
                                        setFormAlergi((prev) => ({ ...prev, jenis: val ?? 'Obat', agen: '' }))
                                    }
                                >
                                    <SelectTrigger className="h-9 text-xs bg-[#F0F5F4] border-[#DCE6E3]">
                                        <SelectValue placeholder="Pilih jenis alergi" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Obat">Obat</SelectItem>
                                        <SelectItem value="Makanan">Makanan</SelectItem>
                                        <SelectItem value="Lingkungan">Lingkungan / Debu / Cuaca</SelectItem>
                                        <SelectItem value="Lainnya">Lainnya</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-semibold flex items-center gap-1.5 text-[#0F766E]">
                                    <Pill className="h-3.5 w-3.5" />
                                    {formAlergi.jenis === 'Obat'
                                        ? 'Pilih / Ketik Obat / Vaksin'
                                        : `Nama Pemicu (${formAlergi.jenis})`}
                                    <span className="text-[#DC2626]">*</span>
                                </label>
                                <Input
                                    value={formAlergi.agen}
                                    onChange={(e) => setFormAlergi((prev) => ({ ...prev, agen: e.target.value }))}
                                    placeholder={
                                        formAlergi.jenis === 'Obat'
                                            ? 'Pilih Obat / Injeksi / Vaksin...'
                                            : 'Mis. Udang, Kacang, Debu...'
                                    }
                                    className="h-9 text-xs bg-[#F0F5F4] border-[#DCE6E3]"
                                />
                                {formAlergi.jenis === 'Obat' && (
                                    <p className="text-[11px] text-[#475569] flex items-center gap-1">
                                        <Info className="h-3 w-3 shrink-0 text-[#0F766E]" />
                                        Ketik nama obat atau zat aktif untuk mencari.
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="rounded-lg border border-[#9FB3AE] bg-[#F9FBFA] p-3.5 space-y-1.5 shadow-xs">
                            <label className="text-xs font-semibold text-[#0F172A]">
                                Reaksi Alergi / Catatan Efek Klinis <span className="text-[#DC2626]">*</span>
                            </label>
                            <Textarea
                                value={formAlergi.reaksi}
                                onChange={(e) => setFormAlergi((prev) => ({ ...prev, reaksi: e.target.value }))}
                                placeholder="Mis. Timbul ruam kemerahan, gatal, atau sesak napas"
                                className="field-sizing-fixed h-20 text-[13px] bg-[#F0F5F4] border-[#DCE6E3] resize-none"
                            />
                        </div>

                        <div className="rounded-lg border border-[#9FB3AE] bg-[#F9FBFA] p-3.5 space-y-1.5 shadow-xs">
                            <label className="text-xs font-semibold text-[#0F172A]">Keterangan Tambahan</label>
                            <Textarea
                                value={formAlergi.keterangan}
                                onChange={(e) => setFormAlergi((prev) => ({ ...prev, keterangan: e.target.value }))}
                                placeholder="Keterangan tambahan (opsional)..."
                                className="field-sizing-fixed h-16 text-[13px] bg-[#F0F5F4] border-[#DCE6E3] resize-none"
                            />
                        </div>
                    </div>

                    <DialogFooter className="px-4 py-3 border-t border-[#9FB3AE] bg-[#F6F9F8] flex-row justify-end gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="border-[#DCE6E3] bg-[#F0F5F4] text-[#475569]"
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
                        <DialogTitle className="text-[#0F172A]">Catatan Dokter</DialogTitle>
                    </DialogHeader>
                    <Textarea
                        value={inputCatatan}
                        onChange={(e) => updateState({ inputCatatan: e.target.value })}
                        className="field-sizing-fixed h-32 bg-[#F0F5F4] border-[#DCE6E3] text-[13px] leading-relaxed text-[#0F172A] resize-none overflow-y-auto break-words"
                    />
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            className="border-[#DCE6E3] bg-[#F0F5F4] text-[#475569]"
                            onClick={() => updateState({ modalCatatan: false })}
                        >
                            Cancel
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

            {/* MODAL 4: VALIDASI FORM_UNLOAD */}
            <Dialog open={modalUnload} onOpenChange={(open) => updateState({ modalUnload: open })}>
                <DialogContent className="max-w-md bg-[#F9FBFA] border-[#9FB3AE]">
                    <DialogHeader>
                        <DialogTitle className="text-[#0F172A]">Konfirmasi Keluar</DialogTitle>
                        <DialogDescription className="text-[#475569]">
                            Tekan YES untuk menandai Sebagai Pasien yang Sudah Selesai Diperiksa, atau No untuk Menandai
                            Pasien yang BELUM SELESAI DIPERIKSA.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col gap-2 pt-2">
                        <Button
                            type="button"
                            className="bg-[#16A34A] hover:bg-[#15803D] text-white"
                            onClick={() => handleConfirmUnload('yes')}
                        >
                            Yes (Sudah Selesai Diperiksa)
                        </Button>
                        <Button
                            type="button"
                            className="bg-[#D97706] hover:bg-[#B45309] text-white"
                            onClick={() => handleConfirmUnload('no')}
                        >
                            No (Belum Selesai Diperiksa)
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            className="border-[#DCE6E3] bg-[#F0F5F4] text-[#475569]"
                            onClick={() => updateState({ modalUnload: false })}
                        >
                            Cancel
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}
