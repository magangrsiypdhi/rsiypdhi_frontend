import { FileCheck2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { berkasScanData } from './consts'

export default function FileScanTab() {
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
