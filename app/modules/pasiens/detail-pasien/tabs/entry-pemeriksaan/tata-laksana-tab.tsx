import { useState } from 'react'
import { Checkbox } from '~/components/ui/checkbox'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Separator } from '~/components/ui/separator'
import { Textarea } from '~/components/ui/textarea'
import { HARDCODED_PEMERIKSAAN_STATE } from './mock-data'
import type { PemeriksaanUIState } from './types'

export default function TataLaksanaTab() {
    const [state, setState] = useState<PemeriksaanUIState>(HARDCODED_PEMERIKSAAN_STATE)
    const isPoliRehab = ['PO10', 'PO17', 'PO23', 'PO19'].includes(state.poliId)

    const onUpdate = <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => {
        setState((prev) => ({ ...prev, [key]: value }))
    }

    return (
        <div className="space-y-5">
            {isPoliRehab && (
                <section className="space-y-3 border-b pb-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h3 className="text-sm font-medium text-foreground">Program rehabilitasi medik (KFR)</h3>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <label className="flex items-center gap-2 text-sm">
                                <Checkbox
                                    checked={state.terapiFT}
                                    onCheckedChange={(v) => onUpdate('terapiFT', Boolean(v))}
                                />
                                Fisioterapi (FT)
                            </label>
                            <label className="flex items-center gap-2 text-sm">
                                <Checkbox
                                    checked={state.terapiOT}
                                    onCheckedChange={(v) => onUpdate('terapiOT', Boolean(v))}
                                />
                                Okupasi (OT)
                            </label>
                            <label className="flex items-center gap-2 text-sm">
                                <Checkbox
                                    checked={state.terapiTW}
                                    onCheckedChange={(v) => onUpdate('terapiTW', Boolean(v))}
                                />
                                Terapi Wicara (TW)
                            </label>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-normal text-muted-foreground">Anjuran program</Label>
                            <Input
                                value={state.rehabAnjuran}
                                onChange={(e) => onUpdate('rehabAnjuran', e.target.value)}
                                className="h-9 text-sm"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs font-normal text-muted-foreground">Frekuensi tindakan / siklus</Label>
                            <Input
                                placeholder="Contoh: 2x seminggu selama 4 minggu"
                                value={state.rehabFrekuensi}
                                onChange={(e) => onUpdate('rehabFrekuensi', e.target.value)}
                                className="h-9 text-sm"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs font-normal text-muted-foreground">Tindakan rehabilitasi</Label>
                            <Input
                                value={state.rehabTindakan}
                                onChange={(e) => onUpdate('rehabTindakan', e.target.value)}
                                className="h-9 text-sm"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs font-normal text-muted-foreground">Evaluasi</Label>
                            <Input
                                value={state.rehabEvaluasi}
                                onChange={(e) => onUpdate('rehabEvaluasi', e.target.value)}
                                className="h-9 text-sm"
                            />
                        </div>
                    </div>
                </section>
            )}

            <div className="space-y-3">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="space-y-1.5">
                        <Label className="text-xs font-normal text-muted-foreground">Preventif</Label>
                        <Textarea
                            rows={2}
                            placeholder="Edukasi pencegahan..."
                            value={state.preventif}
                            onChange={(e) => onUpdate('preventif', e.target.value)}
                            className="min-h-20 resize-y text-sm"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label className="text-xs font-normal text-muted-foreground">Promotif</Label>
                        <Textarea
                            rows={2}
                            placeholder="Peningkatan kesehatan & gaya hidup..."
                            value={state.promotif}
                            onChange={(e) => onUpdate('promotif', e.target.value)}
                            className="min-h-20 resize-y text-sm"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label className="text-xs font-normal text-muted-foreground">Rehabilitatif</Label>
                        <Textarea
                            rows={2}
                            placeholder="Pemulihan fungsi..."
                            value={state.rehabilitatif}
                            onChange={(e) => onUpdate('rehabilitatif', e.target.value)}
                            className="min-h-20 resize-y text-sm"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <Label className="text-xs font-normal text-muted-foreground">Kuratif tambahan (non-resep)</Label>
                        <Textarea
                            rows={2}
                            placeholder="Terapi non-farmakologis tambahan..."
                            value={state.kuratifTambahan}
                            onChange={(e) => onUpdate('kuratifTambahan', e.target.value)}
                            className="min-h-20 resize-y text-sm"
                        />
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                        <Label className="text-xs font-normal text-muted-foreground">Rencana pemeriksaan penunjang</Label>
                        <Input
                            placeholder="Catatan rencana lab / radiologi / kontrol..."
                            value={state.rencanaPenunjang}
                            onChange={(e) => onUpdate('rencanaPenunjang', e.target.value)}
                            className="h-9 text-sm"
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
