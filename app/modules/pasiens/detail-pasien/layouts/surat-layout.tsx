import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { Card } from '~/components/ui/card'
import { ScrollArea } from '~/components/ui/scroll-area'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import SuratLeftSide from '../components/surat-leftside'
import FormSuratKeteranganSakitTab from '../tabs/form-surat-keterangan-sakit/form-surat-keterangan-sakit-tab'

function RekamMedisLayout() {
    const { searchParams, setSearchParams } = useReduceQueryParams()

    useEffect(() => {
        setSearchParams((old) => ({
            ...Object.fromEntries(old),
            tab: 'surat-keterangan-sakit',
        }))
    }, [])

    return (
        <div className="grid h-full min-h-0 grid-cols-[300px_minmax(0,1fr)] gap-x-3">
            {/* Sidebar */}
            <SuratLeftSide searchParams={searchParams} setSearchParams={setSearchParams} />

            {/* Main Content */}
            <Card className="min-h-0 overflow-hidden py-0 shadow-none">
                <ScrollArea className="h-full">
                    <div className="p-2">
                        <FormSuratKeteranganSakitTab />
                        {/* <Outlet /> */}
                    </div>
                </ScrollArea>
            </Card>
        </div>
    )
}

export default RekamMedisLayout
