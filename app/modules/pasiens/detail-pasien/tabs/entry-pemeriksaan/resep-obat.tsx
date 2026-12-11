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
                        variant="outline"
                        size="sm"
                        onClick={() => setModeRacikan((prev) => !prev)}
                        aria-pressed={modeRacikan}
                        className={
                            modeRacikan
                                ? 'h-9 gap-1.5 border-teal-700 text-teal-800'
                                : 'h-9 gap-1.5 text-sm'
                        }
                    >
                        <Layers className="size-4" />
                        {modeRacikan ? 'Obat racikan aktif' : 'Obat racikan'}
                    </Button>
                    <Button type="button" variant="outline" size="sm" className="h-9 gap-1.5 text-sm">
                        <Copy className="size-4 text-muted-foreground" />
                        Salin resep sebelumnya
                    </Button>
                    <Button type="button" variant="outline" size="sm" className="h-9 gap-1.5 text-sm">
                        <FileSpreadsheet className="size-4 text-muted-foreground" />
                        Template resep
                    </Button>
                </div>

                <div className="flex items-center gap-2">
                    <Checkbox
                        id="resep-iter"
                        checked={state.isIter}
                        onCheckedChange={(v) => onUpdate('isIter', Boolean(v))}
                    />
                    <Label htmlFor="resep-iter" className="text-sm">
                        Resep iter
                    </Label>
                    {state.isIter && (
                        <Input
                            type="date"
                            value={state.tglIter}
                            onChange={(e) => onUpdate('tglIter', e.target.value)}
                            className="h-9 w-36 text-sm"
                        />
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 items-end gap-3 border-b pb-4 md:grid-cols-12">
                <div className="space-y-1.5 md:col-span-4">
                    <Label className="text-xs font-normal text-muted-foreground">
                        {modeRacikan ? 'Nama racikan / pulveres' : 'Nama obat'}
                    </Label>
                    <Input
                        placeholder={modeRacikan ? 'Contoh: Racikan Batuk Pilek' : 'Ketik nama obat...'}
                        value={inputNamaObat}
                        onChange={(e) => setInputNamaObat(e.target.value)}
                        className="h-9 bg-background text-sm"
                    />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                    <Label className="text-xs font-normal text-muted-foreground">Jumlah</Label>
                    <Input
                        placeholder="10"
                        value={inputJumlahObat}
                        onChange={(e) => setInputJumlahObat(e.target.value)}
                        className="h-9 bg-background font-mono text-sm"
                    />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                    <Label className="text-xs font-normal text-muted-foreground">Aturan pakai</Label>
                    <Select value={inputAturanPakai} onValueChange={(value) => setInputAturanPakai(value ?? '')}>
                        <SelectTrigger className="h-9 bg-background text-sm">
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
                <div className="space-y-1.5 md:col-span-2">
                    <Label className="text-xs font-normal text-muted-foreground">Catatan / signa</Label>
                    <Input
                        placeholder="Sesudah makan"
                        value={inputCatatanObat}
                        onChange={(e) => setInputCatatanObat(e.target.value)}
                        className="h-9 bg-background text-sm"
                    />
                </div>
                <div className="flex items-end md:col-span-2">
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleTambahResep}
                        className="h-9 w-full gap-1.5 bg-teal-700 text-sm text-white hover:bg-teal-800"
                    >
                        <Plus className="size-4" />
                        Tambah
                    </Button>
                </div>

                {modeRacikan && (
                    <div className="space-y-1.5 border-t pt-3 md:col-span-12">
                        <Label className="text-xs font-normal text-muted-foreground">Komposisi obat racikan & dosis</Label>
                        <Input
                            placeholder="Contoh: Paracetamol 250mg, CTM 2mg, Ambroxol 15mg mf pulv dtd No. X"
                            value={inputDetailRacikan}
                            onChange={(e) => setInputDetailRacikan(e.target.value)}
                            className="h-9 bg-background text-sm"
                        />
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
                <div className="overflow-x-auto lg:col-span-8">
                    <table className="w-full min-w-[620px] text-left text-sm">
                        <thead className="border-b bg-muted/30 text-xs text-muted-foreground">
                            <tr>
                                <th className="px-3 py-2 font-normal">Nama obat</th>
                                <th className="w-16 px-3 py-2 font-normal">Jumlah</th>
                                <th className="w-20 px-3 py-2 font-normal">Aturan</th>
                                <th className="px-3 py-2 font-normal">Catatan</th>
                                <th className="w-12 px-3 py-2 text-center font-normal">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {state.resepList.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-3 py-6 text-center text-sm text-muted-foreground">
                                        Belum ada obat dalam resep
                                    </td>
                                </tr>
                            ) : (
                                state.resepList.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="transition-colors hover:bg-muted/30"
                                    >
                                        <td
                                            className={`px-3 py-2.5 ${
                                                item.isRacikan ? 'border-l-2 border-l-teal-700' : ''
                                            }`}
                                        >
                                            <div className="font-medium">{item.namaObat}</div>
                                            {item.isRacikan && item.detailRacikan && (
                                                <div className="mt-1 text-xs text-muted-foreground">
                                                    {item.detailRacikan}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-3 py-2.5 font-mono text-sm">{item.jumlah}</td>
                                        <td className="px-3 py-2.5 font-mono text-sm">{item.aturanPakai}</td>
                                        <td className="px-3 py-2.5 text-sm text-muted-foreground">{item.catatan}</td>
                                        <td className="px-3 py-2 text-center">
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`Hapus ${item.namaObat}`}
                                                onClick={() =>
                                                    onUpdate(
                                                        'resepList',
                                                        state.resepList.filter((r) => r.id !== item.id),
                                                    )
                                                }
                                                className="size-8 text-muted-foreground hover:text-destructive"
                                            >
                                                <Trash2 className="size-4" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="space-y-1.5 lg:col-span-4">
                    <div className="flex items-center justify-between gap-2">
                        <Label className="text-sm font-medium">Preview resep</Label>
                        <Button type="button" variant="ghost" size="sm" className="h-8 px-2 text-xs">
                            Simpan template
                        </Button>
                    </div>
                    <Textarea
                        readOnly
                        value={previewResepText}
                        placeholder="Resep akan tampil di sini"
                        className="h-44 resize-none bg-background font-mono text-xs"
                    />
                </div>
            </div>
        </div>
    )
}
