import {
    Activity,
    ArrowDownToLine,
    Baby,
    Brain,
    ChevronUp,
    ClipboardCheck,
    Download,
    HeartHandshake,
    HeartPulse,
    Pill,
    Plus,
    ShieldAlert,
    Stethoscope,
    UserCheck,
} from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { useInView } from 'react-intersection-observer'
import { useSearchParams } from 'react-router'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { Checkbox } from '~/components/ui/checkbox'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '~/components/ui/dialog'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Separator } from '~/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { Textarea } from '~/components/ui/textarea'
import { flaccGroups, nipsGroups, wongBakerOptions } from './consts'
import { PengkajianNutrisiResikoJatuhHdModal } from './pengkajian-nutrisi-resiko-jatuh-hd'
import { PeresepanHdModal } from './peresepan-hd'
import type { AsesmenAwalSectionId } from './types'

type Umur = 'anak' | 'dewasa'
type PoliId = 'hd' | 'non-hd'

type SectionObserverProps = {
    id: AsesmenAwalSectionId
    root: Element | null
    onActive?: (id: AsesmenAwalSectionId) => void
    children: ReactNode
}

type AssesmentKeperawatanTabProps = {
    scrollRoot?: Element | null
    onActiveSectionChange?: (sectionId: AsesmenAwalSectionId) => void
}

function SectionObserver({ id, root, onActive, children }: SectionObserverProps) {
    const { ref } = useInView({
        root,
        rootMargin: '-15% 0px -75% 0px',
        onChange: (inView) => {
            if (inView) onActive?.(id)
        },
    })

    return (
        <section ref={ref} id={id} className="scroll-mt-3">
            {children}
        </section>
    )
}

function cekUmurPasienEnums(umurParam: string | null): Umur {
    if (!umurParam) return 'dewasa'
    const parsed = Number(umurParam)
    return !Number.isNaN(parsed) && parsed <= 17 ? 'anak' : 'dewasa'
}

function NyeriDanEdukasiFields() {
    const [kebutuhanEdukasi, setKebutuhanEdukasi] = useState<'Tidak Ada' | 'Ada Kebutuhan'>('Tidak Ada')

    return (
        <div className="space-y-3">
            <Separator />

            {/* Keluhan Nyeri */}
            <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-foreground">Keluhan nyeri</span>
                    <Badge
                        variant="outline"
                        className="rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                    >
                        Skor 0
                    </Badge>
                </div>

                <Dialog>
                    <Tabs defaultValue="Tidak Nyeri" className="shrink-0">
                        <TabsList>
                            <TabsTrigger value="Tidak Nyeri">
                                <span className="text-xs tracking-tight">Tidak Nyeri</span>
                            </TabsTrigger>
                            <DialogTrigger>
                                <TabsTrigger value="Ada Nyeri">
                                    <span className="text-xs tracking-tight">Ada Nyeri</span>
                                </TabsTrigger>
                            </DialogTrigger>
                        </TabsList>
                    </Tabs>

                    {/* MODAL METODE SKALA NYERI (NUMERIC, WONG-BAKER, FLACC, NIPS) */}
                    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
                        <DialogHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pr-6">
                            <div className="space-y-0.5">
                                <DialogTitle className="text-sm font-medium">Metode Skala Nyeri</DialogTitle>
                                <DialogDescription className="text-xs">
                                    Pilih instrumen pengukuran nyeri yang sesuai dengan usia dan kondisi pasien
                                </DialogDescription>
                            </div>

                            <Badge
                                variant="outline"
                                className="shrink-0 rounded-md px-2.5 py-0.5 text-[11px] font-medium text-amber-700"
                            >
                                Skor 0 · Pilih Skala
                            </Badge>
                        </DialogHeader>

                        <Tabs defaultValue="Numeric" className="space-y-3">
                            <TabsList className="shrink-0">
                                {(['Numeric', 'Wong-Baker', 'FLACC', 'NIPS'] as const).map((metode) => (
                                    <TabsTrigger key={metode} value={metode}>
                                        <span className="text-xs tracking-tight">{metode}</span>
                                    </TabsTrigger>
                                ))}
                            </TabsList>

                            {/* 1. NUMERIC */}
                            <TabsContent value="Numeric" className="mt-0">
                                <div className="flex items-center gap-3">
                                    <Input
                                        type="number"
                                        min={0}
                                        max={10}
                                        placeholder="0 - 10"
                                        className="h-8 w-24 text-xs"
                                    />
                                    <Label className="text-xs font-medium text-foreground">
                                        Masukkan skor nyeri (0 hingga 10)
                                    </Label>
                                </div>
                            </TabsContent>

                            {/* 2. WONG-BAKER */}
                            <TabsContent value="Wong-Baker" className="mt-0">
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-6">
                                    {wongBakerOptions.map((item) => (
                                        <button
                                            key={item.score}
                                            type="button"
                                            className="cursor-pointer rounded-md border px-2.5 py-2 text-center text-xs font-medium text-foreground transition-colors hover:bg-muted/50"
                                        >
                                            {item.label}
                                        </button>
                                    ))}
                                </div>
                            </TabsContent>

                            {/* 3. FLACC */}
                            <TabsContent value="FLACC" className="mt-0">
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                                    {flaccGroups.map((group) => (
                                        <div key={group.key} className="space-y-2">
                                            <p className="text-xs font-medium text-foreground">{group.title}</p>
                                            <div className="space-y-1.5">
                                                {group.options.map((opt) => (
                                                    <button
                                                        key={opt.value}
                                                        type="button"
                                                        className="w-full cursor-pointer rounded-md border px-2.5 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-muted/50"
                                                    >
                                                        {opt.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </TabsContent>

                            {/* 4. NIPS */}
                            <TabsContent value="NIPS" className="mt-0">
                                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                                    {nipsGroups.map((group) => (
                                        <div key={group.key} className="space-y-2">
                                            <p className="text-xs font-medium text-foreground">{group.title}</p>
                                            <div className="flex flex-wrap gap-1.5">
                                                {group.options.map((opt) => (
                                                    <button
                                                        key={opt.value}
                                                        type="button"
                                                        className="cursor-pointer rounded-md border px-2.5 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-muted/50"
                                                    >
                                                        {opt.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </TabsContent>
                        </Tabs>

                        <DialogFooter>
                            <DialogTrigger>
                                <Button type="button" variant="outline" size="xs" className="h-7 px-3 text-xs">
                                    Tutup
                                </Button>
                            </DialogTrigger>
                            <DialogTrigger>
                                <Button
                                    type="button"
                                    size="xs"
                                    className="h-7 bg-emerald-700 px-3 text-xs text-white hover:bg-emerald-800"
                                >
                                    Terapkan Skor
                                </Button>
                            </DialogTrigger>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Kebutuhan Edukasi Pasien & Keluarga */}
            <div className="space-y-1.5">
                <span className="block text-xs font-medium text-foreground">
                    Kebutuhan edukasi pasien &amp; keluarga
                </span>
                <div className="flex flex-wrap items-center gap-2">
                    <Tabs
                        value={kebutuhanEdukasi}
                        onValueChange={(v) => setKebutuhanEdukasi(v as 'Tidak Ada' | 'Ada Kebutuhan')}
                        className="shrink-0"
                    >
                        <TabsList>
                            <TabsTrigger value="Tidak Ada">
                                <span className="text-xs tracking-tight">Tidak Ada</span>
                            </TabsTrigger>
                            <TabsTrigger value="Ada Kebutuhan">
                                <span className="text-xs tracking-tight">Ada Kebutuhan</span>
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>

                    {kebutuhanEdukasi === 'Ada Kebutuhan' && (
                        <Input
                            placeholder="Sebutkan kebutuhan edukasi pasien & keluarga"
                            className="h-8 min-w-44 flex-1 text-xs"
                        />
                    )}
                </div>
            </div>
        </div>
    )
}

type RenderRisikoJatuhProps = {
    umur: Umur
    poliId: PoliId
}

function RenderRisikoJatuh({ umur, poliId }: RenderRisikoJatuhProps) {
    if (umur === 'anak') {
        return (
            <>
                {/* KIRI: RISIKO JATUH ANAK / HD */}
                {poliId === 'hd' ? (
                    <Card className="flex min-w-0 flex-col gap-0 py-0 shadow-none">
                        <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 py-2.5">
                            <div className="flex items-center gap-2">
                                <Activity className="size-4 shrink-0 text-muted-foreground" />
                                <CardTitle className="text-sm font-medium">Asesmen Hemodialisis</CardTitle>
                            </div>
                        </CardHeader>

                        <CardContent className="flex flex-1 flex-col justify-between gap-3 p-3">
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <Dialog>
                                    <DialogTrigger>
                                        <Button
                                            type="button"
                                            className="h-8 w-full rounded-lg bg-emerald-700 px-3 text-xs font-medium text-white hover:bg-emerald-800"
                                        >
                                            Pengkajian Nutrisi dan Risiko Jatuh HD
                                        </Button>
                                    </DialogTrigger>
                                    <PengkajianNutrisiResikoJatuhHdModal />
                                </Dialog>

                                <Dialog>
                                    <DialogTrigger>
                                        <Button
                                            type="button"
                                            className="h-8 w-full rounded-lg bg-emerald-700 px-3 text-xs font-medium text-white hover:bg-emerald-800"
                                        >
                                            Peresepan HD
                                        </Button>
                                    </DialogTrigger>
                                    <PeresepanHdModal />
                                </Dialog>
                            </div>

                            <NyeriDanEdukasiFields />
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="flex min-w-0 flex-col gap-0 py-0 shadow-none">
                        <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 py-2.5">
                            <div className="flex items-center gap-2">
                                <ShieldAlert className="size-4 shrink-0 text-muted-foreground" />
                                <CardTitle className="text-sm font-medium">Risiko Jatuh Anak · Humpty Dumpty</CardTitle>
                            </div>

                            <Badge
                                variant="outline"
                                className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium text-amber-700"
                            >
                                Belum dinilai
                            </Badge>
                        </CardHeader>

                        <CardContent className="flex flex-1 flex-col justify-between gap-3 p-3">
                            <div className="space-y-2.5">
                                <div className="space-y-1.5">
                                    <span className="block text-xs font-medium text-foreground">
                                        Skor Humpty Dumpty
                                    </span>
                                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="h-8 justify-start rounded-lg px-3 text-xs font-medium text-foreground"
                                        >
                                            Skor ≥ 12 (Risiko Tinggi)
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="h-8 justify-start rounded-lg px-3 text-xs font-medium text-foreground"
                                        >
                                            Skor &lt; 12 (Risiko Rendah)
                                        </Button>
                                    </div>
                                    <p className="text-[11px] text-muted-foreground">
                                        Risiko tinggi: skor ≥ 12 · Risiko rendah: skor &lt; 12
                                    </p>
                                </div>

                                <div className="space-y-0.5 rounded-lg border p-3">
                                    <p className="text-xs font-medium text-foreground">Kesimpulan risiko jatuh anak</p>
                                    <p className="text-[11px] text-muted-foreground">
                                        Pilih kategori skor untuk menentukan langkah pencegahan.
                                    </p>
                                </div>
                            </div>

                            <NyeriDanEdukasiFields />
                        </CardContent>
                    </Card>
                )}

                {/* KANAN: SKRINING GIZI ANAK */}
                <Card className="flex min-w-0 flex-col gap-0 py-0 shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 py-2.5">
                        <div className="flex items-center gap-2">
                            <Stethoscope className="size-4 shrink-0 text-muted-foreground" />
                            <CardTitle className="text-sm font-medium">Skrining Gizi Anak</CardTitle>
                        </div>

                        <Badge
                            variant="outline"
                            className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                        >
                            Skor: 0
                        </Badge>
                    </CardHeader>

                    <CardContent className="flex flex-1 flex-col justify-between gap-3 p-3">
                        <div className="space-y-2 leading-relaxed">
                            {(
                                [
                                    ['tampakKurus', 'Apakah pasien tampak kurus? (Skor 2)'],
                                    [
                                        'penurunanBb',
                                        'Apakah terdapat penurunan berat badan selama satu bulan terakhir? (Skor 1)',
                                    ],
                                    [
                                        'diareMuntah',
                                        'Apakah terdapat diare ≥ 5 kali/hari atau muntah > 3 kali/hari dalam seminggu terakhir? (Skor 1)',
                                    ],
                                    [
                                        'penyakitMalnutrisi',
                                        'Apakah terdapat penyakit atau keadaan yang membuat pasien berisiko mengalami malnutrisi? (Skor 1)',
                                    ],
                                ] as const
                            ).map(([key, text]) => (
                                <div key={key} className="flex items-start gap-2">
                                    <Checkbox id={`gizi-anak-${key}`} className="mt-0.5 cursor-pointer" />
                                    <Label htmlFor={`gizi-anak-${key}`} className="cursor-pointer text-xs font-normal">
                                        {text}
                                    </Label>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center justify-between gap-2 rounded-lg border p-3">
                                <div className="space-y-0.5">
                                    <p className="text-xs font-medium text-foreground">Resiko rendah</p>
                                    <p className="text-[11px] text-muted-foreground">
                                        Tidak ada intervensi gizi yang diperlukan. Periksa berat badan secara teratur
                                        dan evaluasi risiko gizi setiap minggu (atau menurut kebijakan RS)
                                    </p>
                                </div>
                                <Badge
                                    variant="outline"
                                    className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                                >
                                    Risiko Rendah
                                </Badge>
                            </div>

                            <div className="flex flex-wrap items-center gap-4 px-1">
                                <div className="flex items-center gap-2">
                                    <Checkbox id="gizi-anak-khusus" className="cursor-pointer" />
                                    <Label
                                        htmlFor="gizi-anak-khusus"
                                        className="cursor-pointer text-xs font-normal text-red-600"
                                    >
                                        Pasien Kondisi Khusus
                                    </Label>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Checkbox id="gizi-anak-rujuk" className="cursor-pointer" />
                                    <Label htmlFor="gizi-anak-rujuk" className="cursor-pointer text-xs font-normal">
                                        Rekomendasi Rujuk Ahli Gizi
                                    </Label>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </>
        )
    }

    return (
        <>
            {/* KIRI: RISIKO JATUH DEWASA / HD */}
            {poliId === 'hd' ? (
                <Card className="flex min-w-0 flex-col gap-0 py-0 shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 py-2.5">
                        <div className="flex items-center gap-2">
                            <Activity className="size-4 shrink-0 text-muted-foreground" />
                            <CardTitle className="text-sm font-medium">Asesmen Hemodialisis</CardTitle>
                        </div>
                    </CardHeader>

                    <CardContent className="flex flex-1 flex-col justify-between gap-3 p-3">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            <Dialog>
                                <DialogTrigger>
                                    <Button
                                        type="button"
                                        className="h-8 w-full rounded-lg bg-emerald-700 px-3 text-xs font-medium text-white hover:bg-emerald-800"
                                    >
                                        Pengkajian Nutrisi dan Risiko Jatuh HD
                                    </Button>
                                </DialogTrigger>
                                <PengkajianNutrisiResikoJatuhHdModal />
                            </Dialog>

                            <Dialog>
                                <DialogTrigger>
                                    <Button
                                        type="button"
                                        className="h-8 w-full rounded-lg bg-emerald-700 px-3 text-xs font-medium text-white hover:bg-emerald-800"
                                    >
                                        Peresepan HD
                                    </Button>
                                </DialogTrigger>
                                <PeresepanHdModal />
                            </Dialog>
                        </div>

                        <NyeriDanEdukasiFields />
                    </CardContent>
                </Card>
            ) : (
                <Card className="flex min-w-0 flex-col gap-0 py-0 shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 py-2.5">
                        <div className="flex items-center gap-2">
                            <ShieldAlert className="size-4 shrink-0 text-muted-foreground" />
                            <CardTitle className="text-sm font-medium">Risiko Jatuh Dewasa</CardTitle>
                        </div>

                        <Badge
                            variant="outline"
                            className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                        >
                            Tidak Berisiko
                        </Badge>
                    </CardHeader>

                    <CardContent className="flex flex-1 flex-col justify-between gap-3 p-3">
                        <div className="space-y-2.5 leading-relaxed">
                            <div className="flex items-start gap-2">
                                <Checkbox id="rj-penopang" className="mt-0.5 cursor-pointer" />
                                <Label htmlFor="rj-penopang" className="cursor-pointer text-xs font-normal">
                                    Apakah pasien memegang pinggiran kursi/meja/benda lain sebagai penopang saat akan
                                    duduk?
                                </Label>
                            </div>

                            <div className="flex items-start gap-2">
                                <Checkbox id="rj-seimbang" className="mt-0.5 cursor-pointer" />
                                <Label htmlFor="rj-seimbang" className="cursor-pointer text-xs font-normal">
                                    Cara berjalan pasien saat akan duduk di kursi. Apakah pasien tampak tidak
                                    seimbang/sempoyongan/limbung?
                                </Label>
                            </div>
                        </div>

                        <NyeriDanEdukasiFields />
                    </CardContent>
                </Card>
            )}

            {/* KANAN: SKRINING GIZI DEWASA */}
            <Card className="flex min-w-0 flex-col gap-0 py-0 shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 py-2.5">
                    <div className="flex items-center gap-2">
                        <Stethoscope className="size-4 shrink-0 text-muted-foreground" />
                        <CardTitle className="text-sm font-medium">Skrining Gizi pada Dewasa</CardTitle>
                    </div>

                    <Badge
                        variant="outline"
                        className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                    >
                        Skor: 0
                    </Badge>
                </CardHeader>

                <CardContent className="flex flex-1 flex-col justify-between gap-3 p-3">
                    <div className="space-y-2 leading-relaxed">
                        {(
                            [
                                ['terlihatKurus', 'Apakah pasien terlihat kurus?'],
                                ['pakaianLonggar', 'Apakah pakaian terasa lebih longgar?'],
                                [
                                    'kehilanganBb',
                                    'Apakah akhir-akhir ini pasien kehilangan berat badan secara tidak sengaja (3-6 bulan terakhir)?',
                                ],
                                ['penurunanAsupan', 'Apakah asupan makan pasien menurun selama 1 minggu terakhir?'],
                                ['lemahLelah', 'Apakah pasien merasa lemah, lelah, atau tidak bertenaga?'],
                                [
                                    'penyakitPerubahanMakan',
                                    'Apakah pasien menderita penyakit yang mengakibatkan perubahan jumlah atau jenis makanan?',
                                ],
                            ] as const
                        ).map(([key, text]) => (
                            <div key={key} className="flex items-start gap-2">
                                <Checkbox id={`gizi-${key}`} className="mt-0.5 cursor-pointer" />
                                <Label htmlFor={`gizi-${key}`} className="cursor-pointer text-xs font-normal">
                                    {text}
                                </Label>
                            </div>
                        ))}
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2 rounded-lg border p-3">
                            <div className="space-y-0.5">
                                <p className="text-xs font-medium text-foreground">Pasien tidak berisiko malnutrisi</p>
                                <p className="text-[11px] text-muted-foreground">
                                    Pasien tidak beresiko malnutrisi, tidak dirujuk ahli gizi untuk dilanjutkan asesmen
                                    gizi
                                </p>
                            </div>
                            <Badge
                                variant="outline"
                                className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                            >
                                Risiko Rendah
                            </Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-4 px-1">
                            <div className="flex items-center gap-2">
                                <Checkbox id="gizi-khusus" className="cursor-pointer" />
                                <Label
                                    htmlFor="gizi-khusus"
                                    className="cursor-pointer text-xs font-normal text-red-600"
                                >
                                    Pasien Kondisi Khusus
                                </Label>
                            </div>

                            <div className="flex items-center gap-2">
                                <Checkbox id="gizi-rujuk" className="cursor-pointer" />
                                <Label htmlFor="gizi-rujuk" className="cursor-pointer text-xs font-normal">
                                    Rekomendasi Rujuk Ahli Gizi
                                </Label>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </>
    )
}

export default function AssesmentKeperawatan({
    scrollRoot = null,
    onActiveSectionChange,
}: AssesmentKeperawatanTabProps = {}) {
    const [sp] = useSearchParams()

    const poliId = (sp.get('poli-id') ?? 'non-hd') as PoliId
    const umur = cekUmurPasienEnums(sp.get('umur'))

    // State kondisional input
    const [masalahPerilaku, setMasalahPerilaku] = useState(false)
    const [tinggalDengan, setTinggalDengan] = useState<'Sendiri' | 'Keluarga' | 'Lainnya'>('Keluarga')
    const [nilaiKeyakinanKhusus, setNilaiKeyakinanKhusus] = useState(false)
    const [riwayatGangguanJiwa, setRiwayatGangguanJiwa] = useState(false)
    const [diagnosisSpiritualLainnya, setDiagnosisSpiritualLainnya] = useState(false)
    const [metodeAnamnesis, setMetodeAnamnesis] = useState<'Autoanamnesis' | 'Alloanamnesis'>('Alloanamnesis')

    return (
        <div className="space-y-3 text-xs">
            {/* 0. HEADER AKSI CEPAT */}
            <Card className="gap-0 py-0 shadow-none">
                <CardContent className="flex flex-wrap items-center justify-end gap-3 p-3">
                    <div className="flex items-center gap-1.5">
                        <Checkbox id="hdr-risiko-tinggi" className="cursor-pointer" />
                        <Label htmlFor="hdr-risiko-tinggi" className="cursor-pointer text-xs font-medium">
                            Risiko Tinggi
                        </Label>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <Checkbox id="hdr-riwayat-pengobatan" className="cursor-pointer" />
                        <Label htmlFor="hdr-riwayat-pengobatan" className="cursor-pointer text-xs font-medium">
                            Riwayat Pengobatan
                        </Label>
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        className="h-7 gap-1.5 px-2.5 text-xs font-medium"
                    >
                        <Pill className="size-3.5 text-emerald-700" />
                        Rekonsiliasi Obat
                    </Button>
                </CardContent>
            </Card>

            {/* 1. PENGKAJIAN KEPERAWATAN & RIWAYAT ALERGI */}
            <SectionObserver
                id="pengkajian_keperawatan_riwayat_alergi"
                root={scrollRoot}
                onActive={onActiveSectionChange}
            >
                <Card className="gap-0 py-0 shadow-none">
                    <CardHeader className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                        <div className="flex items-center gap-2">
                            <ClipboardCheck className="size-4 shrink-0 text-muted-foreground" />
                            <CardTitle className="text-sm font-medium">
                                Pengkajian Keperawatan &amp; Riwayat Alergi
                            </CardTitle>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs text-muted-foreground">Metode anamnesis</span>
                            <Tabs
                                value={metodeAnamnesis}
                                onValueChange={(v) => setMetodeAnamnesis(v as 'Autoanamnesis' | 'Alloanamnesis')}
                                className="shrink-0"
                            >
                                <TabsList>
                                    {(['Autoanamnesis', 'Alloanamnesis'] as const).map((metode) => (
                                        <TabsTrigger key={metode} value={metode}>
                                            <span className="text-xs tracking-tight">{metode}</span>
                                        </TabsTrigger>
                                    ))}
                                </TabsList>
                            </Tabs>
                            {metodeAnamnesis === 'Alloanamnesis' && (
                                <Input placeholder="Sumber anamnesa" className="h-7 w-36 text-xs" />
                            )}
                            <Button
                                type="button"
                                variant="outline"
                                size="xs"
                                className="h-7 shrink-0 border-emerald-600 px-2.5 text-xs font-medium text-emerald-700"
                            >
                                Subjektif terakhir
                            </Button>
                        </div>
                    </CardHeader>

                    <CardContent className="divide-y p-0">
                        {/* Baris 1: Keluhan utama & Riwayat penyakit sekarang */}
                        <div className="grid grid-cols-1 divide-y md:grid-cols-2 md:divide-x md:divide-y-0">
                            <div className="space-y-2 p-3.5">
                                <Label htmlFor="keluhan-utama" className="text-xs font-semibold text-foreground">
                                    Keluhan utama <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="keluhan-utama"
                                    name="keluhan_utama"
                                    placeholder="Keluhan utama pasien"
                                    className="min-h-20 resize-y text-xs shadow-none"
                                />
                            </div>

                            <div className="space-y-2 p-3.5">
                                <Label
                                    htmlFor="riwayat-penyakit-sekarang"
                                    className="text-xs font-semibold text-foreground"
                                >
                                    Riwayat penyakit sekarang <span className="text-red-500">*</span>
                                </Label>
                                <Textarea
                                    id="riwayat-penyakit-sekarang"
                                    name="riwayat_penyakit_sekarang"
                                    placeholder="Kronologi keluhan saat ini"
                                    className="min-h-20 resize-y text-xs shadow-none"
                                />
                            </div>
                        </div>

                        {/* Baris 2: Riwayat Penyakit Dahulu & Riwayat Penyakit Keluarga */}
                        <div className="grid grid-cols-1 divide-y md:grid-cols-2 md:divide-x md:divide-y-0">
                            <div className="space-y-2.5 p-3.5">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-foreground">
                                        Riwayat Penyakit Dahulu
                                    </span>
                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:underline"
                                        >
                                            <Download className="size-3.5" />
                                            Tarik data
                                        </button>
                                        <button
                                            type="button"
                                            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                                        >
                                            <Plus className="size-3.5" />
                                            Tambah
                                        </button>
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead>
                                            <tr className="border-b text-[11px] font-medium text-muted-foreground">
                                                <th className="w-1/2 py-1.5 pr-3 font-medium">Penyakit</th>
                                                <th className="w-1/2 py-1.5 pl-3 font-medium">Keterangan</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td
                                                    colSpan={2}
                                                    className="py-5 text-center text-xs text-muted-foreground"
                                                >
                                                    Belum ada riwayat penyakit dahulu
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="space-y-2.5 p-3.5">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-foreground">
                                        Riwayat Penyakit Keluarga
                                    </span>
                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:underline"
                                        >
                                            <Download className="size-3.5" />
                                            Tarik data
                                        </button>
                                        <button
                                            type="button"
                                            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                                        >
                                            <Plus className="size-3.5" />
                                            Tambah
                                        </button>
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs">
                                        <thead>
                                            <tr className="border-b text-[11px] font-medium text-muted-foreground">
                                                <th className="w-1/2 py-1.5 pr-3 font-medium">Penyakit</th>
                                                <th className="w-1/2 py-1.5 pl-3 font-medium">Keterangan</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td
                                                    colSpan={2}
                                                    className="py-5 text-center text-xs text-muted-foreground"
                                                >
                                                    Belum ada riwayat penyakit keluarga
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Baris 3: Riwayat Alergi Obat & Makanan & Informasi lain */}
                        <div className="grid grid-cols-1 divide-y md:grid-cols-2 md:divide-x md:divide-y-0">
                            <div className="space-y-2.5 p-3.5">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-semibold text-foreground">
                                        Riwayat Alergi Obat &amp; Makanan
                                    </span>
                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:underline"
                                        >
                                            <Download className="size-3.5" />
                                            Tarik data
                                        </button>
                                        <button
                                            type="button"
                                            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                                        >
                                            <Plus className="size-3.5" />
                                            Tambah
                                        </button>
                                    </div>
                                </div>

                                <div className="overflow-hidden rounded-md border border-emerald-200/80">
                                    <table className="w-full text-left text-xs">
                                        <thead className="bg-emerald-50/70">
                                            <tr className="border-b border-emerald-200/80 text-[11px] font-semibold text-emerald-800">
                                                <th className="w-1/3 px-3 py-2 font-semibold">Alergi / Info</th>
                                                <th className="w-1/3 px-3 py-2 font-semibold">Reaksi Alergi</th>
                                                <th className="w-1/3 px-3 py-2 font-semibold">Keterangan</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            <tr>
                                                <td
                                                    colSpan={3}
                                                    className="px-3 py-6 text-center text-xs text-muted-foreground"
                                                >
                                                    Belum ada catatan alergi atau informasi lain
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div className="flex flex-col space-y-2 p-3.5">
                                <Label htmlFor="informasi-lain" className="text-xs font-semibold text-foreground">
                                    Informasi lain
                                </Label>
                                <Textarea
                                    id="informasi-lain"
                                    name="informasi_lain"
                                    placeholder="Informasi tambahan"
                                    className="min-h-28 flex-1 resize-y text-xs shadow-none"
                                />
                            </div>
                        </div>

                        {/* Baris 4: Alat bantu & Cacat tubuh dan status fungsional (ADL) */}
                        <div className="grid grid-cols-1 divide-y md:grid-cols-2 md:divide-x md:divide-y-0">
                            <div className="space-y-2 p-3.5">
                                <span className="block text-xs font-semibold text-foreground">Alat bantu</span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {(['Tidak', 'Tongkat', 'Kursi Roda'] as const).map((item, idx) => (
                                        <label key={item} className="cursor-pointer">
                                            <input
                                                type="radio"
                                                name="alat_bantu"
                                                value={item}
                                                defaultChecked={idx === 0}
                                                className="peer sr-only"
                                            />
                                            <span className="inline-block rounded-md border border-border bg-background px-3 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted/50 peer-checked:border-emerald-700 peer-checked:bg-emerald-700 peer-checked:text-white">
                                                {item}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-wrap items-start justify-between gap-2 p-3.5">
                                <div className="min-w-0 flex-1 space-y-2">
                                    <span className="block text-xs font-semibold text-foreground">
                                        Cacat tubuh dan status fungsional (ADL)
                                    </span>
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {(['Tidak', 'Ada'] as const).map((status) => (
                                            <label key={status} className="cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="status_adl"
                                                    value={status}
                                                    defaultChecked={status === 'Ada'}
                                                    className="peer sr-only"
                                                />
                                                <span className="inline-block rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted/50 peer-checked:border-emerald-700 peer-checked:bg-emerald-700 peer-checked:text-white">
                                                    {status}
                                                </span>
                                            </label>
                                        ))}
                                        <Input
                                            name="keterangan_adl"
                                            placeholder="Keterangan kondisi atau ADL"
                                            className="h-7 min-w-44 flex-1 text-xs shadow-none"
                                        />
                                    </div>
                                </div>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="h-7 shrink-0 border-emerald-600 px-3 text-xs font-medium text-emerald-700 hover:bg-emerald-50"
                                >
                                    Isi ADL
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </SectionObserver>

            {/* 2. RISIKO JATUH, NYERI, EDUKASI & SKRINING GIZI */}
            <SectionObserver id="risiko_jatuh_nyeri_edukasi" root={scrollRoot} onActive={onActiveSectionChange}>
                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                    <RenderRisikoJatuh umur={umur} poliId={poliId} />
                </div>
            </SectionObserver>

            {/* 4. TINDAKAN KEPERAWATAN MANDIRI & DIAGNOSIS KEPERAWATAN */}
            <SectionObserver id="tindakan_diagnosa_keperawatan" root={scrollRoot} onActive={onActiveSectionChange}>
                <Card className="gap-0 py-0 shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 py-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <ClipboardCheck className="size-4 shrink-0 text-muted-foreground" />
                            <CardTitle className="text-sm font-medium">
                                Tindakan Keperawatan Mandiri &amp; Diagnosis Keperawatan
                            </CardTitle>
                            <span className="text-[11px] text-muted-foreground">0 Diagnosa</span>
                        </div>
                        <Button type="button" variant="ghost" size="icon-xs" aria-label="Toggle Tindakan & Diagnosa">
                            <ChevronUp className="size-4 text-muted-foreground" />
                        </Button>
                    </CardHeader>

                    <CardContent className="grid grid-cols-1 divide-y p-0 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
                        {/* Kiri: Tindakan Keperawatan Mandiri */}
                        <div className="space-y-3 p-3">
                            <span className="block text-xs font-medium text-foreground">
                                Tindakan keperawatan mandiri
                            </span>

                            <div className="space-y-1.5">
                                <Label htmlFor="uraian-tindakan" className="text-xs font-medium">
                                    Uraian tindakan
                                </Label>
                                <Textarea id="uraian-tindakan" defaultValue="Anamnesa" className="min-h-20 text-xs" />
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="catatan-masalah" className="text-xs font-medium">
                                    Catatan masalah keperawatan
                                </Label>
                                <Input
                                    id="catatan-masalah"
                                    placeholder="Catatan tambahan masalah keperawatan"
                                    className="h-8 text-xs"
                                />
                            </div>
                        </div>

                        {/* Kanan: Diagnosis Keperawatan */}
                        <div className="space-y-3 p-3">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-foreground">Diagnosis keperawatan</span>
                                <button
                                    type="button"
                                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-emerald-700 hover:underline"
                                >
                                    <Plus className="size-3" />
                                    Tambah
                                </button>
                            </div>

                            <Table>
                                <TableHeader>
                                    <TableRow className="hover:bg-transparent">
                                        <TableHead className="h-8 w-24 px-2 text-xs font-medium text-muted-foreground">
                                            Kode
                                        </TableHead>
                                        <TableHead className="h-8 px-2 text-xs font-medium text-muted-foreground">
                                            Diagnosis
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <TableRow className="hover:bg-transparent">
                                        <TableCell
                                            colSpan={2}
                                            className="py-5 text-center text-xs text-muted-foreground"
                                        >
                                            Belum ada diagnosis keperawatan yang dipilih
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </SectionObserver>

            {/* 5. ASESMEN PSIKOLOGIS & STATUS PSIKOSOSIAL EKONOMI */}
            <SectionObserver
                id="asesmen_psikologis_psikososial_ekonomi"
                root={scrollRoot}
                onActive={onActiveSectionChange}
            >
                <Card className="gap-0 py-0 shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 py-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <Brain className="size-4 shrink-0 text-muted-foreground" />
                            <CardTitle className="text-sm font-medium">
                                Asesmen Psikologis &amp; Status Psikososial Ekonomi
                            </CardTitle>
                            <span className="text-[11px] text-muted-foreground">Emosi: Tenang · Ekonomi: Baik</span>
                        </div>
                        <Button type="button" variant="ghost" size="icon-xs" aria-label="Toggle Asesmen Psikososial">
                            <ChevronUp className="size-4 text-muted-foreground" />
                        </Button>
                    </CardHeader>

                    <CardContent className="grid grid-cols-1 divide-y p-0 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
                        {/* Kolom Kiri */}
                        <div className="space-y-3 p-3">
                            <span className="block text-xs font-medium text-foreground">Asesmen psikologis</span>

                            <div className="space-y-1.5">
                                <span className="block text-xs font-medium">Status emosional saat ini</span>
                                <Tabs defaultValue="Tenang" className="shrink-0">
                                    <TabsList className="flex-wrap">
                                        {(
                                            [
                                                'Tenang',
                                                'Cemas',
                                                'Takut',
                                                'Marah',
                                                'Sedih',
                                                'Kecenderungan Bunuh Diri',
                                            ] as const
                                        ).map((emosi) => (
                                            <TabsTrigger key={emosi} value={emosi}>
                                                <span className="text-xs tracking-tight">{emosi}</span>
                                            </TabsTrigger>
                                        ))}
                                    </TabsList>
                                </Tabs>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <Checkbox
                                        id="psiko-perilaku"
                                        checked={masalahPerilaku}
                                        onCheckedChange={(checked) => setMasalahPerilaku(checked === true)}
                                        className="cursor-pointer"
                                    />
                                    <Label htmlFor="psiko-perilaku" className="cursor-pointer text-xs font-normal">
                                        Masalah perilaku
                                    </Label>
                                </div>

                                {masalahPerilaku && (
                                    <Input placeholder="Sebutkan masalah perilaku pasien" className="h-8 text-xs" />
                                )}
                            </div>

                            <Separator />

                            <div className="space-y-2.5">
                                <span className="block text-xs font-medium text-foreground">
                                    Status psikososial dan ekonomi
                                </span>

                                <div className="flex items-center gap-2">
                                    <Checkbox id="sosial-keluarga-baik" defaultChecked className="cursor-pointer" />
                                    <Label
                                        htmlFor="sosial-keluarga-baik"
                                        className="cursor-pointer text-xs font-normal"
                                    >
                                        Hubungan pasien dengan keluarga baik
                                    </Label>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <Tabs
                                        value={tinggalDengan}
                                        onValueChange={(v) => setTinggalDengan(v as 'Sendiri' | 'Keluarga' | 'Lainnya')}
                                        className="shrink-0"
                                    >
                                        <TabsList>
                                            {(['Sendiri', 'Keluarga', 'Lainnya'] as const).map((tempat) => (
                                                <TabsTrigger key={tempat} value={tempat}>
                                                    <span className="text-xs tracking-tight">{tempat}</span>
                                                </TabsTrigger>
                                            ))}
                                        </TabsList>
                                    </Tabs>

                                    {tinggalDengan === 'Lainnya' && (
                                        <Input
                                            placeholder="Sebutkan hubungan / tinggal bersama siapa"
                                            className="h-8 min-w-44 flex-1 text-xs"
                                        />
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Kolom Kanan */}
                        <div className="space-y-3 p-3">
                            <span className="block text-xs font-medium text-foreground">
                                Dukungan spiritual &amp; kondisi ekonomi
                            </span>

                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <Checkbox id="sosial-spiritual" defaultChecked className="cursor-pointer" />
                                    <Label htmlFor="sosial-spiritual" className="cursor-pointer text-xs font-normal">
                                        Bimbingan Spiritual: Motivasi Kesembuhan
                                    </Label>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Checkbox id="sosial-ibadah" defaultChecked className="cursor-pointer" />
                                    <Label htmlFor="sosial-ibadah" className="cursor-pointer text-xs font-normal">
                                        Bimbingan Ibadah
                                    </Label>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Checkbox
                                            id="sosial-budaya"
                                            checked={nilaiKeyakinanKhusus}
                                            onCheckedChange={(checked) => setNilaiKeyakinanKhusus(checked === true)}
                                            className="cursor-pointer"
                                        />
                                        <Label htmlFor="sosial-budaya" className="cursor-pointer text-xs font-normal">
                                            Ada Nilai Keyakinan / Kebudayaan Khusus
                                        </Label>
                                    </div>

                                    {nilaiKeyakinanKhusus && (
                                        <Input
                                            placeholder="Sebutkan nilai keyakinan / kebudayaan khusus"
                                            className="h-8 text-xs"
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <span className="block text-xs font-medium">Status ekonomi</span>
                                <div className="flex flex-wrap items-center gap-4">
                                    <div className="flex items-center gap-2">
                                        <Checkbox id="ekonomi-baik" defaultChecked className="cursor-pointer" />
                                        <Label htmlFor="ekonomi-baik" className="cursor-pointer text-xs font-normal">
                                            Baik
                                        </Label>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Checkbox id="ekonomi-cukup" className="cursor-pointer" />
                                        <Label htmlFor="ekonomi-cukup" className="cursor-pointer text-xs font-normal">
                                            Cukup
                                        </Label>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Checkbox id="ekonomi-kurang" className="cursor-pointer" />
                                        <Label htmlFor="ekonomi-kurang" className="cursor-pointer text-xs font-normal">
                                            Kurang
                                        </Label>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Checkbox
                                            id="jiwa-diri"
                                            checked={riwayatGangguanJiwa}
                                            onCheckedChange={(checked) => setRiwayatGangguanJiwa(checked === true)}
                                            className="cursor-pointer"
                                        />
                                        <Label htmlFor="jiwa-diri" className="cursor-pointer text-xs font-normal">
                                            Riwayat Gangguan Jiwa
                                        </Label>
                                    </div>

                                    {riwayatGangguanJiwa && (
                                        <Input placeholder="Keterangan riwayat gangguan jiwa" className="h-8 text-xs" />
                                    )}
                                </div>

                                <div className="flex items-center gap-2">
                                    <Checkbox id="jiwa-keluarga" className="cursor-pointer" />
                                    <Label htmlFor="jiwa-keluarga" className="cursor-pointer text-xs font-normal">
                                        Riwayat Keluarga Gangguan Jiwa
                                    </Label>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </SectionObserver>

            {/* 6. PENGKAJIAN SPIRITUAL & ASESMEN SPIRITUAL TAMBAHAN */}
            <SectionObserver id="pengkajian_spiritual_tambahan" root={scrollRoot} onActive={onActiveSectionChange}>
                <Card className="gap-0 py-0 shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 px-3 py-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <HeartHandshake className="size-4 shrink-0 text-muted-foreground" />
                            <CardTitle className="text-sm font-medium">Pengkajian spiritual</CardTitle>
                            <span className="text-[11px] text-muted-foreground">Sholat: Berbaring · Berwudhu</span>
                        </div>
                        <Button type="button" variant="ghost" size="icon-xs" aria-label="Toggle Pengkajian Spiritual">
                            <ChevronUp className="size-4 text-muted-foreground" />
                        </Button>
                    </CardHeader>

                    <CardContent className="grid grid-cols-1 divide-y p-0 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
                        {/* Kolom Kiri: Kemampuan Ibadah & Diagnosis Spiritual */}
                        <div className="space-y-3 p-3">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-foreground">Kemampuan ibadah</span>
                                <span className="text-[11px] text-muted-foreground">Asesmen kebutuhan spiritual</span>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <Checkbox id="spr-baligh" defaultChecked className="cursor-pointer" />
                                    <Label htmlFor="spr-baligh" className="cursor-pointer text-xs font-normal">
                                        Baligh
                                    </Label>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Checkbox id="spr-halangan" className="cursor-pointer" />
                                    <Label htmlFor="spr-halangan" className="cursor-pointer text-xs font-normal">
                                        Halangan Ibadah
                                    </Label>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Checkbox id="spr-wudhu" defaultChecked className="cursor-pointer" />
                                    <Label htmlFor="spr-wudhu" className="cursor-pointer text-xs font-normal">
                                        Thoharoh dengan Berwudhu (Tidak dicentang = Tayamum)
                                    </Label>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <span className="block text-xs font-medium">Posisi sholat</span>
                                <Tabs defaultValue="Berbaring" className="shrink-0">
                                    <TabsList>
                                        {(['Berdiri', 'Duduk', 'Berbaring'] as const).map((posisi) => (
                                            <TabsTrigger key={posisi} value={posisi}>
                                                <span className="text-xs tracking-tight">{posisi}</span>
                                            </TabsTrigger>
                                        ))}
                                    </TabsList>
                                </Tabs>
                            </div>

                            <div className="space-y-2">
                                <span className="block text-xs font-medium">Diagnosis spiritual</span>
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                    <div className="flex items-center gap-2">
                                        <Checkbox id="diag-spr-standar" defaultChecked className="cursor-pointer" />
                                        <Label
                                            htmlFor="diag-spr-standar"
                                            className="cursor-pointer text-xs font-normal"
                                        >
                                            Bisa Melakukan Ibadah Standar
                                        </Label>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Checkbox id="diag-spr-bimbingan" className="cursor-pointer" />
                                        <Label
                                            htmlFor="diag-spr-bimbingan"
                                            className="cursor-pointer text-xs font-normal"
                                        >
                                            Perlu Bimbingan
                                        </Label>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Checkbox
                                            id="diag-spr-lainnya"
                                            checked={diagnosisSpiritualLainnya}
                                            onCheckedChange={(checked) =>
                                                setDiagnosisSpiritualLainnya(checked === true)
                                            }
                                            className="cursor-pointer"
                                        />
                                        <Label
                                            htmlFor="diag-spr-lainnya"
                                            className="cursor-pointer text-xs font-normal"
                                        >
                                            Lainnya
                                        </Label>
                                    </div>
                                </div>

                                {diagnosisSpiritualLainnya && (
                                    <Input placeholder="Sebutkan diagnosis spiritual lainnya" className="h-8 text-xs" />
                                )}
                            </div>
                        </div>

                        {/* Kolom Kanan: Asesmen Tambahan */}
                        <div className="space-y-2.5 p-3">
                            <span className="block text-xs font-medium text-foreground">Asesmen tambahan</span>

                            <div className="space-y-2 pt-0.5">
                                {(
                                    [
                                        ['kondisiEmosionalBerat', 'Kondisi Emosional dan Psikis berat'],
                                        ['hambatanThoharoh', 'Hambatan thoharoh'],
                                        ['hambatanIbadah', 'Hambatan Ibadah'],
                                        ['kebutuhanKonseling', 'Kebutuhan konseling spiritual'],
                                        ['faseTerminal', 'Fase terminal dalam waktu lama'],
                                        ['kondisiSekaratulMaut', 'Kondisi sekaratul maut'],
                                    ] as const
                                ).map(([key, label]) => (
                                    <div key={key} className="flex items-center gap-2">
                                        <Checkbox id={`spr-tambahan-${key}`} className="cursor-pointer" />
                                        <Label
                                            htmlFor={`spr-tambahan-${key}`}
                                            className="cursor-pointer text-xs font-normal"
                                        >
                                            {label}
                                        </Label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </SectionObserver>

            {/* 7. ASESMEN LANJUTAN & PENCEGAHAN RISIKO */}
            <SectionObserver id="asesmen_lanjutan_pencegahan_risiko" root={scrollRoot} onActive={onActiveSectionChange}>
                <Card className="gap-0 py-0 shadow-none">
                    <CardContent className="space-y-3 p-3">
                        <div className="space-y-1.5">
                            <span className="block text-xs font-medium text-foreground">
                                Formulir sub-asesmen spesialis
                            </span>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
                                {(
                                    [
                                        ['Kebidanan', Stethoscope],
                                        ['Neonatus', Baby],
                                        ['Geriatri', UserCheck],
                                        ['UGD', Activity],
                                        ['Primary Survey', HeartPulse],
                                    ] as const
                                ).map(([label, Icon]) => (
                                    <Button
                                        key={label}
                                        type="button"
                                        variant="outline"
                                        size="xs"
                                        className="h-8 justify-center gap-1.5 text-xs font-medium text-foreground"
                                    >
                                        <Icon className="size-3.5 text-muted-foreground" />
                                        {label}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                                <Label htmlFor="langkah-pencegahan" className="text-xs font-medium">
                                    Langkah pencegahan risiko jatuh
                                </Label>
                                <span className="text-[11px] text-muted-foreground">
                                    Terisi otomatis saat risiko dipilih
                                </span>
                            </div>
                            <Textarea
                                id="langkah-pencegahan"
                                placeholder="Terisi saat risiko jatuh dipilih, atau tulis langkah pencegahan"
                                className="min-h-20 text-xs"
                            />
                        </div>

                        <Separator />

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                            <p className="text-[11px] text-muted-foreground">
                                Pastikan keluhan utama, riwayat penyakit sekarang, dan skrining risiko telah terisi
                                sebelum menyimpan.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </SectionObserver>
        </div>
    )
}
