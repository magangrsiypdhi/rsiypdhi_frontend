import { format } from 'date-fns'
import {
    Activity,
    BellRing,
    BookOpen,
    BriefcaseMedical,
    CalendarIcon,
    CirclePlus,
    ClipboardCheck,
    ClipboardList,
    Pill,
    Volume2,
    Wrench,
    type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Outlet, useLocation, useSearchParams } from 'react-router'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Calendar } from '~/components/ui/calendar'
import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
} from '~/components/ui/combobox'
import { Field, FieldLabel } from '~/components/ui/field'
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover'
import { cn } from '~/lib/utils'

const doctors = [
    { label: 'dr. Ahmad Fauzi, Sp.PD', value: 'DOK001' },
    { label: 'dr. Budi Santoso, Sp.A', value: 'DOK002' },
    { label: 'dr. Citra Maharani, Sp.OG', value: 'DOK003' },
    { label: 'dr. Dimas Pratama, Sp.B', value: 'DOK004' },
    { label: 'dr. Eka Wulandari, Sp.M', value: 'DOK005' },
    { label: 'dr. Fajar Nugroho, Sp.JP', value: 'DOK006' },
    { label: 'dr. Hendra Wijaya, Sp.S', value: 'DOK007' },
    { label: 'dr. Intan Permata, Sp.THT-KL', value: 'DOK008' },
    { label: 'dr. Kartika Sari, Sp.DV', value: 'DOK009' },
    { label: 'dr. Lukman Hakim, Sp.Rad', value: 'DOK010' },
]

const policlinics = [
    { label: 'Poliklinik Umum', value: 'POL001' },
    { label: 'Poliklinik Penyakit Dalam', value: 'POL002' },
    { label: 'Poliklinik Anak', value: 'POL003' },
    { label: 'Poliklinik Kebidanan dan Kandungan', value: 'POL004' },
    { label: 'Poliklinik Bedah', value: 'POL005' },
    { label: 'Poliklinik Mata', value: 'POL006' },
    { label: 'Poliklinik Jantung', value: 'POL007' },
    { label: 'Poliklinik Saraf', value: 'POL008' },
    { label: 'Poliklinik THT-KL', value: 'POL009' },
    { label: 'Poliklinik Kulit dan Kelamin', value: 'POL010' },
    { label: 'Poliklinik Gigi dan Mulut', value: 'POL011' },
    { label: 'Poliklinik Orthopedi', value: 'POL012' },
    { label: 'Poliklinik Paru', value: 'POL013' },
    { label: 'Poliklinik Urologi', value: 'POL014' },
    { label: 'Poliklinik Rehabilitasi Medik', value: 'POL015' },
]

const buttonLists: {
    label: string
    icon?: LucideIcon
    iconClassName?: string
}[][] = [
    [
        { label: 'ERM', icon: BookOpen },
        { label: 'Tindakan', icon: BriefcaseMedical },
        { label: 'Vital Sign', icon: Activity },
        { label: 'BHP', icon: Pill },
        { label: 'Triage', icon: BellRing, iconClassName: 'text-destructive' },
        { label: 'Rujuk BPJS' },
        { label: 'SK/SKDP Sebelumnya' },
        { label: 'Info Data Peserta BPJS' },
        { label: 'CPPT', icon: CirclePlus, iconClassName: 'text-blue-500' },
        { label: 'Panggil Antrian', icon: Volume2 },
        { label: 'PONEK', icon: Wrench },
        { label: 'ODC', icon: BookOpen },
        { label: 'Inden OP' },
    ],
    [
        { label: 'Ass Awal', icon: ClipboardList },
        { label: 'Cetak Assemen' },
        { label: 'Lihat PRMRJ' },
        { label: 'Jadwal OP' },
        { label: 'Konsultasi', icon: ClipboardCheck },
    ],
]

function PasienLayout() {
    const [date, setDate] = useState<Date>()
    const [searchParams, setSearchParams] = useSearchParams()
    const get_lyt = searchParams.get('lyt')

    return (
        <div className="grid w-full h-full grid-rows-[auto_minmax(0,1fr)_auto]">
            {/* Header */}
            {get_lyt === 'true' ? (
                <header className="w-full p-4 border-b">
                    <div className="flex justify-between items-end">
                        <div className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-[repeat(3,minmax(0,16rem))_auto] items-end">
                            {/* Nama Dokter */}
                            <Field>
                                <FieldLabel className="-mb-2">Nama Dokter</FieldLabel>
                                <Combobox items={doctors}>
                                    <ComboboxInput placeholder="Pilih dokter..." />
                                    <ComboboxContent>
                                        <ComboboxEmpty>Dokter tidak ditemukan.</ComboboxEmpty>
                                        <ComboboxList>
                                            {(item) => (
                                                <ComboboxItem key={item.value} value={item.label}>
                                                    {item.label}
                                                </ComboboxItem>
                                            )}
                                        </ComboboxList>
                                    </ComboboxContent>
                                </Combobox>
                            </Field>

                            {/* Poliklinik */}
                            <Field>
                                <FieldLabel className="-mb-2">Poliklinik</FieldLabel>
                                <Combobox items={policlinics}>
                                    <ComboboxInput placeholder="Pilih poliklinik..." />
                                    <ComboboxContent>
                                        <ComboboxEmpty>Poliklinik tidak ditemukan.</ComboboxEmpty>
                                        <ComboboxList>
                                            {(item) => (
                                                <ComboboxItem key={item.value} value={item.label}>
                                                    {item.label}
                                                </ComboboxItem>
                                            )}
                                        </ComboboxList>
                                    </ComboboxContent>
                                </Combobox>
                            </Field>

                            {/* Tanggal */}
                            <Field>
                                <FieldLabel className="-mb-2">Tanggal</FieldLabel>
                                <Popover>
                                    <PopoverTrigger
                                        render={
                                            <Button
                                                variant="outline"
                                                data-empty={!date}
                                                className="justify-start text-left font-normal data-[empty=true]:text-muted-foreground"
                                            />
                                        }
                                    >
                                        <CalendarIcon />
                                        {date ? format(date, 'PPP') : <span>Pilih tanggal</span>}
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0">
                                        <Calendar mode="single" selected={date} onSelect={setDate} />
                                    </PopoverContent>
                                </Popover>
                            </Field>
                        </div>

                        <div className="flex flex-col justify-center items-end gap-1 text-xs">
                            <p className="flex items-center gap-2">
                                <span>Tanggal berakhir STR:</span>
                                <Badge variant="outline">23 Nov 2026</Badge>
                            </p>
                            <p className="flex items-center gap-2">
                                <span>Tanggal berakhir SIP:</span>
                                <Badge variant="outline">23 Nov 2026</Badge>
                            </p>
                        </div>
                    </div>
                </header>
            ) : null}

            {/* Main */}
            <main className="overflow-y-auto">
                <Outlet />
            </main>

            {/* Footer */}
            {get_lyt === 'true' ? (
                <footer className="border-t bg-primary/5">
                    <div className="grid grid-cols-12 gap-2 p-4">
                        {buttonLists.flat().map(({ label, icon: Icon, iconClassName }) => (
                            <Button
                                key={label}
                                type="button"
                                variant="outline"
                                size="sm"
                                title={label}
                                className="h-15 w-full flex-col gap-1 rounded-lg px-1 py-1 text-xs leading-tight whitespace-normal"
                            >
                                {Icon ? <Icon className={cn('size-5', iconClassName)} aria-hidden /> : null}
                                <span>{label}</span>
                            </Button>
                        ))}
                    </div>
                </footer>
            ) : null}
        </div>
    )
}

export default PasienLayout
