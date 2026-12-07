import {
    Activity,
    AlertCircle,
    ClipboardList,
    FileCheck2,
    FileText,
    FolderOpen,
    HeartPulse,
    Pill,
    Printer,
    Save,
    Stethoscope,
    type LucideIcon,
} from 'lucide-react'
import { useMemo } from 'react'
import type { SetURLSearchParams } from 'react-router'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import { Input } from '~/components/ui/input'
import { Item, ItemContent, ItemMedia, ItemTitle } from '~/components/ui/item'
import { Label } from '~/components/ui/label'
import { ScrollArea } from '~/components/ui/scroll-area'
import { cn } from '~/lib/utils'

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

export type DiagnosaItem = {
    id: string
    kodeIcd10: string
    nama: string
    prioritas: 'Primer' | 'Sekunder' | 'Banding'
}

export type ProsedurItem = {
    id: string
    kodeIcd9: string
    nama: string
}

export type MasalahMedisItem = {
    id: string
    masalah: string
    sasaran: string
}

export type ResepItem = {
    id: string
    kodeObat: string
    namaObat: string
    jumlah: string
    aturanPakai: string
    catatan: string
    isRacikan: boolean
    detailRacikan?: string
}

export type TindakanItem = {
    id: string
    kodeTindakan: string
    namaTindakan: string
    mode: 'Reguler' | 'Cito'
    keterangan: string
}

export type PemeriksaanUIState = {
    // Identitas & Konteks
    noRm: string
    namaPasien: string
    jenisLayanan: 'RAWAT JALAN' | 'RAWAT INAP'
    poliId: string
    namaPoli: string
    tanggal: string
    jam: string
    isPrb: boolean
    konsulLabel: string

    // 1. Anamnesa & Pemeriksaan Fisik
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

    // 2. Vital Sign
    tensi: string
    nadi: string
    resp: string
    suhu: string
    spo2: string
    nyeri: string
    bb: string
    tb: string
    lk: string

    // 3. Permasalahan Medis
    masalahList: MasalahMedisItem[]
    tolakUkur: string

    // 4. Diagnosa & Prosedur
    diagnosaList: DiagnosaItem[]
    prosedurList: ProsedurItem[]

    // 5. Resep Obat
    resepList: ResepItem[]
    isIter: boolean
    tglIter: string

    // 6. Tata Laksana
    preventif: string
    promotif: string
    rehabilitatif: string
    kuratifTambahan: string
    rencanaPenunjang: string
    intervensiSpiritual: string
    ketIntSpiritual: string
    ketPulang: string
    ketPulangDetail: string
    edukasiKepada: 'pasien' | 'keluarga' | 'tidak'
    namaKeluarga: string
    hubunganKeluarga: string
    alasanEdukasi: string
    // Rehab Medis (KFR)
    terapiFT: boolean
    terapiOT: boolean
    terapiTW: boolean
    rehabAnjuran: string
    rehabEvaluasi: string
    rehabTindakan: string
    rehabFrekuensi: string
    rehabSuspekPenyakitKerja: 'Ya' | 'Tidak'

    // 7. Tindakan Billing
    tindakanList: TindakanItem[]

    // 8. Catatan Penting & Status
    catatanPenting: string
    statusKasus: 'baru' | 'lama'
    sifatPenyakit: 'akut' | 'kronis'
    isPrmrj: boolean
    kewaspadaan: string[]
    tingkatPenularan: 'tidak-menular' | 'menular' | 'mudah-menular'
    ruangIsolasi: 'ya' | 'tidak'
    sendToCppt: boolean
}

type BagianPengisianItem = {
    id: BagianPengisianId
    label: string
}

type Props = {
    searchParams: URLSearchParams
    setSearchParams: SetURLSearchParams
    state: PemeriksaanUIState
    onUpdate: <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => void
    onSimpan?: () => void
    onCetakResume?: () => void
}

export default function EntryPemeriksaanLeftside({
    searchParams,
    setSearchParams,
    state,
    onUpdate,
    onSimpan,
    onCetakResume,
}: Props) {
    const activeId = (searchParams.get('panel') as BagianPengisianId) ?? 'anamnesa'
    const isPoliRehab = ['PO10', 'PO17', 'PO23', 'PO19'].includes(state.poliId)

    const bagianPengisianTabs: BagianPengisianItem[] = useMemo(() => {
        const vsCount = [
            state.tensi,
            state.nadi,
            state.resp,
            state.suhu,
            state.spo2,
            state.nyeri,
            state.bb,
            state.tb,
            state.lk,
        ].filter((v) => v.trim() !== '').length

        const hasAnamnesa = Boolean(state.keluhanUtama.trim() || state.rps.trim())
        const hasTataLaksana = Boolean(
            state.preventif.trim() ||
            state.promotif.trim() ||
            state.rehabilitatif.trim() ||
            state.kuratifTambahan.trim() ||
            state.ketPulang.trim(),
        )
        const tensi = state.tensi.replace(/^\/|\/$/g, '')

        return [
            {
                id: 'anamnesa',
                label: 'Anamnesa',
            },
            {
                id: 'vital-sign',
                label: 'Vital Sign',
            },
            {
                id: 'permasalahan-medis',
                label: 'Permasalahan Medis',
            },
            {
                id: 'diagnosa-prosedur',
                label: 'Diagnosa & Prosedur',
            },
            {
                id: 'resep-obat',
                label: 'Resep Obat',
            },
            {
                id: 'tata-laksana',
                label: isPoliRehab ? 'Tata Laksana KFR' : 'Tata Laksana',
            },
            {
                id: 'tindakan-billing',
                label: 'Tindakan Billing',
            },
            {
                id: 'catatan-penting-status',
                label: 'Catatan Penting & Status',
            },
            {
                id: 'penunjang-histori',
                label: 'Penunjang & Histori',
            },
        ]
    }, [state, isPoliRehab])

    return (
        <div className="flex h-full flex-col gap-2">

            {/* DAFTAR BAGIAN PENGISIAN & RINGKASAN */}
            <Card className="flex h-full min-h-0 flex-1 flex-col gap-0 overflow-hidden py-0 shadow-none">
                            <ScrollArea className="min-h-0 flex-1">
                    <div className="flex flex-col p-1.5">
                        {bagianPengisianTabs.map((tab) => {
                            const isActive = activeId === tab.id

                            return (
                                <Item
                                    key={tab.id}
                                    size="xs"
                                    variant={isActive ? 'muted' : 'default'}
                                    onClick={() => {
                                        setSearchParams(
                                            (old) => {
                                                const next = new URLSearchParams(old)
                                                next.set('panel', tab.id)
                                                return next
                                            },
                                            { replace: true },
                                        )
                                    }}
                                    className={cn(
                                        'w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-2 text-left transition-colors',
                                        isActive ? 'bg-muted font-medium text-foreground' : 'hover:bg-muted/20',
                                    )}
                                >
                                    <div className="flex min-w-0 items-center gap-2">
                                        <ItemMedia variant="icon" className="shrink-0"></ItemMedia>
                                        <ItemContent className="min-w-0">
                                            <ItemTitle className="truncate text-sm leading-none font-normal tracking-tight">
                                                {tab.label}
                                            </ItemTitle>
                                        </ItemContent>
                                    </div>
                                </Item>
                            )
                        })}
                    </div>
                </ScrollArea>

                {/* FOOTER AKSI GLOBAL */}
                <div className="space-y-2 border-t bg-muted/20 p-2">
                    <div className="flex items-center gap-2 px-1">
                        <Checkbox
                            id="send-cppt"
                            checked={state.sendToCppt}
                            onCheckedChange={(checked) => onUpdate('sendToCppt', Boolean(checked))}
                        />
                        <Label htmlFor="send-cppt" className="cursor-pointer text-xs font-normal text-muted-foreground">
                            Kirim otomatis ke CPPT
                        </Label>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <Button
                            type="button"
                            size="sm"
                            onClick={onSimpan}
                            className="h-8 flex-1 gap-1.5 bg-teal-600 text-xs text-white hover:bg-teal-700"
                        >
                            <Save className="size-3.5" />
                            Simpan & Selesai
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={onCetakResume}
                            title="Cetak Resume Medis"
                            className="h-8 w-8 shrink-0"
                        >
                            <Printer className="size-3.5" />
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    )
}
