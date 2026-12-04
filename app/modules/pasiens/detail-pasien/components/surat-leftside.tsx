import { CalendarCheck, ClipboardCheck, FileHeart, type LucideIcon } from 'lucide-react'
import type { SetURLSearchParams } from 'react-router'

import { Card } from '~/components/ui/card'
import { Item, ItemContent, ItemMedia, ItemTitle } from '~/components/ui/item'
import { ScrollArea } from '~/components/ui/scroll-area'
import { cn } from '~/lib/utils'

import {
    ArrowRightLeft,
    BedDouble,
    Brain,
    CalendarPlus,
    ClipboardList,
    FileClock,
    FileText,
    MessageSquareHeart,
    Pill,
    Siren,
} from 'lucide-react'

type KunjunganTabId =
    | 'surat-keterangan-sakit'
    | 'surat-keterangan-sehat'
    | 'surat-rujukan-kontrol'
    | 'skdp'
    | 'surat-keterangan-emergency'
    | 'form-pesanan-pasien-prb'
    | 'surat-rujuk-internal'
    | 'surat-perintah-mondok'
    | 'kesehatan-jiwa'
    | 'lainnya'
    | 'konsultasi'
    | 'discharge-planning'
    | 'skdp-offline'

type KunjunganTabItem = {
    id: KunjunganTabId
    label: string
    icon: LucideIcon
    completed?: boolean
}

const kunjunganTabs: KunjunganTabItem[] = [
    {
        id: 'surat-keterangan-sakit',
        label: 'Surat Keterangan Sakit',
        icon: FileHeart,
        completed: true,
    },
    {
        id: 'surat-keterangan-sehat',
        label: 'Surat Keterangan Sehat',
        icon: ClipboardCheck,
        completed: true,
    },
    {
        id: 'surat-rujukan-kontrol',
        label: 'Surat Rujukan & Kontrol',
        icon: CalendarCheck,
        completed: false,
    },
    {
        id: 'skdp',
        label: 'SKDP',
        icon: CalendarPlus,
        completed: false,
    },
    {
        id: 'surat-keterangan-emergency',
        label: 'Surat Keterangan Emergency',
        icon: Siren,
        completed: false,
    },
    {
        id: 'form-pesanan-pasien-prb',
        label: 'Form Pesanan pasien PRB',
        icon: Pill,
        completed: false,
    },
    {
        id: 'surat-rujuk-internal',
        label: 'Surat Rujuk Internal',
        icon: ArrowRightLeft,
        completed: false,
    },
    {
        id: 'surat-perintah-mondok',
        label: 'Surat Perintah Mondok',
        icon: BedDouble,
        completed: false,
    },
    {
        id: 'kesehatan-jiwa',
        label: 'Kesehatan Jiwa',
        icon: Brain,
        completed: false,
    },
    {
        id: 'konsultasi',
        label: 'Konsultasi',
        icon: MessageSquareHeart,
        completed: false,
    },
    {
        id: 'discharge-planning',
        label: 'Discharge Planning',
        icon: ClipboardList,
        completed: false,
    },
    {
        id: 'skdp-offline',
        label: 'SKDP Offline',
        icon: FileClock,
        completed: false,
    },
    {
        id: 'lainnya',
        label: 'Lainnya',
        icon: FileText,
        completed: false,
    },
]

type Props = {
    searchParams: URLSearchParams
    setSearchParams: SetURLSearchParams
}

export default function SuratLeftSide({ searchParams, setSearchParams }: Props) {
    const activeId = searchParams.get('panel') ?? kunjunganTabs[0].id

    return (
        <Card className="flex h-full flex-col gap-0 overflow-hidden py-0 shadow-none divide-y">
            <ScrollArea className="min-h-0 flex-1">
                <div className="flex flex-col p-1.5">
                    {kunjunganTabs.map((tab) => {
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
                                    'w-full cursor-pointer items-center gap-2 px-2.5 py-2 text-left transition-colors',
                                    isActive ? 'bg-muted font-medium text-foreground' : 'hover:bg-muted/50',
                                )}
                            >
                                <ItemMedia variant="icon" className="shrink-0">
                                    <Icon className="size-3.5" />
                                </ItemMedia>
                                <ItemContent className="min-w-0">
                                    <ItemTitle className="truncate text-sm tracking-tight leading-none font-normal">
                                        {tab.label}
                                    </ItemTitle>
                                </ItemContent>
                            </Item>
                        )
                    })}
                </div>
            </ScrollArea>
        </Card>
    )
}
