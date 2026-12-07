import {
    Activity,
    Calendar,
    CheckCircle2,
    FileText,
    FlaskConical,
    HeartPulse,
    History,
    Printer,
    Radiation,
    Send,
    Stethoscope,
} from 'lucide-react'
import { Button } from '~/components/ui/button'
import { Card } from '~/components/ui/card'
import { Separator } from '~/components/ui/separator'
import { HARDCODED_PEMERIKSAAN_STATE } from './mock-data'

const HARDCODED_RIWAYAT_KUNJUNGAN = [
    {
        id: 'kunj-1',
        tanggal: '12 Nov 2026',
        poliDokter: 'Poli Penyakit Dalam - dr. Ahmad, Sp.PD',
        diagnosaUtama: 'Hypertension (I10)',
    },
    {
        id: 'kunj-2',
        tanggal: '28 Okt 2026',
        poliDokter: 'Poli Penyakit Dalam - dr. Ahmad, Sp.PD',
        diagnosaUtama: 'Chronic gastritis, unspecified (K29.5)',
    },
]

export default function PenunjangHistoriTab() {
    const isPoliJiwa = HARDCODED_PEMERIKSAAN_STATE.poliId === 'PO21'

    return (
        <div className="space-y-5">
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
                            <div className="text-[11px] font-normal text-muted-foreground">Patologi Klinik & PA</div>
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
                            <div className="text-[11px] font-normal text-muted-foreground">Rontgen, USG & CT-Scan</div>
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
                            <div className="text-[11px] font-normal text-muted-foreground">Elektrokardiografi</div>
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
                            <div className="text-[11px] font-normal text-muted-foreground">Pemeriksaan Jantung</div>
                        </div>
                    </Button>
                </div>
            </div>

            <Separator />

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
                            {HARDCODED_RIWAYAT_KUNJUNGAN.map((item) => (
                                <tr key={item.id} className="hover:bg-muted/20">
                                    <td className="px-3 py-2 font-mono">{item.tanggal}</td>
                                    <td className="px-3 py-2">{item.poliDokter}</td>
                                    <td className="px-3 py-2">{item.diagnosaUtama}</td>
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
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    )
}
