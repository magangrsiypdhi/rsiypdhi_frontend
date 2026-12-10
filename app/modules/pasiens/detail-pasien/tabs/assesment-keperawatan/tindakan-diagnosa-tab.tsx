import { Plus, X } from 'lucide-react'
import type { Dispatch, SetStateAction } from 'react'
import { Button } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'
import type { TindakanDiagnosaState } from './types'

type TindakanDiagnosaSectionProps = {
    tindakanDiagnosa: TindakanDiagnosaState
    setTindakanDiagnosa: Dispatch<SetStateAction<TindakanDiagnosaState>>
}

export function TindakanDiagnosaSection({ tindakanDiagnosa, setTindakanDiagnosa }: TindakanDiagnosaSectionProps) {
    function handleTambahDiagnosa() {
        if (!tindakanDiagnosa.diagnosisInput.trim()) return
        setTindakanDiagnosa((prev) => ({
            ...prev,
            daftarDiagnosa: [
                ...prev.daftarDiagnosa,
                {
                    id: crypto.randomUUID(),
                    kode: '-',
                    diagnosis: prev.diagnosisInput.trim(),
                },
            ],
            diagnosisInput: '',
            isAddingDiagnosa: false,
        }))
    }

    return (
        <Card className="gap-0 py-0 shadow-none">
            {tindakanDiagnosa.isOpen && (
                <CardContent className="grid grid-cols-1 gap-4 p-3 sm:p-4 lg:grid-cols-2">
                    <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-foreground sm:text-sm">
                                Tindakan Keperawatan Mandiri
                            </span>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="uraian-tindakan" className="text-xs font-medium">
                                Uraian Tindakan Keperawatan Mandiri
                            </Label>
                            <Textarea
                                id="uraian-tindakan"
                                value={tindakanDiagnosa.uraianTindakan}
                                onChange={(e) =>
                                    setTindakanDiagnosa((prev) => ({ ...prev, uraianTindakan: e.target.value }))
                                }
                                className="min-h-20 text-xs sm:text-sm"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="catatan-masalah" className="text-xs font-medium">
                                Catatan Masalah Keperawatan
                            </Label>
                            <Input
                                id="catatan-masalah"
                                value={tindakanDiagnosa.catatanMasalah}
                                onChange={(e) =>
                                    setTindakanDiagnosa((prev) => ({ ...prev, catatanMasalah: e.target.value }))
                                }
                                placeholder="Catatan tambahan masalah keperawatan..."
                                className="text-muted-900 h-8 text-xs placeholder:text-muted-foreground/60 sm:h-9 sm:text-sm"
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-foreground sm:text-sm">
                                Diagnosa Keperawatan
                            </span>

                            <button
                                type="button"
                                onClick={() =>
                                    setTindakanDiagnosa((prev) => ({
                                        ...prev,
                                        isAddingDiagnosa: true,
                                    }))
                                }
                                className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                            >
                                <Plus className="size-3.5" />
                                Tambah
                            </button>
                        </div>

                        {tindakanDiagnosa.isAddingDiagnosa && (
                            <div className="space-y-2">
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                    <Input
                                        id="nama-sdki"
                                        value={tindakanDiagnosa.diagnosisInput}
                                        onChange={(e) =>
                                            setTindakanDiagnosa((prev) => ({
                                                ...prev,
                                                diagnosisInput: e.target.value,
                                            }))
                                        }
                                        placeholder="Ketik kode atau nama diagnosis keperawatan..."
                                        className="h-8 w-full text-xs placeholder:text-muted-foreground/60 sm:flex-1"
                                    />
                                    <div className="flex items-center gap-1.5">
                                        <Button
                                            type="button"
                                            size="xs"
                                            onClick={handleTambahDiagnosa}
                                            disabled={!tindakanDiagnosa.diagnosisInput.trim()}
                                            className="h-8 flex-1 px-3 text-xs sm:flex-none"
                                        >
                                            Simpan
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-xs"
                                            aria-label="Batal tambah diagnosis"
                                            className="size-8 shrink-0"
                                            onClick={() =>
                                                setTindakanDiagnosa((prev) => ({
                                                    ...prev,
                                                    isAddingDiagnosa: false,
                                                    diagnosisInput: '',
                                                }))
                                            }
                                        >
                                            <X className="size-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="hover:bg-transparent">
                                        <TableHead className="h-8 px-2.5 text-xs font-semibold text-foreground sm:px-3">
                                            Kode
                                        </TableHead>
                                        <TableHead className="h-8 px-2.5 text-xs font-semibold text-foreground sm:px-3">
                                            Diagnosis
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {tindakanDiagnosa.daftarDiagnosa.length > 0 ? (
                                        tindakanDiagnosa.daftarDiagnosa.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell className="px-2.5 py-2 font-mono text-xs sm:px-3">
                                                    {item.kode}
                                                </TableCell>
                                                <TableCell className="px-2.5 py-2 text-xs sm:px-3">
                                                    {item.diagnosis}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow className="hover:bg-transparent">
                                            <TableCell
                                                colSpan={2}
                                                className="py-5 text-center text-xs text-muted-foreground"
                                            >
                                                Belum ada diagnosa keperawatan yang dipilih
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </CardContent>
            )}
        </Card>
    )
}