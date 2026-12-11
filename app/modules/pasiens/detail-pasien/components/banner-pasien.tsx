import {
    AlertCircle,
    Briefcase,
    Building2,
    CalendarClock,
    CalendarDays,
    ClipboardList,
    FileCheck2,
    FileText,
    ShieldCheck,
    Stethoscope,
    User,
    Users,
} from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '~/components/ui/avatar'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { ButtonGroup, ButtonGroupText } from '~/components/ui/button-group'
import { Card, CardContent } from '~/components/ui/card'
import { Field, FieldContent, FieldGroup, FieldLabel } from '~/components/ui/field'

// tambah keterangan pasien -> kartu bpjs, status pasien, no SEP

const patient = {
    name: 'Yanto Saputra, NN',
    rmNumber: '135157',
    avatarUrl: '',
    religion: 'Islam',
    weightKg: 57.5,
    heightCm: 165.9,
    insurance: 'BPJS',
    occupation: 'Web Developer',
    birthDate: '13 Des 2003',
    gender: 'Laki-laki',
    allergies: ['Kacang'],
}

const visit = {
    type: 'Rawat Jalan',
    category: 'Umum',
    unit: 'Poliklinik',
    transactionNo: 'TRX-261201-004',
    noSep: '0179R0081226V003711',
    date: '1 Des 2026',
    doctor: 'dr. Andi Wijaya, Sp.PD',
}

function InfoField({
    icon: Icon,
    label,
    children,
}: {
    icon: React.ComponentType<{ className?: string }>
    label: string
    children: React.ReactNode
}) {
    return (
        <Field orientation="horizontal" className="gap-1.5 whitespace-nowrap">
            <FieldLabel className="flex-none! items-center gap-1 text-xs font-normal text-muted-foreground">
                <Icon className="size-3.5 shrink-0" />
                <span>{label}:</span>
            </FieldLabel>
            <FieldContent className="flex-none flex-row items-center gap-1 text-xs font-medium">
                {children}
            </FieldContent>
        </Field>
    )
}

function SummaryField({ label, value }: { label: string; value: string }) {
    return (
        <Field orientation="horizontal" className="justify-between gap-3 whitespace-nowrap">
            <FieldLabel className="flex-none! text-xs font-normal text-muted-foreground">{label}</FieldLabel>
            <FieldContent className="flex-none text-xs font-medium">{value}</FieldContent>
        </Field>
    )
}

export function PatientBanner() {
    const initials = patient.name
        .split(' ')
        .slice(0, 2)
        .map((n) => n[0])
        .join('')

    return (
        <Card className="gap-0 py-2 shadow-none">
            <CardContent className="flex flex-col justify-between px-3 lg:flex-row lg:items-center">
                {/* Avatar + BB/TB */}
                <div className="flex shrink-0 flex-col items-center gap-1">
                    <div className="relative">
                        <Avatar className="size-12">
                            <AvatarImage src={patient.avatarUrl} alt={patient.name} />
                            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                        </Avatar>
                        <Badge className="absolute -bottom-1.5 left-1/2 h-4 -translate-x-1/2 px-1.5 text-[10px] text-white hover">
                            {patient.religion}
                        </Badge>
                    </div>
                    <ButtonGroup className="mt-1">
                        <ButtonGroupText className="h-5 px-1.5 text-[10px]">{patient.weightKg}kg</ButtonGroupText>
                        <ButtonGroupText className="h-5 px-1.5 text-[10px]">{patient.heightCm}cm</ButtonGroupText>
                    </ButtonGroup>
                </div>

                {/* Identitas */}
                <div className="flex min-w-0 flex-[1.5] flex-col gap-1.5 xl:max-w-180">
                    {/* Baris 1: Nama, RM, Status, Alergi & Aksi */}
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-semibold">
                            {patient.name}{' '}
                            <span className="font-mono font-normal text-muted-foreground">({patient.rmNumber})</span>
                        </h2>

                        <Badge
                            variant="outline"
                            className="h-5 border-emerald-200 bg-emerald-50 px-1.5 text-[10px] font-medium text-emerald-700"
                        >
                            Aktif
                        </Badge>

                        {patient.allergies.length > 0 && (
                            <Badge variant="destructive" className="h-5 px-1.5 text-[10px]">
                                Alergi: {patient.allergies.join(', ')}
                            </Badge>
                        )}

                        {/* <ButtonGroup>
                            <Button size="xs" className="h-6 px-2 text-xs text-white hover:bg-emerald-600">
                                <FileText className="size-3" />
                                Detail SEP
                            </Button>
                            <Button size="xs" variant="outline" className="h-6 px-2 text-xs">
                                <ClipboardList className="size-3" />
                                Detail REM
                            </Button>
                        </ButtonGroup> */}
                    </div>

                    {/* Baris 2: Demografi (Langsung nilai dengan pemisah dot) */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">{patient.gender}</span>
                        <span>•</span>
                        <span>{patient.birthDate}</span>
                        <span>•</span>
                        <span>{patient.occupation}</span>
                    </div>

                    {/* Baris 3: Data Penjamin / BPJS & SEP (Langsung nilai) */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                        <span className="font-semibold text-foreground">{patient.insurance}: </span>
                        <span className="font-mono font-medium text-foreground">0001260979209</span>

                        <span className="font-semibold text-foreground">SEP: </span>
                        <span className="font-mono font-medium text-foreground">{visit.noSep}</span>
                    </div>
                </div>

                {/* Kunjungan + Jadwal Operasi */}
                <div className="flex shrink-0 flex-col gap-1.5">
                    <div className="flex gap-1">
                        <Badge
                            variant="outline"
                            className="h-5 border-sky-200 bg-sky-50 px-1.5 text-[10px] text-sky-700"
                        >
                            <Stethoscope className="size-3" />
                            {visit.type}
                        </Badge>
                        <Badge
                            variant="outline"
                            className="h-5 border-emerald-200 bg-emerald-50 px-1.5 text-[10px] text-emerald-700"
                        >
                            <ShieldCheck className="size-3" />
                            {visit.category}
                        </Badge>
                        <Badge
                            variant="outline"
                            className="h-5 border-orange-200 bg-orange-50 px-1.5 text-[10px] text-orange-700"
                        >
                            <Building2 className="size-3" />
                            {visit.unit}
                        </Badge>
                    </div>
                    <Button size="xs" className="h-6 w-full text-xs text-white hover:bg-emerald-600">
                        <CalendarClock className="size-3" />
                        Jadwal Operasi
                    </Button>
                </div>

                {/* Ringkasan transaksi */}
                <div className="shrink-0 rounded-md border bg-background/60 px-2.5 py-1.5 lg:w-60">
                    <FieldGroup className="gap-0.5">
                        <SummaryField label="Trx Aktif / Lihat" value={visit.transactionNo} />
                        <SummaryField label="Tanggal" value={visit.date} />
                        <SummaryField label="Dokter" value={visit.doctor} />
                    </FieldGroup>
                </div>
            </CardContent>
        </Card>
    )
}
