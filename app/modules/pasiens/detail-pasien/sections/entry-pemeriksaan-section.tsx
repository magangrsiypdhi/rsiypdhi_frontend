import {
    Activity,
    ArrowDownToLine,
    Calendar,
    CheckCircle2,
    Copy,
    FileSpreadsheet,
    FileText,
    FlaskConical,
    HeartPulse,
    History,
    Layers,
    Plus,
    Printer,
    Radiation,
    Send,
    Sparkles,
    Stethoscope,
    Trash2,
    X,
} from 'lucide-react'
import { useState } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio-group'
import { ScrollArea } from '~/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Separator } from '~/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'
import { FormAlergi } from '../components/form-alergi'

export type BagianPengisianId =
    | 'anamnesa'
    | 'vital-sign'
    | 'permasalahan-medis'
    | 'diagnosa-prosedur'
    | 'resep-obat'
    | 'tata-laksana'
    | 'tindakan-billing'
    | 'catatan-penting-status'
    | 'penunjang-histori'

export type DiagnosaPrioritas = 'Primer' | 'Sekunder' | 'Banding'
export type TindakanMode = 'Reguler' | 'Cito'
export type EdukasiKepada = 'pasien' | 'keluarga' | 'tidak'
export type StatusKasus = 'baru' | 'lama'
export type SifatPenyakit = 'akut' | 'kronis'
export type TingkatPenularan = 'tidak-menular' | 'menular' | 'mudah-menular'
export type RuangIsolasi = 'ya' | 'tidak'

export interface MasalahItem {
    id: string
    masalah: string
    sasaran: string
}

export interface DiagnosaItem {
    id: string
    kodeIcd10: string
    nama: string
    prioritas: DiagnosaPrioritas
}

export interface ProsedurItem {
    id: string
    kodeIcd9: string
    nama: string
}

export interface ResepItem {
    id: string
    kodeObat: string
    namaObat: string
    jumlah: string
    aturanPakai: string
    catatan: string
    isRacikan: boolean
    detailRacikan?: string
}

export interface TindakanItem {
    id: string
    kodeTindakan: string
    namaTindakan: string
    mode: TindakanMode
    keterangan: string
}

export interface PemeriksaanUIState {
    poliId: string
    namaPoli: string
    keluhanUtama: string
    rps: string
    rpd: string
    rpk: string
    informasiLain: string
    alergi: string
    keadaanUmum: string
    kesadaran: string
    pfKepala: string
    pfLeher: string
    pfThorax: string
    pfCor: string
    pfPulmo: string
    pfAbdomen: string
    pfEkstremitas: string
    pfStatusLokalis: string
    pfStatusMental: string
    pfPemLain: string
    tensi: string
    nadi: string
    resp: string
    suhu: string
    spo2: string
    nyeri: string
    bb: string
    tb: string
    lk: string
    masalahList: MasalahItem[]
    tolakUkur: string
    diagnosaList: DiagnosaItem[]
    prosedurList: ProsedurItem[]
    resepList: ResepItem[]
    isIter: boolean
    tglIter: string
    terapiFT: boolean
    terapiOT: boolean
    terapiTW: boolean
    rehabAnjuran: string
    rehabFrekuensi: string
    rehabTindakan: string
    rehabEvaluasi: string
    preventif: string
    promotif: string
    rehabilitatif: string
    kuratifTambahan: string
    rencanaPenunjang: string
    intervensiSpiritual: string
    ketIntSpiritual: string
    ketPulang: string
    ketPulangDetail: string
    edukasiKepada: EdukasiKepada
    namaKeluarga: string
    hubunganKeluarga: string
    alasanEdukasi: string
    tindakanList: TindakanItem[]
    catatanPenting: string
    statusKasus: StatusKasus
    sifatPenyakit: SifatPenyakit
    tingkatPenularan: TingkatPenularan
    ruangIsolasi: RuangIsolasi
    isPrmrj: boolean
    kewaspadaan: string[]
}

export interface Props {
    activePanel: BagianPengisianId
    state: PemeriksaanUIState
    onUpdate: <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => void
}

type RiwayatItem = {
    penyakit: string
    keterangan: string
}

function _parseRiwayat(value: string): RiwayatItem[] {
    return value
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
            const separatorIndex = line.indexOf(' | ')
            return separatorIndex === -1
                ? { penyakit: line, keterangan: '' }
                : {
                      penyakit: line.slice(0, separatorIndex),
                      keterangan: line.slice(separatorIndex + 3),
                  }
        })
}

function _serializeRiwayat(items: RiwayatItem[]): string {
    return items.map(({ penyakit, keterangan }) => (keterangan ? `${penyakit} | ${keterangan}` : penyakit)).join('\n')
}

const PANEL_ORDER: BagianPengisianId[] = [
    'anamnesa',
    'vital-sign',
    'permasalahan-medis',
    'diagnosa-prosedur',
    'resep-obat',
    'tata-laksana',
    'tindakan-billing',
    'catatan-penting-status',
    'penunjang-histori',
]

export default function EntryPemeriksaanSection({ activePanel, state, onUpdate }: Props) {
    // Local input states untuk form tambah item
    const [inputMasalah, setInputMasalah] = useState('')
    const [inputSasaran, setInputSasaran] = useState('')

    const [inputIcd10, setInputIcd10] = useState('')
    const [inputDiagnosa, setInputDiagnosa] = useState('')
    const [inputPrioritasDx, setInputPrioritasDx] = useState<'Primer' | 'Sekunder' | 'Banding'>('Primer')

    const [inputIcd9, setInputIcd9] = useState('')
    const [inputProsedur, setInputProsedur] = useState('')

    const [inputNamaObat, setInputNamaObat] = useState('')
    const [inputJumlahObat, setInputJumlahObat] = useState('10')
    const [inputAturanPakai, setInputAturanPakai] = useState('3x1')
    const [inputCatatanObat, setInputCatatanObat] = useState('Sesudah makan')
    const [modeRacikan, setModeRacikan] = useState(false)
    const [inputDetailRacikan, setInputDetailRacikan] = useState('')

    const [inputKodeTindakan, setInputKodeTindakan] = useState('')
    const [inputNamaTindakan, setInputNamaTindakan] = useState('')
    const [inputModeTindakan, setInputModeTindakan] = useState<'Reguler' | 'Cito'>('Reguler')
    const [inputNoteTindakan, setInputNoteTindakan] = useState('')
    const [addingHistoryFor, setAddingHistoryFor] = useState<'rpd' | 'rpk' | null>(null)
    const [historyDraft, setHistoryDraft] = useState({ penyakit: '', keterangan: '' })
    const isPoliRehab = ['PO10', 'PO17', 'PO23', 'PO19'].includes(state.poliId)
    const isPoliJiwa = state.poliId === 'PO21'

    const currentIndex = PANEL_ORDER.indexOf(activePanel)
    const [sistolik = '', diastolik = ''] = state.tensi.split('/', 2)

    const handleUpdateTekananDarah = (field: 'sistolik' | 'diastolik', value: string) => {
        const nextSistolik = field === 'sistolik' ? value : sistolik
        const nextDiastolik = field === 'diastolik' ? value : diastolik
        onUpdate('tensi', nextSistolik || nextDiastolik ? `${nextSistolik}/${nextDiastolik}` : '')
    }

    const handleResetPemeriksaanFisik = () => {
        onUpdate('pfKepala', 'CA(-/-) SI(-/-)')
        onUpdate('pfLeher', 'Lnn ttb. JVP tidak meningkat')
        onUpdate('pfThorax', 'Simetris (+), Jejas (-)')
        onUpdate('pfCor', 's1s2 Reg, Bising (-)')
        onUpdate('pfPulmo', 'SDV (+/+) Rh(-/-) Whz(-/-)')
        onUpdate('pfAbdomen', 'supel (+) BU (+) N, NT (-), Hepar dan splin tidak teraba, Jejas (-), Ascites (-)')
        onUpdate('pfEkstremitas', 'akral hangat (+) nadi kuat (+) CRT<2')
    }

    const handleTambahMasalah = () => {
        if (!inputMasalah.trim()) return
        const defaultSasaran = inputSasaran.trim() || `Gejala dan keluhan ${inputMasalah.trim()} membaik.`
        onUpdate('masalahList', [
            ...state.masalahList,
            { id: crypto.randomUUID(), masalah: inputMasalah.trim(), sasaran: defaultSasaran },
        ])
        if (!state.tolakUkur.trim()) {
            onUpdate('tolakUkur', defaultSasaran)
        } else {
            onUpdate('tolakUkur', `${state.tolakUkur}\n${defaultSasaran}`)
        }
        setInputMasalah('')
        setInputSasaran('')
    }

    const handleTambahDiagnosa = () => {
        if (!inputDiagnosa.trim()) return
        const hasPrimer = state.diagnosaList.some((d) => d.prioritas === 'Primer')
        const prioritas = hasPrimer && inputPrioritasDx === 'Primer' ? 'Sekunder' : inputPrioritasDx
        onUpdate('diagnosaList', [
            ...state.diagnosaList,
            {
                id: crypto.randomUUID(),
                kodeIcd10: inputIcd10.trim() || 'R69',
                nama: inputDiagnosa.trim(),
                prioritas,
            },
        ])
        setInputIcd10('')
        setInputDiagnosa('')
        setInputPrioritasDx('Sekunder')
    }

    const handleTambahProsedur = () => {
        if (!inputProsedur.trim()) return
        onUpdate('prosedurList', [
            ...state.prosedurList,
            {
                id: crypto.randomUUID(),
                kodeIcd9: inputIcd9.trim() || '89.03',
                nama: inputProsedur.trim(),
            },
        ])
        setInputIcd9('')
        setInputProsedur('')
    }

    const handleTambahResep = () => {
        if (!inputNamaObat.trim()) return
        onUpdate('resepList', [
            ...state.resepList,
            {
                id: crypto.randomUUID(),
                kodeObat: modeRacikan ? `RCK-${state.resepList.length + 1}` : `OBT-${state.resepList.length + 1}`,
                namaObat: inputNamaObat.trim(),
                jumlah: inputJumlahObat.trim() || '1',
                aturanPakai: inputAturanPakai.trim() || '3x1',
                catatan: inputCatatanObat.trim(),
                isRacikan: modeRacikan,
                detailRacikan: modeRacikan ? inputDetailRacikan.trim() : undefined,
            },
        ])
        setInputNamaObat('')
        setInputCatatanObat('Sesudah makan')
        setInputDetailRacikan('')
        setModeRacikan(false)
    }

    const handleTambahTindakan = () => {
        if (!inputNamaTindakan.trim()) return
        onUpdate('tindakanList', [
            ...state.tindakanList,
            {
                id: crypto.randomUUID(),
                kodeTindakan: inputKodeTindakan.trim() || 'TND001',
                namaTindakan: inputNamaTindakan.trim(),
                mode: inputModeTindakan,
                keterangan: inputNoteTindakan.trim(),
            },
        ])
        setInputKodeTindakan('')
        setInputNamaTindakan('')
        setInputNoteTindakan('')
    }

    const handleSimpanRiwayat = (field: 'rpd' | 'rpk') => {
        const penyakit = historyDraft.penyakit.trim()
        if (!penyakit) return

        onUpdate(
            field,
            _serializeRiwayat([
                ..._parseRiwayat(state[field]),
                { penyakit, keterangan: historyDraft.keterangan.trim() },
            ]),
        )
        setHistoryDraft({ penyakit: '', keterangan: '' })
        setAddingHistoryFor(null)
    }

    const handleHapusRiwayat = (field: 'rpd' | 'rpk', indexToRemove: number) => {
        onUpdate(field, _serializeRiwayat(_parseRiwayat(state[field]).filter((_, index) => index !== indexToRemove)))
    }

    const previewResepText = state.resepList
        .map((item) =>
            item.isRacikan
                ? `R_ ${item.namaObat} (${item.detailRacikan || 'Racikan'}), Jumlah: ${item.jumlah}\n   ${item.aturanPakai} ${item.catatan ? `(${item.catatan})` : ''}`
                : `R/ ${item.namaObat}, Jumlah: ${item.jumlah}\n   ${item.aturanPakai} ${item.catatan ? `(${item.catatan})` : ''}`,
        )
        .join('\n-----------------------------------\n')

    return (
        <Card className="flex h-full min-h-0 flex-col gap-0 overflow-hidden py-0 shadow-none">
            {/* HEADER SECTION */}
            <div className="flex items-center justify-between border-b bg-muted/20 px-4 py-2.5">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold tracking-tight text-foreground">
                        {activePanel === 'anamnesa' && 'Anamnesa & Pemeriksaan Fisik'}
                        {activePanel === 'vital-sign' && 'Tanda-Tanda Vital (Vital Sign)'}
                        {activePanel === 'permasalahan-medis' && 'Permasalahan Medis & Sasaran Terapi'}
                        {activePanel === 'diagnosa-prosedur' && 'Diagnosa (ICD-10) & Prosedur (ICD-9 CM)'}
                        {activePanel === 'resep-obat' && 'E-Resep & Racikan Obat'}
                        {activePanel === 'tata-laksana' &&
                            (isPoliRehab ? 'Tata Laksana KFR & Rehab Medis' : 'Tata Laksana & Tindak Lanjut')}
                        {activePanel === 'tindakan-billing' && 'Tindakan Poliklinik & Billing'}
                        {activePanel === 'catatan-penting-status' && 'Catatan Penting & Status Klinis'}
                        {activePanel === 'penunjang-histori' && 'Order Penunjang, Surat & Histori Medis'}
                    </span>
                    <Badge variant="outline" className="text-[11px] font-normal text-muted-foreground">
                        {state.namaPoli}
                    </Badge>
                </div>
            </div>

            {/* BODY SECTION */}
            <ScrollArea className="min-h-0 flex-1">
                <div className="space-y-4 p-4">
                    {/* =========================================================
                        1. ANAMNESA & PEMERIKSAAN FISIK
                    ========================================================= */}
                    {activePanel === 'anamnesa' && (
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label className="text-sm font-semibold">
                                            Keluhan Utama <span className="text-red-500">*</span>
                                        </Label>
                                        <Textarea
                                            rows={3}
                                            placeholder="Tuliskan keluhan utama pasien..."
                                            value={state.keluhanUtama}
                                            onChange={(e) => onUpdate('keluhanUtama', e.target.value)}
                                            className="min-h-24 resize-y bg-background text-sm"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-sm font-semibold">
                                            Riwayat Penyakit Sekarang <span className="text-red-500">*</span>
                                        </Label>
                                        <Textarea
                                            rows={3}
                                            placeholder="Tuliskan kronologi riwayat penyakit sekarang..."
                                            value={state.rps}
                                            onChange={(e) => onUpdate('rps', e.target.value)}
                                            className="min-h-24 resize-y bg-background text-sm"
                                        />
                                    </div>
                                </div>

                                <Separator />

                                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                                    {(['rpd', 'rpk'] as const).map((field) => {
                                        const isRpd = field === 'rpd'
                                        const items = _parseRiwayat(state[field])
                                        const title = isRpd ? 'Riwayat Penyakit Dahulu' : 'Riwayat Penyakit Keluarga'

                                        return (
                                            <section key={field} className="space-y-2">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-sm font-semibold text-foreground">
                                                        {title}
                                                    </span>
                                                    <div className="flex items-center gap-3">
                                                        <button
                                                            type="button"
                                                            disabled
                                                            title="Sumber data riwayat belum tersedia"
                                                            className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 disabled:cursor-not-allowed disabled:opacity-100"
                                                        >
                                                            <ArrowDownToLine className="size-3.5" />
                                                            Tarik data
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setHistoryDraft({ penyakit: '', keterangan: '' })
                                                                setAddingHistoryFor(field)
                                                            }}
                                                            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                                                        >
                                                            <Plus className="size-3.5" />
                                                            Tambah
                                                        </button>
                                                    </div>
                                                </div>

                                                {addingHistoryFor === field && (
                                                    <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-emerald-200/80 bg-emerald-50/40 p-2">
                                                        <Input
                                                            autoFocus
                                                            value={historyDraft.penyakit}
                                                            onChange={(e) =>
                                                                setHistoryDraft((draft) => ({
                                                                    ...draft,
                                                                    penyakit: e.target.value,
                                                                }))
                                                            }
                                                            placeholder="Nama penyakit..."
                                                            className="h-8 min-w-36 flex-1 bg-background text-xs"
                                                        />
                                                        <Input
                                                            value={historyDraft.keterangan}
                                                            onChange={(e) =>
                                                                setHistoryDraft((draft) => ({
                                                                    ...draft,
                                                                    keterangan: e.target.value,
                                                                }))
                                                            }
                                                            placeholder="Keterangan..."
                                                            className="h-8 min-w-36 flex-1 bg-background text-xs"
                                                        />
                                                        <Button
                                                            type="button"
                                                            size="sm"
                                                            disabled={!historyDraft.penyakit.trim()}
                                                            onClick={() => handleSimpanRiwayat(field)}
                                                        >
                                                            Simpan
                                                        </Button>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            size="icon-sm"
                                                            onClick={() => setAddingHistoryFor(null)}
                                                            aria-label={`Tutup form ${isRpd ? 'RPD' : 'RPK'}`}
                                                        >
                                                            <X className="size-3.5" />
                                                        </Button>
                                                    </div>
                                                )}

                                                <div className="overflow-hidden rounded-lg border border-emerald-200/70 bg-background">
                                                    <Table>
                                                        <TableHeader className="bg-emerald-50/60">
                                                            <TableRow className="hover:bg-transparent">
                                                                <TableHead className="h-9 px-3 text-sm font-semibold text-emerald-800">
                                                                    Penyakit
                                                                </TableHead>
                                                                <TableHead className="h-9 px-3 text-sm font-semibold text-emerald-800">
                                                                    Keterangan
                                                                </TableHead>
                                                                {items.length > 0 && (
                                                                    <TableHead className="h-9 w-8 px-1" />
                                                                )}
                                                            </TableRow>
                                                        </TableHeader>
                                                        <TableBody>
                                                            {items.length > 0 ? (
                                                                items.map((item, index) => (
                                                                    <TableRow key={`${field}-${index}`}>
                                                                        <TableCell className="px-3 py-2 text-sm font-medium">
                                                                            {item.penyakit}
                                                                        </TableCell>
                                                                        <TableCell className="px-3 py-2 text-sm text-muted-foreground">
                                                                            {item.keterangan || '-'}
                                                                        </TableCell>
                                                                        <TableCell className="px-1 py-2">
                                                                            <Button
                                                                                type="button"
                                                                                variant="ghost"
                                                                                size="icon-xs"
                                                                                onClick={() =>
                                                                                    handleHapusRiwayat(field, index)
                                                                                }
                                                                                aria-label={`Hapus riwayat ${item.penyakit}`}
                                                                            >
                                                                                <Trash2 className="size-3.5 text-muted-foreground" />
                                                                            </Button>
                                                                        </TableCell>
                                                                    </TableRow>
                                                                ))
                                                            ) : (
                                                                <TableRow className="hover:bg-transparent">
                                                                    <TableCell
                                                                        colSpan={2}
                                                                        className="h-[70px] text-center text-sm text-muted-foreground"
                                                                    >
                                                                        Belum ada riwayat penyakit{' '}
                                                                        {isRpd ? 'dahulu' : 'keluarga'}
                                                                    </TableCell>
                                                                </TableRow>
                                                            )}
                                                        </TableBody>
                                                    </Table>
                                                </div>
                                            </section>
                                        )
                                    })}
                                </div>

                                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                                      <FormAlergi
                                        value={state.alergi}
                                        onChange={(value) => onUpdate('alergi', value)}
                                    />
                                    <section className="space-y-1.5">
                                        <Label className="text-sm font-semibold">Informasi Lain</Label>
                                        <Textarea
                                            rows={3}
                                            placeholder="Tuliskan informasi lain..."
                                            value={state.informasiLain}
                                            onChange={(e) => onUpdate('informasiLain', e.target.value)}
                                            className="min-h-24 resize-y bg-background text-sm"
                                        />
                                    </section>
                                </div>
                            </div>

                            <Separator />

                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        Obyektif (Pemeriksaan Fisik)
                                    </h3>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleResetPemeriksaanFisik}
                                        className="h-7 gap-1 text-xs"
                                    >
                                        <Sparkles className="size-3" />
                                        Isi Normal Standar
                                    </Button>
                                </div>

                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Kepala</Label>
                                        <Input
                                            value={state.pfKepala}
                                            onChange={(e) => onUpdate('pfKepala', e.target.value)}
                                            className="h-8 text-xs"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">Leher</Label>
                                        <Input
                                            value={state.pfLeher}
                                            onChange={(e) => onUpdate('pfLeher', e.target.value)}
                                            className="h-8 text-xs"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">Thorax</Label>
                                        <Input
                                            value={state.pfThorax}
                                            onChange={(e) => onUpdate('pfThorax', e.target.value)}
                                            className="h-8 text-xs"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">Cor (Jantung)</Label>
                                        <Input
                                            value={state.pfCor}
                                            onChange={(e) => onUpdate('pfCor', e.target.value)}
                                            className="h-8 text-xs"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">Pulmo (Paru)</Label>
                                        <Input
                                            value={state.pfPulmo}
                                            onChange={(e) => onUpdate('pfPulmo', e.target.value)}
                                            className="h-8 text-xs"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">Abdomen</Label>
                                        <Input
                                            value={state.pfAbdomen}
                                            onChange={(e) => onUpdate('pfAbdomen', e.target.value)}
                                            className="h-8 text-xs"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">Ekstremitas</Label>
                                        <Input
                                            value={state.pfEkstremitas}
                                            onChange={(e) => onUpdate('pfEkstremitas', e.target.value)}
                                            className="h-8 text-xs"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">Status Lokalis</Label>
                                        <Input
                                            placeholder="-"
                                            value={state.pfStatusLokalis}
                                            onChange={(e) => onUpdate('pfStatusLokalis', e.target.value)}
                                            className="h-8 text-xs"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">Status Mental</Label>
                                        <Input
                                            placeholder="-"
                                            value={state.pfStatusMental}
                                            onChange={(e) => onUpdate('pfStatusMental', e.target.value)}
                                            className="h-8 text-xs"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <Label className="text-xs">
                                            {isPoliRehab ? 'Hasil yang Didapat' : 'Pemeriksaan Lain'}
                                        </Label>
                                        <Input
                                            placeholder="-"
                                            value={state.pfPemLain}
                                            onChange={(e) => onUpdate('pfPemLain', e.target.value)}
                                            className="h-8 text-xs"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* =========================================================
                        2. VITAL SIGN
                    ========================================================= */}
                    {activePanel === 'vital-sign' && (
                        <div className="space-y-5">
                            {/* Bagian 1: Tanda-Tanda Vital Utama */}
                            <div className="space-y-2.5">
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
                                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                                        <Label className="text-xs font-medium text-muted-foreground">
                                            Keadaan Umum (KU)
                                        </Label>
                                        <Select
                                            value={state.keadaanUmum}
                                            onValueChange={(val) => val && onUpdate('keadaanUmum', val)}
                                        >
                                            <SelectTrigger className="h-9 text-xs">
                                                <SelectValue placeholder="Pilih keadaan umum" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Baik">Baik</SelectItem>
                                                <SelectItem value="Sedang">Sedang</SelectItem>
                                                <SelectItem value="Lemah">Lemah</SelectItem>
                                                <SelectItem value="Buruk">Buruk</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                                        <Label className="text-xs font-medium text-muted-foreground">Kesadaran</Label>
                                        <Select
                                            value={state.kesadaran}
                                            onValueChange={(val) => val && onUpdate('kesadaran', val)}
                                        >
                                            <SelectTrigger className="h-9 text-xs">
                                                <SelectValue placeholder="Pilih kesadaran" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Compos Mentis">Compos Mentis (CM)</SelectItem>
                                                <SelectItem value="Apatis">Apatis</SelectItem>
                                                <SelectItem value="Somnolen">Somnolen</SelectItem>
                                                <SelectItem value="Sopor">Sopor</SelectItem>
                                                <SelectItem value="Coma">Coma</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    {/* Tekanan Darah dibuat span 2 kolom di layar sedang/besar agar tidak sempit */}
                                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50 sm:col-span-2">
                                        <div className="flex items-center justify-between">
                                            <Label className="text-xs font-medium text-muted-foreground">
                                                Tekanan Darah
                                            </Label>
                                            <span className="text-[11px] text-muted-foreground">mmHg</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="relative flex-1">
                                                <Input
                                                    aria-label="Sistolik"
                                                    inputMode="numeric"
                                                    placeholder="120"
                                                    value={sistolik}
                                                    onChange={(e) =>
                                                        handleUpdateTekananDarah('sistolik', e.target.value)
                                                    }
                                                    className="h-9 pr-12 font-mono text-xs"
                                                />
                                                <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[10px] text-muted-foreground">
                                                    Sistolik
                                                </span>
                                            </div>
                                            <span className="font-semibold text-muted-foreground">/</span>
                                            <div className="relative flex-1">
                                                <Input
                                                    aria-label="Diastolik"
                                                    inputMode="numeric"
                                                    placeholder="80"
                                                    value={diastolik}
                                                    onChange={(e) =>
                                                        handleUpdateTekananDarah('diastolik', e.target.value)
                                                    }
                                                    className="h-9 pr-14 font-mono text-xs"
                                                />
                                                <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[10px] text-muted-foreground">
                                                    Diastolik
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                                        <Label className="text-xs font-medium text-muted-foreground">Nadi</Label>
                                        <div className="relative">
                                            <Input
                                                inputMode="numeric"
                                                placeholder="80"
                                                value={state.nadi}
                                                onChange={(e) => onUpdate('nadi', e.target.value)}
                                                className="h-9 pr-12 font-mono text-xs"
                                            />
                                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted-foreground">
                                                x/mnt
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                                        <Label className="text-xs font-medium text-muted-foreground">
                                            Respirasi (RR)
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                inputMode="numeric"
                                                placeholder="20"
                                                value={state.resp}
                                                onChange={(e) => onUpdate('resp', e.target.value)}
                                                className="h-9 pr-12 font-mono text-xs"
                                            />
                                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted-foreground">
                                                x/mnt
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                                        <Label className="text-xs font-medium text-muted-foreground">Suhu Tubuh</Label>
                                        <div className="relative">
                                            <Input
                                                inputMode="decimal"
                                                placeholder="36.5"
                                                value={state.suhu}
                                                onChange={(e) => onUpdate('suhu', e.target.value)}
                                                className="h-9 pr-9 font-mono text-xs"
                                            />
                                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted-foreground">
                                                °C
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                                        <Label className="text-xs font-medium text-muted-foreground">
                                            Saturasi (SpO2)
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                inputMode="numeric"
                                                placeholder="98"
                                                value={state.spo2}
                                                onChange={(e) => onUpdate('spo2', e.target.value)}
                                                className="h-9 pr-8 font-mono text-xs"
                                            />
                                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted-foreground">
                                                %
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Bagian 2: Antropometri & Skala Nyeri */}
                            <div className="space-y-2.5">
                                <h4 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    Antropometri & Skala Nyeri
                                </h4>
                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                                        <Label className="text-xs font-medium text-muted-foreground">Skala Nyeri</Label>
                                        <div className="relative">
                                            <Input
                                                inputMode="numeric"
                                                placeholder="0"
                                                value={state.nyeri}
                                                onChange={(e) => onUpdate('nyeri', e.target.value)}
                                                className="h-9 pr-10 font-mono text-xs"
                                            />
                                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted-foreground">
                                                / 10
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                                        <Label className="text-xs font-medium text-muted-foreground">Berat Badan</Label>
                                        <div className="relative">
                                            <Input
                                                inputMode="decimal"
                                                placeholder="60"
                                                value={state.bb}
                                                onChange={(e) => onUpdate('bb', e.target.value)}
                                                className="h-9 pr-9 font-mono text-xs"
                                            />
                                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted-foreground">
                                                kg
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                                        <Label className="text-xs font-medium text-muted-foreground">
                                            Tinggi Badan
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                inputMode="decimal"
                                                placeholder="165"
                                                value={state.tb}
                                                onChange={(e) => onUpdate('tb', e.target.value)}
                                                className="h-9 pr-9 font-mono text-xs"
                                            />
                                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted-foreground">
                                                cm
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col justify-between space-y-1.5 rounded-lg border bg-card p-3 shadow-xs transition-colors focus-within:border-primary/50">
                                        <Label className="text-xs font-medium text-muted-foreground">
                                            Lingkar Kepala
                                        </Label>
                                        <div className="relative">
                                            <Input
                                                inputMode="decimal"
                                                placeholder="54"
                                                value={state.lk}
                                                onChange={(e) => onUpdate('lk', e.target.value)}
                                                className="h-9 pr-9 font-mono text-xs"
                                            />
                                            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[11px] text-muted-foreground">
                                                cm
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* =========================================================
                        3. PERMASALAHAN MEDIS
                    ========================================================= */}
                    {activePanel === 'permasalahan-medis' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 gap-2 rounded-lg border bg-muted/20 p-3 md:grid-cols-12">
                                <div className="space-y-1 md:col-span-5">
                                    <Label className="text-xs">Nama Permasalahan Medis</Label>
                                    <Input
                                        placeholder="Contoh: Nyeri akut epigastrium..."
                                        value={inputMasalah}
                                        onChange={(e) => setInputMasalah(e.target.value)}
                                        className="h-8 bg-background text-xs"
                                    />
                                </div>
                                <div className="space-y-1 md:col-span-5">
                                    <Label className="text-xs">Sasaran Terapi (Opsional)</Label>
                                    <Input
                                        placeholder="Otomatis terisi jika dikosongkan..."
                                        value={inputSasaran}
                                        onChange={(e) => setInputSasaran(e.target.value)}
                                        className="h-8 bg-background text-xs"
                                    />
                                </div>
                                <div className="flex items-end md:col-span-2">
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={handleTambahMasalah}
                                        className="h-8 w-full gap-1 bg-teal-600 text-xs text-white hover:bg-teal-700"
                                    >
                                        <Plus className="size-3.5" />
                                        Tambah
                                    </Button>
                                </div>
                            </div>

                            <div className="overflow-hidden rounded-lg border">
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b bg-muted/40 text-muted-foreground">
                                        <tr>
                                            <th className="px-3 py-2 font-medium">Permasalahan Medis</th>
                                            <th className="px-3 py-2 font-medium">Sasaran</th>
                                            <th className="w-12 px-3 py-2 text-center font-medium">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {state.masalahList.length === 0 ? (
                                            <tr>
                                                <td colSpan={3} className="px-3 py-6 text-center text-muted-foreground">
                                                    Belum ada permasalahan medis ditambahkan.
                                                </td>
                                            </tr>
                                        ) : (
                                            state.masalahList.map((item) => (
                                                <tr key={item.id} className="hover:bg-muted/20">
                                                    <td className="px-3 py-2 font-medium">{item.masalah}</td>
                                                    <td className="px-3 py-2 text-muted-foreground">{item.sasaran}</td>
                                                    <td className="px-3 py-2 text-center">
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() =>
                                                                onUpdate(
                                                                    'masalahList',
                                                                    state.masalahList.filter((m) => m.id !== item.id),
                                                                )
                                                            }
                                                            className="h-6 w-6 text-destructive hover:bg-destructive/10"
                                                        >
                                                            <Trash2 className="size-3.5" />
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="space-y-1">
                                <Label className="text-xs">Tolak Ukur / Sasaran Keseluruhan</Label>
                                <Textarea
                                    rows={3}
                                    value={state.tolakUkur}
                                    onChange={(e) => onUpdate('tolakUkur', e.target.value)}
                                    placeholder="Ringkasan target perbaikan klinis pasien..."
                                    className="h-20 resize-none text-xs"
                                />
                            </div>
                        </div>
                    )}

                    {/* =========================================================
                        4. DIAGNOSA & PROSEDUR
                    ========================================================= */}
                    {activePanel === 'diagnosa-prosedur' && (
                        <div className="space-y-5">
                            {/* BAGIAN DIAGNOSA */}

                            <div className="space-y-2.5">
                                <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    Assesment / Diagnosa (ICD-10)
                                </h3>

                                <div className="grid grid-cols-1 gap-2 rounded-lg border bg-muted/20 p-3 md:grid-cols-12">
                                    <div className="space-y-1 md:col-span-2">
                                        <Label className="text-xs">Kode ICD-10</Label>
                                        <Input
                                            placeholder="J06.9"
                                            value={inputIcd10}
                                            onChange={(e) => setInputIcd10(e.target.value)}
                                            className="h-8 bg-background font-mono text-xs"
                                        />
                                    </div>
                                    <div className="space-y-1 md:col-span-5">
                                        <div className="flex items-center justify-between gap-2">
                                            <Label className="text-xs shrink-0">Nama Diagnosa</Label>
                                            <RadioGroup
                                                value={state.statusKasus}
                                                onValueChange={(value) =>
                                                    value && onUpdate('statusKasus', value as 'baru' | 'lama')
                                                }
                                                className="flex items-center gap-3"
                                            >
                                                <div className="flex items-center gap-1.5">
                                                    <RadioGroupItem
                                                        value="baru"
                                                        id="status-kasus-baru"
                                                        className="size-3"
                                                    />
                                                    <Label
                                                        htmlFor="status-kasus-baru"
                                                        className="text-[11px] font-normal cursor-pointer"
                                                    >
                                                        Kasus Baru
                                                    </Label>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <RadioGroupItem
                                                        value="lama"
                                                        id="status-kasus-lama"
                                                        className="size-3"
                                                    />
                                                    <Label
                                                        htmlFor="status-kasus-lama"
                                                        className="text-[11px] font-normal cursor-pointer"
                                                    >
                                                        Kasus Lama
                                                    </Label>
                                                </div>
                                            </RadioGroup>
                                        </div>
                                        <Input
                                            placeholder="Cari nama penyakit atau ketik diagnosa..."
                                            value={inputDiagnosa}
                                            onChange={(e) => setInputDiagnosa(e.target.value)}
                                            className="h-8 bg-background text-xs"
                                        />
                                    </div>
                                    <div className="space-y-1 md:col-span-3">
                                        <Label className="text-xs">Jenis</Label>
                                        <RadioGroup
                                            value={inputPrioritasDx}
                                            onValueChange={(value) =>
                                                value && setInputPrioritasDx(value as 'Primer' | 'Sekunder' | 'Banding')
                                            }
                                            className="flex flex-wrap gap-x-2 gap-y-1"
                                        >
                                            <div className="flex items-center gap-1">
                                                <RadioGroupItem
                                                    value="Primer"
                                                    id="jenis-diagnosa-primer"
                                                    className="size-3"
                                                />
                                                <Label
                                                    htmlFor="jenis-diagnosa-primer"
                                                    className="text-[11px] font-normal"
                                                >
                                                    Primer
                                                </Label>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <RadioGroupItem
                                                    value="Sekunder"
                                                    id="jenis-diagnosa-sekunder"
                                                    className="size-3"
                                                />
                                                <Label
                                                    htmlFor="jenis-diagnosa-sekunder"
                                                    className="text-[11px] font-normal"
                                                >
                                                    Sekunder
                                                </Label>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <RadioGroupItem
                                                    value="Banding"
                                                    id="jenis-diagnosa-banding"
                                                    className="size-3"
                                                />
                                                <Label
                                                    htmlFor="jenis-diagnosa-banding"
                                                    className="text-[11px] font-normal"
                                                >
                                                    {isPoliRehab ? 'Fungsi' : 'Banding'}
                                                </Label>
                                            </div>
                                        </RadioGroup>
                                    </div>
                                    <div className="flex items-end md:col-span-2">
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={handleTambahDiagnosa}
                                            className="h-8 w-full gap-1 bg-teal-600 text-xs text-white hover:bg-teal-700"
                                        >
                                            <Plus className="size-3.5" />
                                            Diagnosa
                                        </Button>
                                    </div>
                                </div>

                                <div className="overflow-hidden rounded-lg border">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b bg-muted/40 text-muted-foreground">
                                            <tr>
                                                <th className="w-24 px-3 py-2 font-medium">Jenis</th>
                                                <th className="w-24 px-3 py-2 font-medium">ICD-10</th>
                                                <th className="px-3 py-2 font-medium">Diagnosa</th>
                                                <th className="w-12 px-3 py-2 text-center font-medium">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {state.diagnosaList.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={4}
                                                        className="px-3 py-5 text-center text-muted-foreground"
                                                    >
                                                        Belum ada diagnosa diinput.
                                                    </td>
                                                </tr>
                                            ) : (
                                                state.diagnosaList.map((dx) => (
                                                    <tr key={dx.id} className="hover:bg-muted/20">
                                                        <td className="px-3 py-2">
                                                            <Badge
                                                                variant={
                                                                    dx.prioritas === 'Primer' ? 'default' : 'secondary'
                                                                }
                                                                className={
                                                                    dx.prioritas === 'Primer'
                                                                        ? 'bg-emerald-600 text-[10px]'
                                                                        : 'text-[10px]'
                                                                }
                                                            >
                                                                {dx.prioritas}
                                                            </Badge>
                                                        </td>
                                                        <td className="px-3 py-2 font-mono">{dx.kodeIcd10}</td>
                                                        <td className="px-3 py-2 font-medium">{dx.nama}</td>
                                                        <td className="px-3 py-2 text-center">
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() =>
                                                                    onUpdate(
                                                                        'diagnosaList',
                                                                        state.diagnosaList.filter(
                                                                            (item) => item.id !== dx.id,
                                                                        ),
                                                                    )
                                                                }
                                                                className="h-6 w-6 text-destructive hover:bg-destructive/10"
                                                            >
                                                                <Trash2 className="size-3.5" />
                                                            </Button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <Separator />

                            {/* BAGIAN PROSEDUR */}
                            <div className="space-y-2.5">
                                <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    {isPoliRehab ? 'Tata Laksana KFR (ICD-9 CM)' : 'Prosedur Medis (ICD-9 CM)'}
                                </h3>

                                <div className="grid grid-cols-1 gap-2 rounded-lg border bg-muted/20 p-3 md:grid-cols-12">
                                    <div className="space-y-1 md:col-span-2">
                                        <Label className="text-xs">Kode ICD-9</Label>
                                        <Input
                                            placeholder="89.03"
                                            value={inputIcd9}
                                            onChange={(e) => setInputIcd9(e.target.value)}
                                            className="h-8 bg-background font-mono text-xs"
                                        />
                                    </div>
                                    <div className="space-y-1 md:col-span-8">
                                        <Label className="text-xs">Nama Prosedur</Label>
                                        <Input
                                            placeholder="Cari prosedur ICD-9 CM..."
                                            value={inputProsedur}
                                            onChange={(e) => setInputProsedur(e.target.value)}
                                            className="h-8 bg-background text-xs"
                                        />
                                    </div>
                                    <div className="flex items-end md:col-span-2">
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={handleTambahProsedur}
                                            className="h-8 w-full gap-1 bg-teal-600 text-xs text-white hover:bg-teal-700"
                                        >
                                            <Plus className="size-3.5" />
                                            Prosedur
                                        </Button>
                                    </div>
                                </div>

                                <div className="overflow-hidden rounded-lg border">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b bg-muted/40 text-muted-foreground">
                                            <tr>
                                                <th className="w-24 px-3 py-2 font-medium">ICD-9</th>
                                                <th className="px-3 py-2 font-medium">Prosedur</th>
                                                <th className="w-12 px-3 py-2 text-center font-medium">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {state.prosedurList.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={3}
                                                        className="px-3 py-5 text-center text-muted-foreground"
                                                    >
                                                        Belum ada prosedur diinput.
                                                    </td>
                                                </tr>
                                            ) : (
                                                state.prosedurList.map((proc) => (
                                                    <tr key={proc.id} className="hover:bg-muted/20">
                                                        <td className="px-3 py-2 font-mono">{proc.kodeIcd9}</td>
                                                        <td className="px-3 py-2 font-medium">{proc.nama}</td>
                                                        <td className="px-3 py-2 text-center">
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() =>
                                                                    onUpdate(
                                                                        'prosedurList',
                                                                        state.prosedurList.filter(
                                                                            (item) => item.id !== proc.id,
                                                                        ),
                                                                    )
                                                                }
                                                                className="h-6 w-6 text-destructive hover:bg-destructive/10"
                                                            >
                                                                <Trash2 className="size-3.5" />
                                                            </Button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* =========================================================
                        5. RESEP OBAT
                    ========================================================= */}
                    {activePanel === 'resep-obat' && (
                        <div className="space-y-4">
                            {/* BAR AKSI TEMPLATE & COPY RESEP */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5">
                                    <Button
                                        type="button"
                                        variant={modeRacikan ? 'default' : 'outline'}
                                        size="sm"
                                        onClick={() => setModeRacikan((prev) => !prev)}
                                        className="h-7 gap-1.5 text-xs"
                                    >
                                        <Layers className="size-3.5" />
                                        {modeRacikan ? 'Mode: Obat Racikan' : '+ Obat Racikan'}
                                    </Button>
                                    <Button type="button" variant="outline" size="sm" className="h-7 gap-1.5 text-xs">
                                        <Copy className="size-3.5" />
                                        Copy Resep Riwayat
                                    </Button>
                                    <Button type="button" variant="outline" size="sm" className="h-7 gap-1.5 text-xs">
                                        <FileSpreadsheet className="size-3.5" />
                                        Template Resep
                                    </Button>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="resep-iter"
                                        checked={state.isIter}
                                        onCheckedChange={(v) => onUpdate('isIter', Boolean(v))}
                                    />
                                    <Label htmlFor="resep-iter" className="text-xs">
                                        Resep Iter
                                    </Label>
                                    {state.isIter && (
                                        <Input
                                            type="date"
                                            value={state.tglIter}
                                            onChange={(e) => onUpdate('tglIter', e.target.value)}
                                            className="h-7 w-36 text-xs"
                                        />
                                    )}
                                </div>
                            </div>

                            {/* FORM INPUT OBAT */}
                            <div className="grid grid-cols-1 gap-2 rounded-lg border bg-muted/20 p-3 md:grid-cols-12">
                                <div className="space-y-1 md:col-span-4">
                                    <Label className="text-xs">
                                        {modeRacikan ? 'Nama Racikan / Pulveres' : 'Nama Obat'}
                                    </Label>
                                    <Input
                                        placeholder={modeRacikan ? 'Contoh: Racikan Batuk Pilek' : 'Ketik nama obat...'}
                                        value={inputNamaObat}
                                        onChange={(e) => setInputNamaObat(e.target.value)}
                                        className="h-8 bg-background text-xs"
                                    />
                                </div>
                                <div className="space-y-1 md:col-span-2">
                                    <Label className="text-xs">Jumlah</Label>
                                    <Input
                                        placeholder="10"
                                        value={inputJumlahObat}
                                        onChange={(e) => setInputJumlahObat(e.target.value)}
                                        className="h-8 bg-background font-mono text-xs"
                                    />
                                </div>
                                <div className="space-y-1 md:col-span-2">
                                    <Label className="text-xs">Aturan Pakai</Label>
                                    <Select
                                        value={inputAturanPakai}
                                        onValueChange={(value) => setInputAturanPakai(value ?? '')}
                                    >
                                        <SelectTrigger className="h-8 bg-background text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="1x1">1x1</SelectItem>
                                            <SelectItem value="2x1">2x1</SelectItem>
                                            <SelectItem value="3x1">3x1</SelectItem>
                                            <SelectItem value="1x2">1x2</SelectItem>
                                            <SelectItem value="2x2">2x2</SelectItem>
                                            <SelectItem value="3x2">3x2</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1 md:col-span-2">
                                    <Label className="text-xs">Catatan / Signa</Label>
                                    <Input
                                        placeholder="Sesudah makan"
                                        value={inputCatatanObat}
                                        onChange={(e) => setInputCatatanObat(e.target.value)}
                                        className="h-8 bg-background text-xs"
                                    />
                                </div>
                                <div className="flex items-end md:col-span-2">
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={handleTambahResep}
                                        className="h-8 w-full gap-1 bg-teal-600 text-xs text-white hover:bg-teal-700"
                                    >
                                        <Plus className="size-3.5" />
                                        Obat
                                    </Button>
                                </div>

                                {modeRacikan && (
                                    <div className="space-y-1 md:col-span-12">
                                        <Label className="text-xs">Komposisi Obat Racikan & Dosis</Label>
                                        <Input
                                            placeholder="Contoh: Paracetamol 250mg, CTM 2mg, Ambroxol 15mg mf pulv dtd No. X"
                                            value={inputDetailRacikan}
                                            onChange={(e) => setInputDetailRacikan(e.target.value)}
                                            className="h-8 bg-background text-xs"
                                        />
                                    </div>
                                )}
                            </div>

                            {/* SPLIT GRID: TABEL OBAT & PREVIEW E-RESEP */}
                            <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
                                <div className="overflow-hidden rounded-lg border lg:col-span-8">
                                    <table className="w-full text-left text-xs">
                                        <thead className="border-b bg-muted/40 text-muted-foreground">
                                            <tr>
                                                <th className="px-3 py-2 font-medium">Nama Item</th>
                                                <th className="w-16 px-3 py-2 font-medium">Jml</th>
                                                <th className="w-20 px-3 py-2 font-medium">Aturan</th>
                                                <th className="px-3 py-2 font-medium">Catatan</th>
                                                <th className="w-12 px-3 py-2 text-center font-medium">Aksi</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {state.resepList.length === 0 ? (
                                                <tr>
                                                    <td
                                                        colSpan={5}
                                                        className="px-3 py-6 text-center text-muted-foreground"
                                                    >
                                                        Belum ada obat dalam antrian resep.
                                                    </td>
                                                </tr>
                                            ) : (
                                                state.resepList.map((item) => (
                                                    <tr
                                                        key={item.id}
                                                        className={
                                                            item.isRacikan
                                                                ? 'bg-emerald-50/60 hover:bg-emerald-50'
                                                                : 'hover:bg-muted/20'
                                                        }
                                                    >
                                                        <td className="px-3 py-2">
                                                            <div className="font-medium">{item.namaObat}</div>
                                                            {item.isRacikan && item.detailRacikan && (
                                                                <div className="text-[11px] text-emerald-700">
                                                                    {item.detailRacikan}
                                                                </div>
                                                            )}
                                                        </td>
                                                        <td className="px-3 py-2 font-mono">{item.jumlah}</td>
                                                        <td className="px-3 py-2 font-mono">{item.aturanPakai}</td>
                                                        <td className="px-3 py-2 text-muted-foreground">
                                                            {item.catatan}
                                                        </td>
                                                        <td className="px-3 py-2 text-center">
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() =>
                                                                    onUpdate(
                                                                        'resepList',
                                                                        state.resepList.filter((r) => r.id !== item.id),
                                                                    )
                                                                }
                                                                className="h-6 w-6 text-destructive hover:bg-destructive/10"
                                                            >
                                                                <Trash2 className="size-3.5" />
                                                            </Button>
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="space-y-1.5 lg:col-span-4">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-xs font-medium">Preview Lembar Resep</Label>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="h-6 px-2 text-[11px]"
                                        >
                                            Simpan Template
                                        </Button>
                                    </div>
                                    <Textarea
                                        readOnly
                                        value={previewResepText || 'R/ ...'}
                                        className="h-44 resize-none bg-muted/20 font-mono text-[11px]"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* =========================================================
                        6. TATA LAKSANA / PLANING
                    ========================================================= */}
                    {activePanel === 'tata-laksana' && (
                        <div className="space-y-4">
                            {/* KHUSUS POLI REHAB MEDIS */}
                            {isPoliRehab && (
                                <div className="space-y-3 rounded-lg border border-teal-200 bg-teal-50/40 p-3">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-xs font-semibold text-teal-900 uppercase">
                                            Program Rehabilitasi Medik (KFR)
                                        </h3>
                                        <div className="flex items-center gap-3">
                                            <label className="flex items-center gap-1.5 text-xs">
                                                <Checkbox
                                                    checked={state.terapiFT}
                                                    onCheckedChange={(v) => onUpdate('terapiFT', Boolean(v))}
                                                />
                                                Fisioterapi (FT)
                                            </label>
                                            <label className="flex items-center gap-1.5 text-xs">
                                                <Checkbox
                                                    checked={state.terapiOT}
                                                    onCheckedChange={(v) => onUpdate('terapiOT', Boolean(v))}
                                                />
                                                Okupasi (OT)
                                            </label>
                                            <label className="flex items-center gap-1.5 text-xs">
                                                <Checkbox
                                                    checked={state.terapiTW}
                                                    onCheckedChange={(v) => onUpdate('terapiTW', Boolean(v))}
                                                />
                                                Terapi Wicara (TW)
                                            </label>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                        <div className="space-y-1">
                                            <Label className="text-xs">Anjuran Program</Label>
                                            <Input
                                                value={state.rehabAnjuran}
                                                onChange={(e) => onUpdate('rehabAnjuran', e.target.value)}
                                                className="h-8 bg-background text-xs"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Frekuensi Tindakan / Siklus</Label>
                                            <Input
                                                placeholder="Contoh: 2x seminggu selama 4 minggu"
                                                value={state.rehabFrekuensi}
                                                onChange={(e) => onUpdate('rehabFrekuensi', e.target.value)}
                                                className="h-8 bg-background text-xs"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Tindakan Rehab</Label>
                                            <Input
                                                value={state.rehabTindakan}
                                                onChange={(e) => onUpdate('rehabTindakan', e.target.value)}
                                                className="h-8 bg-background text-xs"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Evaluasi</Label>
                                            <Input
                                                value={state.rehabEvaluasi}
                                                onChange={(e) => onUpdate('rehabEvaluasi', e.target.value)}
                                                className="h-8 bg-background text-xs"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* 4 PILAR KEBUTUHAN PASIEN */}
                            <div className="space-y-3">
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                    <div className="space-y-1">
                                        <Label className="text-xs">Preventif</Label>
                                        <Textarea
                                            rows={2}
                                            placeholder="Edukasi pencegahan..."
                                            value={state.preventif}
                                            onChange={(e) => onUpdate('preventif', e.target.value)}
                                            className="h-14 resize-none text-xs"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Promotif</Label>
                                        <Textarea
                                            rows={2}
                                            placeholder="Peningkatan kesehatan & gaya hidup..."
                                            value={state.promotif}
                                            onChange={(e) => onUpdate('promotif', e.target.value)}
                                            className="h-14 resize-none text-xs"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Rehabilitatif</Label>
                                        <Textarea
                                            rows={2}
                                            placeholder="Pemulihan fungsi..."
                                            value={state.rehabilitatif}
                                            onChange={(e) => onUpdate('rehabilitatif', e.target.value)}
                                            className="h-14 resize-none text-xs"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-xs">Kuratif Tambahan (Non-Resep)</Label>
                                        <Textarea
                                            rows={2}
                                            placeholder="Terapi non-farmakologis tambahan..."
                                            value={state.kuratifTambahan}
                                            onChange={(e) => onUpdate('kuratifTambahan', e.target.value)}
                                            className="h-14 resize-none text-xs"
                                        />
                                    </div>
                                    <div className="space-y-1 md:col-span-2">
                                        <Label className="text-xs">Rencana Pemeriksaan Penunjang</Label>
                                        <Input
                                            placeholder="Catatan rencana lab / radiologi / kontrol..."
                                            value={state.rencanaPenunjang}
                                            onChange={(e) => onUpdate('rencanaPenunjang', e.target.value)}
                                            className="h-8 text-xs"
                                        />
                                    </div>
                                </div>
                            </div>

                            <Separator />

                            {/* TINDAK LANJUT & EDUKASI */}
                            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                <div className="space-y-1">
                                    <Label className="text-xs">Intervensi Spiritual</Label>
                                    <Select
                                        value={state.intervensiSpiritual}
                                        onValueChange={(v) => onUpdate('intervensiSpiritual', v ?? '')}
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue placeholder="Pilih intervensi spiritual" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Tidak Ada">Tidak Ada</SelectItem>
                                            <SelectItem value="Bimbingan Doa">Bimbingan Doa</SelectItem>
                                            <SelectItem value="Konseling Rohani">Konseling Rohani</SelectItem>
                                            <SelectItem value="Lainnya">Lainnya</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {state.intervensiSpiritual === 'Lainnya' && (
                                        <Input
                                            placeholder="Detail intervensi spiritual..."
                                            value={state.ketIntSpiritual}
                                            onChange={(e) => onUpdate('ketIntSpiritual', e.target.value)}
                                            className="mt-1.5 h-8 text-xs"
                                        />
                                    )}
                                </div>

                                <div className="space-y-1">
                                    <Label className="text-xs">Keterangan Pulang / Tindak Lanjut</Label>
                                    <Select
                                        value={state.ketPulang}
                                        onValueChange={(v) => onUpdate('ketPulang', v ?? '')}
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue placeholder="Pilih tindak lanjut" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Pulang">Pulang / Sembuh</SelectItem>
                                            <SelectItem value="Kontrol Ulang">Kontrol Ulang</SelectItem>
                                            <SelectItem value="Rawat Inap">Rawat Inap</SelectItem>
                                            <SelectItem value="Dirujuk Ke">Dirujuk Ke</SelectItem>
                                            <SelectItem value="Konsul Ke">Konsul Ke</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    {(state.ketPulang === 'Dirujuk Ke' || state.ketPulang === 'Konsul Ke') && (
                                        <Input
                                            placeholder="Tujuan rujukan / poli konsul..."
                                            value={state.ketPulangDetail}
                                            onChange={(e) => onUpdate('ketPulangDetail', e.target.value)}
                                            className="mt-1.5 h-8 text-xs"
                                        />
                                    )}
                                </div>

                                <div className="space-y-1">
                                    <Label className="text-xs">Edukasi Diberikan Kepada</Label>
                                    <Select
                                        value={state.edukasiKepada}
                                        onValueChange={(v) =>
                                            onUpdate('edukasiKepada', v as 'pasien' | 'keluarga' | 'tidak')
                                        }
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="pasien">Pasien Langsung</SelectItem>
                                            <SelectItem value="keluarga">Keluarga / Wali</SelectItem>
                                            <SelectItem value="tidak">Tidak Dapat Diedukasi</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {state.edukasiKepada === 'keluarga' && (
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-1">
                                            <Label className="text-xs">Nama Keluarga</Label>
                                            <Input
                                                value={state.namaKeluarga}
                                                onChange={(e) => onUpdate('namaKeluarga', e.target.value)}
                                                className="h-8 text-xs"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <Label className="text-xs">Hubungan</Label>
                                            <Input
                                                placeholder="Istri / Anak / Orang Tua"
                                                value={state.hubunganKeluarga}
                                                onChange={(e) => onUpdate('hubunganKeluarga', e.target.value)}
                                                className="h-8 text-xs"
                                            />
                                        </div>
                                    </div>
                                )}

                                {state.edukasiKepada === 'tidak' && (
                                    <div className="space-y-1">
                                        <Label className="text-xs">Alasan Tidak Dapat Diedukasi</Label>
                                        <Input
                                            value={state.alasanEdukasi}
                                            onChange={(e) => onUpdate('alasanEdukasi', e.target.value)}
                                            className="h-8 text-xs"
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* =========================================================
                        7. TINDAKAN BILLING
                    ========================================================= */}
                    {activePanel === 'tindakan-billing' && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 gap-2 rounded-lg border bg-muted/20 p-3 md:grid-cols-12">
                                <div className="space-y-1 md:col-span-2">
                                    <Label className="text-xs">Kode</Label>
                                    <Input
                                        placeholder="B10001"
                                        value={inputKodeTindakan}
                                        onChange={(e) => setInputKodeTindakan(e.target.value)}
                                        className="h-8 bg-background font-mono text-xs"
                                    />
                                </div>
                                <div className="space-y-1 md:col-span-4">
                                    <Label className="text-xs">Nama Tindakan Poliklinik</Label>
                                    <Input
                                        placeholder="Cari tindakan (misal: Konsultasi Dokter, Nebulizer)..."
                                        value={inputNamaTindakan}
                                        onChange={(e) => setInputNamaTindakan(e.target.value)}
                                        className="h-8 bg-background text-xs"
                                    />
                                </div>
                                <div className="space-y-1 md:col-span-2">
                                    <Label className="text-xs">Mode</Label>
                                    <Select
                                        value={inputModeTindakan}
                                        onValueChange={(v) => setInputModeTindakan(v as 'Reguler' | 'Cito')}
                                    >
                                        <SelectTrigger className="h-8 bg-background text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="Reguler">Reguler</SelectItem>
                                            <SelectItem value="Cito">Cito / Khusus</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-1 md:col-span-2">
                                    <Label className="text-xs">Catatan / Note</Label>
                                    <Input
                                        placeholder="Opsional..."
                                        value={inputNoteTindakan}
                                        onChange={(e) => setInputNoteTindakan(e.target.value)}
                                        className="h-8 bg-background text-xs"
                                    />
                                </div>
                                <div className="flex items-end md:col-span-2">
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={handleTambahTindakan}
                                        className="h-8 w-full gap-1 bg-teal-600 text-xs text-white hover:bg-teal-700"
                                    >
                                        <Plus className="size-3.5" />
                                        Tindakan
                                    </Button>
                                </div>
                            </div>

                            <div className="overflow-hidden rounded-lg border">
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b bg-muted/40 text-muted-foreground">
                                        <tr>
                                            <th className="w-24 px-3 py-2 font-medium">Kode</th>
                                            <th className="px-3 py-2 font-medium">Nama Tindakan</th>
                                            <th className="w-24 px-3 py-2 font-medium">Mode</th>
                                            <th className="px-3 py-2 font-medium">Keterangan</th>
                                            <th className="w-12 px-3 py-2 text-center font-medium">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {state.tindakanList.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="px-3 py-6 text-center text-muted-foreground">
                                                    Belum ada tindakan medis yang dicatat.
                                                </td>
                                            </tr>
                                        ) : (
                                            state.tindakanList.map((tnd) => (
                                                <tr key={tnd.id} className="hover:bg-muted/20">
                                                    <td className="px-3 py-2 font-mono">{tnd.kodeTindakan}</td>
                                                    <td className="px-3 py-2 font-medium">{tnd.namaTindakan}</td>
                                                    <td className="px-3 py-2">
                                                        <Badge variant="outline" className="text-[10px]">
                                                            {tnd.mode}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-3 py-2 text-muted-foreground">
                                                        {tnd.keterangan || '-'}
                                                    </td>
                                                    <td className="px-3 py-2 text-center">
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() =>
                                                                onUpdate(
                                                                    'tindakanList',
                                                                    state.tindakanList.filter((t) => t.id !== tnd.id),
                                                                )
                                                            }
                                                            className="h-6 w-6 text-destructive hover:bg-destructive/10"
                                                        >
                                                            <Trash2 className="size-3.5" />
                                                        </Button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* =========================================================
                        8. CATATAN PENTING & STATUS
                    ========================================================= */}
                    {activePanel === 'catatan-penting-status' && (
                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">
                                    Catatan Penting Pasien (Tersimpan Lintas Kunjungan Dokter)
                                </Label>
                                <Textarea
                                    rows={3}
                                    placeholder="Catatan khusus kondisi kronis, peringatan interaksi obat, atau perhatian klinis..."
                                    value={state.catatanPenting}
                                    onChange={(e) => onUpdate('catatanPenting', e.target.value)}
                                    className="h-20 resize-none text-xs"
                                />
                            </div>

                            <Separator />

                            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                                <div className="space-y-1">
                                    <Label className="text-xs">Sifat Penyakit</Label>
                                    <Select
                                        value={state.sifatPenyakit}
                                        onValueChange={(v) => onUpdate('sifatPenyakit', v as 'akut' | 'kronis')}
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="akut">Akut</SelectItem>
                                            <SelectItem value="kronis">Kronis</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-1">
                                    <Label className="text-xs">Tingkat Penularan</Label>
                                    <Select
                                        value={state.tingkatPenularan}
                                        onValueChange={(v) =>
                                            onUpdate(
                                                'tingkatPenularan',
                                                v as 'tidak-menular' | 'menular' | 'mudah-menular',
                                            )
                                        }
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="tidak-menular">Tidak Menular</SelectItem>
                                            <SelectItem value="menular">Menular</SelectItem>
                                            <SelectItem value="mudah-menular">Mudah Menular</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-1">
                                    <Label className="text-xs">Kebutuhan Ruang Isolasi</Label>
                                    <Select
                                        value={state.ruangIsolasi}
                                        onValueChange={(v) => onUpdate('ruangIsolasi', v as 'ya' | 'tidak')}
                                    >
                                        <SelectTrigger className="h-8 text-xs">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="tidak">Tidak Perlu Isolasi</SelectItem>
                                            <SelectItem value="ya">Ya, Perlu Ruang Isolasi</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="flex items-end pb-1.5">
                                    <label className="flex cursor-pointer items-center gap-2 text-xs">
                                        <Checkbox
                                            checked={state.isPrmrj}
                                            onCheckedChange={(v) => onUpdate('isPrmrj', Boolean(v))}
                                        />
                                        Tandai Profil Ringkas Medis Rawat Jalan (PRMRJ)
                                    </label>
                                </div>
                            </div>

                            <div className="space-y-2 rounded-lg border p-3">
                                <Label className="text-xs font-medium">Jenis Kewaspadaan Transmisi</Label>
                                <div className="flex flex-wrap gap-4">
                                    {['Kontak', 'Droplet', 'Airborne'].map((item) => {
                                        const checked = state.kewaspadaan.includes(item)
                                        return (
                                            <label
                                                key={item}
                                                className="flex cursor-pointer items-center gap-1.5 text-xs"
                                            >
                                                <Checkbox
                                                    checked={checked}
                                                    onCheckedChange={(v) => {
                                                        if (v) {
                                                            onUpdate('kewaspadaan', [...state.kewaspadaan, item])
                                                        } else {
                                                            onUpdate(
                                                                'kewaspadaan',
                                                                state.kewaspadaan.filter((k) => k !== item),
                                                            )
                                                        }
                                                    }}
                                                />
                                                {item}
                                            </label>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* =========================================================
                        9. PENUNJANG & HISTORI
                    ========================================================= */}
                    {activePanel === 'penunjang-histori' && (
                        <div className="space-y-5">
                            {/* ORDER PENUNJANG MEDIS */}
                            <div className="space-y-2">
                                <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    Permintaan Pemeriksaan Penunjang
                                </h3>
                                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="h-auto flex-col items-start gap-1.5 p-3 text-left"
                                    >
                                        <FlaskConical className="size-4 text-teal-600" />
                                        <div>
                                            <div className="text-xs font-semibold">Order Laboratorium</div>
                                            <div className="text-[11px] font-normal text-muted-foreground">
                                                Patologi Klinik & PA
                                            </div>
                                        </div>
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="h-auto flex-col items-start gap-1.5 p-3 text-left"
                                    >
                                        <Radiation className="size-4 text-teal-600" />
                                        <div>
                                            <div className="text-xs font-semibold">Order Radiologi</div>
                                            <div className="text-[11px] font-normal text-muted-foreground">
                                                Rontgen, USG & CT-Scan
                                            </div>
                                        </div>
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="h-auto flex-col items-start gap-1.5 p-3 text-left"
                                    >
                                        <Activity className="size-4 text-teal-600" />
                                        <div>
                                            <div className="text-xs font-semibold">Order & Bacaan EKG</div>
                                            <div className="text-[11px] font-normal text-muted-foreground">
                                                Elektrokardiografi
                                            </div>
                                        </div>
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="h-auto flex-col items-start gap-1.5 p-3 text-left"
                                    >
                                        <HeartPulse className="size-4 text-teal-600" />
                                        <div>
                                            <div className="text-xs font-semibold">Echocardiography</div>
                                            <div className="text-[11px] font-normal text-muted-foreground">
                                                Pemeriksaan Jantung
                                            </div>
                                        </div>
                                    </Button>
                                </div>
                            </div>

                            <Separator />

                            {/* KONSULTASI & SURAT KETERANGAN */}
                            <div className="space-y-2">
                                <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                    Konsultasi Internal, Jadwal & Cetak Surat
                                </h3>
                                <div className="flex flex-wrap gap-2">
                                    <Button type="button" variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                                        <Send className="size-3.5 text-teal-600" />
                                        Buat / Jawab Konsul Internal
                                    </Button>
                                    <Button type="button" variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                                        <Calendar className="size-3.5 text-teal-600" />
                                        Inden Jadwal Operasi (OK)
                                    </Button>
                                    <Button type="button" variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                                        <Printer className="size-3.5" />
                                        Cetak Surat Kontrol / SKDP
                                    </Button>
                                    <Button type="button" variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                                        <CheckCircle2 className="size-3.5" />
                                        Surat Keterangan Sehat
                                    </Button>
                                    <Button type="button" variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
                                        <FileText className="size-3.5" />
                                        Surat Keterangan Sakit
                                    </Button>
                                    {isPoliJiwa && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="h-8 gap-1.5 border-teal-200 bg-teal-50 text-xs text-teal-800"
                                        >
                                            <Stethoscope className="size-3.5" />
                                            Form Psikoterapi Jiwa
                                        </Button>
                                    )}
                                </div>
                            </div>

                            <Separator />

                            {/* HISTORI KUNJUNGAN & RIWAYAT PENUNJANG */}
                            <Card className="overflow-hidden py-0">
                                <div className="flex items-center justify-between border-b bg-muted/20 px-3 py-2.5">
                                    <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                                        Riwayat Kunjungan Pasien
                                    </h3>
                                    <Button type="button" variant="ghost" size="sm" className="h-7 gap-1 text-xs">
                                        <History className="size-3.5" />
                                        Lihat Semua Hasil Penunjang
                                    </Button>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-muted/40 text-muted-foreground">
                                            <tr>
                                                <th className="w-28 px-3 py-2 font-medium">Tanggal</th>
                                                <th className="px-3 py-2 font-medium">Poliklinik / Dokter</th>
                                                <th className="px-3 py-2 font-medium">Diagnosa Utama</th>
                                                <th className="w-24 px-3 py-2 text-right font-medium">Resep</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            <tr className="hover:bg-muted/20">
                                                <td className="px-3 py-2 font-mono">12 Nov 2026</td>
                                                <td className="px-3 py-2">Poli Penyakit Dalam - dr. Ahmad, Sp.PD</td>
                                                <td className="px-3 py-2">Hypertension (I10)</td>
                                                <td className="px-3 py-2 text-right">
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-6 px-2 text-[11px] text-teal-700"
                                                    >
                                                        Lihat Resep
                                                    </Button>
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </Card>
                        </div>
                    )}
                </div>
            </ScrollArea>
        </Card>
    )
}
