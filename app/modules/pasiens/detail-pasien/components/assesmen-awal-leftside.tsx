import {
    Activity,
    Brain,
    ClipboardCheck,
    FileSpreadsheet,
    FileText,
    HeartHandshake,
    ShieldAlert,
    type LucideIcon,
} from 'lucide-react'
import type { SetURLSearchParams } from 'react-router'

import { Card } from '~/components/ui/card'
import { Item, ItemContent, ItemMedia, ItemTitle } from '~/components/ui/item'
import { ScrollArea } from '~/components/ui/scroll-area'
import { cn } from '~/lib/utils'

type AsesmenAwalTabId =
    | 'pengkajian-keperawatan-riwayat-alergi'
    | 'risiko-jatuh-dewasa'
    | 'pengkajian-nyeri-kebutuhan-edukasi'
    | 'tindakan-diagnosa-keperawatan'
    | 'asesmen-psikologis-psikososial-ekonomi'
    | 'pengkajian-spiritual-tambahan'
    | 'asesmen-lanjutan-pencegahan-risiko'

type AsesmenAwalTabItem = {
    id: AsesmenAwalTabId
    label: string
    icon: LucideIcon
    completed?: boolean
}

const asesmenAwalTabs: AsesmenAwalTabItem[] = [
    {
        id: 'pengkajian-keperawatan-riwayat-alergi',
        label: 'Pengkajian Keperawatan',
        icon: ClipboardCheck,
        completed: true,
    },
    {
        id: 'risiko-jatuh-dewasa',
        label: 'Risiko Jatuh Dewasa',
        icon: ShieldAlert,
        completed: true,
    },
    {
        id: 'pengkajian-nyeri-kebutuhan-edukasi',
        label: 'Pengkajian Nyeri',
        icon: Activity,
        completed: false,
    },
    {
        id: 'tindakan-diagnosa-keperawatan',
        label: 'Tindakan Keperawatan Mandiri',
        icon: FileSpreadsheet,
        completed: false,
    },
    {
        id: 'asesmen-psikologis-psikososial-ekonomi',
        label: 'Asesmen Psikologis',
        icon: Brain,
        completed: false,
    },
    {
        id: 'pengkajian-spiritual-tambahan',
        label: 'Pengkajian Spiritual',
        icon: HeartHandshake,
        completed: false,
    },
    {
        id: 'asesmen-lanjutan-pencegahan-risiko',
        label: 'Asesmen Lanjutan',
        icon: FileText,
        completed: false,
    },
]

type Props = {
    searchParams: URLSearchParams
    setSearchParams: SetURLSearchParams
}

export default function AssesmenAwalLeftside({ searchParams, setSearchParams }: Props) {
    const activeId = searchParams.get('panel') ?? asesmenAwalTabs[0].id

    const handleSelectSection = (tabId: AsesmenAwalTabId) => {
        setSearchParams(
            (old) => {
                const next = new URLSearchParams(old)
                next.set(encodeURIComponent('#'), tabId)
                return next
            },
            { replace: true },
        )

        document.getElementById(tabId)?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        })
    }

    return (
        <Card className="flex h-full flex-col gap-0 overflow-hidden py-0 shadow-none divide-y">
            <ScrollArea className="min-h-0 flex-1">
                <div className="flex flex-col p-1.5">
                    {asesmenAwalTabs.map((tab) => {
                        const Icon = tab.icon
                        const isActive = activeId === tab.id

                        return (
                            <Item
                                key={tab.id}
                                size="xs"
                                variant={isActive ? 'muted' : 'default'}
                                onClick={() => handleSelectSection(tab.id)}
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
