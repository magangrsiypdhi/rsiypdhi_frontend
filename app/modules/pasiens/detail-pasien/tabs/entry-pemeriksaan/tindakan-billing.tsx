import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '~/components/ui/select'
import { HARDCODED_PEMERIKSAAN_STATE } from './mock-data'
import type { PemeriksaanUIState } from './types'

export default function TindakanBillingTab() {
    const [state, setState] = useState<PemeriksaanUIState>(HARDCODED_PEMERIKSAAN_STATE)
    const [inputKodeNamaTindakan, setInputKodeNamaTindakan] = useState('')
    const [inputModeTindakan, setInputModeTindakan] = useState<'Reguler' | 'Cito'>('Reguler')
    const [inputNoteTindakan, setInputNoteTindakan] = useState('')

    const onUpdate = <K extends keyof PemeriksaanUIState>(key: K, value: PemeriksaanUIState[K]) => {
        setState((prev) => ({ ...prev, [key]: value }))
    }

    const handleTambahTindakan = () => {
        const separatorIndex = inputKodeNamaTindakan.indexOf(' - ')
        const kodeTindakan =
            separatorIndex === -1 ? '' : inputKodeNamaTindakan.slice(0, separatorIndex).trim()
        const namaTindakan =
            separatorIndex === -1
                ? inputKodeNamaTindakan.trim()
                : inputKodeNamaTindakan.slice(separatorIndex + 3).trim()
        if (!namaTindakan) return

        onUpdate('tindakanList', [
            ...state.tindakanList,
            {
                id: crypto.randomUUID(),
                kodeTindakan: kodeTindakan || 'TND001',
                namaTindakan,
                mode: inputModeTindakan,
                keterangan: inputNoteTindakan.trim(),
            },
        ])
        setInputKodeNamaTindakan('')
        setInputNoteTindakan('')
    }

    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 items-end gap-3 border-b pb-4 md:grid-cols-12">
                <div className="space-y-1.5 md:col-span-6">
                    <Label className="text-xs font-normal text-muted-foreground">Kode / nama tindakan poliklinik</Label>
                    <Input
                        placeholder="B10001 - Konsultasi Dokter (atau nama saja)"
                        value={inputKodeNamaTindakan}
                        onChange={(e) => setInputKodeNamaTindakan(e.target.value)}
                        className="h-9 bg-background text-sm"
                    />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                    <Label className="text-xs font-normal text-muted-foreground">Mode</Label>
                    <Select
                        value={inputModeTindakan}
                        onValueChange={(v) => setInputModeTindakan(v as 'Reguler' | 'Cito')}
                    >
                        <SelectTrigger className="h-9 bg-background text-sm">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Reguler">Reguler</SelectItem>
                            <SelectItem value="Cito">Cito / Khusus</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-1.5 md:col-span-2">
                    <Label className="text-xs font-normal text-muted-foreground">Catatan</Label>
                    <Input
                        placeholder="Opsional"
                        value={inputNoteTindakan}
                        onChange={(e) => setInputNoteTindakan(e.target.value)}
                        className="h-9 bg-background text-sm"
                    />
                </div>
                <div className="flex items-end md:col-span-2">
                    <Button
                        type="button"
                        size="sm"
                        onClick={handleTambahTindakan}
                        className="h-9 w-full gap-1.5 bg-teal-700 text-sm text-white hover:bg-teal-800"
                    >
                        <Plus className="size-4" />
                        Tambah
                    </Button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                    <thead className="border-b bg-muted/30 text-xs text-muted-foreground">
                        <tr>
                            <th className="w-24 px-3 py-2 font-normal">Kode</th>
                            <th className="px-3 py-2 font-normal">Nama tindakan</th>
                            <th className="w-24 px-3 py-2 font-normal">Mode</th>
                            <th className="px-3 py-2 font-normal">Keterangan</th>
                            <th className="w-12 px-3 py-2 text-center font-normal">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {state.tindakanList.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-3 py-6 text-center text-sm text-muted-foreground">
                                    Belum ada tindakan medis
                                </td>
                            </tr>
                        ) : (
                            state.tindakanList.map((tnd) => (
                                <tr key={tnd.id} className="transition-colors hover:bg-muted/30">
                                    <td className="px-3 py-2.5 font-mono text-xs text-muted-foreground">
                                        {tnd.kodeTindakan}
                                    </td>
                                    <td className="px-3 py-2.5 font-medium">{tnd.namaTindakan}</td>
                                    <td className="px-3 py-2">
                                        <span className="text-xs text-muted-foreground">{tnd.mode}</span>
                                    </td>
                                    <td className="px-3 py-2.5 text-sm text-muted-foreground">
                                        {tnd.keterangan || '-'}
                                    </td>
                                    <td className="px-3 py-2 text-center">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            aria-label={`Hapus tindakan ${tnd.namaTindakan}`}
                                            onClick={() =>
                                                onUpdate(
                                                    'tindakanList',
                                                    state.tindakanList.filter((t) => t.id !== tnd.id),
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
        </div>
    )
}
