import { useCallback, useEffect, useRef, useState } from 'react'
import { Card } from '~/components/ui/card'
import { ScrollArea } from '~/components/ui/scroll-area'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import AssesmentAwalLeftside from '../components/assesment-awal-leftside'
import AssesmentKeperawatanTab from '../tabs/assesment-keperawatan/assesment-awal-tab'
import { ASESMEN_AWAL_SECTION_IDS } from '../tabs/assesment-keperawatan/consts'
import type { AsesmenAwalSectionId } from '../tabs/assesment-keperawatan/types'

const DEFAULT_SECTION_ID: AsesmenAwalSectionId = ASESMEN_AWAL_SECTION_IDS[0]

type AssesmentAwalLayoutProps = {
    poliId?: string
}

function isAsesmenAwalSectionId(value: string): value is AsesmenAwalSectionId {
    return (ASESMEN_AWAL_SECTION_IDS as readonly string[]).includes(value)
}

function RekamMedisLayout({ poliId = 'HEMODIALIS' }: AssesmentAwalLayoutProps = {}) {
    const { searchParams, setSearchParams } = useReduceQueryParams()
    const scrollAreaContainerRef = useRef<HTMLDivElement>(null)
    const [scrollRoot, setScrollRoot] = useState<Element | null>(null)
    const [activeSection, setActiveSection] = useState<AsesmenAwalSectionId>(DEFAULT_SECTION_ID)
    const isProgrammaticScrollRef = useRef(false)
    const programmaticScrollTimerRef = useRef<number | null>(null)

    const updateUrlHash = useCallback((sectionId: AsesmenAwalSectionId) => {
        const nextUrl = `${window.location.pathname}${window.location.search}#${sectionId}`
        if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== nextUrl) {
            window.history.replaceState(null, '', nextUrl)
        }
    }, [])

    const clearProgrammaticScrollLock = useCallback(() => {
        isProgrammaticScrollRef.current = false
        if (programmaticScrollTimerRef.current !== null) {
            window.clearTimeout(programmaticScrollTimerRef.current)
            programmaticScrollTimerRef.current = null
        }
    }, [])

    const scrollToSection = useCallback(
        (sectionId: AsesmenAwalSectionId) => {
            setActiveSection(sectionId)
            updateUrlHash(sectionId)

            isProgrammaticScrollRef.current = true
            if (programmaticScrollTimerRef.current !== null) {
                window.clearTimeout(programmaticScrollTimerRef.current)
            }
            programmaticScrollTimerRef.current = window.setTimeout(clearProgrammaticScrollLock, 700)

            document.getElementById(sectionId)?.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            })
        },
        [clearProgrammaticScrollLock, updateUrlHash],
    )

    useEffect(() => {
        if (!scrollRoot) return

        const handleScroll = () => {
            if (isProgrammaticScrollRef.current) return
            if (scrollRoot.scrollTop + scrollRoot.clientHeight >= scrollRoot.scrollHeight - 4) {
                const lastSection = ASESMEN_AWAL_SECTION_IDS[ASESMEN_AWAL_SECTION_IDS.length - 1]
                setActiveSection(lastSection)
                updateUrlHash(lastSection)
            }
        }

        scrollRoot.addEventListener('scroll', handleScroll, { passive: true })
        scrollRoot.addEventListener('scrollend', clearProgrammaticScrollLock)

        return () => {
            scrollRoot.removeEventListener('scroll', handleScroll)
            scrollRoot.removeEventListener('scrollend', clearProgrammaticScrollLock)
        }
    }, [clearProgrammaticScrollLock, scrollRoot, updateUrlHash])

    const handleActiveSectionChange = useCallback(
        (sectionId: AsesmenAwalSectionId) => {
            if (isProgrammaticScrollRef.current) return
            setActiveSection(sectionId)
            updateUrlHash(sectionId)
        },
        [updateUrlHash],
    )

    return (
        <div className="grid h-full min-h-0 grid-cols-[300px_minmax(0,1fr)] gap-x-3">
            {/* Sidebar */}
            <AssesmentAwalLeftside
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                activeSection={activeSection}
                onSelectSection={scrollToSection}
            />

            {/* Main Content */}
            <Card ref={scrollAreaContainerRef} className="min-h-0 overflow-hidden py-0 shadow-none ring-0">
                <ScrollArea className="h-full">
                    <div className="p-px">
                        <AssesmentKeperawatanTab
                            scrollRoot={scrollRoot}
                            onActiveSectionChange={handleActiveSectionChange}
                            poliId={poliId}
                        />
                    </div>
                </ScrollArea>
            </Card>
        </div>
    )
}

export default RekamMedisLayout
