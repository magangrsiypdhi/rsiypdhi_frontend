import { FlaskConical, Microscope, ScanLine } from 'lucide-react'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { ScrollArea } from '~/components/ui/scroll-area'

const laboratoriumData = [
    {
        id: 'lab-1',
        nama: 'Darah Lengkap Otomatis (CBC) (LAB-01)',
        hasilLines: ['Hb: 14.2 g/dL (N)', 'Leukosit: 7.400 /uL (N)', 'Trombosit: 265.000 /uL (N)', 'Hematokrit: 42.1%'],
        dokter: 'dr. Ratna Sari, Sp.PK',
        waktu: '2026-11-30 08:10',
    },
    {
        id: 'lab-2',
        nama: 'Gula Darah Sewaktu (GDS) (LAB-09)',
        hasilLines: ['GDS: 108 mg/dL (Normal < 200)'],
        dokter: 'dr. Ratna Sari, Sp.PK',
        waktu: '2026-11-30 08:12',
    },
]

const radiologiData = [
    {
        id: 'rad-1',
        nama: 'Foto Thorax PA (RAD-20261130-01)',
        hasil: 'Cor: bentuk dan ukuran normal (CTR < 50%). Pulmo: tak tampak infiltrat maupun efusi pleura.',
        dokter: 'dr. Dimas Prakoso, Sp.Rad',
        radiografer: 'Arif Setiawan, A.Md.Rad',
        waktu: '2026-11-30 08:20',
    },
]

const penunjangLainData = [
    {
        id: 'pnj-1',
        nama: 'USG Abdomen Atas',
        kesimpulan: 'Hepar, vesika fellea, pankreas, dan lien dalam batas normal. Tidak tampak batu empedu.',
        dokterPengirim: 'dr. Hendra Wijaya, Sp.PD',
        dokterPeriksa: 'dr. Hendra Wijaya, Sp.PD',
        waktu: '2026-10-12 09:40',
    },
]

export default function LabRadiologiSection() {
    return (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
            {/* KOLOM 1: LABORATORIUM */}
            <Card className="flex min-w-0 flex-col gap-0 overflow-hidden py-0 shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 px-2 py-2">
                    <div className="flex items-center gap-2.5">
                        <FlaskConical className="size-4 shrink-0 text-muted-foreground" />
                        <CardTitle className="text-sm font-semibold">Laboratorium</CardTitle>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        className="h-6 border-emerald-200/80 bg-emerald-50/70 px-2 text-[11px] font-medium text-emerald-700 hover:bg-emerald-100/70"
                    >
                        Cetak Hasil Lab
                    </Button>
                </CardHeader>

                <CardContent className="min-h-0 flex-1 p-2">
                    <div className="rounded-lg border bg-muted/30">
                        <div className="space-y-4 p-3 text-xs leading-relaxed">
                            {laboratoriumData.map((item, index) => (
                                <div key={item.id} className="space-y-1">
                                    <p className="font-semibold text-foreground">
                                        {index + 1}. {item.nama}
                                    </p>
                                    <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
                                        <li>
                                            <span className="text-foreground">HASIL :</span>
                                            <div className="mt-0.5 space-y-0.5 text-muted-foreground">
                                                {item.hasilLines.map((line) => (
                                                    <p key={line}>{line}</p>
                                                ))}
                                            </div>
                                        </li>
                                        <li>
                                            Dokter : <span className="text-foreground">{item.dokter}</span>
                                        </li>
                                        <li>
                                            Waktu : <span className="text-foreground">{item.waktu}</span>
                                        </li>
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* KOLOM 2: RADIOLOGI */}
            <Card className="flex min-w-0 flex-col gap-0 overflow-hidden py-0 shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 px-2 py-2">
                    <div className="flex items-center gap-2.5">
                        <ScanLine className="size-4 shrink-0 text-muted-foreground" />
                        <CardTitle className="text-sm font-semibold">Radiologi</CardTitle>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        className="h-6 border-emerald-200/80 bg-emerald-50/70 px-2 text-[11px] font-medium text-emerald-700 hover:bg-emerald-100/70"
                    >
                        Lihat PACS
                    </Button>
                </CardHeader>

                <CardContent className="min-h-0 flex-1 p-2">
                    <div className="space-y-3 rounded-lg border bg-muted/30 p-3 text-xs leading-relaxed">
                        {radiologiData.map((item, index) => (
                            <div key={item.id} className="space-y-1">
                                <p className="font-semibold text-foreground">
                                    {index + 1}. {item.nama}
                                </p>
                                <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
                                    <li>
                                        <span className="text-foreground">HASIL :</span>
                                        <p className="mt-0.5 text-muted-foreground">{item.hasil}</p>
                                    </li>
                                    <li>
                                        Dokter : <span className="text-foreground">{item.dokter}</span>
                                    </li>
                                    <li>
                                        Radiografer : <span className="text-foreground">{item.radiografer}</span>
                                    </li>
                                    <li>
                                        Waktu : <span className="text-foreground">{item.waktu}</span>
                                    </li>
                                </ul>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* KOLOM 3: PENUNJANG LAIN */}
            <Card className="flex min-w-0 flex-col gap-0 overflow-hidden py-0 shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 px-2 py-2">
                    <div className="flex items-center gap-2.5">
                        <Microscope className="size-4 shrink-0 text-muted-foreground" />
                        <CardTitle className="text-sm font-semibold">Penunjang Lain</CardTitle>
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        className="h-6 bg-background px-2 text-[11px] font-medium text-foreground"
                    >
                        Riwayat Penunjang
                    </Button>
                </CardHeader>

                <CardContent className="min-h-0 flex-1 p-2">
                    <div className="space-y-3 rounded-lg border bg-muted/30 p-3 text-xs leading-relaxed">
                        {penunjangLainData.map((item, index) => (
                            <div key={item.id} className="space-y-1">
                                <p className="font-semibold text-foreground">
                                    {index + 1}. {item.nama}
                                </p>
                                <ul className="list-disc space-y-0.5 pl-4 text-muted-foreground">
                                    <li>
                                        <span className="text-foreground">KESIMPULAN :</span>
                                        <p className="mt-0.5 text-muted-foreground">{item.kesimpulan}</p>
                                    </li>
                                    <li>
                                        Dokter Pengirim : <span className="text-foreground">{item.dokterPengirim}</span>
                                    </li>
                                    <li>
                                        Dokter Periksa : <span className="text-foreground">{item.dokterPeriksa}</span>
                                    </li>
                                    <li>
                                        Waktu : <span className="text-foreground">{item.waktu}</span>
                                    </li>
                                </ul>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
