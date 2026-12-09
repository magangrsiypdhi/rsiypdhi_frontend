'use client'

import { RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Button } from '~/components/ui/button'
import { columns, type RujukanKunjungan } from './tables/columns'
import { fetchData } from './tables/fetch-data'
import { DataTable } from './tables/table'

type RujukanFktpProps = {
    onRefresh?: () => void | Promise<void>
    onSelectItem?: (item: RujukanKunjungan) => void
}

export default function RujukanFktp({ onRefresh, onSelectItem }: RujukanFktpProps) {
    const [globalFilter, setGlobalFilter] = useState('')
    const [isRefreshing, setIsRefreshing] = useState(false)

    return (
        <div className="flex flex-col gap-y-3">
            <div className="flex items-center justify-between gap-2">
                <div>
                    <h2 className="text-sm font-semibold tracking-tight text-neutral-800">Rujukan FKTP</h2>
                    <p className="text-xs text-neutral-500">
                        Daftar kunjungan rujukan fasilitas kesehatan tingkat pertama
                    </p>
                </div>

                {onRefresh && (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={isRefreshing}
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
                    data={fetchData()}
                    globalFilter={globalFilter}
                    setGlobalFilter={setGlobalFilter}
                    onRowDoubleClick={onSelectItem}
                />
            </div>
        </div>
    )
}
