import { Activity, Baby, HeartPulse, Save, Stethoscope, UserCheck } from 'lucide-react'
import type { Dispatch, SetStateAction } from 'react'
import { Button } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Label } from '~/components/ui/label'
import { Separator } from '~/components/ui/separator'
import { Textarea } from '~/components/ui/textarea'
import { cn } from '~/lib/utils'
import type { AsesmenLanjutanState, RisikoJatuhState } from './types'

type AsesmenLanjutanSectionProps = {
    asesmenLanjutan: AsesmenLanjutanState
    setAsesmenLanjutan: Dispatch<SetStateAction<AsesmenLanjutanState>>
    risikoJatuh: RisikoJatuhState
    setRisikoJatuh: Dispatch<SetStateAction<RisikoJatuhState>>
    onSimpan: () => void
}

export function AsesmenLanjutanSection({
    asesmenLanjutan,
    setAsesmenLanjutan,
    risikoJatuh,
    setRisikoJatuh,
    onSimpan,
}: AsesmenLanjutanSectionProps) {
    return (
        <Card className="gap-0 py-0 shadow-none">
            <CardContent className="space-y-3.5 p-3 sm:space-y-4 sm:p-4">
                <div className="space-y-2">
                    <span className="block text-xs font-semibold text-foreground sm:text-[13px]">
                        Akses Formulir Sub-Asesmen Spesialis
                    </span>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                        {(
                            [
                                ['Kebidanan', Stethoscope],
                                ['Neonatus', Baby],
                                ['Geriatri', UserCheck],
                                ['UGD', Activity],
                                ['Primary Survey', HeartPulse],
                            ] as const
                        ).map(([label, Icon]) => {
                            const active = asesmenLanjutan.subAsesmenAktif === label
                            return (
                                <Button
                                    key={label}
                                    type="button"
                                    variant="outline"
                                    size="xs"
                                    onClick={() =>
                                        setAsesmenLanjutan((prev) => ({
                                            ...prev,
                                            subAsesmenAktif:
                                                prev.subAsesmenAktif === label
                                                    ? null
                                                    : (label as AsesmenLanjutanState['subAsesmenAktif']),
                                        }))
                                    }
                                    className={cn(
                                        'h-9 justify-center gap-1.5 px-2.5 text-xs font-medium sm:h-8',
                                        active && 'border-emerald-600 font-semibold text-emerald-700',
                                    )}
                                >
                                    <Icon className="size-3.5 shrink-0 text-emerald-700" />
                                    <span className="truncate">{label}</span>
                                </Button>
                            )
                        })}
                    </div>
                </div>

                <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <Label htmlFor="langkah-pencegahan" className="text-xs font-semibold sm:text-[13px]">
                            Langkah Pencegahan Risiko Jatuh
                        </Label>
                        <span className="text-[11px] text-muted-foreground sm:text-xs">
                            Terisi otomatis saat risiko dipilih
                        </span>
                    </div>
                    <Textarea
                        id="langkah-pencegahan"
                        value={risikoJatuh.langkahPencegahan}
                        onChange={(e) => setRisikoJatuh((prev) => ({ ...prev, langkahPencegahan: e.target.value }))}
                        placeholder="Otomatis terisi saat risiko jatuh dipilih atau tulis manual langkah pencegahan..."
                        className="min-h-16 text-xs placeholder:text-muted-foreground/60 sm:min-h-20 sm:text-sm"
                    />
                </div>

                <Separator />

                <div className="flex flex-col gap-3 px-0.5 py-0.5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
                        Pastikan keluhan utama, riwayat penyakit sekarang, dan skrining risiko telah terisi sebelum
                        menyimpan.
                    </p>
                    <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row sm:items-center">
                        <Button
                            type="button"
                            variant="outline"
                            size="xs"
                            className="h-8 w-full bg-red-500 px-3 text-xs font-medium text-white sm:w-auto"
                        >
                            Batal / Tutup
                        </Button>
                        <Button
                            type="button"
                            size="xs"
                            onClick={onSimpan}
                            className="h-8 w-full gap-1.5 bg-emerald-700 px-3 text-xs font-medium text-white hover:bg-emerald-800 sm:w-auto"
                        >
                            <Save className="size-3.5" />
                            Simpan Asesmen
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}