import { useEffect, useRef, useState } from 'react'
import { Card } from '~/components/ui/card'
import { ScrollArea } from '~/components/ui/scroll-area'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import AssesmentAwalLeftside from '../components/assesment-awal-leftside'
import AssesmentKeperawatanTab from '../tabs/assesment-keperawatan/assesment-keperawatan'
import { ASESMEN_AWAL_SECTION_IDS } from '../tabs/assesment-keperawatan/consts'
import type { AsesmenAwalSectionId } from '../tabs/assesment-keperawatan/types'

function AsesmentAwalLayout({ poliId = 'HEMODIALIS' }: AssesmentAwalLayoutProps = {}) {
    const { searchParams, setSearchParams } = useReduceQueryParams()
    const scrollContainerRef = useRef<HTMLDivElement>(null)
    const [scrollRoot, setScrollRoot] = useState<Element | null>(null)
    const [activeSection, setActiveSection] = useState<AsesmenAwalSectionId>(ASESMEN_AWAL_SECTION_IDS[0])

    useEffect(() => {
        const viewport = scrollContainerRef.current?.querySelector('[data-slot="scroll-area-viewport"]') ?? null
        setScrollRoot(viewport)
    }, [])

    const handleSelectSection = (sectionId: AsesmenAwalSectionId) => {
        setActiveSection(sectionId)
        document.getElementById(sectionId)?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        })
    }

    return (
        <div className="grid h-full min-h-0 grid-cols-[280px_minmax(0,1fr)] gap-x-2">
            {/* Sidebar */}
            <AssesmentAwalLeftside
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                activeSection={activeSection}
                onSelectSection={handleSelectSection}
            />

            {/* Main Content */}
            <Card ref={scrollContainerRef} className="min-h-0 overflow-hidden py-0 shadow-none ring-0">
                <ScrollArea className="h-full">
                    <div className="p-px">
                        <AssesmentKeperawatanTab scrollRoot={scrollRoot} onActiveSectionChange={setActiveSection} />
                    </div>
                </ScrollArea>
            </Card>
        </div>
    )
}

export default AsesmentAwalLayout
