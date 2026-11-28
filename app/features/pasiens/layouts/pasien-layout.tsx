import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { CalendarIcon } from 'lucide-react'
import { useState } from 'react'
import { Outlet, useSearchParams } from 'react-router'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Calendar } from '~/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover'

// Ganti dengan data user dari auth/session login
const loggedInUser = {
    dokter: 'dr. Ahmad Fauzi, Sp.PD',
    poliklinik: 'Poliklinik Penyakit Dalam',
    strExpired: '23 Nov 2026',
    sipExpired: '23 Nov 2026',
}

export function PasienLayout() {
    const [date, setDate] = useState<Date | undefined>(() => new Date())
    const [searchParams] = useSearchParams()
    const get_lyt = searchParams.get('lyt')

    return (
        <div className="grid h-full w-full grid-rows-[auto_minmax(0,1fr)] bg-[#F8FAFC] select-none">
            {/* Header Info Praktik & Tanggal Kunjungan */}
            {get_lyt === 'true' ? (
                <header className="w-full border-b border-[#DCE6E3] bg-white px-4 py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-3">
                            {/* Info Dokter & Poliklinik dari Sesi Login */}
                            <div className="flex items-center gap-3 rounded-md border border-[#DCE6E3] bg-[#F0F5F4]/80 px-3 py-1.5">
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
                                        Dokter Pemeriksa
                                    </span>
                                    <span className="text-[11px] font-bold text-[#0F172A]">
                                        {loggedInUser.dokter}
                                    </span>
                                </div>

                                <div className="h-6 w-px bg-[#DCE6E3]" />

                                <div className="flex flex-col">
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
                                        Poliklinik
                                    </span>
                                    <span className="text-[11px] font-semibold text-[#0F766E]">
                                        {loggedInUser.poliklinik}
                                    </span>
                                </div>
                            </div>

                            {/* Tanggal Kunjungan (Default Hari Ini) */}
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#475569]">
                                    Tanggal Kunjungan
                                </span>
                                <Popover>
                                    <PopoverTrigger
                                        render={
                                            <Button
                                                variant="outline"
                                                className="h-8 w-44 justify-start border-[#DCE6E3] bg-[#F0F5F4] px-2.5 text-left text-[11px] font-medium text-[#0F172A] hover:bg-[#CCFBF1]/40"
                                            />
                                        }
                                    >
                                        <CalendarIcon className="mr-1.5 h-3.5 w-3.5 text-[#0F766E]" />
                                        {date ? format(date, 'dd MMM yyyy', { locale: idLocale }) : 'Hari ini'}
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={date}
                                            onSelect={(selected) => setDate(selected ?? new Date())}
                                        />
                                    </PopoverContent>
                                </Popover>
                            </div>
                        </div>

                        {/* Status STR & SIP */}
                        <div className="flex items-center gap-2 rounded-md border border-[#DCE6E3] bg-[#F0F5F4]/70 px-3 py-1.5">
                            <div className="flex items-center gap-1.5 text-[11px]">
                                <span className="text-[#475569]">STR:</span>
                                <Badge
                                    variant="outline"
                                    className="h-5 border-[#0F766E]/30 bg-[#CCFBF1]/60 px-1.5 text-[10px] font-semibold text-[#0F766E]"
                                >
                                    {loggedInUser.strExpired}
                                </Badge>
                            </div>
                            <div className="h-3.5 w-px bg-[#DCE6E3]" />
                            <div className="flex items-center gap-1.5 text-[11px]">
                                <span className="text-[#475569]">SIP:</span>
                                <Badge
                                    variant="outline"
                                    className="h-5 border-[#0F766E]/30 bg-[#CCFBF1]/60 px-1.5 text-[10px] font-semibold text-[#0F766E]"
                                >
                                    {loggedInUser.sipExpired}
                                </Badge>
                            </div>
                        </div>
                    </div>
                </header>
            ) : null}

            {/* Main Content */}
            <main className="min-h-0 overflow-y-auto">
                <Outlet />
            </main>
        </div>
    )
}

export default PasienLayout