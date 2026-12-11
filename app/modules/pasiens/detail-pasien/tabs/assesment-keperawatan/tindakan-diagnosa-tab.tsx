import { Plus, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '~/components/ui/button'
import { Card, CardContent } from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { Textarea } from '~/components/ui/textarea'
import type { TindakanDiagnosaState } from './types'

type TindakanDiagnosaSectionProps = {
    noRm: string
    registerGetter: (getter: () => TindakanDiagnosaState) => void
}

export function TindakanDiagnosaSection({ noRm, registerGetter }: TindakanDiagnosaSectionProps) {
    const [tindakanDiagnosa, setTindakanDiagnosa] = useState<TindakanDiagnosaState>({
        isOpen: true,
        uraianTindakan: 'Anamnesa',
        catatanMasalah: '',
        isAddingDiagnosa: false,
        diagnosisInput: '',
        daftarDiagnosa: [],
    })

    useEffect(() => {
        registerGetter(() => tindakanDiagnosa)
    }, [tindakanDiagnosa, registerGetter])

    useEffect(() => {
        let active = true
        async function fetchTindakanDiagnosa() {
            // TODO: Tarik data tindakan & diagnosis keperawatan berdasarkan noRm
        }
        fetchTindakanDiagnosa()
        return () => {
            active = false
        }
    }, [noRm])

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
                <CardContent className="grid grid-cols-1 gap-4 p-4 sm:p-5 lg:grid-cols-2 lg:gap-5">
                    <div className="space-y-4 border-b pb-4 lg:border-b-0 lg:pb-0">
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-medium text-foreground">Tindakan keperawatan mandiri</h3>
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="uraian-tindakan" className="text-sm font-medium">
                                Uraian tindakan
                            </Label>
                            <Textarea
                                id="uraian-tindakan"
                                value={tindakanDiagnosa.uraianTindakan}
                                onChange={(e) =>
                                    setTindakanDiagnosa((prev) => ({ ...prev, uraianTindakan: e.target.value }))
                                }
                                className="min-h-24 resize-y text-sm"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="catatan-masalah" className="text-sm font-medium">
                                Catatan masalah keperawatan
                            </Label>
                            <Input
                                id="catatan-masalah"
                                value={tindakanDiagnosa.catatanMasalah}
                                onChange={(e) =>
                                    setTindakanDiagnosa((prev) => ({ ...prev, catatanMasalah: e.target.value }))
                                }
                                placeholder="Catatan tambahan masalah keperawatan"
                                className="h-9 text-sm text-foreground placeholder:text-muted-foreground/60"
                            />
                        </div>
                    </div>

                    <div className="space-y-4 border-t pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-sm font-medium text-foreground">Diagnosis keperawatan</h3>

                            <button
                                type="button"
                                onClick={() =>
                                    setTindakanDiagnosa((prev) => ({
                                        ...prev,
                                        isAddingDiagnosa: true,
                                    }))
                                }
                                className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-teal-800 hover:underline"
                            >
                                <Plus className="size-4" />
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
                                        placeholder="Ketik kode atau nama diagnosis keperawatan"
                                        className="h-9 w-full text-sm placeholder:text-muted-foreground/60 sm:flex-1"
                                    />
                                    <div className="flex items-center gap-1.5">
                                        <Button
                                            type="button"
                                            size="sm"
                                            onClick={handleTambahDiagnosa}
                                            disabled={!tindakanDiagnosa.diagnosisInput.trim()}
                                            className="h-9 flex-1 px-3 text-sm sm:flex-none"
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
                                        <TableHead className="h-10 px-3 text-sm font-medium text-muted-foreground">
                                            Kode
                                        </TableHead>
                                        <TableHead className="h-10 px-3 text-sm font-medium text-muted-foreground">
                                            Diagnosis
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {tindakanDiagnosa.daftarDiagnosa.length > 0 ? (
                                        tindakanDiagnosa.daftarDiagnosa.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell className="px-3 py-2.5 font-mono text-sm">
                                                    {item.kode}
                                                </TableCell>
                                                <TableCell className="px-3 py-2.5 text-sm">
                                                    {item.diagnosis}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow className="hover:bg-transparent">
                                            <TableCell
                                                colSpan={2}
                                                className="py-6 text-center text-sm text-muted-foreground"
                                            >
                                                Belum ada diagnosis keperawatan yang dipilih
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