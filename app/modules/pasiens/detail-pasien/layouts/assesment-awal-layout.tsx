import { useReduceQueryParams } from '~/lib/use-reduce-query-params'
import AssesmentAwalLeftside from '../components/assesment-awal-leftside'

type AssesmentAwalLayoutProps = {
    poliId?: string
}

function RekamMedisLayout({ poliId = '' }: AssesmentAwalLayoutProps = {}) {
    const { searchParams, setSearchParams } = useReduceQueryParams()

    return (
        <div className="h-full min-h-0">
            <AssesmentAwalLeftside
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                poliId={poliId}
            />
        </div>
    )
}

export default RekamMedisLayout