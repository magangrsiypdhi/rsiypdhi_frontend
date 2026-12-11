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

            <Separator />

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="space-y-1.5">
                    <Label className="text-xs font-normal text-muted-foreground">Intervensi spiritual</Label>
                    <Select
                        value={state.intervensiSpiritual}
                        onValueChange={(v) => onUpdate('intervensiSpiritual', v ?? '')}
                    >
                        <SelectTrigger className="h-9 text-sm">
                            <SelectValue placeholder="Pilih intervensi spiritual" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Tidak Ada">Tidak Ada</SelectItem>
                            <SelectItem value="Bimbingan Doa">Bimbingan Doa</SelectItem>
                            <SelectItem value="Konseling Rohani">Konseling Rohani</SelectItem>
                            <SelectItem value="Lainnya">Lainnya</SelectItem>
                        </SelectContent>
                    </Select>
                    {state.intervensiSpiritual === 'Lainnya' && (
                        <Input
                            placeholder="Detail intervensi spiritual..."
                            value={state.ketIntSpiritual}
                            onChange={(e) => onUpdate('ketIntSpiritual', e.target.value)}
                            className="mt-1.5 h-9 text-sm"
                        />
                    )}
                </div>

                <div className="space-y-1.5">
                    <Label className="text-xs font-normal text-muted-foreground">Keterangan pulang / tindak lanjut</Label>
                    <Select value={state.ketPulang} onValueChange={(v) => onUpdate('ketPulang', v ?? '')}>
                        <SelectTrigger className="h-9 text-sm">
                            <SelectValue placeholder="Pilih tindak lanjut" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Pulang">Pulang / Sembuh</SelectItem>
                            <SelectItem value="Kontrol Ulang">Kontrol Ulang</SelectItem>
                            <SelectItem value="Rawat Inap">Rawat Inap</SelectItem>
                            <SelectItem value="Dirujuk Ke">Dirujuk Ke</SelectItem>
                            <SelectItem value="Konsul Ke">Konsul Ke</SelectItem>
                        </SelectContent>
                    </Select>
                    {(state.ketPulang === 'Dirujuk Ke' || state.ketPulang === 'Konsul Ke') && (
                        <Input
                            placeholder="Tujuan rujukan / poli konsul..."
                            value={state.ketPulangDetail}
                            onChange={(e) => onUpdate('ketPulangDetail', e.target.value)}
                            className="mt-1.5 h-9 text-sm"
                        />
                    )}
                </div>

                <div className="space-y-1.5">
                    <Label className="text-xs font-normal text-muted-foreground">Edukasi diberikan kepada</Label>
                    <Select
                        value={state.edukasiKepada}
                        onValueChange={(v) => onUpdate('edukasiKepada', v as 'pasien' | 'keluarga' | 'tidak')}
                    >
                        <SelectTrigger className="h-9 text-sm">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="pasien">Pasien Langsung</SelectItem>
                            <SelectItem value="keluarga">Keluarga / Wali</SelectItem>
                            <SelectItem value="tidak">Tidak Dapat Diedukasi</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {state.edukasiKepada === 'keluarga' && (
                    <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-normal text-muted-foreground">Nama keluarga</Label>
                            <Input
                                value={state.namaKeluarga}
                                onChange={(e) => onUpdate('namaKeluarga', e.target.value)}
                                className="h-9 text-sm"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-xs font-normal text-muted-foreground">Hubungan</Label>
                            <Input
                                placeholder="Istri / Anak / Orang Tua"
                                value={state.hubunganKeluarga}
                                onChange={(e) => onUpdate('hubunganKeluarga', e.target.value)}
                                className="h-9 text-sm"
                            />
                        </div>
                    </div>
                )}

                {state.edukasiKepada === 'tidak' && (
                    <div className="space-y-1.5">
                        <Label className="text-xs font-normal text-muted-foreground">Alasan tidak dapat diedukasi</Label>
                        <Input
                            value={state.alasanEdukasi}
                            onChange={(e) => onUpdate('alasanEdukasi', e.target.value)}
                            className="h-9 text-sm"
                        />
                    </div>
                )}
            </div>
        </div>
    )
}
