import {
    Save,
    Plus,
    X,
    Trash2,
    ArrowDownCircle,
    FileText,
    Activity,
    Pill,
    ClipboardList,
    Stethoscope,
} from 'lucide-react'
import { useState, useMemo, type FormEvent, type Dispatch, type SetStateAction } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Field, FieldTitle } from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Separator } from '~/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { Textarea } from '~/components/ui/textarea'
import {
    entryCardBaseClass,
    entryCardHeaderClass,
    type IdentitasPasien,
    type PosisiPasien,
    type RawatType,
} from '../type/detail-pasien.types'

// --- KONSTANTA MASTER DATA & PERTANYAAN (SESUAI VB6) ---

const spiritualTambahanOptions = [
    'Kondisi Emosional dan Psikis berat',
    'Hambatan thoharoh',
    'Hambatan Ibadah',
    'Kebutuhan konseling spiritual',
    'Fase terminal dalam waktu lama',
    'Kondisi sekaratul maut',
]

const giziDewasaQuestions = [
    { id: 'GD1', label: 'Apakah pasien terlihat kurus?' },
    { id: 'GD2', label: 'Apakah pakaian anda terasa lebih longgar?' },
    {
        id: 'GD3',
        label: 'Apakah akhir-akhir ini anda kehilangan berat badan secara tidak sengaja (3-6 bulan terakhir)?',
    },
    { id: 'GD4', label: 'Apakah anda mengalami penurunan asupan makan selama 1 minggu terakhir?' },
    { id: 'GD5', label: 'Apakah anda merasakan lemah, lelah, tidak bertenaga?' },
    {
        id: 'GD6',
        label: 'Apakah anda menderita penyakit yang mengakibatkan adanya perubahan jumlah/jenis makanan yang anda makan?',
    },
]

const giziAnakStrongKidzQuestions = [
    { id: 'GA1', label: 'Apakah pasien tampak kurus? (Skor 2)', bobot: 2 },
    { id: 'GA2', label: 'Apakah terdapat penurunan berat badan selama satu bulan terakhir? (Skor 1)', bobot: 1 },
    {
        id: 'GA3',
        label: 'Apakah terdapat salah satu kondisi diare >= 5x/hari atau muntah > 3x/hari dalam seminggu terakhir? (Skor 1)',
        bobot: 1,
    },
    {
        id: 'GA4',
        label: 'Apakah terdapat penyakit atau keadaan yang mengakibatkan pasien berisiko mengalami malnutrisi? (Skor 1)',
        bobot: 1,
    },
]

const risikoJatuhDewasaQuestions = [
    { id: 'RJD1', label: 'Apakah pasien memegang pinggiran kursi/meja/benda lain sebagai penopang saat akan duduk?' },
    {
        id: 'RJD2',
        label: 'Cara berjalan pasien saat akan duduk di kursi. Apakah pasien tampak tidak seimbang/sempoyongan/limbung?',
    },
]

const wongBakerOptions = [
    { wb: '1', skor: 0, label: '0 - Tidak Sakit' },
    { wb: '2', skor: 2, label: '2 - Sedikit Sakit' },
    { wb: '3', skor: 4, label: '4 - Agak Mengganggu' },
    { wb: '4', skor: 6, label: '6 - Mengganggu Aktivitas' },
    { wb: '5', skor: 8, label: '8 - Sangat Mengganggu' },
    { wb: '6', skor: 10, label: '10 - Tak Tertahankan' },
]

const flaccCategories = [
    {
        key: 'flacc1',
        title: 'Wajah (Face)',
        opts: [
            '0: Tersenyum / tidak ada ekspresi',
            '1: Sesekali meringis / mengerutkan kening',
            '2: Dagu gemetar / rahang mengatup rapat',
        ],
    },
    {
        key: 'flacc2',
        title: 'Kaki (Legs)',
        opts: ['0: Posisi normal / santai', '1: Tidak tenang / gelisah / tegang', '2: Menendang atau kaki ditarik'],
    },
    {
        key: 'flacc3',
        title: 'Aktivitas (Activity)',
        opts: [
            '0: Berbaring tenang, posisi normal',
            '1: Menggeliat, bergeser maju mundur',
            '2: Melengkung, kaku, atau menyentak',
        ],
    },
    {
        key: 'flacc4',
        title: 'Menangis (Cry)',
        opts: ['0: Tidak menangis', '1: Mengerang atau merengek', '2: Menangis terus, berteriak, isak tangis'],
    },
    {
        key: 'flacc5',
        title: 'Konsolabilitas (Consolability)',
        opts: ['0: Tenang, santai', '1: Dapat ditenangkan dengan sentuhan', '2: Sulit untuk ditenangkan'],
    },
] as const

const nipsCategories = [
    { key: 'wajah', title: 'Ekspresi Wajah', opts: ['0: Otot wajah rileks', '1: Meringis'] },
    { key: 'tangis', title: 'Tangisan', opts: ['0: Tidak menangis', '1: Merengek', '2: Menangis keras'] },
    { key: 'nafas', title: 'Pola Nafas', opts: ['0: Rileks', '1: Perubahan pola nafas'] },
    { key: 'tungkai', title: 'Tungkai', opts: ['0: Rileks', '1: Fleksi / ekstensi'] },
    { key: 'sadar', title: 'Tingkat Kesadaran', opts: ['0: Tidur / bangun tenang', '1: Rewel / gelisah'] },
] as const

// --- TIPE DATA ---

export type RiwayatItem = {
    utama: string
    pemicu: string
    keterangan: string
}

export type DiagnosisKeperawatan = {
    idTemplate?: string
    kode: string
    diagnosis: string
}

export type IntervensiKeperawatan = {
    id?: string
    intervensi: string
}

export type ObatRekonsiliasi = {
    id?: string
    namaObat: string
    dosis: string
    penggunaanTerakhir: string
}

export type AssesmentAwalData = {
    // Subjektif (RS_PERIKSA)
    keluhanUtama: string
    rps: string
    rpd: string
    rpk: string
    informasiLain: string
    // Vital Sign (RS_PERIKSA)
    // tensi: string
    // suhu: string
    // nadi: string
    // resp: string
    // bb: string
    // tb: string
    // lk: string
    // spo2: string
    // keadaanUmum: string
    // kesadaran: string
    // Header & Anamnesa
    risikoTinggiTriase: boolean
    riwayatPengobatan: boolean
    daftarObatRekonsiliasi: ObatRekonsiliasi[]
    metodeAnamnesa: 'auto anamnesa' | 'allo anamnesa'
    ketAnamnesa: string
    alatBantu: 'tidak' | 'tongkat' | 'kursi roda'
    cacatTubuh: 'tidak' | 'ya'
    ketCacatTubuh: string
    // Nyeri
    nyeri: 'tidak' | 'ya'
    metodeNyeri: '' | 'numeric' | 'wongbaker' | 'flacc' | 'nips'
    nilaiNyeri: number
    ketNyeri: string
    wb1: string
    flaccScores: { flacc1: number; flacc2: number; flacc3: number; flacc4: number; flacc5: number }
    nipsScores: { wajah: number; tangis: number; nafas: number; tungkai: number; sadar: number }
    // Edukasi
    kebEdukasi: 'tidak' | 'ya'
    ketKebEdukasi: string
    // Spiritual
    wajibIbadah: 'baligh' | 'belum baligh'
    halanganIbadah: 'halangan' | 'tidak halangan'
    thoharoh: 'berwudhu' | 'tayamum'
    sholat: 'berdiri' | 'duduk' | 'berbaring'
    diagnosaSpiritual: 'bisa melakukan ibadah standar' | 'perlu bimbingan' | 'lainnya'
    spiritualLainnya: string
    tambahanSpiritual: string
    // Psikologis & Psikososial
    assPsikologis: 'tenang' | 'cemas' | 'takut' | 'marah' | 'sedih'
    kecenderunganBunuhDiri: boolean
    masalahPerilaku: boolean
    ketMasalahPerilaku: string
    hubKeluarga: 'baik' | 'tidak baik'
    tempatTinggal: 'tinggal di rumah sendiri' | 'keluarga' | 'lainnya'
    ketTempatTinggal: string
    bimbinganMotivasi: boolean
    bimbinganIbadah: boolean
    nilaiKeyakinan: 'tidak' | 'ya'
    ketNilaiKeyakinan: string
    statusEkonomi: 'baik' | 'cukup' | 'kurang'
    gangguanJiwa: 'ada' | 'tidak ada'
    keluargaGangguanJiwa: 'ada' | 'tidak ada'
    // Gizi
    jenisSkriningGizi: 'strong kidz' | 'dewasa'
    giziDewasaChecks: Record<string, boolean>
    giziAnakChecks: Record<string, boolean>
    skorGizi: number
    ketGizi: string
    kesimpulanGizi: string
    kondisiKhusus: boolean
    rujukAhliGizi: boolean
    // Risiko Jatuh
    jenisResikoJatuh: 'Asesmen HD' | 'humpty dumpty' | 'jatuh dewasa'
    risikoJatuhDewasaChecks: { RJD1: boolean; RJD2: boolean }
    humptyDumptySkor: '>=12' | '<12' | ''
    ketResikoJatuh: string
    tindakanResikoJatuh: string
    // Tindakan & Diagnosa Keperawatan
    tindakanKepMandiri: string
    masalahKeperawatan: string
    daftarDiagnosa: DiagnosisKeperawatan[]
    // Khusus Hemodialisa (RS_ASS_RAWAT_JALAN_HD & Intervensi)
    hdData?: {
        riwayatJatuh: '0' | '1'
        diagnosaSekunder: '0' | '1'
        alatBantuHd: 'Normal' | 'Penopang, tongkat' | 'Furnitur'
        terapiHeparinLock: '0' | '1'
        caraJalan: 'Normal/bedrest/imobilitas' | 'Lemah' | 'Terganggu'
        statusMental: 'Orientasi Sesuai Kemampuan' | 'Lupa keterbatasan'
        skorResikoJatuhHd: number
        hasilResikoJatuhHd: string
        perubahanBb: '0' | '1'
        jumlahBbTurun: '0,5-5 kg' | '> 5 - 10 kg' | '10 - 15 kg' | '> 15 kg'
        intakeMakanan: '0' | '1'
        skorNutrisiHd: number
        hasilPengkajianNutrisiHd: string
        daftarIntervensiHd: IntervensiKeperawatan[]
    }
}

type AssesmentAwalTabProps = {
    pasienId?: string
    trxId?: string
    poliId?: string
    perawatan?: RawatType
    identitas?: IdentitasPasien
    posisi?: PosisiPasien
    masterDiagnosaKep?: DiagnosisKeperawatan[]
    masterIntervensiKep?: IntervensiKeperawatan[]
    initialObatRekonsiliasi?: ObatRekonsiliasi[]
    onSaveSuccess?: (data: AssesmentAwalData) => void
    onCancel?: () => void
    onOpenLab?: () => void
    onOpenNyeriModal?: () => void
    onOpenRekonsiliasiModal?: () => void
    onOpenAdlModal?: () => void
    onOpenPrimarySurvey?: () => void
    onOpenAssesmenHd?: () => void
    onOpenAssesmenKebidanan?: () => void
    onOpenAssesmenNeonatus?: () => void
    onOpenAssesmenGeriatri?: () => void
    onFetchSubjektifTerakhir?: () => Promise<Partial<AssesmentAwalData> | null>
    onNotify?: (text: string, variant?: 'success' | 'error') => void
}

const inputSurfaceClass =
    'h-7 border-[#DCE6E3] bg-[#F0F5F4] px-2 text-[11px] text-[#0F172A] shadow-none focus-visible:bg-white'

const textareaSurfaceClass =
    'h-[72px] resize-none overflow-y-auto border border-[#DCE6E3] bg-white px-2.5 py-1.5 text-[11px] text-[#0F172A] shadow-none focus-visible:ring-1 focus-visible:ring-[#0F766E]'

const tealActionOutlineClass =
    'h-7 px-2.5 text-[10px] font-medium bg-[#CCFBF1]/60 border-[#0F766E]/25 text-[#0F766E] hover:bg-[#CCFBF1]'

const neutralOutlineBtnClass =
    'h-7 border-[#DCE6E3] bg-white px-2.5 text-[10px] font-medium text-[#475569] hover:bg-[#F0F5F4] hover:text-[#0F172A]'

// Helper mengganti ":" menjadi "=" seperti KeyPress ASCII 58 -> 61 di VB6
const sanitizeColon = (val: string) => val.replace(/:/g, '=')

const parseRiwayatString = (raw?: string): RiwayatItem[] => {
    if (!raw) return []
    return raw
        .split('|')
        .map((chunk) => chunk.trim())
        .filter(Boolean)
        .map((chunk) => {
            const match = chunk.match(/^(.*?)\s*\((.*)\)$/)
            if (match) {
                return { utama: match[1].trim(), pemicu: match[2].trim(), keterangan: match[3].trim() }
            }
            return { utama: chunk, pemicu: '', keterangan: '' }
        })
}

const formatRiwayatString = (list: RiwayatItem[]) =>
    list.map((i) => (i.keterangan ? `${i.utama} (${i.keterangan})` : i.utama)).join(' | ')

export default function AssesmentAwalTab({
    pasienId,
    poliId = '',
    perawatan = 'RJ',
    identitas,
    masterDiagnosaKep = [],
    masterIntervensiKep = [],
    initialObatRekonsiliasi = [],
    onSaveSuccess,
    onCancel,
    onOpenLab,
    onOpenNyeriModal,
    onOpenRekonsiliasiModal,
    onOpenAdlModal,
    onOpenPrimarySurvey,
    onOpenAssesmenHd,
    onOpenAssesmenKebidanan,
    onOpenAssesmenNeonatus,
    onOpenAssesmenGeriatri,
    onFetchSubjektifTerakhir,
    onNotify,
}: AssesmentAwalTabProps) {
    const noRm = identitas?.NO_RM || pasienId || '-'
    const namaPasien = identitas?.NAME || 'Pasien Tanpa Nama'
    const isHemodialisa = poliId.toUpperCase() === 'HEMODIALIS'

    // Hitung usia pasien dari TGL_LAHIR (sesuai CARIUMUR di VB6)
    const usiaPasien = useMemo(() => {
        if (!identitas?.TGL_LAHIR) return 25
        const birthYear = new Date(identitas.TGL_LAHIR).getFullYear()
        if (isNaN(birthYear)) return 25
        return new Date().getFullYear() - birthYear
    }, [identitas?.TGL_LAHIR])

    const isAnakGizi = usiaPasien < 17
    const isAnakJatuh = usiaPasien <= 18

    // --- STATE SUBJEKTIF & RIWAYAT TABEL ---
    const [keluhanUtama, setKeluhanUtama] = useState('')
    const [rps, setRps] = useState('')

    const [rpdList, setRpdList] = useState<RiwayatItem[]>([])
    const [showRpdInput, setShowRpdInput] = useState(false)
    const [rpdPenyakitInput, setRpdPenyakitInput] = useState('')
    const [rpdKetInput, setRpdKetInput] = useState('')

    const [rpkList, setRpkList] = useState<RiwayatItem[]>([])
    const [showRpkInput, setShowRpkInput] = useState(false)
    const [rpkPenyakitInput, setRpkPenyakitInput] = useState('')
    const [rpkKetInput, setRpkKetInput] = useState('')

    const [infoLainList, setInfoLainList] = useState<RiwayatItem[]>([])
    const [showInfoLainInput, setShowInfoLainInput] = useState(false)
    const [infoLainUtamaInput, setInfoLainUtamaInput] = useState('')
    const [infoLainPemicuInput, setInfoLainPemicuInput] = useState('')
    const [infoLainKetInput, setInfoLainKetInput] = useState('')

    const handleTambahItem = (
        utama: string,
        keterangan: string,
        setList: Dispatch<SetStateAction<RiwayatItem[]>>,
        resetForm: () => void,
        pemicu = '',
    ) => {
        const cleanUtama = sanitizeColon(utama).trim()
        const cleanPemicu = sanitizeColon(pemicu).trim()
        const cleanKet = sanitizeColon(keterangan).trim()
        if (!cleanUtama) return
        setList((prev) => [...prev, { utama: cleanUtama, pemicu: cleanPemicu, keterangan: cleanKet }])
        resetForm()
    }

    // --- STATE VITAL SIGN ---
    // const [tensi, setTensi] = useState('')
    // const [suhu, setSuhu] = useState('')
    // const [nadi, setNadi] = useState('')
    // const [resp, setResp] = useState('')
    // const [bb, setBb] = useState('')
    // const [tb, setTb] = useState('')
    // const [lk, setLk] = useState('')
    // const [spo2, setSpo2] = useState('')
    // const [keadaanUmum, setKeadaanUmum] = useState('Baik')
    // const [kesadaran, setKesadaran] = useState('Compos mentis')

    // --- STATE HEADER, ANAMNESA, ALAT BANTU, OBAT ---
    const [risikoTinggiTriase, setRisikoTinggiTriase] = useState(false)
    const [riwayatPengobatan, setRiwayatPengobatan] = useState(false)
    const [daftarObat] = useState<ObatRekonsiliasi[]>(initialObatRekonsiliasi)
    const [metodeAnamnesa, setMetodeAnamnesa] = useState<'auto anamnesa' | 'allo anamnesa'>('auto anamnesa')
    const [ketAnamnesa, setKetAnamnesa] = useState('')
    const [alatBantu, setAlatBantu] = useState<'tidak' | 'tongkat' | 'kursi roda'>('tidak')
    const [cacatTubuh, setCacatTubuh] = useState<'tidak' | 'ya'>('tidak')
    const [ketCacatTubuh, setKetCacatTubuh] = useState('')

    // --- STATE NYERI (NUMERIC, WONG-BAKER, FLACC, NIPS) ---
    const [nyeri, setNyeri] = useState<'tidak' | 'ya'>('tidak')
    const [metodeNyeri, setMetodeNyeri] = useState<'' | 'numeric' | 'wongbaker' | 'flacc' | 'nips'>('')
    const [numericNyeri, setNumericNyeri] = useState<string>('')
    const [wbSelected, setWbSelected] = useState<string>('1')
    const [flaccScores, setFlaccScores] = useState({ flacc1: 0, flacc2: 0, flacc3: 0, flacc4: 0, flacc5: 0 })
    const [nipsScores, setNipsScores] = useState({ wajah: 0, tangis: 0, nafas: 0, tungkai: 0, sadar: 0 })

    // Kalkulasi skor & keterangan nyeri sesuai VB6
    const hasilNyeri = useMemo(() => {
        if (nyeri === 'tidak' || !metodeNyeri) {
            return { skor: 0, keterangan: 'tidak nyeri' }
        }
        if (metodeNyeri === 'numeric') {
            const val = Number(numericNyeri) || 0
            if (numericNyeri === '') return { skor: 0, keterangan: '' }
            if (val <= 3) return { skor: val, keterangan: 'Nyeri Ringan' }
            if (val <= 6) return { skor: val, keterangan: 'Nyeri Sedang' }
            return { skor: val, keterangan: 'Nyeri Berat' }
        }
        if (metodeNyeri === 'wongbaker') {
            const found = wongBakerOptions.find((o) => o.wb === wbSelected) || wongBakerOptions[0]
            return { skor: found.skor, keterangan: found.label.split(' - ')[1] }
        }
        if (metodeNyeri === 'flacc') {
            const total =
                flaccScores.flacc1 + flaccScores.flacc2 + flaccScores.flacc3 + flaccScores.flacc4 + flaccScores.flacc5
            if (total === 0) return { skor: 0, keterangan: 'Tidak Nyeri' }
            if (total < 4) return { skor: total, keterangan: 'Nyeri' }
            if (total < 7) return { skor: total, keterangan: 'Nyeri sedang' }
            return { skor: total, keterangan: 'Nyeri berat' }
        }
        const totalNips =
            nipsScores.wajah + nipsScores.tangis + nipsScores.nafas + nipsScores.tungkai + nipsScores.sadar
        if (totalNips === 0) return { skor: 0, keterangan: 'tidak perlu intervensi' }
        if (totalNips <= 3) return { skor: totalNips, keterangan: 'intervensi non-farmakologis' }
        if (totalNips <= 5) return { skor: totalNips, keterangan: 'terapi analgetik non-opioid' }
        return { skor: totalNips, keterangan: 'terapi opioid' }
    }, [nyeri, metodeNyeri, numericNyeri, wbSelected, flaccScores, nipsScores])

    // --- STATE EDUKASI ---
    const [kebEdukasi, setKebEdukasi] = useState<'tidak' | 'ya'>('tidak')
    const [ketKebEdukasi, setKetKebEdukasi] = useState('')

    // --- STATE SPIRITUAL & TAMBAHAN SPIRITUAL ---
    const [wajibIbadah, setWajibIbadah] = useState(true)
    const [halanganIbadah, setHalanganIbadah] = useState(false)
    const [thoharoh, setThoharoh] = useState(true)
    const [sholat, setSholat] = useState<'berdiri' | 'duduk' | 'berbaring'>('berbaring')
    const [diagnosaSpiritual, setDiagnosaSpiritual] = useState<
        'bisa melakukan ibadah standar' | 'perlu bimbingan' | 'lainnya'
    >('bisa melakukan ibadah standar')
    const [spiritualLainnya, setSpiritualLainnya] = useState('')
    const [spiritualTambahanChecks, setSpiritualTambahanChecks] = useState<Record<string, boolean>>({})

    // --- STATE PSIKOLOGIS & PSIKOSOSIAL ---
    const [psikologis, setPsikologis] = useState<'tenang' | 'cemas' | 'takut' | 'marah' | 'sedih'>('tenang')
    const [bunuhDiri, setBunuhDiri] = useState(false)
    const [masalahPerilaku, setMasalahPerilaku] = useState(false)
    const [ketMasalahPerilaku, setKetMasalahPerilaku] = useState('')

    const [hubKeluarga, setHubKeluarga] = useState(true)
    const [tinggal, setTinggal] = useState<'tinggal di rumah sendiri' | 'keluarga' | 'lainnya'>('keluarga')
    const [tinggalLainnya, setTinggalLainnya] = useState('')
    const [bimbinganMotivasi, setBimbinganMotivasi] = useState(true)
    const [bimbinganIbadah, setBimbinganIbadah] = useState(true)
    const [nilaiKeyakinanAda, setNilaiKeyakinanAda] = useState(false)
    const [ketNilaiKeyakinan, setKetNilaiKeyakinan] = useState('')
    const [ekonomi, setEkonomi] = useState<'baik' | 'cukup' | 'kurang'>('baik')
    const [gangguanJiwa, setGangguanJiwa] = useState(false)
    const [keluargaGangguanJiwa, setKeluargaGangguanJiwa] = useState(false)

    // --- STATE SKRINING GIZI (DEWASA & ANAK STRONG KIDZ) ---
    const [giziDewasaChecks, setGiziDewasaChecks] = useState<Record<string, boolean>>({})
    const [giziAnakChecks, setGiziAnakChecks] = useState<Record<string, boolean>>({})
    const [kondisiKhusus, setKondisiKhusus] = useState(false)
    const [rujukAhliGizi, setRujukAhliGizi] = useState(false)

    const hasilGizi = useMemo(() => {
        if (isAnakGizi) {
            const total = giziAnakStrongKidzQuestions.reduce(
                (acc, item) => acc + (giziAnakChecks[item.id] ? item.bobot : 0),
                0,
            )
            if (total === 0) {
                return {
                    skor: 0,
                    keterangan: 'Resiko Rendah',
                    kesimpulan:
                        'Tidak ada intervensi gizi yang diperlukan. Periksa berat badan secara teratur dan evaluasi risiko gizi setiap minggu (atau menurut kebijakan RS)',
                }
            }
            if (total < 4) {
                return {
                    skor: total,
                    keterangan: 'Resiko Sedang',
                    kesimpulan:
                        'Konsultasikan dg dokter untuk diagnosa lengkap, pertimbangkan intervensi gizi dg ahli gizi. periksa BB 2x seminggu & evaluasi risiko gizi tiap minggu.',
                }
            }
            return {
                skor: total,
                keterangan: 'Resiko Tinggi',
                kesimpulan:
                    'Konsultasikan kpd dokter dan ahli gizi untuk diagnosis lengkap, serta konsultasikan kpd ahli gizi untuk rekomendasi gizi individu & tindak lanjut',
            }
        } else {
            const total = Object.values(giziDewasaChecks).filter(Boolean).length
            if (total < 3) {
                return {
                    skor: total,
                    keterangan: 'Pasien tidak berisiko malnutrisi',
                    kesimpulan:
                        'Pasien tidak beresiko malnutrisi, tidak dirujuk ahli gizi untuk dilanjutkan asesmen gizi',
                }
            }
            return {
                skor: total,
                keterangan: 'Pasien berisiko malnutrisi',
                kesimpulan: 'Pasien bersisiko malnutrisi, rujuk ahli gizi untuk dilanjutkan assesmen gizi',
            }
        }
    }, [isAnakGizi, giziAnakChecks, giziDewasaChecks])

    // --- STATE RISIKO JATUH (DEWASA & ANAK HUMPTY DUMPTY) ---
    const [rjdChecks, setRjdChecks] = useState({ RJD1: false, RJD2: false })
    const [humptyDumpty, setHumptyDumpty] = useState<'>=12' | '<12' | ''>('')
    const [tindakanResikoJatuh, setTindakanResikoJatuh] = useState('')

    const handleToggleRjd = (key: 'RJD1' | 'RJD2', checked: boolean) => {
        const next = { ...rjdChecks, [key]: checked }
        setRjdChecks(next)

        if (next.RJD1 && next.RJD2) {
            setTindakanResikoJatuh(
                'Memberikan edukasi kepada keluarga untuk selalu mendampingi pasien, membantu untuk mobilisasi.\n' +
                    'Jika pasien menggunakan kursi roda/brandcard pastikan roda terkunci dan pengaman brancard selalu dinaikan.\n' +
                    'Dan memasangkan tanda resiko jatuh (kalung kuning) serta menjelaskan bahwa kalung tersebut harus selalu dipakai hingga selesai administrasi rawat jalan',
            )
        } else if (!next.RJD1 && !next.RJD2) {
            setTindakanResikoJatuh('')
        } else {
            setTindakanResikoJatuh(
                'Memberikan edukasi kepada keluarga untuk selalu mendampingi pasien, membantu untuk mobilisasi.\n' +
                    'Jika pasien menggunakan kursi roda/brandcard pastikan roda terkunci dan pengaman brancard selalu dinaikan.',
            )
        }
    }

    const handleSelectHumptyDumpty = (val: '>=12' | '<12') => {
        setHumptyDumpty(val)
        if (val === '>=12') {
            setTindakanResikoJatuh(
                'Memberikan edukasi kepada keluarga untuk selalu mendampingi pasien, membantu untuk mobilisasi.\n' +
                    'Jika pasien menggunakan kursi roda/brandcard pastikan roda terkunci dan pengaman brancard selalu dinaikan.\n' +
                    'Dan memasangkan tanda resiko jatuh (kalung kuning) serta menjelaskan bahwa kalung tersebut harus selalu dipakai hingga selesai administrasi rawat jalan',
            )
        } else {
            setTindakanResikoJatuh(
                'Memberikan edukasi kepada keluarga untuk selalu mendampingi pasien, membantu untuk mobilisasi.\n' +
                    'Jika pasien menggunakan kursi roda/brandcard pastikan roda terkunci dan pengaman brancard selalu dinaikan.',
            )
        }
    }

    const statusRisikoJatuh = useMemo(() => {
        if (isAnakJatuh) {
            if (humptyDumpty === '>=12') return 'Resiko Tinggi'
            if (humptyDumpty === '<12') return 'Resiko Rendah'
            return 'Belum Diisi'
        }
        if (rjdChecks.RJD1 && rjdChecks.RJD2) return 'Risiko Tinggi'
        if (!rjdChecks.RJD1 && !rjdChecks.RJD2) return 'Tidak Berisiko'
        return 'Risiko Rendah'
    }, [isAnakJatuh, humptyDumpty, rjdChecks])

    // --- STATE KHUSUS HEMODIALISA (AssHD) ---
    const [hdRiwayatJatuh, setHdRiwayatJatuh] = useState<'0' | '1'>('0')
    const [hdDiagnosaSekunder, setHdDiagnosaSekunder] = useState<'0' | '1'>('0')
    const [hdAlatBantu, setHdAlatBantu] = useState<'Normal' | 'Penopang, tongkat' | 'Furnitur'>('Normal')
    const [hdHeparin, setHdHeparin] = useState<'0' | '1'>('0')
    const [hdCaraJalan, setHdCaraJalan] = useState<'Normal/bedrest/imobilitas' | 'Lemah' | 'Terganggu'>(
        'Normal/bedrest/imobilitas',
    )
    const [hdStatusMental, setHdStatusMental] = useState<'Orientasi Sesuai Kemampuan' | 'Lupa keterbatasan'>(
        'Orientasi Sesuai Kemampuan',
    )

    const hasilJatuhHd = useMemo(() => {
        const t1 = hdRiwayatJatuh === '1' ? 25 : 0
        const t2 = hdDiagnosaSekunder === '1' ? 15 : 0
        const t3 = hdAlatBantu === 'Normal' ? 0 : hdAlatBantu === 'Penopang, tongkat' ? 15 : 30
        const t4 = hdHeparin === '1' ? 25 : 0
        const t5 = hdCaraJalan === 'Normal/bedrest/imobilitas' ? 0 : hdCaraJalan === 'Lemah' ? 15 : 30
        const t6 = hdStatusMental === 'Orientasi Sesuai Kemampuan' ? 0 : 15
        const skor = t1 + t2 + t3 + t4 + t5 + t6
        const hasil = skor <= 24 ? 'Tidak Berisiko' : skor <= 44 ? 'Risiko Rendah' : 'Risiko Tinggi'
        return { skor, hasil }
    }, [hdRiwayatJatuh, hdDiagnosaSekunder, hdAlatBantu, hdHeparin, hdCaraJalan, hdStatusMental])

    const [hdPerubahanBb, setHdPerubahanBb] = useState<'0' | '1'>('0')
    const [hdJumlahBbTurun, setHdJumlahBbTurun] = useState<'0,5-5 kg' | '> 5 - 10 kg' | '10 - 15 kg' | '> 15 kg'>(
        '0,5-5 kg',
    )
    const [hdIntakeMakan, setHdIntakeMakan] = useState<'0' | '1'>('0')

    const hasilNutrisiHd = useMemo(() => {
        const n1 = hdPerubahanBb === '1' ? 2 : 0
        const n2 =
            hdPerubahanBb === '0'
                ? 0
                : hdJumlahBbTurun === '0,5-5 kg'
                  ? 1
                  : hdJumlahBbTurun === '> 5 - 10 kg'
                    ? 2
                    : hdJumlahBbTurun === '10 - 15 kg'
                      ? 3
                      : 4
        const n3 = hdIntakeMakan === '1' ? 1 : 0
        const skor = n1 + n2 + n3
        const hasil = skor >= 4 ? 'Perlu konsultasi dengan ahli gizi' : 'Tidak perlu konsultasi dengan ahli gizi'
        return { skor, hasil }
    }, [hdPerubahanBb, hdJumlahBbTurun, hdIntakeMakan])

    const [queryIntervensiHd, setQueryIntervensiHd] = useState('')
    const [daftarIntervensiHd, setDaftarIntervensiHd] = useState<IntervensiKeperawatan[]>([])

    const filteredMasterIntervensi = useMemo(() => {
        if (!queryIntervensiHd.trim()) return []
        const q = queryIntervensiHd.toLowerCase()
        return masterIntervensiKep.filter((item) => item.intervensi.toLowerCase().includes(q)).slice(0, 10)
    }, [queryIntervensiHd, masterIntervensiKep])

    const tambahIntervensiHd = (item: IntervensiKeperawatan) => {
        if (daftarIntervensiHd.some((x) => x.intervensi === item.intervensi)) {
            onNotify?.('Intervensi keperawatan sudah diinput', 'error')
            return
        }
        setDaftarIntervensiHd((prev) => [...prev, item])
        setQueryIntervensiHd('')
    }

    // --- STATE TINDAKAN & DIAGNOSA KEPERAWATAN ---
    const [tindakanKepMandiri, setTindakanKepMandiri] = useState('Anamnesa')
    const [masalahKeperawatan, setMasalahKeperawatan] = useState('')
    const [kodeDiagnosa, setKodeDiagnosa] = useState('')
    const [diagnosaKeperawatan, setDiagnosaKeperawatan] = useState('')
    const [daftarDiagnosa, setDaftarDiagnosa] = useState<DiagnosisKeperawatan[]>([])

    const filteredMasterDiagnosa = useMemo(() => {
        if (!diagnosaKeperawatan.trim()) return []
        const q = diagnosaKeperawatan.toLowerCase()
        return masterDiagnosaKep
            .filter((d) => d.diagnosis.toLowerCase().includes(q) || d.kode.toLowerCase().includes(q))
            .slice(0, 10)
    }, [diagnosaKeperawatan, masterDiagnosaKep])

    const tambahDiagnosa = (item?: DiagnosisKeperawatan) => {
        const target = item || { kode: kodeDiagnosa.trim() || '-', diagnosis: diagnosaKeperawatan.trim() }
        if (!target.diagnosis) return

        if (daftarDiagnosa.some((d) => d.diagnosis === target.diagnosis)) {
            onNotify?.('Diagnosa sudah diinput', 'error')
            return
        }
        setDaftarDiagnosa((prev) => [...prev, target])
        setKodeDiagnosa('')
        setDiagnosaKeperawatan('')
    }

    const hapusDiagnosa = (indexToRemove: number) => {
        setDaftarDiagnosa((prev) => prev.filter((_, idx) => idx !== indexToRemove))
    }

    // Handler Tarik Data / Subjektif Terakhir
    const handleAmbilSubjektifTerakhir = async (target?: 'all' | 'rpd' | 'rpk' | 'infoLain') => {
        if (!onFetchSubjektifTerakhir) {
            onNotify?.('Endpoint subjektif terakhir belum dihubungkan.', 'error')
            return
        }
        const prevData = await onFetchSubjektifTerakhir()
        if (prevData) {
            if ((!target || target === 'all') && prevData.keluhanUtama) setKeluhanUtama(prevData.keluhanUtama)
            if ((!target || target === 'all') && prevData.rps) setRps(prevData.rps)
            if ((!target || target === 'all' || target === 'rpd') && prevData.rpd) {
                setRpdList(parseRiwayatString(prevData.rpd))
            }
            if ((!target || target === 'all' || target === 'rpk') && prevData.rpk) {
                setRpkList(parseRiwayatString(prevData.rpk))
            }
            if ((!target || target === 'all' || target === 'infoLain') && prevData.informasiLain) {
                setInfoLainList(parseRiwayatString(prevData.informasiLain))
            }
            onNotify?.('Data riwayat berhasil ditarik.', 'success')
        }
    }

    // --- SUBMIT PAYLOAD LENGKAP ---
    const handleSimpan = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const tambahanSpiritualStr = spiritualTambahanOptions
            .filter((label) => spiritualTambahanChecks[label])
            .map((label) => `${label}|`)
            .join('')

        const sBimbingan =
            bimbinganMotivasi && bimbinganIbadah
                ? 'motivasi kesembuhan, bimbingan ibadah'
                : bimbinganMotivasi
                  ? 'motivasi kesembuhan'
                  : bimbinganIbadah
                    ? 'bimbingan ibadah'
                    : ''

        const payload: AssesmentAwalData = {
            keluhanUtama,
            rps,
            rpd: formatRiwayatString(rpdList),
            rpk: formatRiwayatString(rpkList),
            informasiLain: formatRiwayatString(infoLainList),
            // tensi,
            // suhu,
            // nadi,
            // resp,
            // bb,
            // tb,
            // lk,
            // spo2,
            // keadaanUmum,
            // kesadaran,
            risikoTinggiTriase,
            riwayatPengobatan,
            daftarObatRekonsiliasi: daftarObat,
            metodeAnamnesa,
            ketAnamnesa,
            alatBantu,
            cacatTubuh,
            ketCacatTubuh,
            nyeri,
            metodeNyeri: nyeri === 'ya' ? metodeNyeri : '',
            nilaiNyeri: hasilNyeri.skor,
            ketNyeri: hasilNyeri.keterangan,
            wb1: wbSelected,
            flaccScores,
            nipsScores,
            kebEdukasi,
            ketKebEdukasi,
            wajibIbadah: wajibIbadah ? 'baligh' : 'belum baligh',
            halanganIbadah: halanganIbadah ? 'halangan' : 'tidak halangan',
            thoharoh: thoharoh ? 'berwudhu' : 'tayamum',
            sholat,
            diagnosaSpiritual,
            spiritualLainnya,
            tambahanSpiritual: tambahanSpiritualStr,
            assPsikologis: psikologis,
            kecenderunganBunuhDiri: bunuhDiri,
            masalahPerilaku,
            ketMasalahPerilaku,
            hubKeluarga: hubKeluarga ? 'baik' : 'tidak baik',
            tempatTinggal: tinggal,
            ketTempatTinggal: tinggalLainnya,
            bimbinganMotivasi,
            bimbinganIbadah,
            nilaiKeyakinan: nilaiKeyakinanAda ? 'ya' : 'tidak',
            ketNilaiKeyakinan: nilaiKeyakinanAda ? ketNilaiKeyakinan : '',
            statusEkonomi: ekonomi,
            gangguanJiwa: gangguanJiwa ? 'ada' : 'tidak ada',
            keluargaGangguanJiwa: keluargaGangguanJiwa ? 'ada' : 'tidak ada',
            jenisSkriningGizi: isAnakGizi ? 'strong kidz' : 'dewasa',
            giziDewasaChecks,
            giziAnakChecks,
            skorGizi: hasilGizi.skor,
            ketGizi: hasilGizi.keterangan,
            kesimpulanGizi: hasilGizi.kesimpulan,
            kondisiKhusus,
            rujukAhliGizi,
            jenisResikoJatuh: isHemodialisa ? 'Asesmen HD' : isAnakJatuh ? 'humpty dumpty' : 'jatuh dewasa',
            risikoJatuhDewasaChecks: rjdChecks,
            humptyDumptySkor: humptyDumpty,
            ketResikoJatuh: isHemodialisa ? hasilJatuhHd.hasil : statusRisikoJatuh,
            tindakanResikoJatuh,
            tindakanKepMandiri,
            masalahKeperawatan,
            daftarDiagnosa,
            ...(isHemodialisa && {
                hdData: {
                    riwayatJatuh: hdRiwayatJatuh,
                    diagnosaSekunder: hdDiagnosaSekunder,
                    alatBantuHd: hdAlatBantu,
                    terapiHeparinLock: hdHeparin,
                    caraJalan: hdCaraJalan,
                    statusMental: hdStatusMental,
                    skorResikoJatuhHd: hasilJatuhHd.skor,
                    hasilResikoJatuhHd: hasilJatuhHd.hasil,
                    perubahanBb: hdPerubahanBb,
                    jumlahBbTurun: hdJumlahBbTurun,
                    intakeMakanan: hdIntakeMakan,
                    skorNutrisiHd: hasilNutrisiHd.skor,
                    hasilPengkajianNutrisiHd: hasilNutrisiHd.hasil,
                    daftarIntervensiHd,
                },
            }),
        }

        void sBimbingan
        void perawatan
        void onOpenLab

        if (onSaveSuccess) {
            onSaveSuccess(payload)
        } else {
            onNotify?.('Data asesmen awal berhasil disimpan.', 'success')
        }
    }

    return (
        <form onSubmit={handleSimpan} className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden select-none">
            {/* SUB HEADER RINGKAS TAB ASESMEN AWAL */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#DCE6E3] bg-[#F9FBFA] px-3 py-1.5">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[#0F172A]">Asesmen Awal Rawat Jalan</span>
                    <Badge
                        variant="outline"
                        className={
                            risikoTinggiTriase
                                ? 'h-5 px-2 text-[10px] font-semibold border-[#DC2626]/30 bg-[#DC2626]/10 text-[#B91C1C]'
                                : 'h-5 px-2 text-[10px] font-semibold border-[#0F766E]/30 bg-[#CCFBF1]/60 text-[#0F766E]'
                        }
                    >
                        {risikoTinggiTriase ? 'Risiko Tinggi' : 'Risiko Rendah'}
                    </Badge>
                    <span className="font-mono text-[11px] text-[#475569]">
                        {noRm} · <span className="font-sans font-medium text-[#0F172A]">{namaPasien}</span> (
                        {usiaPasien} Thn)
                    </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Label
                        className={`flex items-center gap-1.5 h-7 px-2.5 rounded-md border text-[11px] cursor-pointer transition-colors ${
                            risikoTinggiTriase
                                ? 'border-[#DC2626]/35 bg-[#DC2626]/10 text-[#B91C1C] font-semibold'
                                : 'border-[#DCE6E3] bg-white text-[#475569] font-normal'
                        }`}
                    >
                        <Checkbox
                            checked={risikoTinggiTriase}
                            onCheckedChange={(checked) => setRisikoTinggiTriase(checked === true)}
                            className="h-3.5 w-3.5"
                        />
                        <span>Risiko Tinggi</span>
                    </Label>

                    <Label className="flex items-center gap-1.5 h-7 px-2.5 rounded-md border border-[#DCE6E3] bg-white text-[11px] text-[#475569] cursor-pointer">
                        <Checkbox
                            checked={riwayatPengobatan}
                            onCheckedChange={(checked) => setRiwayatPengobatan(checked === true)}
                            className="h-3.5 w-3.5"
                        />
                        <span>Riwayat Pengobatan</span>
                    </Label>

                    <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        className={tealActionOutlineClass}
                        onClick={onOpenRekonsiliasiModal}
                    >
                        <Pill className="mr-1 h-3 w-3" />
                        Rekonsiliasi Obat
                    </Button>
                </div>
            </div>

            {/* KONTEN UTAMA SCROLLABLE */}
            <div className="flex-1 min-h-0 overflow-y-auto pr-0.5">
                <div className="flex flex-col gap-3">
                    {/* PREVIEW REKONSILIASI OBAT (MSFlexGrid1 di VB6) */}
                    {daftarObat.length > 0 && (
                        <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                            <CardHeader className={entryCardHeaderClass}>
                                <CardTitle className="text-xs font-bold text-[#0F172A]">
                                    Daftar Obat Digunakan (Rekonsiliasi)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-2">
                                <Table>
                                    <TableHeader className="bg-[#EEF4F2]">
                                        <TableRow className="h-6 border-[#DCE6E3]">
                                            <TableHead className="h-6 px-2 text-[10px] font-bold">Nama Obat</TableHead>
                                            <TableHead className="h-6 px-2 text-[10px] font-bold">Dosis</TableHead>
                                            <TableHead className="h-6 px-2 text-[10px] font-bold">Terakhir</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {daftarObat.map((obat, idx) => (
                                            <TableRow key={idx} className="h-6 border-[#DCE6E3]">
                                                <TableCell className="px-2 py-1 text-[10px]">{obat.namaObat}</TableCell>
                                                <TableCell className="px-2 py-1 text-[10px]">{obat.dosis}</TableCell>
                                                <TableCell className="px-2 py-1 text-[10px]">
                                                    {obat.penggunaanTerakhir}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    )}

                    {/* PENGKAJIAN KEPERAWATAN */}
                    <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                        <CardHeader className={`${entryCardHeaderClass} flex-row items-center justify-between gap-2`}>
                            <div>
                                <CardTitle className="text-xs font-bold text-[#0F172A]">
                                    Pengkajian Keperawatan
                                </CardTitle>
                                <CardDescription className="text-[10px] text-[#475569]">
                                    Anamnesa dan pemeriksaan fisik
                                </CardDescription>
                            </div>
                            <CardAction>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    className={tealActionOutlineClass}
                                    onClick={() => handleAmbilSubjektifTerakhir('all')}
                                >
                                    Subjektif Terakhir
                                </Button>
                            </CardAction>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-2.5 p-3">
                            {/* BARIS 1: KELUHAN UTAMA & RIWAYAT PENYAKIT SEKARANG (2 KOLOM SEJAJAR) */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <Field className="gap-1">
                                    <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                        Keluhan Utama <span className="text-[#DC2626]">*</span>
                                    </FieldTitle>
                                    <Textarea
                                        rows={2}
                                        value={keluhanUtama}
                                        onChange={(e) => setKeluhanUtama(sanitizeColon(e.target.value))}
                                        className={textareaSurfaceClass}
                                    />
                                </Field>

                                <Field className="gap-1">
                                    <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                        Riwayat Penyakit Sekarang <span className="text-[#DC2626]">*</span>
                                    </FieldTitle>
                                    <Textarea
                                        rows={2}
                                        value={rps}
                                        onChange={(e) => setRps(sanitizeColon(e.target.value))}
                                        className={textareaSurfaceClass}
                                    />
                                </Field>
                            </div>

                            <Separator className="border-dashed bg-[#DCE6E3]" />

                            {/* BARIS 2: RIWAYAT PENYAKIT DAHULU, KELUARGA, & ALERGI (2 KOLOM TABEL HISTORY) */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {/* RIWAYAT PENYAKIT DAHULU */}
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[11px] font-medium text-[#475569]">
                                            Riwayat Penyakit Dahulu
                                        </span>
                                        <div className="flex items-center gap-2.5">
                                            <button
                                                type="button"
                                                onClick={() => handleAmbilSubjektifTerakhir('rpd')}
                                                className="inline-flex items-center gap-1 text-xs font-medium text-orange-700 hover:text-orange-800"
                                            >
                                                <ArrowDownCircle className="h-3.5 w-3.5" />
                                                Tarik data
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setShowRpdInput((prev) => !prev)}
                                                className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0F766E] hover:text-[#115E59]"
                                            >
                                                <Plus className="h-3.5 w-3.5 rounded-full bg-[#0F766E] p-0.5 text-white" />
                                                Tambah
                                            </button>
                                        </div>
                                    </div>

                                    {showRpdInput && (
                                        <div className="grid grid-cols-[1fr_1fr_auto] items-center gap-1.5 rounded border border-[#0F766E]/30 bg-[#F0F5F4] p-1.5">
                                            <Input
                                                autoFocus
                                                value={rpdPenyakitInput}
                                                onChange={(e) => setRpdPenyakitInput(e.target.value)}
                                                placeholder="Nama penyakit..."
                                                className="h-7 border-[#DCE6E3] bg-white px-2 text-[11px]"
                                            />
                                            <Input
                                                value={rpdKetInput}
                                                onChange={(e) => setRpdKetInput(e.target.value)}
                                                placeholder="Keterangan..."
                                                className="h-7 border-[#DCE6E3] bg-white px-2 text-[11px]"
                                            />
                                            <div className="flex items-center gap-1">
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    className="h-7 bg-[#0F766E] px-2 text-[10px] text-white hover:bg-[#115E59]"
                                                    onClick={() =>
                                                        handleTambahItem(
                                                            rpdPenyakitInput,
                                                            rpdKetInput,
                                                            setRpdList,
                                                            () => {
                                                                setRpdPenyakitInput('')
                                                                setRpdKetInput('')
                                                                setShowRpdInput(false)
                                                            },
                                                        )
                                                    }
                                                >
                                                    Simpan
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="xs"
                                                    className="h-7 border-[#DCE6E3] bg-white px-1.5 text-[10px] text-[#475569]"
                                                    onClick={() => setShowRpdInput(false)}
                                                >
                                                    <X className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    <div className="overflow-hidden rounded-md border border-[#DCE6E3] bg-white">
                                        <Table>
                                            <TableHeader className="bg-[#DCE6E3]/80">
                                                <TableRow className="h-6 border-[#DCE6E3] hover:bg-transparent">
                                                    <TableHead className="h-6 px-2.5 text-[10px] font-bold text-[#0F172A]">
                                                        Penyakit
                                                    </TableHead>
                                                    <TableHead className="h-6 px-2.5 text-[10px] font-bold text-[#0F172A]">
                                                        Keterangan
                                                    </TableHead>
                                                    <TableHead className="h-6 w-8 px-1" />
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {rpdList.length > 0 ? (
                                                    rpdList.map((item, idx) => (
                                                        <TableRow key={idx} className="h-7 border-[#DCE6E3]">
                                                            <TableCell className="px-2.5 py-1 text-[11px] text-[#0F172A]">
                                                                {item.utama}
                                                            </TableCell>
                                                            <TableCell className="px-2.5 py-1 text-[11px] text-[#475569]">
                                                                {item.keterangan || '-'}
                                                            </TableCell>
                                                            <TableCell className="px-1 py-1 text-center">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setRpdList((prev) =>
                                                                            prev.filter((_, i) => i !== idx),
                                                                        )
                                                                    }
                                                                    className="inline-flex items-center justify-center text-[#DC2626] hover:text-[#991B1B]"
                                                                >
                                                                    <Trash2 className="h-3.5 w-3.5" />
                                                                </button>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))
                                                ) : (
                                                    <TableRow>
                                                        <TableCell
                                                            colSpan={3}
                                                            className="py-2.5 text-center text-[10px] text-[#475569]"
                                                        >
                                                            Belum ada riwayat penyakit dahulu
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </div>

                                {/* RIWAYAT PENYAKIT KELUARGA */}
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[11px] font-medium text-[#475569]">
                                            Riwayat Penyakit Keluarga
                                        </span>
                                        <div className="flex items-center gap-2.5">
                                            <button
                                                type="button"
                                                onClick={() => handleAmbilSubjektifTerakhir('rpk')}
                                                className="inline-flex items-center gap-1 text-xs font-medium text-orange-700 hover:text-orange-800"
                                            >
                                                <ArrowDownCircle className="h-3.5 w-3.5" />
                                                Tarik data
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setShowRpkInput((prev) => !prev)}
                                                className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0F766E] hover:text-[#115E59]"
                                            >
                                                <Plus className="h-3.5 w-3.5 rounded-full bg-[#0F766E] p-0.5 text-white" />
                                                Tambah
                                            </button>
                                        </div>
                                    </div>

                                    {showRpkInput && (
                                        <div className="grid grid-cols-[1fr_1fr_auto] items-center gap-1.5 rounded border border-[#0F766E]/30 bg-[#F0F5F4] p-1.5">
                                            <Input
                                                autoFocus
                                                value={rpkPenyakitInput}
                                                onChange={(e) => setRpkPenyakitInput(e.target.value)}
                                                placeholder="Nama penyakit..."
                                                className="h-7 border-[#DCE6E3] bg-white px-2 text-[11px]"
                                            />
                                            <Input
                                                value={rpkKetInput}
                                                onChange={(e) => setRpkKetInput(e.target.value)}
                                                placeholder="Keterangan..."
                                                className="h-7 border-[#DCE6E3] bg-white px-2 text-[11px]"
                                            />
                                            <div className="flex items-center gap-1">
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    className="h-7 bg-[#0F766E] px-2 text-[10px] text-white hover:bg-[#115E59]"
                                                    onClick={() =>
                                                        handleTambahItem(
                                                            rpkPenyakitInput,
                                                            rpkKetInput,
                                                            setRpkList,
                                                            () => {
                                                                setRpkPenyakitInput('')
                                                                setRpkKetInput('')
                                                                setShowRpkInput(false)
                                                            },
                                                        )
                                                    }
                                                >
                                                    Simpan
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="xs"
                                                    className="h-7 border-[#DCE6E3] bg-white px-1.5 text-[10px] text-[#475569]"
                                                    onClick={() => setShowRpkInput(false)}
                                                >
                                                    <X className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    <div className="overflow-hidden rounded-md border border-[#DCE6E3] bg-white">
                                        <Table>
                                            <TableHeader className="bg-[#DCE6E3]/80">
                                                <TableRow className="h-6 border-[#DCE6E3] hover:bg-transparent">
                                                    <TableHead className="h-6 px-2.5 text-[10px] font-bold text-[#0F172A]">
                                                        Penyakit
                                                    </TableHead>
                                                    <TableHead className="h-6 px-2.5 text-[10px] font-bold text-[#0F172A]">
                                                        Keterangan
                                                    </TableHead>
                                                    <TableHead className="h-6 w-8 px-1" />
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {rpkList.length > 0 ? (
                                                    rpkList.map((item, idx) => (
                                                        <TableRow key={idx} className="h-7 border-[#DCE6E3]">
                                                            <TableCell className="px-2.5 py-1 text-[11px] text-[#0F172A]">
                                                                {item.utama}
                                                            </TableCell>
                                                            <TableCell className="px-2.5 py-1 text-[11px] text-[#475569]">
                                                                {item.keterangan || '-'}
                                                            </TableCell>
                                                            <TableCell className="px-1 py-1 text-center">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setRpkList((prev) =>
                                                                            prev.filter((_, i) => i !== idx),
                                                                        )
                                                                    }
                                                                    className="inline-flex items-center justify-center text-[#DC2626] hover:text-[#991B1B]"
                                                                >
                                                                    <Trash2 className="h-3.5 w-3.5" />
                                                                </button>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))
                                                ) : (
                                                    <TableRow>
                                                        <TableCell
                                                            colSpan={3}
                                                            className="py-2.5 text-center text-[10px] text-[#475569]"
                                                        >
                                                            Belum ada riwayat penyakit keluarga
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </div>

                                {/* ALERGI DAN INFORMASI LAIN */}
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[11px] font-medium text-[#475569]">
                                            Alergi dan Informasi Lain
                                        </span>
                                        <div className="flex items-center gap-2.5">
                                            <button
                                                type="button"
                                                onClick={() => handleAmbilSubjektifTerakhir('infoLain')}
                                                className="inline-flex items-center gap-1 text-xs font-medium text-orange-700 hover:text-orange-800"
                                            >
                                                <ArrowDownCircle className="h-3.5 w-3.5" />
                                                Tarik data
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setShowInfoLainInput((prev) => !prev)}
                                                className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0F766E] hover:text-[#115E59]"
                                            >
                                                <Plus className="h-3.5 w-3.5 rounded-full bg-[#0F766E] p-0.5 text-white" />
                                                Tambah
                                            </button>
                                        </div>
                                    </div>

                                    {showInfoLainInput && (
                                        <div className="grid grid-cols-[1fr_1fr_1fr_auto] items-center gap-1.5 rounded border border-[#0F766E]/30 bg-[#F0F5F4] p-1.5">
                                            <Input
                                                autoFocus
                                                value={infoLainUtamaInput}
                                                onChange={(e) => setInfoLainUtamaInput(e.target.value)}
                                                placeholder="Alergi / informasi..."
                                                className="h-7 border-[#DCE6E3] bg-white px-2 text-[11px]"
                                            />
                                            <Input
                                                autoFocus
                                                value={infoLainPemicuInput}
                                                onChange={(e) => setInfoLainPemicuInput(e.target.value)}
                                                placeholder="Pemicu"
                                                className="h-7 border-[#DCE6E3] bg-white px-2 text-[11px]"
                                            />
                                            <Input
                                                value={infoLainKetInput}
                                                onChange={(e) => setInfoLainKetInput(e.target.value)}
                                                placeholder="Keterangan..."
                                                className="h-7 border-[#DCE6E3] bg-white px-2 text-[11px]"
                                            />
                                            <div className="flex items-center gap-1">
                                                <Button
                                                    type="button"
                                                    size="xs"
                                                    className="h-7 bg-[#0F766E] px-2 text-[10px] text-white hover:bg-[#115E59]"
                                                    onClick={() =>
                                                        handleTambahItem(
                                                            infoLainUtamaInput,
                                                            infoLainKetInput,
                                                            setInfoLainList,
                                                            () => {
                                                                setInfoLainUtamaInput('')
                                                                setInfoLainKetInput('')
                                                                setInfoLainPemicuInput('')
                                                                setShowInfoLainInput(false)
                                                            },
                                                            infoLainPemicuInput,
                                                        )
                                                    }
                                                >
                                                    Simpan
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="xs"
                                                    className="h-7 border-[#DCE6E3] bg-white px-1.5 text-[10px] text-[#475569]"
                                                    onClick={() => setShowInfoLainInput(false)}
                                                >
                                                    <X className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    <div className="overflow-hidden rounded-md border border-[#DCE6E3] bg-white">
                                        <Table>
                                            <TableHeader className="bg-[#DCE6E3]/80">
                                                <TableRow className="h-6 border-[#DCE6E3] hover:bg-transparent">
                                                    <TableHead className="h-6 px-2.5 text-[10px] font-bold text-[#0F172A]">
                                                        Alergi / Info
                                                    </TableHead>
                                                    <TableHead className="h-6 px-2.5 text-[10px] font-bold text-[#0F172A]">
                                                        Pemicu
                                                    </TableHead>
                                                    <TableHead className="h-6 px-2.5 text-[10px] font-bold text-[#0F172A]">
                                                        Keterangan
                                                    </TableHead>
                                                    <TableHead className="h-6 w-8 px-1" />
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {infoLainList.length > 0 ? (
                                                    infoLainList.map((item, idx) => (
                                                        <TableRow key={idx} className="h-7 border-[#DCE6E3]">
                                                            <TableCell className="px-2.5 py-1 text-[11px] text-[#0F172A]">
                                                                {item.utama}
                                                            </TableCell>
                                                            <TableCell className="px-2.5 py-1 text-[11px] text-[#475569]">
                                                                {item.pemicu || '-'}
                                                            </TableCell>
                                                            <TableCell className="px-2.5 py-1 text-[11px] text-[#475569]">
                                                                {item.keterangan || '-'}
                                                            </TableCell>
                                                            <TableCell className="px-1 py-1 text-center">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setInfoLainList((prev) =>
                                                                            prev.filter((_, i) => i !== idx),
                                                                        )
                                                                    }
                                                                    className="inline-flex items-center justify-center text-[#DC2626] hover:text-[#991B1B]"
                                                                >
                                                                    <Trash2 className="h-3.5 w-3.5" />
                                                                </button>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))
                                                ) : (
                                                    <TableRow>
                                                        <TableCell
                                                            colSpan={3}
                                                            className="py-2.5 text-center text-[10px] text-[#475569]"
                                                        >
                                                            Belum ada catatan alergi atau informasi lain
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </div>

                                {/* METODE ANAMNESA */}
                                <Field className="gap-1.5">
                                    <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                        Metode Anamnesa
                                    </FieldTitle>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Tabs
                                            value={metodeAnamnesa}
                                            onValueChange={(v) => setMetodeAnamnesa(v as typeof metodeAnamnesa)}
                                        >
                                            <TabsList className="h-7 bg-[#DCE6E3]/70 p-0.5">
                                                <TabsTrigger
                                                    value="auto anamnesa"
                                                    className="h-6 px-2.5 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Auto Anamnesa
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="allo anamnesa"
                                                    className="h-6 px-2.5 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Allo Anamnesa
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                        {metodeAnamnesa === 'allo anamnesa' && (
                                            <Input
                                                value={ketAnamnesa}
                                                onChange={(e) => setKetAnamnesa(e.target.value)}
                                                className={`flex-1 ${inputSurfaceClass}`}
                                                placeholder="Sebutkan sumber anamnesa"
                                            />
                                        )}
                                    </div>
                                </Field>
                            </div>

                            <Separator className="bg-[#DCE6E3]" />

                            {/* <div className="rounded-md border border-[#DCE6E3] bg-[#EEF4F2]/60 p-2.5">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                                    Vital Sign
                                </p>
                                <div className="mt-2 grid grid-cols-2 sm:grid-cols-5 gap-2">
                                    {[
                                        { label: 'Tensi', unit: 'mmHg', val: tensi, set: setTensi },
                                        { label: 'Suhu', unit: '°C', val: suhu, set: setSuhu },
                                        { label: 'Nadi', unit: 'x/mnt', val: nadi, set: setNadi },
                                        { label: 'Resp', unit: 'x/mnt', val: resp, set: setResp },
                                        { label: 'BB', unit: 'kg', val: bb, set: setBb },
                                        { label: 'TB', unit: 'cm', val: tb, set: setTb },
                                        { label: 'LK', unit: 'cm', val: lk, set: setLk },
                                        { label: 'SpO2', unit: '%', val: spo2, set: setSpo2 },
                                        { label: 'Keadaan Umum', unit: '', val: keadaanUmum, set: setKeadaanUmum },
                                        { label: 'Kesadaran', unit: '', val: kesadaran, set: setKesadaran },
                                    ].map((f) => (
                                        <Field key={f.label} className="gap-1">
                                            <div className="flex items-center justify-between">
                                                <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                                    {f.label}
                                                </FieldTitle>
                                                {f.unit && (
                                                    <span className="text-[10px] text-[#475569]/75">{f.unit}</span>
                                                )}
                                            </div>
                                            <Input
                                                value={f.val}
                                                onChange={(e) => f.set(e.target.value)}
                                                placeholder="-"
                                                className="h-7 border-[#DCE6E3] bg-white px-2 text-[11px] text-[#0F172A] shadow-none"
                                            />
                                        </Field>
                                    ))}
                                </div>
                            </div> */}

                            <Separator className="bg-[#DCE6E3]" />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <Field className="gap-1.5">
                                    <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                        Alat Bantu
                                    </FieldTitle>
                                    <Tabs
                                        value={alatBantu}
                                        onValueChange={(v) => setAlatBantu(v as typeof alatBantu)}
                                        className="w-full"
                                    >
                                        <TabsList className="grid w-full grid-cols-3 h-7 bg-[#DCE6E3]/70 p-0.5">
                                            <TabsTrigger
                                                value="tidak"
                                                className="h-6 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                            >
                                                Tidak
                                            </TabsTrigger>
                                            <TabsTrigger
                                                value="tongkat"
                                                className="h-6 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                            >
                                                Tongkat
                                            </TabsTrigger>
                                            <TabsTrigger
                                                value="kursi roda"
                                                className="h-6 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                            >
                                                Kursi Roda
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </Field>

                                <Field className="gap-1.5">
                                    <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                        Cacat Tubuh
                                    </FieldTitle>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Tabs
                                            value={cacatTubuh}
                                            onValueChange={(v) => setCacatTubuh(v as 'tidak' | 'ya')}
                                        >
                                            <TabsList className="h-7 bg-[#DCE6E3]/70 p-0.5">
                                                <TabsTrigger
                                                    value="tidak"
                                                    className="h-6 px-2.5 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Tidak
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="ya"
                                                    className="h-6 px-2.5 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Ada
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                        {cacatTubuh === 'ya' && (
                                            <Input
                                                value={ketCacatTubuh}
                                                onChange={(e) => setKetCacatTubuh(e.target.value)}
                                                className={`flex-1 ${inputSurfaceClass}`}
                                                placeholder="Sebutkan cacat tubuh"
                                            />
                                        )}
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="xs"
                                            className={tealActionOutlineClass}
                                            onClick={onOpenAdlModal}
                                        >
                                            Isi ADL
                                        </Button>
                                    </div>
                                </Field>
                            </div>
                        </CardContent>
                    </Card>

                    
{/* PENGKAJIAN SPIRITUAL & ASESMEN SPIRITUAL TAMBAHAN */}
<Card className={`${entryCardBaseClass} gap-0 py-0`}>
    <CardHeader className={entryCardHeaderClass}>
        <div>
            <CardTitle className="text-xs font-bold text-[#0F172A]">
                Pengkajian Spiritual
            </CardTitle>
            <CardDescription className="text-[10px] text-[#475569]">
                Ibadah, bimbingan, dan kebutuhan spiritual tambahan pasien
            </CardDescription>
        </div>
    </CardHeader>

    <CardContent className="grid grid-cols-1 gap-4 p-3 md:grid-cols-2">
        {/* KOLOM KIRI: PENGKAJIAN SPIRITUAL */}
        <div className="flex min-w-0 flex-col gap-3">
            <p className="border-b border-[#DCE6E3] pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                Ibadah &amp; Diagnosis Spiritual
            </p>

            {/* IBADAH */}
            <div className="flex flex-col gap-2">
                <Label className="flex cursor-pointer items-center gap-2 text-[11px] font-normal text-[#0F172A]">
                    <Checkbox
                        checked={wajibIbadah}
                        onCheckedChange={(c) => setWajibIbadah(c === true)}
                        className="h-3.5 w-3.5"
                    />
                    Baligh
                </Label>

                <Label className="flex cursor-pointer items-center gap-2 text-[11px] font-normal text-[#0F172A]">
                    <Checkbox
                        checked={halanganIbadah}
                        onCheckedChange={(c) => setHalanganIbadah(c === true)}
                        className="h-3.5 w-3.5"
                    />
                    Halangan Ibadah
                </Label>

                <Label className="flex cursor-pointer items-start gap-2 text-[11px] font-normal text-[#0F172A]">
                    <Checkbox
                        checked={thoharoh}
                        onCheckedChange={(c) => setThoharoh(c === true)}
                        className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    />
                    <span>
                        Thoharoh dengan Berwudhu (Tidak dicentang = Tayamum)
                    </span>
                </Label>
            </div>

            {/* SHOLAT */}
            <Field className="gap-1.5">
                <FieldTitle className="text-[11px] font-medium text-[#475569]">
                    Sholat
                </FieldTitle>

                <Tabs
                    value={sholat}
                    onValueChange={(v) => setSholat(v as typeof sholat)}
                    className="w-full"
                >
                    <TabsList className="grid h-8 w-full grid-cols-3 bg-[#DCE6E3]/70 p-0.5">
                        <TabsTrigger
                            value="berdiri"
                            className="h-7 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                        >
                            Berdiri
                        </TabsTrigger>

                        <TabsTrigger
                            value="duduk"
                            className="h-7 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                        >
                            Duduk
                        </TabsTrigger>

                        <TabsTrigger
                            value="berbaring"
                            className="h-7 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                        >
                            Berbaring
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </Field>

            {/* DIAGNOSIS SPIRITUAL */}
            <Field className="gap-1.5">
                <FieldTitle className="text-[11px] font-medium text-[#475569]">
                    Diagnosis Spiritual
                </FieldTitle>

                <div className="grid gap-1 rounded-md bg-[#DCE6E3]/70 p-1">
                    {(
                        [
                            {
                                id: 'bisa melakukan ibadah standar',
                                label: 'Bisa Melakukan Ibadah Standar',
                            },
                            {
                                id: 'perlu bimbingan',
                                label: 'Perlu Bimbingan',
                            },
                            {
                                id: 'lainnya',
                                label: 'Lainnya',
                            },
                        ] as const
                    ).map((opt) => (
                        <button
                            key={opt.id}
                            type="button"
                            onClick={() => setDiagnosaSpiritual(opt.id)}
                            className={`rounded px-2.5 py-1.5 text-left text-[10px] font-medium transition-colors ${
                                diagnosaSpiritual === opt.id
                                    ? 'bg-[#0F766E] text-white'
                                    : 'text-[#475569] hover:bg-white/70 hover:text-[#0F172A]'
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>

                {diagnosaSpiritual === 'lainnya' && (
                    <Input
                        className={inputSurfaceClass}
                        placeholder="Sebutkan diagnosis spiritual"
                        value={spiritualLainnya}
                        onChange={(e) => setSpiritualLainnya(e.target.value)}
                    />
                )}
            </Field>
        </div>

        {/* KOLOM KANAN: ASESMEN SPIRITUAL TAMBAHAN */}
        <div className="flex min-w-0 flex-col gap-3 border-t border-[#DCE6E3] pt-3 md:border-l md:border-t-0 md:pl-4 md:pt-0">
            <p className="border-b border-[#DCE6E3] pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                Asesmen Spiritual Tambahan
            </p>

            <div className="flex flex-col gap-2.5">
                {spiritualTambahanOptions.map((item) => (
                    <Label
                        key={item}
                        className="flex cursor-pointer items-start gap-2 text-[11px] font-normal leading-relaxed text-[#0F172A]"
                    >
                        <Checkbox
                            checked={!!spiritualTambahanChecks[item]}
                            onCheckedChange={(checked) =>
                                setSpiritualTambahanChecks((prev) => ({
                                    ...prev,
                                    [item]: checked === true,
                                }))
                            }
                            className="mt-0.5 h-3.5 w-3.5 shrink-0"
                        />
                        <span>{item}</span>
                    </Label>
                ))}
            </div>
        </div>
    </CardContent>
</Card>


                    {/* NYERI (4 METODE SKALA + MODAL) & KEBUTUHAN EDUKASI */}
                    <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                        <CardHeader className={entryCardHeaderClass}>
                            <div>
                                <CardTitle className="text-xs font-bold text-[#0F172A]">
                                    Nyeri &amp; Kebutuhan Edukasi
                                </CardTitle>
                                <CardDescription className="text-[10px] text-[#475569]">
                                    Penilaian skala nyeri dan edukasi pasien
                                </CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-2.5 p-3">
                            <Field className="gap-1.5">
                                <FieldTitle className="text-[11px] font-medium text-[#475569]">Nyeri</FieldTitle>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Tabs
                                        value={nyeri}
                                        onValueChange={(v) => {
                                            const val = v as 'tidak' | 'ya'
                                            setNyeri(val)
                                            if (val === 'ya' && !metodeNyeri) setMetodeNyeri('numeric')
                                        }}
                                    >
                                        <TabsList className="h-7 bg-[#DCE6E3]/70 p-0.5">
                                            <TabsTrigger
                                                value="tidak"
                                                className="h-6 px-3 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                            >
                                                Tidak
                                            </TabsTrigger>
                                            <TabsTrigger
                                                value="ya"
                                                className="h-6 px-3 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                            >
                                                Ya
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="xs"
                                        className={tealActionOutlineClass}
                                        onClick={onOpenNyeriModal}
                                    >
                                        Tampilkan Nyeri
                                    </Button>
                                </div>
                            </Field>

                            {nyeri === 'ya' && (
                                <div className="flex flex-col gap-2 rounded-md border border-[#DCE6E3] bg-[#F0F5F4]/80 p-2.5">
                                    <Field className="gap-1">
                                        <FieldTitle className="text-[10px] font-bold uppercase text-[#0F766E]">
                                            Metode Skala Nyeri
                                        </FieldTitle>
                                        <Tabs
                                            value={metodeNyeri}
                                            onValueChange={(v) => setMetodeNyeri(v as typeof metodeNyeri)}
                                            className="w-full"
                                        >
                                            <TabsList className="grid w-full grid-cols-4 h-7 bg-[#DCE6E3]/70 p-0.5">
                                                <TabsTrigger
                                                    value="numeric"
                                                    className="h-6 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Numeric
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="wongbaker"
                                                    className="h-6 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Wong-Baker
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="flacc"
                                                    className="h-6 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    FLACC
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="nips"
                                                    className="h-6 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    NIPS
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                    </Field>

                                    {metodeNyeri === 'numeric' && (
                                        <div className="flex items-center gap-2">
                                            <Input
                                                type="number"
                                                min={0}
                                                max={10}
                                                value={numericNyeri}
                                                onChange={(e) => setNumericNyeri(e.target.value)}
                                                placeholder="Skor 0 - 10"
                                                className="h-7 w-28 border-[#DCE6E3] bg-white text-[11px]"
                                            />
                                            <span className="text-[11px] font-semibold text-[#0F172A]">
                                                {hasilNyeri.keterangan || 'Masukkan angka 0-10'}
                                            </span>
                                        </div>
                                    )}

                                    {metodeNyeri === 'wongbaker' && (
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                                            {wongBakerOptions.map((opt) => (
                                                <button
                                                    key={opt.wb}
                                                    type="button"
                                                    onClick={() => setWbSelected(opt.wb)}
                                                    className={`rounded border px-2 py-1 text-left text-[10px] font-medium transition-colors ${
                                                        wbSelected === opt.wb
                                                            ? 'border-[#0F766E] bg-[#0F766E] text-white'
                                                            : 'border-[#DCE6E3] bg-white text-[#475569]'
                                                    }`}
                                                >
                                                    {opt.label}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {metodeNyeri === 'flacc' && (
                                        <div className="flex flex-col gap-2">
                                            {flaccCategories.map((cat) => (
                                                <div key={cat.key} className="flex flex-col gap-1">
                                                    <span className="text-[10px] font-semibold text-[#475569]">
                                                        {cat.title}
                                                    </span>
                                                    <div className="grid gap-1">
                                                        {cat.opts.map((optLabel, idx) => (
                                                            <button
                                                                key={optLabel}
                                                                type="button"
                                                                onClick={() =>
                                                                    setFlaccScores((prev) => ({
                                                                        ...prev,
                                                                        [cat.key]: idx,
                                                                    }))
                                                                }
                                                                className={`rounded border px-2 py-1 text-left text-[10px] ${
                                                                    flaccScores[cat.key] === idx
                                                                        ? 'border-[#0F766E] bg-[#0F766E] text-white font-medium'
                                                                        : 'border-[#DCE6E3] bg-white text-[#475569]'
                                                                }`}
                                                            >
                                                                {optLabel}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {metodeNyeri === 'nips' && (
                                        <div className="flex flex-col gap-2">
                                            {nipsCategories.map((cat) => (
                                                <div key={cat.key} className="flex flex-col gap-1">
                                                    <span className="text-[10px] font-semibold text-[#475569]">
                                                        {cat.title}
                                                    </span>
                                                    <div className="flex flex-wrap gap-1">
                                                        {cat.opts.map((optLabel, idx) => (
                                                            <button
                                                                key={optLabel}
                                                                type="button"
                                                                onClick={() =>
                                                                    setNipsScores((prev) => ({
                                                                        ...prev,
                                                                        [cat.key]: idx,
                                                                    }))
                                                                }
                                                                className={`rounded border px-2 py-1 text-[10px] ${
                                                                    nipsScores[cat.key] === idx
                                                                        ? 'border-[#0F766E] bg-[#0F766E] text-white font-medium'
                                                                        : 'border-[#DCE6E3] bg-white text-[#475569]'
                                                                }`}
                                                            >
                                                                {optLabel}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <div className="flex items-center justify-between border-t border-[#DCE6E3] pt-1.5 text-[11px]">
                                        <span className="text-[#475569]">Hasil Skala Nyeri:</span>
                                        <Badge
                                            variant="outline"
                                            className="border-[#0F766E]/30 bg-white text-[#0F766E] text-[10px]"
                                        >
                                            Skor {hasilNyeri.skor} · {hasilNyeri.keterangan}
                                        </Badge>
                                    </div>
                                </div>
                            )}

                            <Separator className="bg-[#DCE6E3]" />

                            <Field className="gap-1.5">
                                <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                    Kebutuhan Edukasi
                                </FieldTitle>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Tabs value={kebEdukasi} onValueChange={(v) => setKebEdukasi(v as 'tidak' | 'ya')}>
                                        <TabsList className="h-7 bg-[#DCE6E3]/70 p-0.5">
                                            <TabsTrigger
                                                value="tidak"
                                                className="h-6 px-3 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                            >
                                                Tidak
                                            </TabsTrigger>
                                            <TabsTrigger
                                                value="ya"
                                                className="h-6 px-3 text-[10px] font-medium text-[#475569] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                            >
                                                Ada
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                    {kebEdukasi === 'ya' && (
                                        <Input
                                            className={`flex-1 ${inputSurfaceClass}`}
                                            placeholder="Sebutkan kebutuhan edukasi"
                                            value={ketKebEdukasi}
                                            onChange={(e) => setKetKebEdukasi(e.target.value)}
                                        />
                                    )}
                                </div>
                            </Field>
                        </CardContent>
                    </Card>

                    {/* PENGKAJIAN SPIRITUAL
                    <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                        <CardHeader className={entryCardHeaderClass}>
                            <div>
                                <CardTitle className="text-xs font-bold text-[#0F172A]">Pengkajian Spiritual</CardTitle>
                                <CardDescription className="text-[10px] text-[#475569]">
                                    Ibadah dan bimbingan spiritual
                                </CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-2.5 p-3">
                            <div className="flex flex-col gap-1.5">
                                <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                    <Checkbox
                                        checked={wajibIbadah}
                                        onCheckedChange={(c) => setWajibIbadah(c === true)}
                                        className="h-3.5 w-3.5"
                                    />
                                    Baligh
                                </Label>
                                <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                    <Checkbox
                                        checked={halanganIbadah}
                                        onCheckedChange={(c) => setHalanganIbadah(c === true)}
                                        className="h-3.5 w-3.5"
                                    />
                                    Halangan Ibadah
                                </Label>
                                <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                    <Checkbox
                                        checked={thoharoh}
                                        onCheckedChange={(c) => setThoharoh(c === true)}
                                        className="h-3.5 w-3.5"
                                    />
                                    Thoharoh dengan Berwudhu (Tidak dicentang = Tayamum)
                                </Label>
                            </div>

                            <Field className="gap-1.5">
                                <FieldTitle className="text-[11px] font-medium text-[#475569]">Sholat</FieldTitle>
                                <Tabs
                                    value={sholat}
                                    onValueChange={(v) => setSholat(v as typeof sholat)}
                                    className="w-full"
                                >
                                    <TabsList className="grid w-full grid-cols-3 h-7 bg-[#DCE6E3]/70 p-0.5">
                                        <TabsTrigger
                                            value="berdiri"
                                            className="h-6 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                        >
                                            Berdiri
                                        </TabsTrigger>
                                        <TabsTrigger
                                            value="duduk"
                                            className="h-6 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                        >
                                            Duduk
                                        </TabsTrigger>
                                        <TabsTrigger
                                            value="berbaring"
                                            className="h-6 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                        >
                                            Berbaring
                                        </TabsTrigger>
                                    </TabsList>
                                </Tabs>
                            </Field>

                            <Field className="gap-1.5">
                                <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                    Diagnosis Spiritual
                                </FieldTitle>
                                <div className="grid gap-1 rounded-md bg-[#DCE6E3]/70 p-0.5">
                                    {(
                                        [
                                            {
                                                id: 'bisa melakukan ibadah standar',
                                                label: 'Bisa Melakukan Ibadah Standar',
                                            },
                                            { id: 'perlu bimbingan', label: 'Perlu Bimbingan' },
                                            { id: 'lainnya', label: 'Lainnya' },
                                        ] as const
                                    ).map((opt) => (
                                        <button
                                            key={opt.id}
                                            type="button"
                                            onClick={() => setDiagnosaSpiritual(opt.id)}
                                            className={`rounded px-2.5 py-1 text-left text-[10px] font-medium transition-colors ${
                                                diagnosaSpiritual === opt.id
                                                    ? 'bg-[#0F766E] text-white'
                                                    : 'text-[#475569] hover:text-[#0F172A]'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                                {diagnosaSpiritual === 'lainnya' && (
                                    <Input
                                        className={inputSurfaceClass}
                                        placeholder="Sebutkan diagnosis spiritual"
                                        value={spiritualLainnya}
                                        onChange={(e) => setSpiritualLainnya(e.target.value)}
                                    />
                                )}
                            </Field>
                        </CardContent>
                    </Card> */}

                    {/* ASESMEN PSIKOLOGIS */}
                    <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                        <CardHeader className={entryCardHeaderClass}>
                            <div>
                                <CardTitle className="text-xs font-bold text-[#0F172A]">Asesmen Psikologis</CardTitle>
                                <CardDescription className="text-[10px] text-[#475569]">
                                    Kondisi emosional pasien
                                </CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-2.5 p-3">
                            <Tabs
                                value={psikologis}
                                onValueChange={(v) => setPsikologis(v as typeof psikologis)}
                                className="w-full"
                            >
                                <TabsList className="grid w-full grid-cols-5 h-7 bg-[#DCE6E3]/70 p-0.5">
                                    {(['tenang', 'cemas', 'takut', 'marah', 'sedih'] as const).map((opt) => (
                                        <TabsTrigger
                                            key={opt}
                                            value={opt}
                                            className="h-6 px-1 text-[10px] capitalize data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                        >
                                            {opt}
                                        </TabsTrigger>
                                    ))}
                                </TabsList>
                            </Tabs>

                            <div className="flex flex-col gap-1.5">
                                <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                    <Checkbox
                                        checked={bunuhDiri}
                                        onCheckedChange={(c) => setBunuhDiri(c === true)}
                                        className="h-3.5 w-3.5"
                                    />
                                    Kecenderungan Bunuh Diri
                                </Label>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                        <Checkbox
                                            checked={masalahPerilaku}
                                            onCheckedChange={(c) => setMasalahPerilaku(c === true)}
                                            className="h-3.5 w-3.5"
                                        />
                                        Masalah Perilaku
                                    </Label>
                                    {masalahPerilaku && (
                                        <Input
                                            value={ketMasalahPerilaku}
                                            onChange={(e) => setKetMasalahPerilaku(e.target.value)}
                                            placeholder="Sebutkan masalah perilaku"
                                            className={`flex-1 ${inputSurfaceClass}`}
                                        />
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* STATUS PSIKOSOSIAL & EKONOMI */}
                    <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                        <CardHeader className={entryCardHeaderClass}>
                            <div>
                                <CardTitle className="text-xs font-bold text-[#0F172A]">
                                    Status Psikososial dan Ekonomi
                                </CardTitle>
                                <CardDescription className="text-[10px] text-[#475569]">
                                    Dukungan sosial dan ekonomi pasien
                                </CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-2.5 p-3">
                            <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                <Checkbox
                                    checked={hubKeluarga}
                                    onCheckedChange={(c) => setHubKeluarga(c === true)}
                                    className="h-3.5 w-3.5"
                                />
                                Hubungan pasien dengan keluarga baik
                            </Label>

                            <Field className="gap-1.5">
                                <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                    Tinggal di Rumah
                                </FieldTitle>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Tabs value={tinggal} onValueChange={(v) => setTinggal(v as typeof tinggal)}>
                                        <TabsList className="h-7 bg-[#DCE6E3]/70 p-0.5">
                                            <TabsTrigger
                                                value="tinggal di rumah sendiri"
                                                className="h-6 px-2.5 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                            >
                                                Sendiri
                                            </TabsTrigger>
                                            <TabsTrigger
                                                value="keluarga"
                                                className="h-6 px-2.5 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                            >
                                                Keluarga
                                            </TabsTrigger>
                                            <TabsTrigger
                                                value="lainnya"
                                                className="h-6 px-2.5 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                            >
                                                Lainnya
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                    {tinggal === 'lainnya' && (
                                        <Input
                                            className={`flex-1 ${inputSurfaceClass}`}
                                            placeholder="Sebutkan"
                                            value={tinggalLainnya}
                                            onChange={(e) => setTinggalLainnya(e.target.value)}
                                        />
                                    )}
                                </div>
                            </Field>

                            <div className="flex flex-col gap-1.5">
                                <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                    <Checkbox
                                        checked={bimbinganMotivasi}
                                        onCheckedChange={(c) => setBimbinganMotivasi(c === true)}
                                        className="h-3.5 w-3.5"
                                    />
                                    Bimbingan Spiritual: Motivasi Kesembuhan
                                </Label>
                                <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                    <Checkbox
                                        checked={bimbinganIbadah}
                                        onCheckedChange={(c) => setBimbinganIbadah(c === true)}
                                        className="h-3.5 w-3.5"
                                    />
                                    Bimbingan Ibadah
                                </Label>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                        <Checkbox
                                            checked={nilaiKeyakinanAda}
                                            onCheckedChange={(c) => setNilaiKeyakinanAda(c === true)}
                                            className="h-3.5 w-3.5"
                                        />
                                        Ada Nilai Keyakinan / Kebudayaan Khusus
                                    </Label>
                                    {nilaiKeyakinanAda && (
                                        <Input
                                            value={ketNilaiKeyakinan}
                                            onChange={(e) => setKetNilaiKeyakinan(e.target.value)}
                                            placeholder="Sebutkan keyakinan/pantangan"
                                            className={`flex-1 ${inputSurfaceClass}`}
                                        />
                                    )}
                                </div>
                            </div>

                            <Field className="gap-1.5">
                                <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                    Status Ekonomi
                                </FieldTitle>
                                <Tabs
                                    value={ekonomi}
                                    onValueChange={(v) => setEkonomi(v as typeof ekonomi)}
                                    className="w-full"
                                >
                                    <TabsList className="grid w-full grid-cols-3 h-7 bg-[#DCE6E3]/70 p-0.5">
                                        <TabsTrigger
                                            value="baik"
                                            className="h-6 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                        >
                                            Baik
                                        </TabsTrigger>
                                        <TabsTrigger
                                            value="cukup"
                                            className="h-6 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                        >
                                            Cukup
                                        </TabsTrigger>
                                        <TabsTrigger
                                            value="kurang"
                                            className="h-6 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                        >
                                            Kurang
                                        </TabsTrigger>
                                    </TabsList>
                                </Tabs>
                            </Field>

                            <div className="flex flex-col gap-1.5">
                                <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                    <Checkbox
                                        checked={gangguanJiwa}
                                        onCheckedChange={(c) => setGangguanJiwa(c === true)}
                                        className="h-3.5 w-3.5"
                                    />
                                    Riwayat Gangguan Jiwa
                                </Label>
                                <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                    <Checkbox
                                        checked={keluargaGangguanJiwa}
                                        onCheckedChange={(c) => setKeluargaGangguanJiwa(c === true)}
                                        className="h-3.5 w-3.5"
                                    />
                                    Riwayat Keluarga Gangguan Jiwa
                                </Label>
                            </div>
                        </CardContent>
                    </Card>

                    {/* SKRINING GIZI OTOMATIS BERDASARKAN USIA */}
                    <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                        <CardHeader className={entryCardHeaderClass}>
                            <div>
                                <CardTitle className="text-xs font-bold text-[#0F172A]">
                                    {isAnakGizi ? 'Skrining Gizi Anak (Strong Kidz)' : 'Skrining Gizi pada Dewasa'}
                                </CardTitle>
                                <CardDescription className="text-[10px] text-[#475569]">
                                    {isAnakGizi ? 'Pasien usia < 17 tahun' : 'Pasien usia >= 17 tahun'}
                                </CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-2 p-3">
                            {isAnakGizi
                                ? giziAnakStrongKidzQuestions.map((q) => (
                                      <Label
                                          key={q.id}
                                          className="flex items-start gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer"
                                      >
                                          <Checkbox
                                              checked={!!giziAnakChecks[q.id]}
                                              onCheckedChange={(c) =>
                                                  setGiziAnakChecks((prev) => ({ ...prev, [q.id]: c === true }))
                                              }
                                              className="mt-0.5 h-3.5 w-3.5"
                                          />
                                          <span>{q.label}</span>
                                      </Label>
                                  ))
                                : giziDewasaQuestions.map((q) => (
                                      <Label
                                          key={q.id}
                                          className="flex items-start gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer"
                                      >
                                          <Checkbox
                                              checked={!!giziDewasaChecks[q.id]}
                                              onCheckedChange={(c) =>
                                                  setGiziDewasaChecks((prev) => ({ ...prev, [q.id]: c === true }))
                                              }
                                              className="mt-0.5 h-3.5 w-3.5"
                                          />
                                          <span>{q.label}</span>
                                      </Label>
                                  ))}

                            <Separator className="bg-[#DCE6E3] my-0.5" />

                            <div className="flex flex-col gap-1.5 rounded-md border border-[#DCE6E3] bg-[#F0F5F4] px-2.5 py-2">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-[11px] font-semibold text-[#0F172A]">
                                        Skor {hasilGizi.skor} · {hasilGizi.keterangan}
                                    </p>
                                    <Badge
                                        variant="outline"
                                        className={`h-5 px-2 text-[10px] font-semibold ${
                                            hasilGizi.skor >= 3
                                                ? 'border-[#DC2626]/30 bg-[#DC2626]/10 text-[#B91C1C]'
                                                : 'border-[#0F766E]/30 bg-[#CCFBF1]/60 text-[#0F766E]'
                                        }`}
                                    >
                                        {hasilGizi.skor >= 3 ? 'Berisiko' : 'Aman'}
                                    </Badge>
                                </div>
                                <p className="text-[10px] leading-relaxed text-[#475569]">{hasilGizi.kesimpulan}</p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3">
                                <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                    <Checkbox
                                        checked={kondisiKhusus}
                                        onCheckedChange={(c) => setKondisiKhusus(c === true)}
                                        className="h-3.5 w-3.5"
                                    />
                                    Pasien Kondisi Khusus
                                </Label>

                                <Label className="flex items-center gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer">
                                    <Checkbox
                                        checked={rujukAhliGizi}
                                        onCheckedChange={(c) => setRujukAhliGizi(c === true)}
                                        className="h-3.5 w-3.5"
                                    />
                                    Rekomendasi Rujuk Ahli Gizi
                                </Label>
                            </div>
                        </CardContent>
                    </Card>

                    {/* PANEL KHUSUS HEMODIALISA ATAU RISIKO JATUH STANDAR */}
                    {isHemodialisa ? (
                        <>
                            <Card className={`${entryCardBaseClass} gap-0 py-0 border-[#0F766E]/40`}>
                                <CardHeader className={`${entryCardHeaderClass} flex-row items-center justify-between`}>
                                    <div>
                                        <CardTitle className="text-xs font-bold text-[#0F766E]">
                                            Asesmen Risiko Jatuh &amp; Nutrisi HD
                                        </CardTitle>
                                        <CardDescription className="text-[10px] text-[#475569]">
                                            Skala Morse &amp; Nutrisi khusus unit Hemodialisa
                                        </CardDescription>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="xs"
                                        className={tealActionOutlineClass}
                                        onClick={onOpenAssesmenHd}
                                    >
                                        <Activity className="mr-1 h-3 w-3" />
                                        Form Asesmen HD
                                    </Button>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-2.5 p-3">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <Field className="gap-1">
                                            <FieldTitle className="text-[10px] font-semibold">
                                                1. Riwayat Jatuh
                                            </FieldTitle>
                                            <Tabs
                                                value={hdRiwayatJatuh}
                                                onValueChange={(v) => setHdRiwayatJatuh(v as '0' | '1')}
                                            >
                                                <TabsList className="grid w-full grid-cols-2 h-6 bg-[#DCE6E3]/70 p-0.5">
                                                    <TabsTrigger
                                                        value="0"
                                                        className="h-5 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                    >
                                                        Tidak (0)
                                                    </TabsTrigger>
                                                    <TabsTrigger
                                                        value="1"
                                                        className="h-5 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                    >
                                                        Ya (25)
                                                    </TabsTrigger>
                                                </TabsList>
                                            </Tabs>
                                        </Field>
                                        <Field className="gap-1">
                                            <FieldTitle className="text-[10px] font-semibold">
                                                2. Diagnosa Sekunder
                                            </FieldTitle>
                                            <Tabs
                                                value={hdDiagnosaSekunder}
                                                onValueChange={(v) => setHdDiagnosaSekunder(v as '0' | '1')}
                                            >
                                                <TabsList className="grid w-full grid-cols-2 h-6 bg-[#DCE6E3]/70 p-0.5">
                                                    <TabsTrigger
                                                        value="0"
                                                        className="h-5 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                    >
                                                        Tidak (0)
                                                    </TabsTrigger>
                                                    <TabsTrigger
                                                        value="1"
                                                        className="h-5 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                    >
                                                        Ya (15)
                                                    </TabsTrigger>
                                                </TabsList>
                                            </Tabs>
                                        </Field>
                                    </div>

                                    <Field className="gap-1">
                                        <FieldTitle className="text-[10px] font-semibold">
                                            3. Alat Bantu Jalan
                                        </FieldTitle>
                                        <Tabs
                                            value={hdAlatBantu}
                                            onValueChange={(v) => setHdAlatBantu(v as typeof hdAlatBantu)}
                                        >
                                            <TabsList className="grid w-full grid-cols-3 h-6 bg-[#DCE6E3]/70 p-0.5">
                                                <TabsTrigger
                                                    value="Normal"
                                                    className="h-5 text-[9px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Normal (0)
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="Penopang, tongkat"
                                                    className="h-5 text-[9px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Tongkat (15)
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="Furnitur"
                                                    className="h-5 text-[9px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Furnitur (30)
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                    </Field>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <Field className="gap-1">
                                            <FieldTitle className="text-[10px] font-semibold">
                                                4. Terapi Heparin Lock
                                            </FieldTitle>
                                            <Tabs value={hdHeparin} onValueChange={(v) => setHdHeparin(v as '0' | '1')}>
                                                <TabsList className="grid w-full grid-cols-2 h-6 bg-[#DCE6E3]/70 p-0.5">
                                                    <TabsTrigger
                                                        value="0"
                                                        className="h-5 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                    >
                                                        Tidak (0)
                                                    </TabsTrigger>
                                                    <TabsTrigger
                                                        value="1"
                                                        className="h-5 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                    >
                                                        Ya (25)
                                                    </TabsTrigger>
                                                </TabsList>
                                            </Tabs>
                                        </Field>
                                        <Field className="gap-1">
                                            <FieldTitle className="text-[10px] font-semibold">
                                                6. Status Mental
                                            </FieldTitle>
                                            <Tabs
                                                value={hdStatusMental}
                                                onValueChange={(v) => setHdStatusMental(v as typeof hdStatusMental)}
                                            >
                                                <TabsList className="grid w-full grid-cols-2 h-6 bg-[#DCE6E3]/70 p-0.5">
                                                    <TabsTrigger
                                                        value="Orientasi Sesuai Kemampuan"
                                                        className="h-5 text-[9px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                    >
                                                        Sesuai (0)
                                                    </TabsTrigger>
                                                    <TabsTrigger
                                                        value="Lupa keterbatasan"
                                                        className="h-5 text-[9px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                    >
                                                        Lupa (15)
                                                    </TabsTrigger>
                                                </TabsList>
                                            </Tabs>
                                        </Field>
                                    </div>

                                    <Field className="gap-1">
                                        <FieldTitle className="text-[10px] font-semibold">5. Cara Berjalan</FieldTitle>
                                        <Tabs
                                            value={hdCaraJalan}
                                            onValueChange={(v) => setHdCaraJalan(v as typeof hdCaraJalan)}
                                        >
                                            <TabsList className="grid w-full grid-cols-3 h-6 bg-[#DCE6E3]/70 p-0.5">
                                                <TabsTrigger
                                                    value="Normal/bedrest/imobilitas"
                                                    className="h-5 text-[9px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Normal (0)
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="Lemah"
                                                    className="h-5 text-[9px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Lemah (15)
                                                </TabsTrigger>
                                                <TabsTrigger
                                                    value="Terganggu"
                                                    className="h-5 text-[9px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                >
                                                    Terganggu (30)
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                    </Field>

                                    <div className="flex items-center justify-between rounded bg-[#F0F5F4] px-2.5 py-1.5 text-[11px]">
                                        <span className="font-medium text-[#475569]">
                                            Hasil Jatuh HD: {hasilJatuhHd.skor}
                                        </span>
                                        <Badge
                                            variant="outline"
                                            className="border-[#0F766E]/30 bg-white text-[#0F766E] text-[10px]"
                                        >
                                            {hasilJatuhHd.hasil}
                                        </Badge>
                                    </div>

                                    <Separator className="bg-[#DCE6E3]" />

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <Field className="gap-1">
                                            <FieldTitle className="text-[10px] font-semibold">
                                                Penurunan BB 6 Bln
                                            </FieldTitle>
                                            <Tabs
                                                value={hdPerubahanBb}
                                                onValueChange={(v) => setHdPerubahanBb(v as '0' | '1')}
                                            >
                                                <TabsList className="grid w-full grid-cols-2 h-6 bg-[#DCE6E3]/70 p-0.5">
                                                    <TabsTrigger
                                                        value="0"
                                                        className="h-5 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                    >
                                                        Tidak (0)
                                                    </TabsTrigger>
                                                    <TabsTrigger
                                                        value="1"
                                                        className="h-5 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                    >
                                                        Ya (2)
                                                    </TabsTrigger>
                                                </TabsList>
                                            </Tabs>
                                        </Field>
                                        <Field className="gap-1">
                                            <FieldTitle className="text-[10px] font-semibold">
                                                Intake Makanan Turun
                                            </FieldTitle>
                                            <Tabs
                                                value={hdIntakeMakan}
                                                onValueChange={(v) => setHdIntakeMakan(v as '0' | '1')}
                                            >
                                                <TabsList className="grid w-full grid-cols-2 h-6 bg-[#DCE6E3]/70 p-0.5">
                                                    <TabsTrigger
                                                        value="0"
                                                        className="h-5 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                    >
                                                        Tidak (0)
                                                    </TabsTrigger>
                                                    <TabsTrigger
                                                        value="1"
                                                        className="h-5 text-[10px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                    >
                                                        Ya (1)
                                                    </TabsTrigger>
                                                </TabsList>
                                            </Tabs>
                                        </Field>
                                    </div>

                                    {hdPerubahanBb === '1' && (
                                        <Field className="gap-1">
                                            <FieldTitle className="text-[10px] font-semibold">
                                                Jumlah Penurunan BB
                                            </FieldTitle>
                                            <Tabs
                                                value={hdJumlahBbTurun}
                                                onValueChange={(v) => setHdJumlahBbTurun(v as typeof hdJumlahBbTurun)}
                                            >
                                                <TabsList className="grid w-full grid-cols-4 h-6 bg-[#DCE6E3]/70 p-0.5">
                                                    {(
                                                        ['0,5-5 kg', '> 5 - 10 kg', '10 - 15 kg', '> 15 kg'] as const
                                                    ).map((opt) => (
                                                        <TabsTrigger
                                                            key={opt}
                                                            value={opt}
                                                            className="h-5 text-[9px] data-[state=active]:bg-[#0F766E] data-[state=active]:text-white"
                                                        >
                                                            {opt}
                                                        </TabsTrigger>
                                                    ))}
                                                </TabsList>
                                            </Tabs>
                                        </Field>
                                    )}

                                    <div className="flex items-center justify-between rounded bg-[#F0F5F4] px-2.5 py-1.5 text-[11px]">
                                        <span className="font-medium text-[#475569]">
                                            Skor Nutrisi HD: {hasilNutrisiHd.skor}
                                        </span>
                                        <span className="text-[10px] font-semibold text-[#0F766E]">
                                            {hasilNutrisiHd.hasil}
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* INTERVENSI KEPERAWATAN HD */}
                            <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                                <CardHeader className={entryCardHeaderClass}>
                                    <CardTitle className="text-xs font-bold text-[#0F172A]">
                                        Intervensi Keperawatan HD
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-2 p-3">
                                    <div className="relative flex gap-2">
                                        <Input
                                            value={queryIntervensiHd}
                                            onChange={(e) => setQueryIntervensiHd(e.target.value)}
                                            placeholder="Cari / ketik intervensi HD..."
                                            className={inputSurfaceClass}
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="xs"
                                            className={tealActionOutlineClass}
                                            onClick={() => tambahIntervensiHd({ intervensi: queryIntervensiHd.trim() })}
                                        >
                                            Tambah
                                        </Button>
                                        {filteredMasterIntervensi.length > 0 && (
                                            <div className="absolute left-0 right-0 top-8 z-20 max-h-36 overflow-y-auto rounded-md border border-[#DCE6E3] bg-white shadow-md">
                                                {filteredMasterIntervensi.map((item, idx) => (
                                                    <button
                                                        key={idx}
                                                        type="button"
                                                        onClick={() => tambahIntervensiHd(item)}
                                                        className="block w-full px-2.5 py-1.5 text-left text-[11px] hover:bg-[#F0F5F4]"
                                                    >
                                                        {item.intervensi}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className="rounded border border-[#DCE6E3]">
                                        <Table>
                                            <TableBody>
                                                {daftarIntervensiHd.length > 0 ? (
                                                    daftarIntervensiHd.map((item, idx) => (
                                                        <TableRow key={idx} className="h-7 border-[#DCE6E3]">
                                                            <TableCell className="px-2 py-1 text-[11px]">
                                                                {item.intervensi}
                                                            </TableCell>
                                                            <TableCell className="w-8 px-1 py-1 text-center">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setDaftarIntervensiHd((p) =>
                                                                            p.filter((_, i) => i !== idx),
                                                                        )
                                                                    }
                                                                    className="text-[#DC2626]"
                                                                >
                                                                    <X className="h-3.5 w-3.5" />
                                                                </button>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))
                                                ) : (
                                                    <TableRow>
                                                        <TableCell className="py-2 text-center text-[10px] text-[#475569]">
                                                            Belum ada intervensi HD
                                                        </TableCell>
                                                    </TableRow>
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </CardContent>
                            </Card>
                        </>
                    ) : (
                        /* RISIKO JATUH STANDAR */
                        <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                            <CardHeader className={entryCardHeaderClass}>
                                <div>
                                    <CardTitle className="text-xs font-bold text-[#0F172A]">
                                        {isAnakJatuh ? 'Risiko Jatuh Anak (Humpty Dumpty)' : 'Risiko Jatuh Dewasa'}
                                    </CardTitle>
                                    <CardDescription className="text-[10px] text-[#475569]">
                                        Penilaian risiko jatuh otomatis mengisi langkah pencegahan
                                    </CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-2 p-3">
                                {isAnakJatuh ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleSelectHumptyDumpty('>=12')}
                                            className={`rounded-md border px-2.5 py-2 text-left text-[11px] font-medium ${
                                                humptyDumpty === '>=12'
                                                    ? 'border-[#DC2626] bg-[#DC2626]/10 text-[#B91C1C]'
                                                    : 'border-[#DCE6E3] bg-white text-[#475569]'
                                            }`}
                                        >
                                            Skor &gt;= 12 (Resiko Tinggi)
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleSelectHumptyDumpty('<12')}
                                            className={`rounded-md border px-2.5 py-2 text-left text-[11px] font-medium ${
                                                humptyDumpty === '<12'
                                                    ? 'border-[#0F766E] bg-[#CCFBF1]/60 text-[#0F766E]'
                                                    : 'border-[#DCE6E3] bg-white text-[#475569]'
                                            }`}
                                        >
                                            Skor &lt; 12 (Resiko Rendah)
                                        </button>
                                    </div>
                                ) : (
                                    risikoJatuhDewasaQuestions.map((q) => (
                                        <Label
                                            key={q.id}
                                            className="flex items-start gap-2 text-[11px] font-normal text-[#0F172A] cursor-pointer"
                                        >
                                            <Checkbox
                                                checked={rjdChecks[q.id as 'RJD1' | 'RJD2']}
                                                onCheckedChange={(c) =>
                                                    handleToggleRjd(q.id as 'RJD1' | 'RJD2', c === true)
                                                }
                                                className="mt-0.5 h-3.5 w-3.5"
                                            />
                                            <span>{q.label}</span>
                                        </Label>
                                    ))
                                )}

                                <div className="flex items-center justify-between rounded-md border border-[#DCE6E3] bg-[#F0F5F4] px-2.5 py-2 mt-0.5">
                                    <span className="text-[11px] text-[#475569]">Hasil Penilaian</span>
                                    <Badge
                                        variant="outline"
                                        className={`h-5 px-2 text-[10px] font-semibold ${
                                            statusRisikoJatuh.includes('Tinggi')
                                                ? 'border-[#DC2626]/30 bg-[#DC2626]/10 text-[#B91C1C]'
                                                : 'border-[#0F766E]/30 bg-[#CCFBF1]/60 text-[#0F766E]'
                                        }`}
                                    >
                                        {statusRisikoJatuh}
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* TINDAKAN KEPERAWATAN MANDIRI */}
                    <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                        <CardHeader className={entryCardHeaderClass}>
                            <div>
                                <CardTitle className="text-xs font-bold text-[#0F172A]">
                                    Tindakan Keperawatan Mandiri
                                </CardTitle>
                                <CardDescription className="text-[10px] text-[#475569]">
                                    Rencana tindakan perawat
                                </CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="p-3">
                            <Textarea
                                rows={3}
                                value={tindakanKepMandiri}
                                onChange={(e) => setTindakanKepMandiri(e.target.value)}
                                className={textareaSurfaceClass}
                            />
                        </CardContent>
                    </Card>

                    {/* ASESMEN LANJUTAN & TOMBOL SUB-ASESMEN SPESIALIS */}
                    <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                        <CardHeader className={`${entryCardHeaderClass} flex-row items-center justify-between gap-2`}>
                            <div>
                                <CardTitle className="text-xs font-bold text-[#0F172A]">
                                    Asesmen Lanjutan &amp; Spesialis
                                </CardTitle>
                                <CardDescription className="text-[10px] text-[#475569]">
                                    Pencegahan jatuh &amp; form khusus
                                </CardDescription>
                            </div>
                            <CardAction>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    className={tealActionOutlineClass}
                                    onClick={onOpenPrimarySurvey}
                                >
                                    Primary Survey
                                </Button>
                            </CardAction>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-2 p-3">
                            <div className="flex flex-wrap gap-1.5">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    className={neutralOutlineBtnClass}
                                    onClick={onOpenAssesmenKebidanan}
                                >
                                    <Stethoscope className="mr-1 h-3 w-3" /> Kebidanan
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    className={neutralOutlineBtnClass}
                                    onClick={onOpenAssesmenNeonatus}
                                >
                                    <FileText className="mr-1 h-3 w-3" /> Neonatus
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    className={neutralOutlineBtnClass}
                                    onClick={onOpenAssesmenGeriatri}
                                >
                                    <ClipboardList className="mr-1 h-3 w-3" /> Geriatri
                                </Button>
                            </div>

                            <p className="text-[11px] font-medium text-[#475569]">Langkah Pencegahan Risiko Jatuh</p>
                            <Textarea
                                rows={4}
                                value={tindakanResikoJatuh}
                                onChange={(e) => setTindakanResikoJatuh(e.target.value)}
                                placeholder="Otomatis terisi saat risiko jatuh dipilih atau tulis manual..."
                                className={textareaSurfaceClass}
                            />
                        </CardContent>
                    </Card>

                    {/* DIAGNOSA KEPERAWATAN DENGAN AUTOCOMPLETE MASTER & MASALAH KEPERAWATAN */}
                    <Card className={`${entryCardBaseClass} gap-0 py-0`}>
                        <CardHeader className={entryCardHeaderClass}>
                            <div>
                                <CardTitle className="text-xs font-bold text-[#0F172A]">
                                    Diagnosa &amp; Masalah Keperawatan
                                </CardTitle>
                                <CardDescription className="text-[10px] text-[#475569]">
                                    Pencarian master diagnosa keperawatan
                                </CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-2.5 p-3">
                            <div className="relative grid grid-cols-[5rem_1fr_auto] items-end gap-2">
                                <Field className="gap-1">
                                    <FieldTitle className="text-[11px] font-medium text-[#475569]">Kode</FieldTitle>
                                    <Input
                                        value={kodeDiagnosa}
                                        onChange={(e) => setKodeDiagnosa(e.target.value)}
                                        placeholder="-"
                                        className={`font-mono ${inputSurfaceClass}`}
                                    />
                                </Field>
                                <Field className="gap-1">
                                    <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                        Diagnosis
                                    </FieldTitle>
                                    <Input
                                        value={diagnosaKeperawatan}
                                        onChange={(e) => setDiagnosaKeperawatan(e.target.value)}
                                        placeholder="Ketik nama / kode diagnosa..."
                                        className={inputSurfaceClass}
                                    />
                                </Field>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className={tealActionOutlineClass}
                                    onClick={() => tambahDiagnosa()}
                                >
                                    <Plus className="mr-1 h-3.5 w-3.5" />
                                    Tambah
                                </Button>

                                {filteredMasterDiagnosa.length > 0 && (
                                    <div className="absolute left-0 right-0 top-12 z-20 max-h-40 overflow-y-auto rounded-md border border-[#DCE6E3] bg-white shadow-md">
                                        {filteredMasterDiagnosa.map((item, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                onClick={() => tambahDiagnosa(item)}
                                                className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-[11px] hover:bg-[#F0F5F4]"
                                            >
                                                <span className="rounded bg-[#CCFBF1] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0F766E]">
                                                    {item.kode}
                                                </span>
                                                <span className="text-[#0F172A]">{item.diagnosis}</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="overflow-hidden rounded-md border border-[#DCE6E3]">
                                <Table>
                                    <TableHeader className="bg-[#EEF4F2]">
                                        <TableRow className="h-7 border-[#DCE6E3] hover:bg-transparent">
                                            <TableHead className="h-7 w-16 px-2.5 text-[11px] font-bold text-[#0F172A]">
                                                Kode
                                            </TableHead>
                                            <TableHead className="h-7 px-2.5 text-[11px] font-bold text-[#0F172A]">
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
                                                        <span className="inline-flex rounded bg-[#CCFBF1] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#0F766E]">
                                                            {item.kode}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell className="px-2.5 py-1 text-[11px] text-[#0F172A] whitespace-normal">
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
                                                    Belum ada diagnosa keperawatan
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>

                            <Field className="gap-1">
                                <FieldTitle className="text-[11px] font-medium text-[#475569]">
                                    Catatan Masalah Keperawatan (Text19)
                                </FieldTitle>
                                <Input
                                    value={masalahKeperawatan}
                                    onChange={(e) => setMasalahKeperawatan(e.target.value)}
                                    placeholder="Catatan tambahan masalah keperawatan..."
                                    className={inputSurfaceClass}
                                />
                            </Field>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* FOOTER AKSI TETAP DI BAWAH */}
            <Card className="shrink-0 border-[#9FB3AE] shadow-xs bg-[#F9FBFA] py-0 gap-0">
                <CardFooter className="flex flex-wrap items-center justify-end gap-2 px-3.5 py-2 bg-[#EEF4F2]">
                    {onCancel && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className={neutralOutlineBtnClass}
                            onClick={onCancel}
                        >
                            Tutup
                        </Button>
                    )}
                    <Button
                        type="submit"
                        size="sm"
                        className="h-7 bg-[#0F766E] hover:bg-[#115E59] text-white px-3 text-[11px] font-semibold"
                    >
                        <Save className="h-3.5 w-3.5 mr-1.5" />
                        Simpan Asesmen
                    </Button>
                </CardFooter>
            </Card>
        </form>
    )
}
