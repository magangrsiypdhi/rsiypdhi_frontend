import {
    ArrowRightLeft,
    BedDouble,
    Brain,
    CalendarCheck,
    CalendarPlus,
    ChevronRight,
    ClipboardCheck,
    ClipboardList,
    FileClock,
    FileHeart,
    FileText,
    type LucideIcon,
    MessageSquareHeart,
    Pill,
    Siren,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import type { SetURLSearchParams } from 'react-router'

import { Card } from '~/components/ui/card'
import { Item, ItemContent, ItemMedia, ItemTitle } from '~/components/ui/item'
import { ScrollArea } from '~/components/ui/scroll-area'
import { cn } from '~/lib/utils'

export type SuratLainnyaSubTabId =
    | 'surat-kematian'
    | 'surat-pengantar-audiometri'
    | 'surat-pengantar-echo'
    | 'surat-pengantar-eeg'
    | 'surat-pengantar-holter'
    | 'surat-pengantar-spirometri'
    | 'surat-pengantar-treadmill'

export type SkdpSubTabId = 'skdp' | 'skdp-offline' | 'skdp-online' | 'history-skdp-rs' | 'riwayat-sep' | 'rujukan-fktp'

export type KunjunganTabId =
    | 'surat-keterangan-sakit'
    | 'surat-keterangan-sehat'
    | 'surat-rujukan'
    | 'surat-keterangan-emergency'
    | 'form-pesanan-pasien-prb'
    | 'surat-rujuk-internal'
    | 'surat-perintah-mondok'
    | 'kesehatan-jiwa'
    | 'lainnya'
    | 'konsultasi'
    | 'discharge-planning'
    | SkdpSubTabId
    | SuratLainnyaSubTabId

export type KunjunganTabItem = {
    id: KunjunganTabId
    label: string
    icon: LucideIcon
    completed?: boolean
    children?: KunjunganTabItem[]
}

export const kunjunganTabs: KunjunganTabItem[] = [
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
        id: 'surat-rujukan',
        label: 'Surat Rujukan',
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
        id: 'skdp-offline',
        label: 'SKDP Offline',
        icon: CalendarPlus,
        completed: false,
    },
    {
        id: 'skdp-online',
        label: 'SKDP Online',
        icon: FileClock,
        completed: false,
    },
    {
        id: 'history-skdp-rs',
        label: 'History SKDP',
        icon: FileClock,
        completed: false,
    },
    {
        id: 'riwayat-sep',
        label: 'Riwayat Sep',
        icon: FileClock,
        completed: false,
    },
    {
        id: 'rujukan-fktp',
        label: 'Rujukan FKTP',
        icon: FileClock,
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
        id: 'lainnya',
        label: 'Lainnya',
        icon: FileText,
        completed: false,
        children: [
            {
                id: 'surat-kematian',
                label: 'Surat Kematian',
                icon: FileText,
                completed: false,
            },
            {
                id: 'surat-pengantar-audiometri',
                label: 'Surat Pengantar Audiometri',
                icon: FileText,
                completed: false,
            },
            {
                id: 'surat-pengantar-echo',
                label: 'Surat Pengantar Echo',
                icon: FileText,
                completed: false,
            },
            {
                id: 'surat-pengantar-eeg',
                label: 'Surat Pengantar EEG',
                icon: FileText,
                completed: false,
            },
            {
                id: 'surat-pengantar-holter',
                label: 'Surat Pengantar Holter',
                icon: FileText,
                completed: false,
            },
            {
                id: 'surat-pengantar-spirometri',
                label: 'Surat Pengantar Spirometri',
                icon: FileText,
                completed: false,
            },
            {
                id: 'surat-pengantar-treadmill',
                label: 'Surat Pengantar Treadmill',
                icon: FileText,
                completed: false,
            },
        ],
    },
]

type Props = {
    searchParams: URLSearchParams
    setSearchParams: SetURLSearchParams
}

export default function SuratLeftSide({ searchParams, setSearchParams }: Props) {
    const activeId = (searchParams.get('tab') as KunjunganTabId | null) ?? kunjunganTabs[0].id

    const isChildActive = (tab: KunjunganTabItem) => Boolean(tab.children?.some((child) => child.id === activeId))

    const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => {
        const initial: Record<string, boolean> = {}
        for (const tab of kunjunganTabs) {
            if (isChildActive(tab)) {
                initial[tab.id] = true
            }
        }
        return initial
    })

    useEffect(() => {
        for (const tab of kunjunganTabs) {
            if (isChildActive(tab)) {
                setExpandedIds((prev) => (prev[tab.id] ? prev : { ...prev, [tab.id]: true }))
            }
        }
    }, [activeId])

    const selectTab = (tabId: KunjunganTabId) => {
        setSearchParams(
            (old) => {
                const next = new URLSearchParams(old)
                next.set('tab', tabId)
                return next
            },
            { replace: true },
        )
    }

    return (
        <Card className="flex h-full flex-col gap-0 overflow-hidden divide-y py-0 shadow-none">
            <ScrollArea className="min-h-0 flex-1">
                <div className="flex flex-col gap-0.5 p-1.5">
                    {kunjunganTabs.map((tab) => {
                        const Icon = tab.icon
                        const hasChildren = Boolean(tab.children?.length)
                        const isExpanded = Boolean(expandedIds[tab.id])
                        const childActive = isChildActive(tab)
                        const isActive = activeId === tab.id || childActive

                        return (
                            <div key={tab.id} className="flex flex-col gap-0.5">
                                <Item
                                    size="xs"
                                    variant={isActive ? 'muted' : 'default'}
                                    onClick={() => {
                                        if (hasChildren) {
                                            setExpandedIds((prev) => ({
                                                ...prev,
                                                [tab.id]: !prev[tab.id],
                                            }))
                                        }
                                        selectTab(tab.id)
                                    }}
                                    className={cn(
                                        'w-full cursor-pointer items-center gap-2 px-2.5 py-2 text-left transition-colors',
                                        isActive
                                            ? 'bg-muted ring ring-black/15 font-medium text-foreground'
                                            : 'hover:bg-muted/50',
                                    )}
                                >
                                    <ItemMedia variant="icon" className="shrink-0">
                                        <Icon className="size-3.5" />
                                    </ItemMedia>
                                    <ItemContent className="min-w-0 flex-1">
                                        <ItemTitle className="truncate text-sm leading-none font-normal tracking-tight">
                                            {tab.label}
                                        </ItemTitle>
                                    </ItemContent>
                                    {hasChildren && (
                                        <ChevronRight
                                            className={cn(
                                                'size-3.5 shrink-0 text-muted-foreground transition-transform',
                                                isExpanded && 'rotate-90',
                                            )}
                                        />
                                    )}
                                </Item>

                                {hasChildren && isExpanded && (
                                    <div className="ml-4 flex flex-col gap-0.5 border-l pl-2">
                                        {tab.children!.map((child) => {
                                            const ChildIcon = child.icon
                                            const isChildSelected = activeId === child.id

                                            return (
                                                <Item
                                                    key={child.id}
                                                    size="xs"
                                                    variant={isChildSelected ? 'muted' : 'default'}
                                                    onClick={() => selectTab(child.id)}
                                                    className={cn(
                                                        'w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left transition-colors',
                                                        isChildSelected
                                                            ? 'bg-muted ring ring-black/15 font-medium text-foreground'
                                                            : 'hover:bg-muted/50',
                                                    )}
                                                >
                                                    <ItemMedia variant="icon" className="shrink-0">
                                                        <ChildIcon className="size-3.5" />
                                                    </ItemMedia>
                                                    <ItemContent className="min-w-0">
                                                        <ItemTitle className="truncate text-sm leading-none font-normal tracking-tight">
                                                            {child.label}
                                                        </ItemTitle>
                                                    </ItemContent>
                                                </Item>
                                            )
                                        })}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>
            </ScrollArea>
        </Card>
    )
}
