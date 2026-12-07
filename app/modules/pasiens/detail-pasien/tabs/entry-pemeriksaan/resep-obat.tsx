import { Copy, FileSpreadsheet, Layers, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { Textarea } from '~/components/ui/textarea'
import { HARDCODED_PEMERIKSAAN_STATE } from './mock-data'
import type { PemeriksaanUIState } from './types'

export default function ResepObatTab() {
    const [state, setState] = useState<PemeriksaanUIState>(HARDCODED_PEMERIKSAAN_STATE)
    const [inputNamaObat, setInputNamaObat] = useState('')
    const [inputJumlahObat, setInputJumlahObat] = useState('10')
    const [inputAturanPakai, setInputAturanPakai] = useState('3x1')
    const [inputCatatanObat, setInputCatatanObat] = useState('Sesudah makan')
    const [modeRacikan, setModeRacikan] = useState(false)
    const [inputDetailRacikan, setInputDetailRacikan] = useState('')

    const onUpdate = <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => {
        setState((prev) => ({ ...prev, [key]: value }))
    }

    const handleTambahResep = () => {
        if (!inputNamaObat.trim()) return
        onUpdate('resepList', [
            ...state.resepList,
            {
                id: crypto.randomUUID(),
                kodeObat: modeRacikan ? `RCK-${state.resepList.length + 1}` : `OBT-${state.resepList.length + 1}`,
                namaObat: inputNamaObat.trim(),
                jumlah: inputJumlahObat.trim() || '1',
                aturanPakai: inputAturanPakai.trim() || '3x1',
                catatan: inputCatatanObat.trim(),
                isRacikan: modeRacikan,
                detailRacikan: modeRacikan ? inputDetailRacikan.trim() : undefined,
            },
        ])
        setInputNamaObat('')
        setInputCatatanObat('Sesudah makan')
        setInputDetailRacikan('')
        setModeRacikan(false)
    }

    const previewResepText = state.resepList
        .map((item) =>
            item.isRacikan
                ? `R_ ${item.namaObat} (${item.detailRacikan || 'Racikan'}), Jumlah: ${item.jumlah}\n   ${item.aturanPakai} ${item.catatan ? `(${item.catatan})` : ''}`
                : `R/ ${item.namaObat}, Jumlah: ${item.jumlah}\n   ${item.aturanPakai} ${item.catatan ? `(${item.catatan})` : ''}`,
        )
        .join('\n-----------------------------------\n')

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                    <Button
                        type="button"
                        variant={modeRacikan ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setModeRacikan((prev) => !prev)}
                        className="h-7 gap-1.5 text-xs"
                    >
                        <Layers className="size-3.5" />
                        {modeRacikan ? 'Mode: Obat Racikan' : '+ Obat Racikan'}
                    </Button>
                    <Button type="button" variant="outline" size="sm" className="h-7 gap-1.5 text-xs">
                        <Copy className="size-3.5" />
                        Copy Resep Riwayat
                    </Button>
                    <Button type="button" variant="outline" size="sm" className="h-7 gap-1.5 text-xs">
                        <FileSpreadsheet className="size-3.5" />
                        Template Resep
                    </Button>
                </div>

                <div className="flex items-center gap-2">
                    <Checkbox
                        id="resep-iter"
                        checked={state.isIter}
                        onCheckedChange={(v) => onUpdate('isIter', Boolean(v))}
                    />
                    <Label htmlFor="resep-iter" className="text-xs">
                        Resep Iter
                    </Label>
                    {state.isIter && (
                        <Input
                            type="date"
                            value={state.tglIter}
                            onChange={(e) => onUpdate('tglIter', e.target.value)}
                            className="h-7 w-36 text-xs"
                        />
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-2 rounded-lg border bg-muted/20 p-3 md:grid-cols-12">
                <div className="space-y-1 md:col-span-4">
                    <Label className="text-xs">{modeRacikan ? 'Nama Racikan / Pulveres' : 'Nama Obat'}</Label>
                    <Input
                        placeholder={modeRacikan ? 'Contoh: Racikan Batuk Pilek' : 'Ketik nama obat...'}
                        value={inputNamaObat}
                        onChange={(e) => setInputNamaObat(e.target.value)}
                        className="h-8 bg-background text-xs"
                    />
                </div>
                <div className="space-y-1 md:col-span-2">
                    <Label className="text-xs">Jumlah</Label>
                    <Input
                        placeholder="10"
                        value={inputJumlahObat}
                        onChange={(e) => setInputJumlahObat(e.target.value)}
                        className="h-8 bg-background font-mono text-xs"
                    />
                </div>
                <div className="space-y-1 md:col-span-2">
                    <Label className="text-xs">Aturan Pakai</Label>
                    <Select value={inputAturanPakai} onValueChange={(value) => setInputAturanPakai(value ?? '')}>
                        <SelectTrigger className="h-8 bg-background text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="1x1">1x1</SelectItem>
                            <SelectItem value="2x1">2x1</SelectItem>
                            <SelectItem value="3x1">3x1</SelectItem>
                            <SelectItem value="1x2">1x2</SelectItem>
                            <SelectItem value="2x2">2x2</SelectItem>
                            <SelectItem value="3x2">3x2</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-1 md:col-span-2">
                    <Label className="text-xs">Catatan / Signa</Label>
                    <Input
                        placeholder="Sesudah makan"
                        value={inputCatatanObat}
                        onChange={(e) => setInputCatatanObat(e.target.value)}
                        className="h-8 bg-background text-xs"
                    />
                </div>
                <div className="flex items-end md:col-span-2">
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleTambahResep}
                        className="h-8 w-full gap-1 bg-teal-600 text-xs text-white hover:bg-teal-700"
                    >
                        <Plus className="size-3.5" />
                        Obat
                    </Button>
                </div>

                {modeRacikan && (
                    <div className="space-y-1 md:col-span-12">
                        <Label className="text-xs">Komposisi Obat Racikan & Dosis</Label>
                        <Input
                            placeholder="Contoh: Paracetamol 250mg, CTM 2mg, Ambroxol 15mg mf pulv dtd No. X"
                            value={inputDetailRacikan}
                            onChange={(e) => setInputDetailRacikan(e.target.value)}
                            className="h-8 bg-background text-xs"
                        />
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
                <div className="overflow-hidden rounded-lg border lg:col-span-8">
                    <table className="w-full text-left text-xs">
                        <thead className="border-b bg-muted/40 text-muted-foreground">
                            <tr>
                                <th className="px-3 py-2 font-medium">Nama Item</th>
                                <th className="w-16 px-3 py-2 font-medium">Jml</th>
                                <th className="w-20 px-3 py-2 font-medium">Aturan</th>
                                <th className="px-3 py-2 font-medium">Catatan</th>
                                <th className="w-12 px-3 py-2 text-center font-medium">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {state.resepList.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-3 py-6 text-center text-muted-foreground">
                                        Belum ada obat dalam antrian resep.
                                    </td>
                                </tr>
                            ) : (
                                state.resepList.map((item) => (
                                    <tr
                                        key={item.id}
                                        className={
                                            item.isRacikan
                                                ? 'bg-emerald-50/60 hover:bg-emerald-50'
                                                : 'hover:bg-muted/20'
                                        }
                                    >
                                        <td className="px-3 py-2">
                                            <div className="font-medium">{item.namaObat}</div>
                                            {item.isRacikan && item.detailRacikan && (
                                                <div className="text-[11px] text-emerald-700">{item.detailRacikan}</div>
                                            )}
                                        </td>
                                        <td className="px-3 py-2 font-mono">{item.jumlah}</td>
                                        <td className="px-3 py-2 font-mono">{item.aturanPakai}</td>
                                        <td className="px-3 py-2 text-muted-foreground">{item.catatan}</td>
                                        <td className="px-3 py-2 text-center">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() =>
                                                    onUpdate(
                                                        'resepList',
                                                        state.resepList.filter((r) => r.id !== item.id),
                                                    )
                                                }
                                                className="h-6 w-6 text-destructive hover:bg-destructive/10"
                                            >
                                                <Trash2 className="size-3.5" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="space-y-1.5 lg:col-span-4">
                    <div className="flex items-center justify-between">
                        <Label className="text-xs font-medium">Preview Lembar Resep</Label>
                        <Button type="button" variant="ghost" size="sm" className="h-6 px-2 text-[11px]">
                            Simpan Template
                        </Button>
                    </div>
                    <Textarea
                        readOnly
                        value={previewResepText || 'R/ ...'}
                        className="h-44 resize-none bg-muted/20 font-mono text-[11px]"
                    />
                </div>
            </div>
        </div>
    )
}
