import { Activity, Baby, HeartPulse, Save, Stethoscope, UserCheck } from 'lucide-react'
import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'
import { Button } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Label } from '~/components/ui/label'
import { Separator } from '~/components/ui/separator'
import { Textarea } from '~/components/ui/textarea'
import { cn } from '~/lib/utils'
import type { AsesmenLanjutanState, RisikoJatuhState } from './types'

type AsesmenLanjutanSectionProps = {
    noRm: string
    risikoJatuh: RisikoJatuhState
    setRisikoJatuh: Dispatch<SetStateAction<RisikoJatuhState>>
    registerGetter: (getter: () => AsesmenLanjutanState) => void
    onSimpan: () => void
}

export function AsesmenLanjutanSection({
    noRm,
    risikoJatuh,
    setRisikoJatuh,
    registerGetter,
    onSimpan,
}: AsesmenLanjutanSectionProps) {
    const [asesmenLanjutan, setAsesmenLanjutan] = useState<AsesmenLanjutanState>({
        subAsesmenAktif: null,
    })

    useEffect(() => {
        registerGetter(() => asesmenLanjutan)
    }, [asesmenLanjutan, registerGetter])

    useEffect(() => {
        let active = true
        async function fetchAsesmenLanjutan() {
            // TODO: Tarik data asesmen lanjutan dari database berdasarkan noRm
            // const res = await api.getAsesmenLanjutan(noRm)
            // if (active && res) setAsesmenLanjutan(res)
        }
        fetchAsesmenLanjutan()
        return () => {
            active = false
        }
    }, [noRm])

    return (
        <Card className="gap-0 py-0 shadow-none">
            <CardContent className="space-y-5 p-4 sm:p-5">
                <div className="space-y-2">
                    <h3 className="text-sm font-medium text-foreground">Formulir sub-asesmen spesialis</h3>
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
                                    size="sm"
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
                                        'h-9 justify-center gap-2 px-2.5 text-sm font-normal',
                                        active && 'border-teal-700 bg-teal-50 text-teal-900',
                                    )}
                                >
                                    <Icon
                                        className={cn(
                                            'size-4 shrink-0',
                                            active ? 'text-teal-800' : 'text-muted-foreground',
                                        )}
                                    />
                                    <span className="truncate">{label}</span>
                                </Button>
                            )
                        })}
                    </div>
                </div>

                <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <Label htmlFor="langkah-pencegahan" className="text-sm font-medium">
                            Langkah pencegahan risiko jatuh
                        </Label>
                        <span className="text-xs text-muted-foreground">
                            Terisi otomatis saat risiko dipilih
                        </span>
                    </div>
                    <Textarea
                        id="langkah-pencegahan"
                        value={risikoJatuh.langkahPencegahan}
                        onChange={(e) => setRisikoJatuh((prev) => ({ ...prev, langkahPencegahan: e.target.value }))}
                        placeholder="Terisi saat risiko jatuh dipilih, atau tulis langkah pencegahan"
                        className="min-h-24 resize-y text-sm placeholder:text-muted-foreground/60"
                    />
                </div>

                <Separator />

                <div className="flex flex-col gap-3 px-0.5 py-0.5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                        Pastikan keluhan utama, riwayat penyakit sekarang, dan skrining risiko telah terisi sebelum
                        menyimpan.
                    </p>
                    <div className="flex w-full flex-col-reverse gap-2 sm:w-auto sm:flex-row sm:items-center">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-9 w-full px-3 text-sm sm:w-auto"
                        >
                            Batal / Tutup
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            onClick={onSimpan}
                            className="h-9 w-full gap-2 bg-teal-700 px-3 text-sm text-white hover:bg-teal-800 sm:w-auto"
                        >
                            <Save className="size-4" />
                            Simpan asesmen
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}