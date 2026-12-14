import { useEffect } from 'react'
import { Outlet } from 'react-router'
import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import RekamMedisLeftside from '../components/rekam-medis-leftside'

function RekamMedisLayout() {
    const { searchParams, setSearchParams } = useReduceQueryParams()

    useEffect(() => {
        setSearchParams((old) => ({
            ...Object.fromEntries(old),
            tab: 'riwayat-kunjungan',
        }))
    }, [])

    return (
        <div className="grid h-full min-h-0 grid-cols-[250px_minmax(0,1fr)] gap-x-2">
            {/* Sidebar */}
            <RekamMedisLeftside searchParams={searchParams} setSearchParams={setSearchParams} />

            {/* Main Content */}
            <Outlet />
        </div>
    )
}

export default RekamMedisLayout
