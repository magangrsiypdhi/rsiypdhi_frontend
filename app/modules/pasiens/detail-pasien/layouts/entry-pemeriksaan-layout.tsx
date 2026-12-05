import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { Card } from '~/components/ui/card'
import { ScrollArea } from '~/components/ui/scroll-area'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import EntryPemeriksaanLeftside from '../components/entry-pemeriksaan-leftside'

function RekamMedisLayout() {
    const { searchParams, setSearchParams } = useReduceQueryParams()

    useEffect(() => {
        setSearchParams((old) => ({
            ...Object.fromEntries(old),
            tab: 'anamnesa-fisik',
        }))
    }, [])

    return (
        <div className="grid h-full min-h-0 grid-cols-[300px_minmax(0,1fr)] gap-x-3">
            {/* Sidebar */}
            <EntryPemeriksaanLeftside searchParams={searchParams} setSearchParams={setSearchParams} />

            {/* Main Content */}
            <Card className="min-h-0 overflow-hidden py-0 shadow-none">
                <ScrollArea className="h-full">
                    <div className="p-3">
                        <Outlet />
                    </div>
                </ScrollArea>
            </Card>
        </div>
    )
}

export default RekamMedisLayout
