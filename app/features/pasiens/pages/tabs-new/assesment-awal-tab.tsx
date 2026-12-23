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
    AlertTriangle,
    User,
    ShieldAlert,
} from 'lucide-react'
import { useState, useMemo, type FormEvent, type Dispatch, type SetStateAction } from 'react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '~/components/ui/accordion'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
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
    keluhanUtama: string
    rps: string
    rpd: string
    rpk: string
    informasiLain: string
    risikoTinggiTriase: boolean
    riwayatPengobatan: boolean
    daftarObatRekonsiliasi: ObatRekonsiliasi[]
    metodeAnamnesa: 'auto anamnesa' | 'allo anamnesa'
    ketAnamnesa: string
    alatBantu: 'tidak' | 'tongkat' | 'kursi roda'
    cacatTubuh: 'tidak' | 'ya'
    ketCacatTubuh: string
    nyeri: 'tidak' | 'ya'
    metodeNyeri: '' | 'numeric' | 'wongbaker' | 'flacc' | 'nips'
    nilaiNyeri: number
    ketNyeri: string
    wb1: string
    flaccScores: { flacc1: number; flacc2: number; flacc3: number; flacc4: number; flacc5: number }
    nipsScores: { wajah: number; tangis: number; nafas: number; tungkai: number; sadar: number }
    kebEdukasi: 'tidak' | 'ya'
    ketKebEdukasi: string
    wajibIbadah: 'baligh' | 'belum baligh'
    halanganIbadah: 'halangan' | 'tidak halangan'
    thoharoh: 'berwudhu' | 'tayamum'
    sholat: 'berdiri' | 'duduk' | 'berbaring'
    diagnosaSpiritual: 'bisa melakukan ibadah standar' | 'perlu bimbingan' | 'lainnya'
    spiritualLainnya: string
    tambahanSpiritual: string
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
    jenisSkriningGizi: 'strong kidz' | 'dewasa'
    giziDewasaChecks: Record<string, boolean>
    giziAnakChecks: Record<string, boolean>
    skorGizi: number
    ketGizi: string
    kesimpulanGizi: string
    kondisiKhusus: boolean
    rujukAhliGizi: boolean
    jenisResikoJatuh: 'Asesmen HD' | 'humpty dumpty' | 'jatuh dewasa'
    risikoJatuhDewasaChecks: { RJD1: boolean; RJD2: boolean }
    humptyDumptySkor: '>=12' | '<12' | ''
    ketResikoJatuh: string
    tindakanResikoJatuh: string
    tindakanKepMandiri: string
    masalahKeperawatan: string
    daftarDiagnosa: DiagnosisKeperawatan[]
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

// --- DESIGN TOKENS DEFAULT WHITE ---
const cardWhiteClass = `${entryCardBaseClass} bg-white`
const cardHeaderWhiteClass = `${entryCardHeaderClass} bg-white`

const inputSurfaceClass = 'h-9 rounded-md bg-white px-3 text-sm shadow-none'

const textareaSurfaceClass = 'min-h-[84px] resize-y rounded-md bg-white px-3 py-2 text-sm shadow-none'

const actionOutlineClass = 'h-8 rounded-md bg-white px-3 text-xs font-medium'

const neutralOutlineBtnClass = 'h-8 rounded-md bg-white px-3 text-xs font-medium'

const tabListClass = 'h-9 rounded-md p-1'
const tabTriggerClass = 'h-7 rounded-sm px-3 text-xs font-medium'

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
    const jenisKelamin =
        (identitas as { JENIS_KELAMIN?: string; JK?: string } | undefined)?.JENIS_KELAMIN ||
        (identitas as { JENIS_KELAMIN?: string; JK?: string } | undefined)?.JK ||
        ''
    const isHemodialisa = poliId.toUpperCase() === 'HEMODIALIS'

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

    const hasilNyeri = useMemo(() => {
        if (nyeri === 'tidak' || !metodeNyeri) {
            return { skor: 0, keterangan: 'Tidak Nyeri' }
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
            if (total < 4) return { skor: total, keterangan: 'Nyeri Ringan' }
            if (total < 7) return { skor: total, keterangan: 'Nyeri Sedang' }
            return { skor: total, keterangan: 'Nyeri Berat' }
        }
        const totalNips =
            nipsScores.wajah + nipsScores.tangis + nipsScores.nafas + nipsScores.tungkai + nipsScores.sadar
        if (totalNips === 0) return { skor: 0, keterangan: 'Tidak Perlu Intervensi' }
        if (totalNips <= 3) return { skor: totalNips, keterangan: 'Intervensi Non-Farmakologis' }
        if (totalNips <= 5) return { skor: totalNips, keterangan: 'Terapi Analgetik Non-Opioid' }
        return { skor: totalNips, keterangan: 'Terapi Opioid' }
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

    const activeRisikoJatuhLabel = isHemodialisa ? hasilJatuhHd.hasil : statusRisikoJatuh
    const isJatuhHighRisk = activeRisikoJatuhLabel.toLowerCase().includes('tinggi')

    return (
        <form
            onSubmit={handleSimpan}
            className="relative flex-1 min-h-0 flex flex-col overflow-hidden select-none bg-white text-foreground"
        >
            {/* STICKY HEADER INFORMASI PASIEN & STATUS KLINIS */}
            <div className="sticky top-0 z-20 shrink-0 border-b bg-white/95 px-4 py-3 backdrop-blur-sm shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    {/* Identitas Pasien */}
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted text-foreground">
                                <User className="h-4 w-4" />
                            </div>
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="text-sm font-semibold">{namaPasien}</h2>
                                    <Badge variant="outline" className="h-5 px-2 font-mono text-xs font-medium">
                                        RM: {noRm}
                                    </Badge>
                                    <span className="text-xs text-muted-foreground">
                                        {usiaPasien} Thn {jenisKelamin ? `· ${jenisKelamin}` : ''}
                                    </span>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Asesmen Awal Keperawatan {isHemodialisa ? '· Unit Hemodialisa' : `· ${perawatan}`}
                                </p>
                            </div>
                        </div>

                        <Separator orientation="vertical" className="hidden h-7 md:block" />

                        {/* Indikator Risiko Klinis Cepat (Selalu Terlihat) */}
                        <div className="flex flex-wrap items-center gap-1.5">
                            <Badge
                                variant={risikoTinggiTriase ? 'destructive' : 'secondary'}
                                className="h-6 gap-1 px-2.5 text-xs font-medium"
                            >
                                {risikoTinggiTriase && <AlertTriangle className="h-3 w-3" />}
                                {risikoTinggiTriase ? 'Triase Risiko Tinggi' : 'Triase Standar'}
                            </Badge>

                            {nyeri === 'ya' && (
                                <Badge variant="outline" className="h-6 px-2.5 text-xs font-medium">
                                    Nyeri: Skor {hasilNyeri.skor} ({hasilNyeri.keterangan || 'Aktif'})
                                </Badge>
                            )}

                            {isJatuhHighRisk && (
                                <Badge variant="destructive" className="h-6 gap-1 px-2.5 text-xs font-semibold">
                                    <ShieldAlert className="h-3 w-3" />
                                    Jatuh: {activeRisikoJatuhLabel}
                                </Badge>
                            )}

                            {infoLainList.length > 0 && (
                                <Badge variant="outline" className="h-6 px-2.5 text-xs font-medium">
                                    {infoLainList.length} Catatan Alergi/Info
                                </Badge>
                            )}
                        </div>
                    </div>

                    {/* Kontrol Cepat Header */}
                    <div className="flex flex-wrap items-center gap-2">
                        <Label
                            className={`flex h-8 cursor-pointer items-center gap-2 rounded-md border px-3 text-xs transition-colors ${
                                risikoTinggiTriase
                                    ? 'border-destructive/50 bg-destructive/10 font-semibold text-destructive'
                                    : 'bg-white font-medium hover:bg-muted/50'
                            }`}
                        >
                            <Checkbox
                                checked={risikoTinggiTriase}
                                onCheckedChange={(checked) => setRisikoTinggiTriase(checked === true)}
                                className="h-4 w-4"
                            />
                            <span>Risiko Tinggi</span>
                        </Label>

                        <Label className="flex h-8 cursor-pointer items-center gap-2 rounded-md border bg-white px-3 text-xs font-medium transition-colors hover:bg-muted/50">
                            <Checkbox
                                checked={riwayatPengobatan}
                                onCheckedChange={(checked) => setRiwayatPengobatan(checked === true)}
                                className="h-4 w-4"
                            />
                            <span>Riwayat Pengobatan</span>
                        </Label>

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className={actionOutlineClass}
                            onClick={onOpenRekonsiliasiModal}
                        >
                            <Pill className="mr-1.5 h-3.5 w-3.5" />
                            Rekonsiliasi Obat
                        </Button>
                    </div>
                </div>
            </div>

            {/* AREA KONTEN SCROLLABLE */}
            <div className="flex-1 min-h-0 overflow-y-auto bg-white p-4 pb-20">
                <div className="mx-auto flex max-w-[1600px] flex-col gap-4">
                    {/* 1. PENGKAJIAN KEPERAWATAN & RIWAYAT ALERGI (PRIORITAS UTAMA) */}
                    <Card className={`${cardWhiteClass} gap-0 py-0 shadow-2xs`}>
                        <CardHeader
                            className={`${cardHeaderWhiteClass} flex-row items-center justify-between gap-3 px-4 py-3`}
                        >
                            <div>
                                <CardTitle className="text-sm font-semibold">
                                    Pengkajian Keperawatan &amp; Riwayat Alergi
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Anamnesa subjektif, riwayat penyakit, alergi, dan status fungsional pasien
                                </CardDescription>
                            </div>
                            <CardAction>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className={actionOutlineClass}
                                    onClick={() => handleAmbilSubjektifTerakhir('all')}
                                >
                                    Subjektif Terakhir
                                </Button>
                            </CardAction>
                        </CardHeader>

                        <CardContent className="flex flex-col gap-4 p-4">
                            {/* Keluhan Utama & RPS */}
                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                                <Field className="gap-1.5">
                                    <FieldTitle className="text-[13px] font-medium">
                                        Keluhan Utama <span className="text-destructive">*</span>
                                    </FieldTitle>
                                    <Textarea
                                        rows={3}
                                        value={keluhanUtama}
                                        onChange={(e) => setKeluhanUtama(sanitizeColon(e.target.value))}
                                        placeholder="Tuliskan keluhan utama pasien..."
                                        className={textareaSurfaceClass}
                                    />
                                </Field>

                                <Field className="gap-1.5">
                                    <FieldTitle className="text-[13px] font-medium">
                                        Riwayat Penyakit Sekarang <span className="text-destructive">*</span>
                                    </FieldTitle>
                                    <Textarea
                                        rows={3}
                                        value={rps}
                                        onChange={(e) => setRps(sanitizeColon(e.target.value))}
                                        placeholder="Tuliskan kronologi riwayat penyakit sekarang..."
                                        className={textareaSurfaceClass}
                                    />
                                </Field>
                            </div>

                            <Separator />

                            {/* Riwayat Penyakit Dahulu, Keluarga, Alergi, & Metode Anamnesa */}
                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                                {/* RIWAYAT PENYAKIT DAHULU */}
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[13px] font-medium">Riwayat Penyakit Dahulu</span>
                                        <div className="flex items-center gap-3">
                                            <button
                                                type="button"
                                                onClick={() => handleAmbilSubjektifTerakhir('rpd')}
                                                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                                            >
                                                <ArrowDownCircle className="h-3.5 w-3.5" />
                                                Tarik data
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setShowRpdInput((prev) => !prev)}
                                                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:opacity-80"
                                            >
                                                <Plus className="h-3.5 w-3.5 rounded-full bg-primary p-0.5 text-primary-foreground" />
                                                Tambah
                                            </button>
                                        </div>
                                    </div>

                                    {showRpdInput && (
                                        <div className="grid grid-cols-[1fr_1fr_auto] items-center gap-2 rounded-md border bg-muted/40 p-2">
                                            <Input
                                                autoFocus
                                                value={rpdPenyakitInput}
                                                onChange={(e) => setRpdPenyakitInput(e.target.value)}
                                                placeholder="Nama penyakit..."
                                                className="h-8 bg-white px-2.5 text-sm"
                                            />
                                            <Input
                                                value={rpdKetInput}
                                                onChange={(e) => setRpdKetInput(e.target.value)}
                                                placeholder="Keterangan..."
                                                className="h-8 bg-white px-2.5 text-sm"
                                            />
                                            <div className="flex items-center gap-1.5">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    className="h-8 px-2.5 text-xs"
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
                                                    size="sm"
                                                    className="h-8 bg-white px-2"
                                                    onClick={() => setShowRpdInput(false)}
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    <div className="overflow-hidden rounded-md border bg-white">
                                        <Table>
                                            <TableHeader className="bg-muted/50">
                                                <TableRow className="h-8 hover:bg-transparent">
                                                    <TableHead className="px-3 text-xs font-semibold">
                                                        Penyakit
                                                    </TableHead>
                                                    <TableHead className="px-3 text-xs font-semibold">
                                                        Keterangan
                                                    </TableHead>
                                                    <TableHead className="w-9 px-1" />
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {rpdList.length > 0 ? (
                                                    rpdList.map((item, idx) => (
                                                        <TableRow key={idx} className="h-8">
                                                            <TableCell className="px-3 py-1.5 text-sm">
                                                                {item.utama}
                                                            </TableCell>
                                                            <TableCell className="px-3 py-1.5 text-sm text-muted-foreground">
                                                                {item.keterangan || '-'}
                                                            </TableCell>
                                                            <TableCell className="px-1 py-1.5 text-center">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setRpdList((prev) =>
                                                                            prev.filter((_, i) => i !== idx),
                                                                        )
                                                                    }
                                                                    className="inline-flex items-center justify-center text-destructive hover:opacity-80"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </button>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))
                                                ) : (
                                                    <TableRow>
                                                        <TableCell
                                                            colSpan={3}
                                                            className="py-3 text-center text-xs text-muted-foreground"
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
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-[13px] font-medium">Riwayat Penyakit Keluarga</span>
                                        <div className="flex items-center gap-3">
                                            <button
                                                type="button"
                                                onClick={() => handleAmbilSubjektifTerakhir('rpk')}
                                                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                                            >
                                                <ArrowDownCircle className="h-3.5 w-3.5" />
                                                Tarik data
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setShowRpkInput((prev) => !prev)}
                                                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:opacity-80"
                                            >
                                                <Plus className="h-3.5 w-3.5 rounded-full bg-primary p-0.5 text-primary-foreground" />
                                                Tambah
                                            </button>
                                        </div>
                                    </div>

                                    {showRpkInput && (
                                        <div className="grid grid-cols-[1fr_1fr_auto] items-center gap-2 rounded-md border bg-muted/40 p-2">
                                            <Input
                                                autoFocus
                                                value={rpkPenyakitInput}
                                                onChange={(e) => setRpkPenyakitInput(e.target.value)}
                                                placeholder="Nama penyakit..."
                                                className="h-8 bg-white px-2.5 text-sm"
                                            />
                                            <Input
                                                value={rpkKetInput}
                                                onChange={(e) => setRpkKetInput(e.target.value)}
                                                placeholder="Keterangan..."
                                                className="h-8 bg-white px-2.5 text-sm"
                                            />
                                            <div className="flex items-center gap-1.5">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    className="h-8 px-2.5 text-xs"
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
                                                    size="sm"
                                                    className="h-8 bg-white px-2"
                                                    onClick={() => setShowRpkInput(false)}
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    <div className="overflow-hidden rounded-md border bg-white">
                                        <Table>
                                            <TableHeader className="bg-muted/50">
                                                <TableRow className="h-8 hover:bg-transparent">
                                                    <TableHead className="px-3 text-xs font-semibold">
                                                        Penyakit
                                                    </TableHead>
                                                    <TableHead className="px-3 text-xs font-semibold">
                                                        Keterangan
                                                    </TableHead>
                                                    <TableHead className="w-9 px-1" />
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {rpkList.length > 0 ? (
                                                    rpkList.map((item, idx) => (
                                                        <TableRow key={idx} className="h-8">
                                                            <TableCell className="px-3 py-1.5 text-sm">
                                                                {item.utama}
                                                            </TableCell>
                                                            <TableCell className="px-3 py-1.5 text-sm text-muted-foreground">
                                                                {item.keterangan || '-'}
                                                            </TableCell>
                                                            <TableCell className="px-1 py-1.5 text-center">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setRpkList((prev) =>
                                                                            prev.filter((_, i) => i !== idx),
                                                                        )
                                                                    }
                                                                    className="inline-flex items-center justify-center text-destructive hover:opacity-80"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </button>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))
                                                ) : (
                                                    <TableRow>
                                                        <TableCell
                                                            colSpan={3}
                                                            className="py-3 text-center text-xs text-muted-foreground"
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
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold">
                                            Alergi dan Informasi Lain
                                            {infoLainList.length > 0 && (
                                                <Badge className="h-4 px-1.5 text-[10px]">{infoLainList.length}</Badge>
                                            )}
                                        </span>
                                        <div className="flex items-center gap-3">
                                            <button
                                                type="button"
                                                onClick={() => handleAmbilSubjektifTerakhir('infoLain')}
                                                className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                                            >
                                                <ArrowDownCircle className="h-3.5 w-3.5" />
                                                Tarik data
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setShowInfoLainInput((prev) => !prev)}
                                                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:opacity-80"
                                            >
                                                <Plus className="h-3.5 w-3.5 rounded-full bg-primary p-0.5 text-primary-foreground" />
                                                Tambah
                                            </button>
                                        </div>
                                    </div>

                                    {showInfoLainInput && (
                                        <div className="grid grid-cols-[1fr_1fr_1fr_auto] items-center gap-2 rounded-md border bg-muted/40 p-2">
                                            <Input
                                                autoFocus
                                                value={infoLainUtamaInput}
                                                onChange={(e) => setInfoLainUtamaInput(e.target.value)}
                                                placeholder="Alergi / informasi..."
                                                className="h-8 bg-white px-2.5 text-sm"
                                            />
                                            <Input
                                                value={infoLainPemicuInput}
                                                onChange={(e) => setInfoLainPemicuInput(e.target.value)}
                                                placeholder="Pemicu..."
                                                className="h-8 bg-white px-2.5 text-sm"
                                            />
                                            <Input
                                                value={infoLainKetInput}
                                                onChange={(e) => setInfoLainKetInput(e.target.value)}
                                                placeholder="Keterangan..."
                                                className="h-8 bg-white px-2.5 text-sm"
                                            />
                                            <div className="flex items-center gap-1.5">
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    className="h-8 px-2.5 text-xs"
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
                                                    size="sm"
                                                    className="h-8 bg-white px-2"
                                                    onClick={() => setShowInfoLainInput(false)}
                                                >
                                                    <X className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </div>
                                    )}

                                    <div className="overflow-hidden rounded-md border bg-white">
                                        <Table>
                                            <TableHeader className="bg-muted/50">
                                                <TableRow className="h-8 hover:bg-transparent">
                                                    <TableHead className="px-3 text-xs font-semibold">
                                                        Alergi / Info
                                                    </TableHead>
                                                    <TableHead className="px-3 text-xs font-semibold">
                                                        Pemicu
                                                    </TableHead>
                                                    <TableHead className="px-3 text-xs font-semibold">
                                                        Keterangan
                                                    </TableHead>
                                                    <TableHead className="w-9 px-1" />
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {infoLainList.length > 0 ? (
                                                    infoLainList.map((item, idx) => (
                                                        <TableRow key={idx} className="h-8">
                                                            <TableCell className="px-3 py-1.5 text-sm font-medium">
                                                                {item.utama}
                                                            </TableCell>
                                                            <TableCell className="px-3 py-1.5 text-sm text-muted-foreground">
                                                                {item.pemicu || '-'}
                                                            </TableCell>
                                                            <TableCell className="px-3 py-1.5 text-sm text-muted-foreground">
                                                                {item.keterangan || '-'}
                                                            </TableCell>
                                                            <TableCell className="px-1 py-1.5 text-center">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setInfoLainList((prev) =>
                                                                            prev.filter((_, i) => i !== idx),
                                                                        )
                                                                    }
                                                                    className="inline-flex items-center justify-center text-destructive hover:opacity-80"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </button>
                                                            </TableCell>
                                                        </TableRow>
                                                    ))
                                                ) : (
                                                    <TableRow>
                                                        <TableCell
                                                            colSpan={4}
                                                            className="py-3 text-center text-xs text-muted-foreground"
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
                                <Field className="gap-2">
                                    <FieldTitle className="text-[13px] font-medium">Metode Anamnesa</FieldTitle>
                                    <div className="flex flex-wrap items-center gap-3">
                                        <Tabs
                                            value={metodeAnamnesa}
                                            onValueChange={(v) => setMetodeAnamnesa(v as typeof metodeAnamnesa)}
                                        >
                                            <TabsList className={tabListClass}>
                                                <TabsTrigger value="auto anamnesa" className={tabTriggerClass}>
                                                    Auto Anamnesa
                                                </TabsTrigger>
                                                <TabsTrigger value="allo anamnesa" className={tabTriggerClass}>
                                                    Allo Anamnesa
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                        {metodeAnamnesa === 'allo anamnesa' && (
                                            <Input
                                                value={ketAnamnesa}
                                                onChange={(e) => setKetAnamnesa(e.target.value)}
                                                className={`min-w-[200px] flex-1 ${inputSurfaceClass}`}
                                                placeholder="Sebutkan sumber anamnesa..."
                                            />
                                        )}
                                    </div>
                                </Field>
                            </div>

                            <Separator />

                            {/* ALAT BANTU & CACAT TUBUH */}
                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                                <Field className="gap-2">
                                    <FieldTitle className="text-[13px] font-medium">Alat Bantu</FieldTitle>
                                    <Tabs
                                        value={alatBantu}
                                        onValueChange={(v) => setAlatBantu(v as typeof alatBantu)}
                                        className="w-full"
                                    >
                                        <TabsList className={`grid w-full grid-cols-3 ${tabListClass}`}>
                                            <TabsTrigger value="tidak" className={tabTriggerClass}>
                                                Tidak
                                            </TabsTrigger>
                                            <TabsTrigger value="tongkat" className={tabTriggerClass}>
                                                Tongkat
                                            </TabsTrigger>
                                            <TabsTrigger value="kursi roda" className={tabTriggerClass}>
                                                Kursi Roda
                                            </TabsTrigger>
                                        </TabsList>
                                    </Tabs>
                                </Field>

                                <Field className="gap-2">
                                    <FieldTitle className="text-[13px] font-medium">
                                        Cacat Tubuh &amp; Status Fungsional (ADL)
                                    </FieldTitle>
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <Tabs
                                            value={cacatTubuh}
                                            onValueChange={(v) => setCacatTubuh(v as 'tidak' | 'ya')}
                                        >
                                            <TabsList className={tabListClass}>
                                                <TabsTrigger value="tidak" className={tabTriggerClass}>
                                                    Tidak
                                                </TabsTrigger>
                                                <TabsTrigger value="ya" className={tabTriggerClass}>
                                                    Ada
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                        {cacatTubuh === 'ya' && (
                                            <Input
                                                value={ketCacatTubuh}
                                                onChange={(e) => setKetCacatTubuh(e.target.value)}
                                                className={`min-w-[160px] flex-1 ${inputSurfaceClass}`}
                                                placeholder="Sebutkan cacat tubuh..."
                                            />
                                        )}
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className={actionOutlineClass}
                                            onClick={onOpenAdlModal}
                                        >
                                            Isi ADL
                                        </Button>
                                    </div>
                                </Field>
                            </div>
                        </CardContent>
                    </Card>

                    {/* 2. DAFTAR OBAT DIGUNAKAN (REKONSILIASI OBAT AKTIF) */}
                    {daftarObat.length > 0 && (
                        <Card className={`${cardWhiteClass} gap-0 py-0 shadow-2xs`}>
                            <CardHeader className={`${cardHeaderWhiteClass} px-4 py-3`}>
                                <CardTitle className="text-sm font-semibold">
                                    Daftar Obat Digunakan (Rekonsiliasi)
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="p-4">
                                <div className="overflow-hidden rounded-md border bg-white">
                                    <Table>
                                        <TableHeader className="bg-muted/50">
                                            <TableRow className="h-8">
                                                <TableHead className="px-3 text-xs font-semibold">Nama Obat</TableHead>
                                                <TableHead className="px-3 text-xs font-semibold">Dosis</TableHead>
                                                <TableHead className="px-3 text-xs font-semibold">
                                                    Penggunaan Terakhir
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {daftarObat.map((obat, idx) => (
                                                <TableRow key={idx} className="h-8">
                                                    <TableCell className="px-3 py-1.5 text-sm">
                                                        {obat.namaObat}
                                                    </TableCell>
                                                    <TableCell className="px-3 py-1.5 text-sm text-muted-foreground">
                                                        {obat.dosis}
                                                    </TableCell>
                                                    <TableCell className="px-3 py-1.5 text-sm text-muted-foreground">
                                                        {obat.penggunaanTerakhir}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* 3. SKRINING RISIKO JATUH & SKRINING GIZI (KESELAMATAN PASIEN KRITIS) */}
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        {/* CARD RISIKO JATUH (HEMODIALISA ATAU STANDAR) */}
                        {isHemodialisa ? (
                            <Card className={`${cardWhiteClass} flex flex-col gap-0 py-0 shadow-2xs`}>
                                <CardHeader
                                    className={`${cardHeaderWhiteClass} flex-row items-center justify-between gap-2 px-4 py-3`}
                                >
                                    <div>
                                        <CardTitle className="text-sm font-semibold">
                                            Asesmen Risiko Jatuh &amp; Nutrisi HD
                                        </CardTitle>
                                        <CardDescription className="text-xs">
                                            Skala Morse &amp; Nutrisi khusus unit Hemodialisa
                                        </CardDescription>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className={actionOutlineClass}
                                        onClick={onOpenAssesmenHd}
                                    >
                                        <Activity className="mr-1.5 h-3.5 w-3.5" />
                                        Form Asesmen HD
                                    </Button>
                                </CardHeader>
                                <CardContent className="flex flex-1 flex-col justify-between gap-3 p-4">
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <Field className="gap-1.5">
                                            <FieldTitle className="text-xs font-medium">1. Riwayat Jatuh</FieldTitle>
                                            <Tabs
                                                value={hdRiwayatJatuh}
                                                onValueChange={(v) => setHdRiwayatJatuh(v as '0' | '1')}
                                            >
                                                <TabsList className={`grid w-full grid-cols-2 ${tabListClass}`}>
                                                    <TabsTrigger value="0" className={tabTriggerClass}>
                                                        Tidak (0)
                                                    </TabsTrigger>
                                                    <TabsTrigger value="1" className={tabTriggerClass}>
                                                        Ya (25)
                                                    </TabsTrigger>
                                                </TabsList>
                                            </Tabs>
                                        </Field>
                                        <Field className="gap-1.5">
                                            <FieldTitle className="text-xs font-medium">
                                                2. Diagnosa Sekunder
                                            </FieldTitle>
                                            <Tabs
                                                value={hdDiagnosaSekunder}
                                                onValueChange={(v) => setHdDiagnosaSekunder(v as '0' | '1')}
                                            >
                                                <TabsList className={`grid w-full grid-cols-2 ${tabListClass}`}>
                                                    <TabsTrigger value="0" className={tabTriggerClass}>
                                                        Tidak (0)
                                                    </TabsTrigger>
                                                    <TabsTrigger value="1" className={tabTriggerClass}>
                                                        Ya (15)
                                                    </TabsTrigger>
                                                </TabsList>
                                            </Tabs>
                                        </Field>
                                    </div>

                                    <Field className="gap-1.5">
                                        <FieldTitle className="text-xs font-medium">3. Alat Bantu Jalan</FieldTitle>
                                        <Tabs
                                            value={hdAlatBantu}
                                            onValueChange={(v) => setHdAlatBantu(v as typeof hdAlatBantu)}
                                        >
                                            <TabsList className={`grid w-full grid-cols-3 ${tabListClass}`}>
                                                <TabsTrigger value="Normal" className={tabTriggerClass}>
                                                    Normal (0)
                                                </TabsTrigger>
                                                <TabsTrigger value="Penopang, tongkat" className={tabTriggerClass}>
                                                    Tongkat (15)
                                                </TabsTrigger>
                                                <TabsTrigger value="Furnitur" className={tabTriggerClass}>
                                                    Furnitur (30)
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                    </Field>

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <Field className="gap-1.5">
                                            <FieldTitle className="text-xs font-medium">
                                                4. Terapi Heparin Lock
                                            </FieldTitle>
                                            <Tabs value={hdHeparin} onValueChange={(v) => setHdHeparin(v as '0' | '1')}>
                                                <TabsList className={`grid w-full grid-cols-2 ${tabListClass}`}>
                                                    <TabsTrigger value="0" className={tabTriggerClass}>
                                                        Tidak (0)
                                                    </TabsTrigger>
                                                    <TabsTrigger value="1" className={tabTriggerClass}>
                                                        Ya (25)
                                                    </TabsTrigger>
                                                </TabsList>
                                            </Tabs>
                                        </Field>
                                        <Field className="gap-1.5">
                                            <FieldTitle className="text-xs font-medium">6. Status Mental</FieldTitle>
                                            <Tabs
                                                value={hdStatusMental}
                                                onValueChange={(v) => setHdStatusMental(v as typeof hdStatusMental)}
                                            >
                                                <TabsList className={`grid w-full grid-cols-2 ${tabListClass}`}>
                                                    <TabsTrigger
                                                        value="Orientasi Sesuai Kemampuan"
                                                        className={tabTriggerClass}
                                                    >
                                                        Sesuai (0)
                                                    </TabsTrigger>
                                                    <TabsTrigger value="Lupa keterbatasan" className={tabTriggerClass}>
                                                        Lupa (15)
                                                    </TabsTrigger>
                                                </TabsList>
                                            </Tabs>
                                        </Field>
                                    </div>

                                    <Field className="gap-1.5">
                                        <FieldTitle className="text-xs font-medium">5. Cara Berjalan</FieldTitle>
                                        <Tabs
                                            value={hdCaraJalan}
                                            onValueChange={(v) => setHdCaraJalan(v as typeof hdCaraJalan)}
                                        >
                                            <TabsList className={`grid w-full grid-cols-3 ${tabListClass}`}>
                                                <TabsTrigger
                                                    value="Normal/bedrest/imobilitas"
                                                    className={tabTriggerClass}
                                                >
                                                    Normal (0)
                                                </TabsTrigger>
                                                <TabsTrigger value="Lemah" className={tabTriggerClass}>
                                                    Lemah (15)
                                                </TabsTrigger>
                                                <TabsTrigger value="Terganggu" className={tabTriggerClass}>
                                                    Terganggu (30)
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                    </Field>

                                    <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2 text-xs">
                                        <span className="font-medium">Hasil Jatuh HD: Skor {hasilJatuhHd.skor}</span>
                                        <Badge variant="outline" className="bg-white text-xs font-semibold">
                                            {hasilJatuhHd.hasil}
                                        </Badge>
                                    </div>

                                    <Separator />

                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <Field className="gap-1.5">
                                            <FieldTitle className="text-xs font-medium">Penurunan BB 6 Bln</FieldTitle>
                                            <Tabs
                                                value={hdPerubahanBb}
                                                onValueChange={(v) => setHdPerubahanBb(v as '0' | '1')}
                                            >
                                                <TabsList className={`grid w-full grid-cols-2 ${tabListClass}`}>
                                                    <TabsTrigger value="0" className={tabTriggerClass}>
                                                        Tidak (0)
                                                    </TabsTrigger>
                                                    <TabsTrigger value="1" className={tabTriggerClass}>
                                                        Ya (2)
                                                    </TabsTrigger>
                                                </TabsList>
                                            </Tabs>
                                        </Field>
                                        <Field className="gap-1.5">
                                            <FieldTitle className="text-xs font-medium">
                                                Intake Makanan Turun
                                            </FieldTitle>
                                            <Tabs
                                                value={hdIntakeMakan}
                                                onValueChange={(v) => setHdIntakeMakan(v as '0' | '1')}
                                            >
                                                <TabsList className={`grid w-full grid-cols-2 ${tabListClass}`}>
                                                    <TabsTrigger value="0" className={tabTriggerClass}>
                                                        Tidak (0)
                                                    </TabsTrigger>
                                                    <TabsTrigger value="1" className={tabTriggerClass}>
                                                        Ya (1)
                                                    </TabsTrigger>
                                                </TabsList>
                                            </Tabs>
                                        </Field>
                                    </div>

                                    {hdPerubahanBb === '1' && (
                                        <Field className="gap-1.5">
                                            <FieldTitle className="text-xs font-medium">
                                                Jumlah Penurunan BB
                                            </FieldTitle>
                                            <Tabs
                                                value={hdJumlahBbTurun}
                                                onValueChange={(v) => setHdJumlahBbTurun(v as typeof hdJumlahBbTurun)}
                                            >
                                                <TabsList className={`grid w-full grid-cols-4 ${tabListClass}`}>
                                                    {(
                                                        ['0,5-5 kg', '> 5 - 10 kg', '10 - 15 kg', '> 15 kg'] as const
                                                    ).map((opt) => (
                                                        <TabsTrigger key={opt} value={opt} className={tabTriggerClass}>
                                                            {opt}
                                                        </TabsTrigger>
                                                    ))}
                                                </TabsList>
                                            </Tabs>
                                        </Field>
                                    )}

                                    <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2 text-xs">
                                        <span className="font-medium">Skor Nutrisi HD: {hasilNutrisiHd.skor}</span>
                                        <span className="font-semibold">{hasilNutrisiHd.hasil}</span>
                                    </div>
                                </CardContent>
                            </Card>
                        ) : (
                            <Card className={`${cardWhiteClass} flex flex-col gap-0 py-0 shadow-2xs`}>
                                <CardHeader
                                    className={`${cardHeaderWhiteClass} flex-row items-center justify-between gap-2 px-4 py-3`}
                                >
                                    <div>
                                        <CardTitle className="text-sm font-semibold">
                                            {isAnakJatuh
                                                ? 'Risiko Jatuh Anak (Humpty Dumpty)'
                                                : 'Risiko Jatuh Dewasa (Get Up and Go)'}
                                        </CardTitle>
                                        <CardDescription className="text-xs">
                                            Penilaian risiko jatuh otomatis mengisi langkah pencegahan
                                        </CardDescription>
                                    </div>
                                    <Badge
                                        variant={statusRisikoJatuh.includes('Tinggi') ? 'destructive' : 'secondary'}
                                        className="h-6 px-2.5 text-xs font-semibold"
                                    >
                                        {statusRisikoJatuh}
                                    </Badge>
                                </CardHeader>
                                <CardContent className="flex flex-1 flex-col justify-between gap-4 p-4">
                                    <div className="flex flex-col gap-3">
                                        {isAnakJatuh ? (
                                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                                <button
                                                    type="button"
                                                    onClick={() => handleSelectHumptyDumpty('>=12')}
                                                    className={`rounded-lg border p-3 text-left text-sm font-medium transition-colors ${
                                                        humptyDumpty === '>=12'
                                                            ? 'border-destructive bg-destructive/10 text-destructive'
                                                            : 'bg-white hover:bg-muted/50'
                                                    }`}
                                                >
                                                    Skor &gt;= 12 (Resiko Tinggi)
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleSelectHumptyDumpty('<12')}
                                                    className={`rounded-lg border p-3 text-left text-sm font-medium transition-colors ${
                                                        humptyDumpty === '<12'
                                                            ? 'border-primary bg-primary/10 text-primary'
                                                            : 'bg-white hover:bg-muted/50'
                                                    }`}
                                                >
                                                    Skor &lt; 12 (Resiko Rendah)
                                                </button>
                                            </div>
                                        ) : (
                                            risikoJatuhDewasaQuestions.map((q) => (
                                                <Label
                                                    key={q.id}
                                                    className="flex cursor-pointer items-start gap-2.5 rounded-md border border-transparent p-1.5 text-sm font-normal transition-colors hover:border-border hover:bg-muted/40"
                                                >
                                                    <Checkbox
                                                        checked={rjdChecks[q.id as 'RJD1' | 'RJD2']}
                                                        onCheckedChange={(c) =>
                                                            handleToggleRjd(q.id as 'RJD1' | 'RJD2', c === true)
                                                        }
                                                        className="mt-0.5 h-4 w-4 shrink-0"
                                                    />
                                                    <span className="leading-snug">{q.label}</span>
                                                </Label>
                                            ))
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-2 rounded-lg border bg-muted/40 p-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-medium">Kesimpulan Risiko Jatuh</span>
                                            <Badge
                                                variant={
                                                    statusRisikoJatuh.includes('Tinggi') ? 'destructive' : 'outline'
                                                }
                                                className="h-5 bg-white px-2 text-xs font-semibold"
                                            >
                                                {statusRisikoJatuh}
                                            </Badge>
                                        </div>
                                        <p className="text-xs leading-relaxed text-muted-foreground">
                                            {statusRisikoJatuh.includes('Tinggi')
                                                ? 'Pasien berisiko tinggi jatuh. Pasang penanda risiko jatuh dan pastikan pendampingan penuh.'
                                                : statusRisikoJatuh.includes('Rendah')
                                                  ? 'Pasien berisiko rendah jatuh. Lakukan edukasi mobilisasi aman kepada pasien dan keluarga.'
                                                  : 'Tidak ditemukan indikasi risiko jatuh saat pengkajian awal.'}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {/* CARD SKRINING GIZI */}
                        <Card className={`${cardWhiteClass} flex flex-col gap-0 py-0 shadow-2xs`}>
                            <CardHeader
                                className={`${cardHeaderWhiteClass} flex-row items-center justify-between gap-2 px-4 py-3`}
                            >
                                <div>
                                    <CardTitle className="text-sm font-semibold">
                                        {isAnakGizi ? 'Skrining Gizi Anak (Strong Kidz)' : 'Skrining Gizi pada Dewasa'}
                                    </CardTitle>
                                    <CardDescription className="text-xs">
                                        {isAnakGizi
                                            ? 'Kriteria penilaian gizi pasien usia kurang dari 17 tahun'
                                            : 'Kriteria penilaian gizi pasien usia 17 tahun ke atas'}
                                    </CardDescription>
                                </div>
                                <Badge
                                    variant={hasilGizi.skor >= 3 ? 'destructive' : 'secondary'}
                                    className="h-6 px-2.5 text-xs font-semibold"
                                >
                                    Skor: {hasilGizi.skor}
                                </Badge>
                            </CardHeader>
                            <CardContent className="flex flex-1 flex-col justify-between gap-4 p-4">
                                <div className="flex flex-col gap-2.5">
                                    {isAnakGizi
                                        ? giziAnakStrongKidzQuestions.map((q) => (
                                              <Label
                                                  key={q.id}
                                                  className="flex cursor-pointer items-start gap-2.5 rounded-md border border-transparent p-1.5 text-sm font-normal transition-colors hover:border-border hover:bg-muted/40"
                                              >
                                                  <Checkbox
                                                      checked={!!giziAnakChecks[q.id]}
                                                      onCheckedChange={(c) =>
                                                          setGiziAnakChecks((prev) => ({
                                                              ...prev,
                                                              [q.id]: c === true,
                                                          }))
                                                      }
                                                      className="mt-0.5 h-4 w-4 shrink-0"
                                                  />
                                                  <span className="leading-snug">{q.label}</span>
                                              </Label>
                                          ))
                                        : giziDewasaQuestions.map((q) => (
                                              <Label
                                                  key={q.id}
                                                  className="flex cursor-pointer items-start gap-2.5 rounded-md border border-transparent p-1.5 text-sm font-normal transition-colors hover:border-border hover:bg-muted/40"
                                              >
                                                  <Checkbox
                                                      checked={!!giziDewasaChecks[q.id]}
                                                      onCheckedChange={(c) =>
                                                          setGiziDewasaChecks((prev) => ({
                                                              ...prev,
                                                              [q.id]: c === true,
                                                          }))
                                                      }
                                                      className="mt-0.5 h-4 w-4 shrink-0"
                                                  />
                                                  <span className="leading-snug">{q.label}</span>
                                              </Label>
                                          ))}
                                </div>

                                <div className="flex flex-col gap-3">
                                    <div className="flex flex-col gap-1.5 rounded-lg border bg-muted/40 p-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-xs font-semibold">{hasilGizi.keterangan}</p>
                                            <Badge
                                                variant={hasilGizi.skor >= 3 ? 'destructive' : 'outline'}
                                                className="h-5 bg-white px-2 text-xs font-semibold"
                                            >
                                                {hasilGizi.skor >= 3 ? 'Berisiko' : 'Aman'}
                                            </Badge>
                                        </div>
                                        <p className="text-xs leading-relaxed text-muted-foreground">
                                            {hasilGizi.kesimpulan}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-4 pt-1">
                                        <Label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                                            <Checkbox
                                                checked={kondisiKhusus}
                                                onCheckedChange={(c) => setKondisiKhusus(c === true)}
                                                className="h-4 w-4"
                                            />
                                            Pasien Kondisi Khusus
                                        </Label>

                                        <Label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                                            <Checkbox
                                                checked={rujukAhliGizi}
                                                onCheckedChange={(c) => setRujukAhliGizi(c === true)}
                                                className="h-4 w-4"
                                            />
                                            Rekomendasi Rujuk Ahli Gizi
                                        </Label>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* 4. KHUSUS HD: INTERVENSI KEPERAWATAN HD */}
                    {isHemodialisa && (
                        <Card className={`${cardWhiteClass} gap-0 py-0 shadow-2xs`}>
                            <CardHeader className={`${cardHeaderWhiteClass} px-4 py-3`}>
                                <CardTitle className="text-sm font-semibold">
                                    Intervensi Keperawatan Hemodialisa
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-3 p-4">
                                <div className="relative flex gap-2">
                                    <Input
                                        value={queryIntervensiHd}
                                        onChange={(e) => setQueryIntervensiHd(e.target.value)}
                                        placeholder="Cari atau ketik intervensi HD..."
                                        className={`flex-1 ${inputSurfaceClass}`}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className={actionOutlineClass}
                                        onClick={() => tambahIntervensiHd({ intervensi: queryIntervensiHd.trim() })}
                                    >
                                        <Plus className="mr-1.5 h-3.5 w-3.5" />
                                        Tambah
                                    </Button>
                                    {filteredMasterIntervensi.length > 0 && (
                                        <div className="absolute left-0 right-0 top-10 z-20 max-h-44 overflow-y-auto rounded-md border bg-white shadow-md">
                                            {filteredMasterIntervensi.map((item, idx) => (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => tambahIntervensiHd(item)}
                                                    className="block w-full px-3 py-2 text-left text-sm hover:bg-muted/50"
                                                >
                                                    {item.intervensi}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div className="overflow-hidden rounded-md border bg-white">
                                    <Table>
                                        <TableBody>
                                            {daftarIntervensiHd.length > 0 ? (
                                                daftarIntervensiHd.map((item, idx) => (
                                                    <TableRow key={idx} className="h-8">
                                                        <TableCell className="px-3 py-1.5 text-sm">
                                                            {item.intervensi}
                                                        </TableCell>
                                                        <TableCell className="w-9 px-1 py-1.5 text-center">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    setDaftarIntervensiHd((p) =>
                                                                        p.filter((_, i) => i !== idx),
                                                                    )
                                                                }
                                                                className="text-destructive hover:opacity-80"
                                                            >
                                                                <X className="h-4 w-4" />
                                                            </button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell className="py-3 text-center text-xs text-muted-foreground">
                                                        Belum ada intervensi HD dipilih
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* 5. PENGKAJIAN NYERI, KEBUTUHAN EDUKASI & METODE SKALA NYERI */}
                    <Card className={`${cardWhiteClass} flex flex-col gap-0 py-0 shadow-2xs`}>
                        <CardHeader
                            className={`${cardHeaderWhiteClass} flex-row items-center justify-between gap-2 px-4 py-3`}
                        >
                            <div>
                                <CardTitle className="text-sm font-semibold">
                                    Pengkajian Nyeri &amp; Kebutuhan Edukasi
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Penilaian keluhan nyeri dan informasi edukasi pasien
                                </CardDescription>
                            </div>
                            <CardAction>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className={actionOutlineClass}
                                    onClick={onOpenNyeriModal}
                                >
                                    Tampilkan Nyeri
                                </Button>
                            </CardAction>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-4 p-4">
                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                                <Field className="gap-2">
                                    <FieldTitle className="text-[13px] font-medium">Keluhan Nyeri</FieldTitle>
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <Tabs
                                            value={nyeri}
                                            onValueChange={(v) => {
                                                const val = v as 'tidak' | 'ya'
                                                setNyeri(val)
                                                if (val === 'ya' && !metodeNyeri) setMetodeNyeri('numeric')
                                            }}
                                        >
                                            <TabsList className={tabListClass}>
                                                <TabsTrigger value="tidak" className={tabTriggerClass}>
                                                    Tidak Nyeri
                                                </TabsTrigger>
                                                <TabsTrigger value="ya" className={tabTriggerClass}>
                                                    Ada Nyeri
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                        <Badge variant="outline" className="px-2.5 py-1 text-xs font-medium">
                                            {nyeri === 'ya'
                                                ? `Skor ${hasilNyeri.skor} · ${hasilNyeri.keterangan || 'Pilih Skala'}`
                                                : 'Skor 0 · Tidak Nyeri'}
                                        </Badge>
                                    </div>
                                </Field>

                                <Field className="gap-2">
                                    <FieldTitle className="text-[13px] font-medium">
                                        Kebutuhan Edukasi Pasien &amp; Keluarga
                                    </FieldTitle>
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <Tabs
                                            value={kebEdukasi}
                                            onValueChange={(v) => setKebEdukasi(v as 'tidak' | 'ya')}
                                        >
                                            <TabsList className={tabListClass}>
                                                <TabsTrigger value="tidak" className={tabTriggerClass}>
                                                    Tidak Ada
                                                </TabsTrigger>
                                                <TabsTrigger value="ya" className={tabTriggerClass}>
                                                    Ada Kebutuhan
                                                </TabsTrigger>
                                            </TabsList>
                                        </Tabs>
                                        {kebEdukasi === 'ya' && (
                                            <Input
                                                className={`min-w-[200px] flex-1 ${inputSurfaceClass}`}
                                                placeholder="Sebutkan topik edukasi yang dibutuhkan..."
                                                value={ketKebEdukasi}
                                                onChange={(e) => setKetKebEdukasi(e.target.value)}
                                            />
                                        )}
                                    </div>
                                </Field>
                            </div>
                        </CardContent>
                    </Card>

                    {/* METODE SKALA NYERI (MUNCUL SAAT ADA NYERI) */}
                    {nyeri === 'ya' && (
                        <Card className={`${cardWhiteClass} gap-0 py-0 shadow-2xs`}>
                            <CardHeader
                                className={`${cardHeaderWhiteClass} flex-row items-center justify-between gap-2 px-4 py-3`}
                            >
                                <div>
                                    <CardTitle className="text-sm font-semibold">Metode Skala Nyeri</CardTitle>
                                    <CardDescription className="text-xs">
                                        Pilih instrumen pengukuran nyeri yang sesuai dengan usia dan kondisi pasien
                                    </CardDescription>
                                </div>
                                <Badge variant="outline" className="h-6 px-2.5 text-xs font-semibold">
                                    Skor {hasilNyeri.skor} · {hasilNyeri.keterangan || 'Pilih Skala'}
                                </Badge>
                            </CardHeader>
                            <CardContent className="flex flex-col gap-4 p-4">
                                <Tabs
                                    value={metodeNyeri}
                                    onValueChange={(v) => setMetodeNyeri(v as typeof metodeNyeri)}
                                    className="w-full"
                                >
                                    <TabsList className={`grid w-full grid-cols-2 sm:grid-cols-4 ${tabListClass}`}>
                                        <TabsTrigger value="numeric" className={tabTriggerClass}>
                                            Numeric
                                        </TabsTrigger>
                                        <TabsTrigger value="wongbaker" className={tabTriggerClass}>
                                            Wong-Baker
                                        </TabsTrigger>
                                        <TabsTrigger value="flacc" className={tabTriggerClass}>
                                            FLACC
                                        </TabsTrigger>
                                        <TabsTrigger value="nips" className={tabTriggerClass}>
                                            NIPS
                                        </TabsTrigger>
                                    </TabsList>
                                </Tabs>

                                {metodeNyeri === 'numeric' && (
                                    <div className="flex flex-wrap items-center gap-3 rounded-lg border bg-white p-3">
                                        <Input
                                            type="number"
                                            min={0}
                                            max={10}
                                            value={numericNyeri}
                                            onChange={(e) => setNumericNyeri(e.target.value)}
                                            placeholder="0 - 10"
                                            className="h-9 w-28 bg-white text-sm"
                                        />
                                        <span className="text-xs font-medium">
                                            {hasilNyeri.keterangan || 'Masukkan skor nyeri (0 hingga 10)'}
                                        </span>
                                    </div>
                                )}

                                {metodeNyeri === 'wongbaker' && (
                                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                                        {wongBakerOptions.map((opt) => (
                                            <button
                                                key={opt.wb}
                                                type="button"
                                                onClick={() => setWbSelected(opt.wb)}
                                                className={`rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors ${
                                                    wbSelected === opt.wb
                                                        ? 'border-primary bg-primary text-primary-foreground'
                                                        : 'bg-white hover:bg-muted/50'
                                                }`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {metodeNyeri === 'flacc' && (
                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                                        {flaccCategories.map((cat) => (
                                            <div
                                                key={cat.key}
                                                className="flex flex-col gap-1.5 rounded-lg border bg-white p-3"
                                            >
                                                <span className="text-xs font-semibold">{cat.title}</span>
                                                <div className="grid gap-1.5">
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
                                                            className={`rounded-md border px-2.5 py-1.5 text-left text-xs transition-colors ${
                                                                flaccScores[cat.key] === idx
                                                                    ? 'border-primary bg-primary font-medium text-primary-foreground'
                                                                    : 'bg-white hover:bg-muted/50'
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
                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                                        {nipsCategories.map((cat) => (
                                            <div
                                                key={cat.key}
                                                className="flex flex-col gap-1.5 rounded-lg border bg-white p-3"
                                            >
                                                <span className="text-xs font-semibold">{cat.title}</span>
                                                <div className="flex flex-wrap gap-1.5">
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
                                                            className={`rounded-md border px-2.5 py-1.5 text-xs transition-colors ${
                                                                nipsScores[cat.key] === idx
                                                                    ? 'border-primary bg-primary font-medium text-primary-foreground'
                                                                    : 'bg-white hover:bg-muted/50'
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
                            </CardContent>
                        </Card>
                    )}

                    {/* 6, 7, 8. ACCORDION: KEPERAWATAN -> PSIKOLOGIS & PSIKOSOSIAL -> SPIRITUAL */}
                    <Accordion
                        defaultValue={['keperawatan', 'psikososial', 'spiritual']}
                        className="flex flex-col gap-3"
                    >
                        {/* 6. TINDAKAN KEPERAWATAN MANDIRI & DIAGNOSA KEPERAWATAN */}
                        <AccordionItem
                            value="keperawatan"
                            className="overflow-hidden rounded-lg border bg-white shadow-2xs"
                        >
                            <AccordionTrigger className="bg-white px-4 py-3 text-sm font-semibold hover:bg-muted/40 hover:no-underline">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span>Tindakan Keperawatan Mandiri &amp; Diagnosa Keperawatan</span>
                                    <Badge variant="secondary" className="px-2 text-xs font-medium">
                                        {daftarDiagnosa.length} Diagnosa
                                    </Badge>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="border-t bg-white p-4">
                                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                                    {/* KOLOM KIRI: TINDAKAN KEPERAWATAN MANDIRI & MASALAH KEPERAWATAN */}
                                    <Card className={`${cardWhiteClass} flex flex-col gap-0 py-0 shadow-none`}>
                                        <CardHeader className={`${cardHeaderWhiteClass} px-4 py-3`}>
                                            <CardTitle className="text-sm font-semibold">
                                                Tindakan Keperawatan Mandiri
                                            </CardTitle>
                                            <CardDescription className="text-xs">
                                                Rencana tindakan mandiri perawat dan catatan masalah
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="flex flex-1 flex-col justify-between gap-4 p-4">
                                            <Field className="gap-1.5">
                                                <FieldTitle className="text-[13px] font-medium">
                                                    Uraian Tindakan Keperawatan Mandiri
                                                </FieldTitle>
                                                <Textarea
                                                    rows={5}
                                                    value={tindakanKepMandiri}
                                                    onChange={(e) => setTindakanKepMandiri(e.target.value)}
                                                    placeholder="Tuliskan tindakan keperawatan mandiri..."
                                                    className={`${textareaSurfaceClass} min-h-[120px]`}
                                                />
                                            </Field>

                                            <Field className="gap-1.5">
                                                <FieldTitle className="text-[13px] font-medium">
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

                                    {/* KOLOM KANAN: DIAGNOSA KEPERAWATAN */}
                                    <Card className={`${cardWhiteClass} flex flex-col gap-0 py-0 shadow-none`}>
                                        <CardHeader className={`${cardHeaderWhiteClass} px-4 py-3`}>
                                            <CardTitle className="text-sm font-semibold">
                                                Diagnosa Keperawatan
                                            </CardTitle>
                                            <CardDescription className="text-xs">
                                                Pencarian master diagnosa keperawatan (SDKI)
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="flex flex-1 flex-col gap-3 p-4">
                                            <div className="relative grid grid-cols-[5.5rem_1fr_auto] items-end gap-2">
                                                <Field className="gap-1.5">
                                                    <FieldTitle className="text-xs font-medium">Kode</FieldTitle>
                                                    <Input
                                                        value={kodeDiagnosa}
                                                        onChange={(e) => setKodeDiagnosa(e.target.value)}
                                                        placeholder="-"
                                                        className={`font-mono ${inputSurfaceClass}`}
                                                    />
                                                </Field>
                                                <Field className="gap-1.5">
                                                    <FieldTitle className="text-xs font-medium">Diagnosis</FieldTitle>
                                                    <Input
                                                        value={diagnosaKeperawatan}
                                                        onChange={(e) => setDiagnosaKeperawatan(e.target.value)}
                                                        placeholder="Ketik nama atau kode diagnosa..."
                                                        className={inputSurfaceClass}
                                                    />
                                                </Field>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-9 rounded-md bg-white px-3 text-xs font-medium"
                                                    onClick={() => tambahDiagnosa()}
                                                >
                                                    <Plus className="mr-1.5 h-3.5 w-3.5" />
                                                    Tambah
                                                </Button>

                                                {filteredMasterDiagnosa.length > 0 && (
                                                    <div className="absolute left-0 right-0 top-[62px] z-20 max-h-44 overflow-y-auto rounded-md border bg-white shadow-md">
                                                        {filteredMasterDiagnosa.map((item, idx) => (
                                                            <button
                                                                key={idx}
                                                                type="button"
                                                                onClick={() => tambahDiagnosa(item)}
                                                                className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm hover:bg-muted/50"
                                                            >
                                                                <span className="rounded bg-muted px-2 py-0.5 font-mono text-xs font-bold">
                                                                    {item.kode}
                                                                </span>
                                                                <span>{item.diagnosis}</span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex-1 overflow-hidden rounded-md border bg-white">
                                                <Table>
                                                    <TableHeader className="bg-muted/50">
                                                        <TableRow className="h-8 hover:bg-transparent">
                                                            <TableHead className="w-20 px-3 text-xs font-semibold">
                                                                Kode
                                                            </TableHead>
                                                            <TableHead className="px-3 text-xs font-semibold">
                                                                Diagnosis
                                                            </TableHead>
                                                            <TableHead className="w-9 px-1" />
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {daftarDiagnosa.length ? (
                                                            daftarDiagnosa.map((item, index) => (
                                                                <TableRow
                                                                    key={`${item.diagnosis}-${index}`}
                                                                    className="h-8"
                                                                >
                                                                    <TableCell className="px-3 py-1.5">
                                                                        <span className="inline-flex rounded bg-muted px-2 py-0.5 font-mono text-xs font-bold">
                                                                            {item.kode}
                                                                        </span>
                                                                    </TableCell>
                                                                    <TableCell className="whitespace-normal px-3 py-1.5 text-sm">
                                                                        {item.diagnosis}
                                                                    </TableCell>
                                                                    <TableCell className="px-1 py-1.5 text-center">
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => hapusDiagnosa(index)}
                                                                            className="inline-flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                                                        >
                                                                            <X className="h-4 w-4" />
                                                                        </button>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))
                                                        ) : (
                                                            <TableRow>
                                                                <TableCell
                                                                    colSpan={3}
                                                                    className="py-4 text-center text-xs text-muted-foreground"
                                                                >
                                                                    Belum ada diagnosa keperawatan yang dipilih
                                                                </TableCell>
                                                            </TableRow>
                                                        )}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </AccordionContent>
                        </AccordionItem>

                        {/* 7. ASESMEN PSIKOLOGIS & STATUS PSIKOSOSIAL EKONOMI */}
                        <AccordionItem
                            value="psikososial"
                            className="overflow-hidden rounded-lg border bg-white shadow-2xs"
                        >
                            <AccordionTrigger className="bg-white px-4 py-3 text-sm font-semibold hover:bg-muted/40 hover:no-underline">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span>Asesmen Psikologis &amp; Status Psikososial Ekonomi</span>
                                    <Badge variant="outline" className="px-2 text-xs font-normal capitalize">
                                        Emosi: {psikologis} · Ekonomi: {ekonomi}
                                    </Badge>
                                    {bunuhDiri && (
                                        <Badge variant="destructive" className="px-2 text-xs">
                                            Risiko Bunuh Diri
                                        </Badge>
                                    )}
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="border-t bg-white p-4">
                                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                                    {/* KOLOM KIRI: ASESMEN PSIKOLOGIS */}
                                    <Card className={`${cardWhiteClass} flex flex-col gap-0 py-0 shadow-none`}>
                                        <CardHeader className={`${cardHeaderWhiteClass} px-4 py-3`}>
                                            <CardTitle className="text-sm font-semibold">Asesmen Psikologis</CardTitle>
                                            <CardDescription className="text-xs">
                                                Kondisi emosional dan risiko perilaku pasien
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="flex flex-1 flex-col gap-4 p-4">
                                            <Field className="gap-2">
                                                <FieldTitle className="text-[13px] font-medium">
                                                    Status Emosional Saat Ini
                                                </FieldTitle>
                                                <Tabs
                                                    value={psikologis}
                                                    onValueChange={(v) => setPsikologis(v as typeof psikologis)}
                                                    className="w-full"
                                                >
                                                    <TabsList className={`grid w-full grid-cols-5 ${tabListClass}`}>
                                                        {(['tenang', 'cemas', 'takut', 'marah', 'sedih'] as const).map(
                                                            (opt) => (
                                                                <TabsTrigger
                                                                    key={opt}
                                                                    value={opt}
                                                                    className={`${tabTriggerClass} px-1 capitalize`}
                                                                >
                                                                    {opt}
                                                                </TabsTrigger>
                                                            ),
                                                        )}
                                                    </TabsList>
                                                </Tabs>
                                            </Field>

                                            <Separator />

                                            <div className="flex flex-col gap-3">
                                                <Label className="flex cursor-pointer items-center gap-2.5 text-sm font-normal">
                                                    <Checkbox
                                                        checked={bunuhDiri}
                                                        onCheckedChange={(c) => setBunuhDiri(c === true)}
                                                        className="h-4 w-4"
                                                    />
                                                    <span>Kecenderungan Bunuh Diri</span>
                                                </Label>

                                                <div className="flex flex-col gap-2">
                                                    <Label className="flex cursor-pointer items-center gap-2.5 text-sm font-normal">
                                                        <Checkbox
                                                            checked={masalahPerilaku}
                                                            onCheckedChange={(c) => setMasalahPerilaku(c === true)}
                                                            className="h-4 w-4"
                                                        />
                                                        <span>Masalah Perilaku</span>
                                                    </Label>
                                                    {masalahPerilaku && (
                                                        <Input
                                                            value={ketMasalahPerilaku}
                                                            onChange={(e) => setKetMasalahPerilaku(e.target.value)}
                                                            placeholder="Sebutkan detail masalah perilaku..."
                                                            className={inputSurfaceClass}
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>

                                    {/* KOLOM KANAN: STATUS PSIKOSOSIAL & EKONOMI */}
                                    <Card className={`${cardWhiteClass} flex flex-col gap-0 py-0 shadow-none`}>
                                        <CardHeader className={`${cardHeaderWhiteClass} px-4 py-3`}>
                                            <CardTitle className="text-sm font-semibold">
                                                Status Psikososial dan Ekonomi
                                            </CardTitle>
                                            <CardDescription className="text-xs">
                                                Dukungan sosial, lingkungan tempat tinggal, dan ekonomi pasien
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="flex flex-1 flex-col gap-3.5 p-4">
                                            <Label className="flex cursor-pointer items-center gap-2.5 text-sm font-normal">
                                                <Checkbox
                                                    checked={hubKeluarga}
                                                    onCheckedChange={(c) => setHubKeluarga(c === true)}
                                                    className="h-4 w-4"
                                                />
                                                <span>Hubungan pasien dengan keluarga baik</span>
                                            </Label>

                                            <Field className="gap-2">
                                                <FieldTitle className="text-[13px] font-medium">
                                                    Tempat Tinggal
                                                </FieldTitle>
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <Tabs
                                                        value={tinggal}
                                                        onValueChange={(v) => setTinggal(v as typeof tinggal)}
                                                    >
                                                        <TabsList className={tabListClass}>
                                                            <TabsTrigger
                                                                value="tinggal di rumah sendiri"
                                                                className={tabTriggerClass}
                                                            >
                                                                Sendiri
                                                            </TabsTrigger>
                                                            <TabsTrigger value="keluarga" className={tabTriggerClass}>
                                                                Keluarga
                                                            </TabsTrigger>
                                                            <TabsTrigger value="lainnya" className={tabTriggerClass}>
                                                                Lainnya
                                                            </TabsTrigger>
                                                        </TabsList>
                                                    </Tabs>
                                                    {tinggal === 'lainnya' && (
                                                        <Input
                                                            className={`min-w-[150px] flex-1 ${inputSurfaceClass}`}
                                                            placeholder="Sebutkan tempat tinggal..."
                                                            value={tinggalLainnya}
                                                            onChange={(e) => setTinggalLainnya(e.target.value)}
                                                        />
                                                    )}
                                                </div>
                                            </Field>

                                            <div className="flex flex-col gap-2.5">
                                                <Label className="flex cursor-pointer items-center gap-2.5 text-sm font-normal">
                                                    <Checkbox
                                                        checked={bimbinganMotivasi}
                                                        onCheckedChange={(c) => setBimbinganMotivasi(c === true)}
                                                        className="h-4 w-4"
                                                    />
                                                    <span>Bimbingan Spiritual: Motivasi Kesembuhan</span>
                                                </Label>
                                                <Label className="flex cursor-pointer items-center gap-2.5 text-sm font-normal">
                                                    <Checkbox
                                                        checked={bimbinganIbadah}
                                                        onCheckedChange={(c) => setBimbinganIbadah(c === true)}
                                                        className="h-4 w-4"
                                                    />
                                                    <span>Bimbingan Ibadah</span>
                                                </Label>
                                                <div className="flex flex-col gap-2">
                                                    <Label className="flex cursor-pointer items-center gap-2.5 text-sm font-normal">
                                                        <Checkbox
                                                            checked={nilaiKeyakinanAda}
                                                            onCheckedChange={(c) => setNilaiKeyakinanAda(c === true)}
                                                            className="h-4 w-4"
                                                        />
                                                        <span>Ada Nilai Keyakinan / Kebudayaan Khusus</span>
                                                    </Label>
                                                    {nilaiKeyakinanAda && (
                                                        <Input
                                                            value={ketNilaiKeyakinan}
                                                            onChange={(e) => setKetNilaiKeyakinan(e.target.value)}
                                                            placeholder="Sebutkan keyakinan atau pantangan..."
                                                            className={inputSurfaceClass}
                                                        />
                                                    )}
                                                </div>
                                            </div>

                                            <Field className="gap-2">
                                                <FieldTitle className="text-[13px] font-medium">
                                                    Status Ekonomi
                                                </FieldTitle>
                                                <Tabs
                                                    value={ekonomi}
                                                    onValueChange={(v) => setEkonomi(v as typeof ekonomi)}
                                                    className="w-full"
                                                >
                                                    <TabsList className={`grid w-full grid-cols-3 ${tabListClass}`}>
                                                        <TabsTrigger value="baik" className={tabTriggerClass}>
                                                            Baik
                                                        </TabsTrigger>
                                                        <TabsTrigger value="cukup" className={tabTriggerClass}>
                                                            Cukup
                                                        </TabsTrigger>
                                                        <TabsTrigger value="kurang" className={tabTriggerClass}>
                                                            Kurang
                                                        </TabsTrigger>
                                                    </TabsList>
                                                </Tabs>
                                            </Field>

                                            <div className="flex flex-wrap gap-4 pt-1">
                                                <Label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                                                    <Checkbox
                                                        checked={gangguanJiwa}
                                                        onCheckedChange={(c) => setGangguanJiwa(c === true)}
                                                        className="h-4 w-4"
                                                    />
                                                    <span>Riwayat Gangguan Jiwa</span>
                                                </Label>
                                                <Label className="flex cursor-pointer items-center gap-2 text-xs font-medium">
                                                    <Checkbox
                                                        checked={keluargaGangguanJiwa}
                                                        onCheckedChange={(c) => setKeluargaGangguanJiwa(c === true)}
                                                        className="h-4 w-4"
                                                    />
                                                    <span>Riwayat Keluarga Gangguan Jiwa</span>
                                                </Label>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            </AccordionContent>
                        </AccordionItem>

                        {/* 8. PENGKAJIAN SPIRITUAL & ASESMEN SPIRITUAL TAMBAHAN */}
                        <AccordionItem
                            value="spiritual"
                            className="overflow-hidden rounded-lg border bg-white shadow-2xs"
                        >
                            <AccordionTrigger className="bg-white px-4 py-3 text-sm font-semibold hover:bg-muted/40 hover:no-underline">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span>Pengkajian Spiritual &amp; Asesmen Spiritual Tambahan</span>
                                    <Badge variant="outline" className="px-2 text-xs font-normal capitalize">
                                        Sholat: {sholat} · {thoharoh ? 'Berwudhu' : 'Tayamum'}
                                    </Badge>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className="border-t bg-white p-4">
                                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                                    {/* KOLOM KIRI: PENGKAJIAN SPIRITUAL */}
                                    <Card className={`${cardWhiteClass} flex flex-col gap-0 py-0 shadow-none`}>
                                        <CardHeader className={`${cardHeaderWhiteClass} px-4 py-3`}>
                                            <CardTitle className="text-sm font-semibold">
                                                Pengkajian Spiritual
                                            </CardTitle>
                                            <CardDescription className="text-xs">
                                                Kemampuan ibadah dan diagnosis kebutuhan spiritual
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="flex flex-1 flex-col gap-4 p-4">
                                            <div className="flex flex-col gap-2.5">
                                                <Label className="flex cursor-pointer items-center gap-2.5 text-sm font-normal">
                                                    <Checkbox
                                                        checked={wajibIbadah}
                                                        onCheckedChange={(c) => setWajibIbadah(c === true)}
                                                        className="h-4 w-4"
                                                    />
                                                    <span>Baligh</span>
                                                </Label>

                                                <Label className="flex cursor-pointer items-center gap-2.5 text-sm font-normal">
                                                    <Checkbox
                                                        checked={halanganIbadah}
                                                        onCheckedChange={(c) => setHalanganIbadah(c === true)}
                                                        className="h-4 w-4"
                                                    />
                                                    <span>Halangan Ibadah</span>
                                                </Label>

                                                <Label className="flex cursor-pointer items-start gap-2.5 text-sm font-normal">
                                                    <Checkbox
                                                        checked={thoharoh}
                                                        onCheckedChange={(c) => setThoharoh(c === true)}
                                                        className="mt-0.5 h-4 w-4 shrink-0"
                                                    />
                                                    <span>Thoharoh dengan Berwudhu (Tidak dicentang = Tayamum)</span>
                                                </Label>
                                            </div>

                                            <Field className="gap-2">
                                                <FieldTitle className="text-[13px] font-medium">Posisi Sholat</FieldTitle>
                                                <Tabs
                                                    value={sholat}
                                                    onValueChange={(v) => setSholat(v as typeof sholat)}
                                                    className="w-full"
                                                >
                                                    <TabsList className={`grid w-full grid-cols-3 ${tabListClass}`}>
                                                        <TabsTrigger value="berdiri" className={tabTriggerClass}>
                                                            Berdiri
                                                        </TabsTrigger>
                                                        <TabsTrigger value="duduk" className={tabTriggerClass}>
                                                            Duduk
                                                        </TabsTrigger>
                                                        <TabsTrigger value="berbaring" className={tabTriggerClass}>
                                                            Berbaring
                                                        </TabsTrigger>
                                                    </TabsList>
                                                </Tabs>
                                            </Field>

                                            <Field className="gap-2">
                                                <FieldTitle className="text-[13px] font-medium">
                                                    Diagnosis Spiritual
                                                </FieldTitle>
                                                <div className="grid gap-1.5 rounded-md border bg-muted/40 p-1">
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
                                                            className={`rounded-sm px-3 py-2 text-left text-xs font-medium transition-colors ${
                                                                diagnosaSpiritual === opt.id
                                                                    ? 'bg-primary text-primary-foreground shadow-2xs'
                                                                    : 'text-muted-foreground hover:bg-white hover:text-foreground'
                                                            }`}
                                                        >
                                                            {opt.label}
                                                        </button>
                                                    ))}
                                                </div>

                                                {diagnosaSpiritual === 'lainnya' && (
                                                    <Input
                                                        className={inputSurfaceClass}
                                                        placeholder="Sebutkan diagnosis spiritual..."
                                                        value={spiritualLainnya}
                                                        onChange={(e) => setSpiritualLainnya(e.target.value)}
                                                    />
                                                )}
                                            </Field>
                                        </CardContent>
                                    </Card>

                                    {/* KOLOM KANAN: ASESMEN SPIRITUAL TAMBAHAN */}
                                    <Card className={`${cardWhiteClass} flex flex-col gap-0 py-0 shadow-none`}>
                                        <CardHeader className={`${cardHeaderWhiteClass} px-4 py-3`}>
                                            <CardTitle className="text-sm font-semibold">
                                                Asesmen Spiritual Tambahan
                                            </CardTitle>
                                            <CardDescription className="text-xs">
                                                Kondisi khusus yang memerlukan pendampingan rohani
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="flex flex-1 flex-col gap-3 p-4">
                                            {spiritualTambahanOptions.map((item) => (
                                                <Label
                                                    key={item}
                                                    className="flex cursor-pointer items-start gap-2.5 rounded-md border border-transparent p-1.5 text-sm font-normal transition-colors hover:border-border hover:bg-muted/40"
                                                >
                                                    <Checkbox
                                                        checked={!!spiritualTambahanChecks[item]}
                                                        onCheckedChange={(checked) =>
                                                            setSpiritualTambahanChecks((prev) => ({
                                                                ...prev,
                                                                [item]: checked === true,
                                                            }))
                                                        }
                                                        className="mt-0.5 h-4 w-4 shrink-0"
                                                    />
                                                    <span className="leading-snug">{item}</span>
                                                </Label>
                                            ))}
                                        </CardContent>
                                    </Card>
                                </div>
                            </AccordionContent>
                        </AccordionItem>
                    </Accordion>

                    {/* 9. ASESMEN LANJUTAN & SUB-ASESMEN SPESIALIS */}
                    <Card className={`${cardWhiteClass} flex flex-col gap-0 py-0 shadow-2xs`}>
                        <CardHeader
                            className={`${cardHeaderWhiteClass} flex-row items-center justify-between gap-2 px-4 py-3`}
                        >
                            <div>
                                <CardTitle className="text-sm font-semibold">
                                    Asesmen Lanjutan &amp; Pencegahan Risiko
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    Formulir asesmen spesialis dan rencana pencegahan risiko jatuh
                                </CardDescription>
                            </div>
                            <CardAction>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className={actionOutlineClass}
                                    onClick={onOpenPrimarySurvey}
                                >
                                    Primary Survey
                                </Button>
                            </CardAction>
                        </CardHeader>
                        <CardContent className="flex flex-col gap-4 p-4">
                            <div className="flex flex-col gap-2">
                                <span className="text-[13px] font-medium">Akses Formulir Sub-Asesmen Spesialis</span>
                                <div className="grid grid-cols-3 gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className={`${neutralOutlineBtnClass} justify-center`}
                                        onClick={onOpenAssesmenKebidanan}
                                    >
                                        <Stethoscope className="mr-1.5 h-3.5 w-3.5" />
                                        Kebidanan
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className={`${neutralOutlineBtnClass} justify-center`}
                                        onClick={onOpenAssesmenNeonatus}
                                    >
                                        <FileText className="mr-1.5 h-3.5 w-3.5" />
                                        Neonatus
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className={`${neutralOutlineBtnClass} justify-center`}
                                        onClick={onOpenAssesmenGeriatri}
                                    >
                                        <ClipboardList className="mr-1.5 h-3.5 w-3.5" />
                                        Geriatri
                                    </Button>
                                </div>
                            </div>

                            <Field className="gap-1.5">
                                <div className="flex items-center justify-between">
                                    <FieldTitle className="text-[13px] font-medium">
                                        Langkah Pencegahan Risiko Jatuh
                                    </FieldTitle>
                                    <span className="text-xs text-muted-foreground">
                                        Terisi otomatis saat risiko dipilih
                                    </span>
                                </div>
                                <Textarea
                                    rows={4}
                                    value={tindakanResikoJatuh}
                                    onChange={(e) => setTindakanResikoJatuh(e.target.value)}
                                    placeholder="Otomatis terisi saat risiko jatuh dipilih atau tulis manual langkah pencegahan..."
                                    className={textareaSurfaceClass}
                                />
                            </Field>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* STICKY ACTION BAR DI BAGIAN BAWAH */}
            <div className="sticky bottom-0 z-20 shrink-0 border-t bg-white/95 px-4 py-3 backdrop-blur-sm shadow-2xs">
                <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-muted-foreground">
                        Pastikan keluhan utama, riwayat penyakit sekarang, dan skrining risiko telah terisi sebelum
                        menyimpan.
                    </p>
                    <div className="flex items-center gap-2.5">
                        {onCancel && (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-9 rounded-md bg-white px-4 text-xs font-medium"
                                onClick={onCancel}
                            >
                                Batal / Tutup
                            </Button>
                        )}
                        <Button type="submit" size="sm" className="h-9 rounded-md px-5 text-xs font-semibold shadow-xs">
                            <Save className="mr-1.5 h-4 w-4" />
                            Simpan Asesmen
                        </Button>
                    </div>
                </div>
            </div>
        </form>
    )
}