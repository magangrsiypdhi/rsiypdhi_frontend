import { useEffect } from 'react'
import { Card } from '~/components/ui/card'
import { ScrollArea } from '~/components/ui/scroll-area'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import AssesmentAwalLeftside from '../components/assesment-awal-leftside'
import AssesmentKeperawatanLengkapTab from '../tabs/assesment-lanjutan-keperawatan-tab'

function RekamMedisLayout() {
    const { searchParams, setSearchParams } = useReduceQueryParams()

    useEffect(() => {
        window.history.replaceState(
            null,
            '',
            `${window.location.pathname}${window.location.search}#${'pengkajian-keperawatan-riwayat-alergi'}`,
        )
        document.getElementById('pengkajian-keperawatan-riwayat-alergi')?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        })
    }, [])

    return (
        <div className="grid h-full min-h-0 grid-cols-[300px_minmax(0,1fr)] gap-x-3">
            {/* Sidebar */}
            <AssesmentAwalLeftside searchParams={searchParams} setSearchParams={setSearchParams} />

            {/* Main Content */}
            <Card className="min-h-0 overflow-hidden py-0 shadow-none">
                <ScrollArea className="h-full">
                    <div className="p-3">
                        <AssesmentKeperawatanLengkapTab />
                    </div>
                </ScrollArea>
            </Card>
        </div>
    )
}

export default RekamMedisLayout
