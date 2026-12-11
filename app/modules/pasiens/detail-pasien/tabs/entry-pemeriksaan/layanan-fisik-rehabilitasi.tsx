import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio-group'
import { Textarea } from '~/components/ui/textarea'
import type { PemeriksaanUIState } from '../../components/entry-pemeriksaan-leftside'

type Props = {
    state: PemeriksaanUIState
    onUpdate: <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => void
}

export default function LayananFisikRehabilitasiTab({ state, onUpdate }: Props) {
    const suspekPenyakitKerja = state.rehabSuspekPenyakitKerja === 'Ya'

    return (
        <section className="space-y-4" aria-labelledby="layanan-fisik-rehabilitasi-heading">
            <h2 id="layanan-fisik-rehabilitasi-heading" className="text-sm font-medium text-foreground">
                Layanan Fisik &amp; Rehabilitasi
            </h2>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="space-y-1.5 md:col-span-2">
                    <Label htmlFor="rehab-anjuran" className="text-xs font-normal text-muted-foreground">
                        Anjuran
                    </Label>
                    <Textarea
                        id="rehab-anjuran"
                        rows={3}
                        value={state.rehabAnjuran}
                        onChange={(event) => onUpdate('rehabAnjuran', event.target.value)}
                        className="min-h-20 resize-y text-sm"
                    />
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="rehab-frekuensi" className="text-xs font-normal text-muted-foreground">
                        Frekuensi per siklus
                    </Label>
                    <Input
                        id="rehab-frekuensi"
                        placeholder="Contoh: 2 kali seminggu selama 4 minggu"
                        value={state.rehabFrekuensi}
                        onChange={(event) => onUpdate('rehabFrekuensi', event.target.value)}
                        className="h-9 text-sm"
                    />
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="rehab-tindakan" className="text-xs font-normal text-muted-foreground">
                        Tindakan
                    </Label>
                    <Textarea
                        id="rehab-tindakan"
                        rows={3}
                        value={state.rehabTindakan}
                        onChange={(event) => onUpdate('rehabTindakan', event.target.value)}
                        className="min-h-20 resize-y text-sm"
                    />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                    <Label htmlFor="rehab-evaluasi" className="text-xs font-normal text-muted-foreground">
                        Evaluasi
                    </Label>
                    <Textarea
                        id="rehab-evaluasi"
                        rows={3}
                        value={state.rehabEvaluasi}
                        onChange={(event) => onUpdate('rehabEvaluasi', event.target.value)}
                        className="min-h-20 resize-y text-sm"
                    />
                </div>
            </div>

            <div className="space-y-2 border-t pt-4">
                <Label id="rehab-suspek-penyakit-kerja-label" className="text-sm font-medium">
                    Suspek penyakit akibat kerja
                </Label>
                <RadioGroup
                    aria-labelledby="rehab-suspek-penyakit-kerja-label"
                    value={state.rehabSuspekPenyakitKerja}
                    onValueChange={(value) => {
                        if (value !== 'Ya' && value !== 'Tidak') return
                        onUpdate('rehabSuspekPenyakitKerja', value)
                        if (value === 'Tidak') onUpdate('rehabSuspekPenyakitKerjaDetail', '')
                    }}
                    className="flex min-h-11 flex-wrap items-center gap-x-4"
                >
                    <div className="flex items-center gap-2">
                        <RadioGroupItem value="Ya" id="rehab-suspek-penyakit-kerja-ya" />
                        <Label
                            htmlFor="rehab-suspek-penyakit-kerja-ya"
                            className="min-h-11 cursor-pointer content-center text-sm font-normal"
                        >
                            Ya
                        </Label>
                    </div>
                    <div className="flex items-center gap-2">
                        <RadioGroupItem value="Tidak" id="rehab-suspek-penyakit-kerja-tidak" />
                        <Label
                            htmlFor="rehab-suspek-penyakit-kerja-tidak"
                            className="min-h-11 cursor-pointer content-center text-sm font-normal"
                        >
                            Tidak
                        </Label>
                    </div>
                </RadioGroup>

                {suspekPenyakitKerja && (
                    <div className="space-y-1.5">
                        <Label
                            htmlFor="rehab-suspek-penyakit-kerja-detail"
                            className="text-xs font-normal text-muted-foreground"
                        >
                            Uraian suspek penyakit akibat kerja
                        </Label>
                        <Input
                            id="rehab-suspek-penyakit-kerja-detail"
                            value={state.rehabSuspekPenyakitKerjaDetail}
                            onChange={(event) => onUpdate('rehabSuspekPenyakitKerjaDetail', event.target.value)}
                            className="h-9 text-sm"
                        />
                    </div>
                )}
            </div>
        </section>
    )
}