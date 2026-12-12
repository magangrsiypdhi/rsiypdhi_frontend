import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { ScrollArea } from '~/components/ui/scroll-area'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import EntryPemeriksaanLeftside, {
    initialPemeriksaanState,
    type BagianPengisianId,
} from '../components/entry-pemeriksaan-leftside'

const DEFAULT_TAB: BagianPengisianId = 'anamnesa'

function EntryPemeriksaanLayout() {
    const { searchParams, setSearchParams } = useReduceQueryParams()

    useEffect(() => {
        setSearchParams((old) => ({
            ...Object.fromEntries(old),
            tab: DEFAULT_TAB,
        }))
    }, [])

    return (
        <div className="grid h-full min-h-0 grid-cols-[260px_minmax(0,1fr)] gap-x-2">
            {/* Sidebar */}
            <EntryPemeriksaanLeftside
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                state={initialPemeriksaanState}
                onUpdate={() => {}}
                onSimpan={() => {}}
                onCetakResume={() => {}}
            />

            {/* Main Content (tanpa Card pembungkus agar Card di dalam tiap tab tidak menumpuk) */}
            <ScrollArea className="h-full min-h-0">
                <Outlet />
            </ScrollArea>
        </div>
    )
}

export default EntryPemeriksaanLayout
