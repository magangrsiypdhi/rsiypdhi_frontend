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
        <div className="space-y-6">
            <div className="space-y-2">
                <h3 className="text-sm font-medium text-foreground">Pemeriksaan penunjang</h3>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
                    <Button
                        type="button"
                        variant="outline"
                        className="h-auto min-h-16 justify-start gap-3 p-3 text-left"
                    >
                        <FlaskConical className="size-4 shrink-0 text-muted-foreground" />
                        <div>
                            <div className="text-sm font-medium">Order laboratorium</div>
                            <div className="text-xs font-normal text-muted-foreground">Patologi klinik & PA</div>
                        </div>
                    </Button>

                    <Button
                        type="button"
                        variant="outline"
                        className="h-auto min-h-16 justify-start gap-3 p-3 text-left"
                    >
                        <Radiation className="size-4 shrink-0 text-muted-foreground" />
                        <div>
                            <div className="text-sm font-medium">Order radiologi</div>
                            <div className="text-xs font-normal text-muted-foreground">Rontgen, USG & CT scan</div>
                        </div>
                    </Button>

                    <Button
                        type="button"
                        variant="outline"
                        className="h-auto min-h-16 justify-start gap-3 p-3 text-left"
                    >
                        <Activity className="size-4 shrink-0 text-muted-foreground" />
                        <div>
                            <div className="text-sm font-medium">Order dan bacaan EKG</div>
                            <div className="text-xs font-normal text-muted-foreground">Elektrokardiografi</div>
                        </div>
                    </Button>

                    <Button
                        type="button"
                        variant="outline"
                        className="h-auto min-h-16 justify-start gap-3 p-3 text-left"
                    >
                        <HeartPulse className="size-4 shrink-0 text-muted-foreground" />
                        <div>
                            <div className="text-sm font-medium">Ekokardiografi</div>
                            <div className="text-xs font-normal text-muted-foreground">Pemeriksaan jantung</div>
                        </div>
                    </Button>
                </div>
            </div>

            <Separator />

            <div className="space-y-2">
                <h3 className="text-sm font-medium text-foreground">Layanan dan surat</h3>
                <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" size="sm" className="h-9 gap-2 text-sm">
                        <Send className="size-4 text-muted-foreground" />
                        Konsultasi internal
                    </Button>
                    <Button type="button" variant="outline" size="sm" className="h-9 gap-2 text-sm">
                        <Calendar className="size-4 text-muted-foreground" />
                        Jadwal operasi
                    </Button>
                    <Button type="button" variant="outline" size="sm" className="h-9 gap-2 text-sm">
                        <Printer className="size-4 text-muted-foreground" />
                        Surat kontrol / SKDP
                    </Button>
                    <Button type="button" variant="outline" size="sm" className="h-9 gap-2 text-sm">
                        <CheckCircle2 className="size-4 text-muted-foreground" />
                        Surat keterangan sehat
                    </Button>
                    <Button type="button" variant="outline" size="sm" className="h-9 gap-2 text-sm">
                        <FileText className="size-4 text-muted-foreground" />
                        Surat keterangan sakit
                    </Button>
                    {isPoliJiwa && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-9 gap-2 text-sm"
                        >
                            <Stethoscope className="size-4 text-muted-foreground" />
                            Form psikoterapi jiwa
                        </Button>
                    )}
                </div>
            </div>

            <Separator />

            <section className="space-y-2 border-t pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-medium text-foreground">Riwayat kunjungan</h3>
                    <Button type="button" variant="ghost" size="sm" className="h-9 gap-2 text-sm">
                        <History className="size-4 text-muted-foreground" />
                        Lihat hasil penunjang
                    </Button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] text-left text-sm">
                        <thead className="border-b bg-muted/30 text-xs text-muted-foreground">
                            <tr>
                                <th className="w-28 px-3 py-2 font-normal">Tanggal</th>
                                <th className="px-3 py-2 font-normal">Poliklinik / dokter</th>
                                <th className="px-3 py-2 font-normal">Diagnosa utama</th>
                                <th className="w-24 px-3 py-2 text-right font-normal">Resep</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {HARDCODED_RIWAYAT_KUNJUNGAN.map((item) => (
                                <tr key={item.id} className="transition-colors hover:bg-muted/30">
                                    <td className="px-3 py-2.5 font-mono text-xs">{item.tanggal}</td>
                                    <td className="px-3 py-2.5">{item.poliDokter}</td>
                                    <td className="px-3 py-2.5">{item.diagnosaUtama}</td>
                                    <td className="px-3 py-2 text-right">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="h-8 px-2 text-sm text-teal-800"
                                        >
                                            Lihat Resep
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    )
}
