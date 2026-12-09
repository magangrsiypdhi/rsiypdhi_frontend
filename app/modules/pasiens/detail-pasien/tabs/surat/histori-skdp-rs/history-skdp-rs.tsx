'use client'

import { RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Button } from '~/components/ui/button'
import { logFn } from '~/lib/utils'
import { columns, type HistorySkdpRsItem } from './tables/columns'
import { fetchData } from './tables/fetch-data'
import { DataTable } from './tables/table'

export type { HistorySkdpRsItem }

type HistorySkdpRsProps = {
    items?: HistorySkdpRsItem[]
    onRefresh?: () => void | Promise<void>
    onSelectItem?: (item: HistorySkdpRsItem) => void
}

export default function HistorySkdpRs({ items, onRefresh, onSelectItem }: HistorySkdpRsProps = {}) {
    const [globalFilter, setGlobalFilter] = useState('')
    const [isRefreshing, setIsRefreshing] = useState(false)

    const data = items ?? fetchData()

    async function handleRefresh() {
        logFn()({ action: 'refresh_history_skdp_rs', totalItems: data.length })
        if (!onRefresh) return

        setIsRefreshing(true)
        try {
            await onRefresh()
        } finally {
            setIsRefreshing(false)
        }
    }

    return (
        <div className="flex flex-col gap-y-3">
            <div className="flex items-center justify-between gap-2">
                <div>
                    <h2 className="text-sm font-semibold tracking-tight text-neutral-800">History SKDP RS</h2>
                    <p className="text-xs text-neutral-500">Riwayat data SKDP RS pasien (read-only)</p>
                </div>

                {onRefresh && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isRefreshing}
                        onClick={handleRefresh}
                        className="h-8 rounded-md border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 shadow-none hover:bg-neutral-100/80 disabled:opacity-40"
                    >
                        <RefreshCw className={`mr-1.5 h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                        {isRefreshing ? 'Memuat...' : 'Refresh'}
                    </Button>
                )}
            </div>

            <div>
                <DataTable
                    columns={columns}
                    data={data}
                    globalFilter={globalFilter}
                    setGlobalFilter={setGlobalFilter}
                    onRowDoubleClick={onSelectItem}
                />
            </div>
        </div>
    )
}
