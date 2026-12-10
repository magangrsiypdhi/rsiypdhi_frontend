import { Activity, Ruler } from 'lucide-react'
import { Badge } from '~/components/ui/badge'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Separator } from '~/components/ui/separator'
import { HARDCODED_PEMERIKSAAN_STATE } from './mock-data'

const KEADAAN_UMUM_OPTIONS = ['Baik', 'Sedang', 'Lemah', 'Buruk'] as const

const KESADARAN_OPTIONS = [
    { value: 'Compos Mentis', label: 'Compos Mentis (CM)' },
    { value: 'Apatis', label: 'Apatis' },
    { value: 'Somnolen', label: 'Somnolen' },
    { value: 'Sopor', label: 'Sopor' },
    { value: 'Coma', label: 'Coma' },
] as const

export default function VitalSignTab() {
    const state = HARDCODED_PEMERIKSAAN_STATE
    const [sistolik = '', diastolik = ''] = state.tensi.split('/', 2)

    const vitalNumericFields = [
        {
            id: 'vs-nadi',
            label: 'Nadi',
            defaultValue: state.nadi,
            placeholder: '80',
            unit: 'x/mnt',
            inputMode: 'numeric' as const,
            paddingRight: 'pr-12',
        },
        {
            id: 'vs-resp',
            label: 'Respirasi (RR)',
            defaultValue: state.resp,
            placeholder: '20',
            unit: 'x/mnt',
            inputMode: 'numeric' as const,
            paddingRight: 'pr-12',
        },
        {
            id: 'vs-suhu',
            label: 'Suhu Tubuh',
            defaultValue: state.suhu,
            placeholder: '36.5',
            unit: '°C',
            inputMode: 'decimal' as const,
            paddingRight: 'pr-9',
        },
        {
            id: 'vs-spo2',
            label: 'Saturasi (SpO2)',
            defaultValue: state.spo2,
            placeholder: '98',
            unit: '%',
            inputMode: 'numeric' as const,
            paddingRight: 'pr-8',
        },
    ]

    const antropometriFields = [
        {
            id: 'vs-nyeri',
            label: 'Skala Nyeri',
            defaultValue: state.nyeri,
            placeholder: '0',
            unit: '/ 10',
            inputMode: 'numeric' as const,
            paddingRight: 'pr-10',
        },
        {
            id: 'vs-bb',
            label: 'Berat Badan',
            defaultValue: state.bb,
            placeholder: '60',
            unit: 'kg',
            inputMode: 'decimal' as const,
            paddingRight: 'pr-9',
        },
        {
            id: 'vs-tb',
            label: 'Tinggi Badan',
            defaultValue: state.tb,
            placeholder: '165',
            unit: 'cm',
            inputMode: 'decimal' as const,
            paddingRight: 'pr-9',
        },
        {
            id: 'vs-lk',
            label: 'Lingkar Kepala',
            defaultValue: state.lk,
            placeholder: '54',
            unit: 'cm',
            inputMode: 'decimal' as const,
            paddingRight: 'pr-9',
        },
    ]

    return (
        <div className="space-y-3 p-px text-xs">
            {/* CARD 1: TANDA-TANDA VITAL - 1 LAPISAN */}
            <Card className="gap-3 bg-background p-3 shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
                    <div className="flex items-center gap-2">
                        <Activity className="size-4 shrink-0 text-emerald-700" />
                        <div className="space-y-0.5">
                            <CardTitle className="text-sm font-semibold">Tanda-Tanda Vital</CardTitle>
                            <CardDescription className="text-[11px]">
                                Keadaan umum, tingkat kesadaran, tekanan darah, dan parameter vital dasar
                            </CardDescription>
                        </div>
                    </div>
                    <CardAction>
                        <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                            Vital Sign
                        </Badge>
                    </CardAction>
                </CardHeader>

                <Separator />

                <CardContent className="p-0">
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-4">
                        <div className="flex flex-col gap-1">
                            <Label htmlFor="vs-ku" className="text-xs font-medium">
                                Keadaan Umum (KU)
                            </Label>
                            <Select defaultValue={state.keadaanUmum}>
                                <SelectTrigger id="vs-ku" className="h-8 w-full text-xs">
                                    <SelectValue placeholder="Pilih keadaan umum" />
                                </SelectTrigger>
                                <SelectContent>
                                    {KEADAAN_UMUM_OPTIONS.map((ku) => (
                                        <SelectItem key={ku} value={ku} className="text-xs">
                                            {ku}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex flex-col gap-1">
                            <Label htmlFor="vs-kesadaran" className="text-xs font-medium">
                                Kesadaran
                            </Label>
                            <Select defaultValue={state.kesadaran}>
                                <SelectTrigger id="vs-kesadaran" className="h-8 w-full text-xs">
                                    <SelectValue placeholder="Pilih kesadaran" />
                                </SelectTrigger>
                                <SelectContent>
                                    {KESADARAN_OPTIONS.map((item) => (
                                        <SelectItem key={item.value} value={item.value} className="text-xs">
                                            {item.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex flex-col gap-1 sm:col-span-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="vs-sistolik" className="text-xs font-medium">
                                    Tekanan Darah
                                </Label>
                                <span className="font-mono text-[11px] text-muted-foreground">mmHg</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="relative flex-1">
                                    <Input
                                        id="vs-sistolik"
                                        aria-label="Sistolik"
                                        inputMode="numeric"
                                        placeholder="120"
                                        defaultValue={sistolik}
                                        className="h-8 pr-12 font-mono text-xs"
                                    />
                                    <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[10px] text-muted-foreground">
                                        Sistolik
                                    </span>
                                </div>
                                <span className="font-semibold text-muted-foreground">/</span>
                                <div className="relative flex-1">
                                    <Input
                                        id="vs-diastolik"
                                        aria-label="Diastolik"
                                        inputMode="numeric"
                                        placeholder="80"
                                        defaultValue={diastolik}
                                        className="h-8 pr-14 font-mono text-xs"
                                    />
                                    <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[10px] text-muted-foreground">
                                        Diastolik
                                    </span>
                                </div>
                            </div>
                        </div>

                        {vitalNumericFields.map(
                            ({ id, label, defaultValue, placeholder, unit, inputMode, paddingRight }) => (
                                <div key={id} className="flex flex-col gap-1">
                                    <Label htmlFor={id} className="text-xs font-medium">
                                        {label}
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id={id}
                                            inputMode={inputMode}
                                            placeholder={placeholder}
                                            defaultValue={defaultValue}
                                            className={`h-8 font-mono text-xs ${paddingRight}`}
                                        />
                                        <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] text-muted-foreground">
                                            {unit}
                                        </span>
                                    </div>
                                </div>
                            ),
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* CARD 2: ANTROPOMETRI & SKALA NYERI - 1 LAPISAN */}
            <Card className="gap-3 bg-background p-3 shadow-none">
                <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 p-0">
                    <div className="flex items-center gap-2">
                        <Ruler className="size-4 shrink-0 text-emerald-700" />
                        <div className="space-y-0.5">
                            <CardTitle className="text-sm font-semibold">Antropometri &amp; Skala Nyeri</CardTitle>
                            <CardDescription className="text-[11px]">
                                Pengukuran fisik tubuh dan evaluasi intensitas nyeri pasien
                            </CardDescription>
                        </div>
                    </div>
                    <CardAction>
                        <Badge variant="outline" className="font-mono text-[11px] text-emerald-700">
                            Antropometri
                        </Badge>
                    </CardAction>
                </CardHeader>

                <Separator />

                <CardContent className="p-0">
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                        {antropometriFields.map(
                            ({ id, label, defaultValue, placeholder, unit, inputMode, paddingRight }) => (
                                <div key={id} className="flex flex-col gap-1">
                                    <Label htmlFor={id} className="text-xs font-medium">
                                        {label}
                                    </Label>
                                    <div className="relative">
                                        <Input
                                            id={id}
                                            inputMode={inputMode}
                                            placeholder={placeholder}
                                            defaultValue={defaultValue}
                                            className={`h-8 font-mono text-xs ${paddingRight}`}
                                        />
                                        <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] text-muted-foreground">
                                            {unit}
                                        </span>
                                    </div>
                                </div>
                            ),
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
