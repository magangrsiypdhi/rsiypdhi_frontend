import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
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
        },
        {
            id: 'vs-resp',
            label: 'Respirasi (RR)',
            defaultValue: state.resp,
            placeholder: '20',
            unit: 'x/mnt',
            inputMode: 'numeric' as const,
        },
        {
            id: 'vs-suhu',
            label: 'Suhu Tubuh',
            defaultValue: state.suhu,
            placeholder: '36.5',
            unit: '°C',
            inputMode: 'decimal' as const,
        },
        {
            id: 'vs-spo2',
            label: 'Saturasi (SpO2)',
            defaultValue: state.spo2,
            placeholder: '98',
            unit: '%',
            inputMode: 'numeric' as const,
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
        },
        {
            id: 'vs-bb',
            label: 'Berat Badan',
            defaultValue: state.bb,
            placeholder: '60',
            unit: 'kg',
            inputMode: 'decimal' as const,
        },
        {
            id: 'vs-tb',
            label: 'Tinggi Badan',
            defaultValue: state.tb,
            placeholder: '165',
            unit: 'cm',
            inputMode: 'decimal' as const,
        },
        {
            id: 'vs-lk',
            label: 'Lingkar Kepala',
            defaultValue: state.lk,
            placeholder: '54',
            unit: 'cm',
            inputMode: 'decimal' as const,
        },
    ]

    return (
        <div className="p-px">
            <Card className="gap-0 py-0 shadow-none">
                <CardHeader className="px-4 py-3">
                    <CardTitle className="text-sm font-semibold">Tanda vital dan antropometri</CardTitle>
                    <p className="text-xs text-muted-foreground">
                        Catat kondisi pasien dan hasil pengukuran pada kunjungan ini.
                    </p>
                </CardHeader>

                <Separator />

                <CardContent className="space-y-5 p-4">
                    <section aria-labelledby="vital-sign-condition-heading" className="space-y-3">
                        <h3 id="vital-sign-condition-heading" className="text-xs font-semibold text-foreground">
                            Kondisi klinis
                        </h3>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="vs-ku" className="text-xs font-medium">
                                    Keadaan Umum (KU)
                                </Label>
                                <Select defaultValue={state.keadaanUmum}>
                                    <SelectTrigger id="vs-ku" className="h-9 w-full text-sm">
                                        <SelectValue placeholder="Pilih keadaan umum" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {KEADAAN_UMUM_OPTIONS.map((ku) => (
                                            <SelectItem key={ku} value={ku} className="text-sm">
                                                {ku}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <Label htmlFor="vs-kesadaran" className="text-xs font-medium">
                                    Kesadaran
                                </Label>
                                <Select defaultValue={state.kesadaran}>
                                    <SelectTrigger id="vs-kesadaran" className="h-9 w-full text-sm">
                                        <SelectValue placeholder="Pilih kesadaran" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {KESADARAN_OPTIONS.map((item) => (
                                            <SelectItem key={item.value} value={item.value} className="text-sm">
                                                {item.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex flex-col gap-1.5 lg:col-span-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="vs-sistolik" className="text-xs font-medium">
                                        Tekanan darah
                                    </Label>
                                    <span className="text-xs text-muted-foreground">mmHg</span>
                                </div>
                                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                                    <div className="space-y-1">
                                        <Input
                                            id="vs-sistolik"
                                            aria-label="Sistolik"
                                            inputMode="numeric"
                                            placeholder="120"
                                            defaultValue={sistolik}
                                            className="h-9 font-mono text-sm"
                                        />
                                        <span className="block text-[11px] text-muted-foreground">Sistolik</span>
                                    </div>
                                    <span aria-hidden="true" className="pb-5 text-muted-foreground">
                                        /
                                    </span>
                                    <div className="space-y-1">
                                        <Input
                                            id="vs-diastolik"
                                            aria-label="Diastolik"
                                            inputMode="numeric"
                                            placeholder="80"
                                            defaultValue={diastolik}
                                            className="h-9 font-mono text-sm"
                                        />
                                        <span className="block text-[11px] text-muted-foreground">Diastolik</span>
                                    </div>
                                </div>
                            </div>

                            {vitalNumericFields.map(
                                ({ id, label, defaultValue, placeholder, unit, inputMode }) => (
                                    <div key={id} className="flex flex-col gap-1.5">
                                        <Label htmlFor={id} className="text-xs font-medium">
                                            {label}
                                        </Label>
                                        <div className="flex items-center gap-2">
                                            <Input
                                                id={id}
                                                inputMode={inputMode}
                                                placeholder={placeholder}
                                                defaultValue={defaultValue}
                                                className="h-9 min-w-0 font-mono text-sm"
                                            />
                                            <span className="shrink-0 text-xs text-muted-foreground">{unit}</span>
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>
                    </section>

                    <Separator />

                    <section aria-labelledby="vital-sign-anthropometry-heading" className="space-y-3">
                        <h3
                            id="vital-sign-anthropometry-heading"
                            className="text-xs font-semibold text-foreground"
                        >
                            Antropometri dan skala nyeri
                        </h3>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {antropometriFields.map(
                                ({ id, label, defaultValue, placeholder, unit, inputMode }) => (
                                    <div key={id} className="flex flex-col gap-1.5">
                                        <Label htmlFor={id} className="text-xs font-medium">
                                            {label}
                                        </Label>
                                        <div className="flex items-center gap-2">
                                            <Input
                                                id={id}
                                                inputMode={inputMode}
                                                placeholder={placeholder}
                                                defaultValue={defaultValue}
                                                className="h-9 min-w-0 font-mono text-sm"
                                            />
                                            <span className="shrink-0 text-xs text-muted-foreground">{unit}</span>
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>
                    </section>
                </CardContent>
            </Card>
        </div>
    )
}
