import { FileCheck2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'

interface BerkasScanItem {
    id: string
    tanggal: string
    judul: string
    deskripsi: string
}

const berkasScanData = {
    noRm: '135157',
    items: [
        {
            id: 'scan-1',
            tanggal: '2026-07-20',
            judul: 'Hasil Endoskopi Saluran Cerna Atas',
            deskripsi: 'Gastritis erosif ringan antrum, tidak tampak ulkus maupun massa.',
        },
        {
            id: 'scan-2',
            tanggal: '2026-10-12',
            judul: 'Surat Rujukan FKTP Puskesmas Depok',
            deskripsi: 'Rujukan tingkat pertama untuk evaluasi dispepsia berulang.',
        },
        {
            id: 'scan-3',
            tanggal: '2026-11-30',
            judul: 'General Consent & Persetujuan Tindakan',
            deskripsi: 'Dokumen persetujuan umum pelayanan rawat jalan tertandatangani.',
        },
    ] satisfies BerkasScanItem[],
}

export default function FileScanSection() {
    return (
        <Card className="gap-0 overflow-hidden py-0 shadow-none">
            <CardHeader className="flex flex-row items-center gap-2.5 px-2 py-2">
                <FileCheck2 className="size-4 shrink-0 text-muted-foreground" />
                <CardTitle className="text-sm font-semibold">Berkas Scan Rekam Medis ({berkasScanData.noRm})</CardTitle>
            </CardHeader>

            <CardContent className="grid grid-cols-1 gap-2.5 p-2 md:grid-cols-3">
                {berkasScanData.items.map((item) => (
                    <div
                        key={item.id}
                        className="flex min-w-0 flex-col gap-1 rounded-lg border bg-muted/30 p-3 text-xs leading-relaxed"
                    >
                        <span className="font-mono text-[11px] font-medium text-emerald-700">{item.tanggal}</span>
                        <p className="font-semibold text-foreground">{item.judul}</p>
                        <p className="text-muted-foreground">{item.deskripsi}</p>
                    </div>
                ))}
            </CardContent>
        </Card>
    )
}
