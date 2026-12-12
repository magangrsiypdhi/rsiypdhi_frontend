import {
    Brain,
    ClipboardCheck,
    FileSpreadsheet,
    FileText,
    HeartHandshake,
    Save,
    ShieldAlert,
    type LucideIcon,
} from 'lucide-react'
import type { SetURLSearchParams } from 'react-router'
import { Button } from '~/components/ui/button'
import { Card } from '~/components/ui/card'
import { Item, ItemContent, ItemMedia, ItemTitle } from '~/components/ui/item'
import { Label } from '~/components/ui/label'
import { ScrollArea } from '~/components/ui/scroll-area'
import { cn, logFn } from '~/lib/utils'
import { AsesmenLanjutanSection } from '../tabs/assesment-keperawatan/asesmen-lanjutan-tab'
import { AsesmenPsikologisSection } from '../tabs/assesment-keperawatan/asesmen-psikologis-tab'
import { ASESMEN_AWAL_SECTION_IDS } from '../tabs/assesment-keperawatan/consts'
import { PengkajianKeperawatanSection } from '../tabs/assesment-keperawatan/pengkajian-keperawatan-tab'
import { PengkajianSpiritualSection } from '../tabs/assesment-keperawatan/pengkajian-spiritual-tab'
import {
    RisikoJatuhDewasaSection,
    type RisikoJatuhSectionOutput,
} from '../tabs/assesment-keperawatan/risiko-jatuh-dewasa-tab'
import { TindakanDiagnosaSection } from '../tabs/assesment-keperawatan/tindakan-diagnosa-tab'
import type { AsesmenAwalSectionId, HeaderPasienState, RisikoJatuhState } from '../tabs/assesment-keperawatan/types'
import { LazySection } from './lazy-section'

type AsesmenAwalTabId = AsesmenAwalSectionId

type AsesmenAwalTabItem = {
    id: AsesmenAwalTabId
    label: string
    icon: LucideIcon
}

const asesmenAwalTabs: AsesmenAwalTabItem[] = [
    {
        id: 'pengkajian-keperawatan-riwayat-alergi',
        label: 'Pengkajian Keperawatan',
        icon: ClipboardCheck,
        completed: true,
    },
    {
        id: 'risiko-jatuh-nyeri-edukasi',
        label: 'Risiko Jatuh, Nyeri & Edukasi',
        icon: ShieldAlert,
        completed: true,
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
    poliId?: string
}

export default function AssesmentAwalLeftside({ searchParams, poliId = '' }: Props) {
    const initialSection = (searchParams.get('tab') as AsesmenAwalTabId | null) ?? DEFAULT_SECTION_ID
    const scrollViewportRef = useRef<HTMLDivElement>(null)
    const navContainerRef = useRef<HTMLDivElement>(null)
    const lastActiveSectionRef = useRef<AsesmenAwalTabId>(initialSection)
    const isProgrammaticScrollRef = useRef(false)
    const programmaticScrollTimerRef = useRef<number | null>(null)

    const [forcedSections, setForcedSections] = useState<Record<string, boolean>>({
        [DEFAULT_SECTION_ID]: true,
        [initialSection]: true,
    })

    const sectionGettersRef = useRef<Record<string, () => unknown>>({})
    const registerFnCacheRef = useRef<Record<string, (getter: () => unknown) => void>>({})

    const getRegisterFn = useCallback((sectionId: AsesmenAwalSectionId) => {
        if (!registerFnCacheRef.current[sectionId]) {
            registerFnCacheRef.current[sectionId] = (getter: () => unknown) => {
                sectionGettersRef.current[sectionId] = getter
            }
        }
        return registerFnCacheRef.current[sectionId]
    }, [])

    const syncSidebarHighlight = useCallback((sectionId: AsesmenAwalSectionId) => {
        if (lastActiveSectionRef.current === sectionId) return
        lastActiveSectionRef.current = sectionId

        const navItems = navContainerRef.current?.querySelectorAll<HTMLElement>('[data-nav-id]')
        navItems?.forEach((el) => {
            const isMatch = el.dataset.navId === sectionId
            el.dataset.active = isMatch ? 'true' : 'false'
        })
    }, [])

    const clearProgrammaticScrollLock = useCallback(() => {
        isProgrammaticScrollRef.current = false
        if (programmaticScrollTimerRef.current !== null) {
            window.clearTimeout(programmaticScrollTimerRef.current)
            programmaticScrollTimerRef.current = null
        }
    }, [])

    useEffect(() => {
        const root = scrollViewportRef.current
        if (!root) return

        const visibleSet = new Set<AsesmenAwalSectionId>()

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    const id = entry.target.id as AsesmenAwalSectionId
                    if (entry.isIntersecting) {
                        visibleSet.add(id)
                    } else {
                        visibleSet.delete(id)
                    }
                }

                if (isProgrammaticScrollRef.current || visibleSet.size === 0) return

                const intersecting = ASESMEN_AWAL_SECTION_IDS.filter((id) => visibleSet.has(id))
                const nextActive = intersecting[intersecting.length - 1]
                if (nextActive) {
                    syncSidebarHighlight(nextActive)
                }
            },
            {
                root,
                rootMargin: '-15% 0px -75% 0px',
            },
        )

        for (const id of ASESMEN_AWAL_SECTION_IDS) {
            const el = document.getElementById(id)
            if (el) observer.observe(el)
        }

        root.addEventListener('scrollend', clearProgrammaticScrollLock)

        return () => {
            observer.disconnect()
            root.removeEventListener('scrollend', clearProgrammaticScrollLock)
            clearProgrammaticScrollLock()
        }
    }, [clearProgrammaticScrollLock, syncSidebarHighlight])

    const scrollToSection = useCallback(
        (sectionId: AsesmenAwalSectionId) => {
            syncSidebarHighlight(sectionId)
            setForcedSections((prev) => (prev[sectionId] ? prev : { ...prev, [sectionId]: true }))

            isProgrammaticScrollRef.current = true
            if (programmaticScrollTimerRef.current !== null) {
                window.clearTimeout(programmaticScrollTimerRef.current)
            }
            programmaticScrollTimerRef.current = window.setTimeout(clearProgrammaticScrollLock, 800)

            requestAnimationFrame(() => {
                const root = scrollViewportRef.current
                const target = document.getElementById(sectionId)
                if (root && target) {
                    const top = target.offsetTop - root.offsetTop - 8
                    root.scrollTo({
                        top: Math.max(0, top),
                        behavior: 'smooth',
                    })
                }
            })
        },
        [clearProgrammaticScrollLock, syncSidebarHighlight],
    )

    const [headerPasien, setHeaderPasien] = useState<HeaderPasienState>({
        namaPasien: 'Pasien Tanpa Nama',
        noRm: '135157',
        umur: '2 Thn',
        subJudul: 'Asesmen Awal Keperawatan · RJ',
        triase: 'Triase Standar',
        risikoTinggi: false,
        riwayatPengobatan: false,
        rekonsiliasiAktif: false,
    })

    const [risikoJatuh, setRisikoJatuh] = useState<RisikoJatuhState>({
        pegangPenopang: false,
        berjalanTidakSeimbang: false,
        humptyDumptyScore: '',
        langkahPencegahan: '',
    })

    const handleSimpanAsesmen = useCallback(() => {
        const risikoJatuhGroup = sectionGettersRef.current['risiko-jatuh-dewasa']?.() as
            | RisikoJatuhSectionOutput
            | undefined

        const payload = {
            headerPasien,
            pengkajian: sectionGettersRef.current['pengkajian-keperawatan-riwayat-alergi']?.() ?? null,
            risikoJatuh: risikoJatuhGroup?.risikoJatuh ?? risikoJatuh,
            skriningGizi: risikoJatuhGroup?.skriningGizi ?? null,
            nyeriEdukasi: risikoJatuhGroup?.nyeriEdukasi ?? null,
            tindakanDiagnosa: sectionGettersRef.current['tindakan-diagnosa-keperawatan']?.() ?? null,
            psikososial: sectionGettersRef.current['asesmen-psikologis-psikososial-ekonomi']?.() ?? null,
            spiritual: sectionGettersRef.current['pengkajian-spiritual-tambahan']?.() ?? null,
            asesmenLanjutan: sectionGettersRef.current['asesmen-lanjutan-pencegahan-risiko']?.() ?? null,
        }

        logFn()(payload)
    }, [headerPasien, risikoJatuh])

    const sectionClassName = 'scroll-mt-3 [contain:layout_style]'

    return (
        <Card className="flex h-full flex-col gap-0 divide-y overflow-hidden py-0 shadow-none">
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
                                    isActive
                                        ? 'bg-muted ring ring-black/15 font-medium text-foreground'
                                        : 'hover:bg-muted/50',
                                )}
                            >
                                <ItemMedia variant="icon" className="shrink-0">
                                    <Icon className="size-3.5" />
                                </ItemMedia>
                                <ItemContent className="min-w-0">
                                    <ItemTitle className="truncate text-sm leading-none font-normal tracking-tight">
                                        {tab.label}
                                    </ItemTitle>
                                </ItemContent>
                            </Item>
                        )
                    })}
                </div>
            </ScrollArea>

            <div className="shrink-0 p-2">
                <Button type="button" size="xs" className="h-8 w-full justify-center gap-1.5 px-3 text-xs font-medium">
                    <Save className="size-3.5" />
                    Simpan asesmen
                </Button>
            </div>
        </Card>
    )
}
