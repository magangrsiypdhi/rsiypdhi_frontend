import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import { InfoIcon, RefreshCwIcon, SearchIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '~/components/ui/tooltip'
import { columns, type Pasien } from '../components/list-pasien-table/columns'
import { fetchData } from '../components/list-pasien-table/fetch-data'
import { DataTable } from '../components/list-pasien-table/table'

function ListPasienPage() {
    const [activeTab, setActiveTab] = useState<'belum' | 'sudah' | 'mutasi' | 'semua'>('belum')
    const [globalFilter, setGlobalFilter] = useState('')

    const filterTabs: { id: 'belum' | 'sudah' | 'mutasi' | 'semua'; label: string; count: number }[] = [
        { id: 'belum', label: 'Belum Diperiksa', count: 16 },
        { id: 'sudah', label: 'Sudah Diperiksa', count: 4 },
        { id: 'mutasi', label: 'Pasien Mutasi Ranap', count: 0 },
        { id: 'semua', label: 'Semua', count: 20 },
    ]

    function pasienData() {
        const response = fetchData()
        if (activeTab === 'sudah') return response.filter((data) => data.status == 'Selesai')
        if (activeTab === 'belum') return response.filter((data) => data.status !== 'Selesai')
        if (activeTab === 'mutasi') return response.filter((data) => data.status == 'Selesai')
        if (activeTab === 'semua') return response
        return response
    }

    useEffect(() => {
        pasienData()
    }, [activeTab])

    return (
        <div className="p-3 w-full flex flex-col gap-3">
            {/* header */}
            <div className="w-full flex flex-wrap items-stretch justify-between gap-2 text-sm">
                {/* Kiri: Info Dokter, Poliklinik, & Tanggal Kunjungan */}
                <div className="bg-neutral-100 flex items-center py-2 rounded-md border divide-x">
                    <div className="px-3 space-y-0.5">
                        <p className="text-xs tracking-tight text-black/60">Dokter Pemeriksa</p>
                        <p className="tracking-tight">dr. Ahmad Fauzi Sp.PD</p>
                    </div>
                    <div className="px-3 space-y-0.5">
                        <p className="text-xs tracking-tight text-black/60">Poliklinik</p>
                        <p className="tracking-tight">Poliklinik Penyakit Dalam</p>
                    </div>
                    <div className="px-3 space-y-0.5">
                        <p className="text-xs tracking-tight text-black/60">Tanggal Kunjungan</p>
                        <p className="tracking-tight">26 Nov 2026</p>
                    </div>
                </div>

                {/* Kanan: Info STR & SIP */}
                <div className="bg-neutral-100 flex items-center py-2 rounded-md border divide-x">
                    <div className="px-3 space-y-0.5">
                        <p className="text-xs tracking-tight text-black/60">Masa Berlaku STR</p>
                        <div>
                            <Badge variant="secondary" className="font-normal">
                                {format(new Date(), 'dd MMM yyyy', { locale: id })}
                            </Badge>
                        </div>
                    </div>
                    <div className="px-3 space-y-0.5">
                        <p className="text-xs tracking-tight text-black/60">Masa Berlaku SIP</p>
                        <div>
                            <Badge variant="secondary" className="font-normal">
                                {format(new Date(), 'dd MMM yyyy', { locale: id })}
                            </Badge>
                        </div>
                    </div>
                </div>
            </div>

            {/* filter bar */}
            <div className="w-full flex flex-wrap items-center justify-between gap-2 p-2 bg-neutral-50 border rounded-md text-sm">
                {/* Kiri: Segmented Tab Filter */}
                <div className="flex flex-wrap items-center gap-1 bg-neutral-100 p-1 rounded-lg border">
                    {filterTabs.map((tab) => {
                        const isActive = activeTab === tab.id
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                                    isActive
                                        ? 'bg-teal-800 text-white shadow-xs'
                                        : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200/60'
                                }`}
                            >
                                <span className="tracking-tight">{tab.label}</span>
                                <span
                                    className={`px-1.5 py-0.5 rounded-full text-[11px] leading-none font-semibold ${
                                        isActive ? 'bg-teal-700/90 text-white' : 'bg-neutral-200/80 text-neutral-700'
                                    }`}
                                >
                                    {tab.count}
                                </span>
                            </button>
                        )
                    })}
                </div>

                {/* Kanan: Search Input & Action Buttons */}
                <div className="flex items-center gap-2">
                    <div className="relative flex items-center w-64 sm:w-72">
                        <SearchIcon className="absolute left-2.5 h-4 w-4 text-neutral-400 pointer-events-none" />
                        <Input
                            type="text"
                            value={globalFilter}
                            onChange={(e) => setGlobalFilter(e.target.value)}
                            placeholder="Cari nama / No. RM..."
                            className="pl-8 pr-10 h-9 bg-neutral-100/80 border-neutral-200/80 text-xs focus-visible:bg-white"
                        />
                        <span className="absolute right-3 text-xs font-medium text-neutral-500 pointer-events-none">
                            16
                        </span>
                    </div>

                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger>
                                <InfoIcon className="h-4 w-4" />
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Informasi status antrean pasien</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>

                    <Button
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 shrink-0 text-neutral-600"
                        onClick={() => {
                            // logic refresh data pasien
                        }}
                    >
                        <RefreshCwIcon className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* main */}
            <div>
                <DataTable
                    globalFilter={globalFilter}
                    setGlobalFilter={setGlobalFilter}
                    columns={columns}
                    data={pasienData()}
                />
            </div>
        </div>
    )
}

export default ListPasienPage
