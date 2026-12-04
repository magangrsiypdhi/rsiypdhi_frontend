import {
    Activity,
    AlertCircle,
    ClipboardList,
    FileCheck2,
    FileText,
    FolderOpen,
    HeartPulse,
    Pill,
    Stethoscope,
    type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import type { SetURLSearchParams } from 'react-router'
import { Badge } from '~/components/ui/badge'
import { Card } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Item, ItemContent, ItemMedia, ItemTitle } from '~/components/ui/item'
import { Label } from '~/components/ui/label'
import { ScrollArea } from '~/components/ui/scroll-area'
import { cn } from '~/lib/utils'

type BagianPengisianId =
    | 'anamnesa-fisik'
    | 'vital-sign'
    | 'permasalahan-medis'
    | 'diagnosa-prosedur'
    | 'resep-obat'
    | 'tata-laksana'
    | 'tindakan-billing'
    | 'catatan-penting-status'
    | 'penunjang-histori'

type BagianPengisianItem = {
    id: BagianPengisianId
    label: string
    ringkasan: string
    icon: LucideIcon
}

type SidebarPasienState = {
    noRm: string
    namaPasien: string
    jenisLayanan: string
    tanggal: string
    jam: string
}

const bagianPengisianTabs: BagianPengisianItem[] = [
    {
        id: 'anamnesa-fisik',
        label: 'Anamnesa & Fisik',
        ringkasan: 'Kosong',
        icon: ClipboardList,
    },
    {
        id: 'vital-sign',
        label: 'Vital Sign',
        ringkasan: '0 parameter',
        icon: HeartPulse,
    },
    {
        id: 'permasalahan-medis',
        label: 'Permasalahan Medis',
        ringkasan: '0 item',
        icon: AlertCircle,
    },
    {
        id: 'diagnosa-prosedur',
        label: 'Diagnosa & Prosedur',
        ringkasan: '0 dx • 0 proc',
        icon: Stethoscope,
    },
    {
        id: 'resep-obat',
        label: 'Resep Obat',
        ringkasan: '0 obat',
        icon: Pill,
    },
    {
        id: 'tata-laksana',
        label: 'Tata Laksana',
        ringkasan: 'Kosong',
        icon: FileCheck2,
    },
    {
        id: 'tindakan-billing',
        label: 'Tindakan Billing',
        ringkasan: '0 tindakan',
        icon: Activity,
    },
    {
        id: 'catatan-penting-status',
        label: 'Catatan Penting & Status',
        ringkasan: 'AKUT',
        icon: FileText,
    },
    {
        id: 'penunjang-histori',
        label: 'Penunjang & Histori',
        ringkasan: 'Penunjang',
        icon: FolderOpen,
    },
]

type Props = {
    searchParams: URLSearchParams
    setSearchParams: SetURLSearchParams
}

export default function EntryPemeriksaanLeftside({ searchParams, setSearchParams }: Props) {
    const activeId = searchParams.get('panel') ?? bagianPengisianTabs[0].id

    const [pasienInfo, setPasienInfo] = useState<SidebarPasienState>({
        noRm: '135157',
        namaPasien: 'PASIEN',
        jenisLayanan: 'RAWAT JALAN',
        tanggal: '04/12/2026',
        jam: '07:59',
    })

    return (
        <div className="flex h-full flex-col gap-2">
            {/* HEADER IDENTITAS PASIEN & TANGGAL/JAM */}
            <Card className="gap-0 overflow-hidden py-0 shadow-none">
                <div className="space-y-2 p-2">
                    <div className="flex items-center justify-between gap-1.5">
                        <div className="flex min-w-0 items-center gap-1.5">
                            <span className="rounded bg-emerald-100/80 px-1.5 py-0.5 font-mono text-xs font-semibold text-emerald-800">
                                {pasienInfo.noRm}
                            </span>
                            <span className="truncate text-xs font-semibold tracking-tight text-foreground">
                                {pasienInfo.namaPasien}
                            </span>
                        </div>

                        <Badge
                            variant="outline"
                            className="shrink-0 rounded-md border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700"
                        >
                            {pasienInfo.jenisLayanan}
                        </Badge>
                    </div>

                    <div className="flex items-center gap-1.5 rounded-lg border p-1.5">
                        <Label htmlFor="sidebar-tgl" className="shrink-0 text-xs text-muted-foreground">
                            Tgl
                        </Label>
                        <Input
                            id="sidebar-tgl"
                            type="text"
                            value={pasienInfo.tanggal}
                            onChange={(e) => setPasienInfo((prev) => ({ ...prev, tanggal: e.target.value }))}
                            className="h-7 min-w-0 flex-1 bg-background px-2 font-mono text-xs"
                        />

                        <Label htmlFor="sidebar-jam" className="shrink-0 text-xs text-muted-foreground">
                            Jam
                        </Label>
                        <Input
                            id="sidebar-jam"
                            type="text"
                            value={pasienInfo.jam}
                            onChange={(e) => setPasienInfo((prev) => ({ ...prev, jam: e.target.value }))}
                            className="h-7 w-16 shrink-0 bg-background px-2 font-mono text-xs"
                        />
                    </div>
                </div>
            </Card>

            {/* DAFTAR BAGIAN PENGISIAN & RINGKASAN */}
            <Card className="flex h-full min-h-0 flex-1 flex-col gap-0 overflow-hidden py-0 shadow-none">
                <div className="flex items-center justify-between px-4 pt-4 pb-2 text-xs font-semibold text-foreground">
                    <span>Bagian Pengisian</span>
                    <span className="text-muted-foreground">Ringkasan</span>
                </div>

                <ScrollArea className="min-h-0 flex-1">
                    <div className="flex flex-col p-1.5">
                        {bagianPengisianTabs.map((tab) => {
                            const Icon = tab.icon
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
                                        <ItemMedia variant="icon" className="shrink-0">
                                            <Icon className="size-3.5" />
                                        </ItemMedia>
                                        <ItemContent className="min-w-0">
                                            <ItemTitle className="truncate text-sm tracking-tight leading-none font-normal">
                                                {tab.label}
                                            </ItemTitle>
                                        </ItemContent>
                                    </div>

                                    <span className="shrink-0 text-xs text-muted-foreground">{tab.ringkasan}</span>
                                </Item>
                            )
                        })}
                    </div>
                </ScrollArea>
            </Card>
        </div>
    )
}
