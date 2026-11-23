import { format } from 'date-fns'
import {
    Activity,
    BookOpen,
    BriefcaseMedical,
    ChevronDownIcon,
    CirclePlus,
    ClipboardCheck,
    ClipboardList,
    KeyRound,
    Pill,
    Siren,
    Volume2,
    type LucideIcon,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Outlet } from 'react-router'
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
import { Label } from '~/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover'
import { cn } from '~/lib/utils'

const dokterOptions = ['dr. Ahmad Fauzi, Sp.PD', 'dr. Budi Santoso, Sp.A', 'dr. Citra Dewi, Sp.OG']
const poliklinikOptions = ['Poli Umum', 'Poli Anak', 'Poli Gigi', 'Poli Kandungan']

type ToolbarAction = {
    label: string
    icon?: LucideIcon
    iconClassName?: string
}

const toolbarRows: ToolbarAction[][] = [
    [
        { label: 'ERM', icon: BookOpen },
        { label: 'Tindakan', icon: BriefcaseMedical },
        { label: 'Vital Sign', icon: Activity },
        { label: 'BHP', icon: Pill },
        { label: 'Triage', icon: Siren, iconClassName: 'text-destructive' },
        { label: 'Rujuk BPJS' },
        { label: 'SK/SKDP Sebelumnya' },
        { label: 'Info Data Peserta BPJS' },
        { label: 'CPPT', icon: CirclePlus, iconClassName: 'text-blue-600' },
        { label: 'Panggil Antrian', icon: Volume2 },
        { label: 'PONEK', icon: KeyRound },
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

function HeaderField({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="flex w-56 flex-col gap-1.5">
            <Label className="text-xs text-muted-foreground">{label}</Label>
            {children}
        </div>
    )
}

function ToolbarButton({ label, icon: Icon, iconClassName }: ToolbarAction) {
    return (
        <Button
            type="button"
            variant="outline"
            size="sm"
            title={label}
            className="h-16 w-18 flex-col gap-0.5 rounded-md px-1 py-1 text-[10px] leading-tight whitespace-normal"
        >
            {Icon ? <Icon className={cn('size-4', iconClassName)} aria-hidden /> : null}
            <span>{label}</span>
        </Button>
    )
}

function Toolbar() {
    return (
        <footer className="border-t bg-primary/10">
            <div className="flex flex-col gap-1.5 px-2 py-1.5">
                {toolbarRows.map((row, rowIndex) => (
                    <div key={rowIndex} className="flex flex-wrap gap-1.5">
                        {row.map((action) => (
                            <ToolbarButton key={action.label} {...action} />
                        ))}
                    </div>
                ))}
            </div>
        </footer>
    )
}

function PasienLayout() {
    const [date, setDate] = useState<Date>()

    return (
        <div className="grid h-full w-full grid-rows-[auto_minmax(0,1fr)_auto]">
            <header className="border-b bg-card">
                <div className="flex flex-wrap items-end gap-3 px-4 py-3">
                    <HeaderField label="Nama Dokter">
                        <Combobox items={dokterOptions}>
                            <ComboboxInput placeholder="Pilih dokter" />
                            <ComboboxContent>
                                <ComboboxEmpty>Dokter tidak ditemukan.</ComboboxEmpty>
                                <ComboboxList>
                                    {(item) => (
                                        <ComboboxItem key={item} value={item}>
                                            {item}
                                        </ComboboxItem>
                                    )}
                                </ComboboxList>
                            </ComboboxContent>
                        </Combobox>
                    </HeaderField>

                    <HeaderField label="Poliklinik">
                        <Combobox items={poliklinikOptions}>
                            <ComboboxInput placeholder="Pilih poliklinik" />
                            <ComboboxContent>
                                <ComboboxEmpty>Poliklinik tidak ditemukan.</ComboboxEmpty>
                                <ComboboxList>
                                    {(item) => (
                                        <ComboboxItem key={item} value={item}>
                                            {item}
                                        </ComboboxItem>
                                    )}
                                </ComboboxList>
                            </ComboboxContent>
                        </Combobox>
                    </HeaderField>

                    <HeaderField label="Tanggal">
                        <Popover>
                            <PopoverTrigger
                                render={
                                    <Button
                                        variant="outline"
                                        data-empty={!date}
                                        className="w-full justify-between text-left font-normal data-[empty=true]:text-muted-foreground"
                                    >
                                        {date ? format(date, 'PPP') : <span>Pilih tanggal</span>}
                                        <ChevronDownIcon data-icon="inline-end" />
                                    </Button>
                                }
                            />
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar mode="single" selected={date} onSelect={setDate} defaultMonth={date} />
                            </PopoverContent>
                        </Popover>
                    </HeaderField>

                    <dl className="flex flex-col gap-1 pb-1.5 text-xs">
                        <div className="flex gap-2">
                            <dt className="text-muted-foreground">Tanggal berakhir STR:</dt>
                            <dd className="font-medium">{format(new Date(), 'dd MMM yyyy')}</dd>
                        </div>
                        <div className="flex gap-2">
                            <dt className="text-muted-foreground">Tanggal berakhir SIP:</dt>
                            <dd className="font-medium">{format(new Date(), 'dd MMM yyyy')}</dd>
                        </div>
                    </dl>
                </div>
            </header>

            <main className="overflow-y-scroll p-4">
                <Outlet />
            </main>

            <Toolbar />
        </div>
    )
}

export default PasienLayout
