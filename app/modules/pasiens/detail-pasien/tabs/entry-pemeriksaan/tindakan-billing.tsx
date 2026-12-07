import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { HARDCODED_PEMERIKSAAN_STATE } from './mock-data'
import type { PemeriksaanUIState } from './types'

export default function TindakanBillingTab() {
    const [state, setState] = useState<PemeriksaanUIState>(HARDCODED_PEMERIKSAAN_STATE)
    const [inputKodeTindakan, setInputKodeTindakan] = useState('')
    const [inputNamaTindakan, setInputNamaTindakan] = useState('')
    const [inputModeTindakan, setInputModeTindakan] = useState<'Reguler' | 'Cito'>('Reguler')
    const [inputNoteTindakan, setInputNoteTindakan] = useState('')

    const onUpdate = <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => {
        setState((prev) => ({ ...prev, [key]: value }))
    }

    const handleTambahTindakan = () => {
        if (!inputNamaTindakan.trim()) return
        onUpdate('tindakanList', [
            ...state.tindakanList,
            {
                id: crypto.randomUUID(),
                kodeTindakan: inputKodeTindakan.trim() || 'TND001',
                namaTindakan: inputNamaTindakan.trim(),
                mode: inputModeTindakan,
                keterangan: inputNoteTindakan.trim(),
            },
        ])
        setInputKodeTindakan('')
        setInputNamaTindakan('')
        setInputNoteTindakan('')
    }

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 gap-2 rounded-lg border bg-muted/20 p-3 md:grid-cols-12">
                <div className="space-y-1 md:col-span-2">
                    <Label className="text-xs">Kode</Label>
                    <Input
                        placeholder="B10001"
                        value={inputKodeTindakan}
                        onChange={(e) => setInputKodeTindakan(e.target.value)}
                        className="h-8 bg-background font-mono text-xs"
                    />
                </div>
                <div className="space-y-1 md:col-span-4">
                    <Label className="text-xs">Nama Tindakan Poliklinik</Label>
                    <Input
                        placeholder="Cari tindakan (misal: Konsultasi Dokter, Nebulizer)..."
                        value={inputNamaTindakan}
                        onChange={(e) => setInputNamaTindakan(e.target.value)}
                        className="h-8 bg-background text-xs"
                    />
                </div>
                <div className="space-y-1 md:col-span-2">
                    <Label className="text-xs">Mode</Label>
                    <Select
                        value={inputModeTindakan}
                        onValueChange={(v) => setInputModeTindakan(v as 'Reguler' | 'Cito')}
                    >
                        <SelectTrigger className="h-8 bg-background text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Reguler">Reguler</SelectItem>
                            <SelectItem value="Cito">Cito / Khusus</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-1 md:col-span-2">
                    <Label className="text-xs">Catatan / Note</Label>
                    <Input
                        placeholder="Opsional..."
                        value={inputNoteTindakan}
                        onChange={(e) => setInputNoteTindakan(e.target.value)}
                        className="h-8 bg-background text-xs"
                    />
                </div>
                <div className="flex items-end md:col-span-2">
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleTambahTindakan}
                        className="h-8 w-full gap-1 bg-teal-600 text-xs text-white hover:bg-teal-700"
                    >
                        <Plus className="size-3.5" />
                        Tindakan
                    </Button>
                </div>
            </div>

            <div className="overflow-hidden rounded-lg border">
                <table className="w-full text-left text-xs">
                    <thead className="border-b bg-muted/40 text-muted-foreground">
                        <tr>
                            <th className="w-24 px-3 py-2 font-medium">Kode</th>
                            <th className="px-3 py-2 font-medium">Nama Tindakan</th>
                            <th className="w-24 px-3 py-2 font-medium">Mode</th>
                            <th className="px-3 py-2 font-medium">Keterangan</th>
                            <th className="w-12 px-3 py-2 text-center font-medium">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {state.tindakanList.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-3 py-6 text-center text-muted-foreground">
                                    Belum ada tindakan medis yang dicatat.
                                </td>
                            </tr>
                        ) : (
                            state.tindakanList.map((tnd) => (
                                <tr key={tnd.id} className="hover:bg-muted/20">
                                    <td className="px-3 py-2 font-mono">{tnd.kodeTindakan}</td>
                                    <td className="px-3 py-2 font-medium">{tnd.namaTindakan}</td>
                                    <td className="px-3 py-2">
                                        <Badge variant="outline" className="text-[10px]">
                                            {tnd.mode}
                                        </Badge>
                                    </td>
                                    <td className="px-3 py-2 text-muted-foreground">{tnd.keterangan || '-'}</td>
                                    <td className="px-3 py-2 text-center">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() =>
                                                onUpdate(
                                                    'tindakanList',
                                                    state.tindakanList.filter((t) => t.id !== tnd.id),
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
        </div>
    )
}
