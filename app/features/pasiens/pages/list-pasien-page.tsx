import {
    columnFilteringFeature,
    createColumnHelper,
    createFilteredRowModel,
    globalFilteringFeature,
    tableFeatures,
    useTable,
} from '@tanstack/react-table'
import { RefreshCwIcon, SearchIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group'
import { Label } from '~/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'

type StatusPasien = 'belum' | 'sudah' | 'mutasi'
type StatusFilter = StatusPasien | 'semua'

type Pasien = {
    noAntri: string
    noRm: string
    nama: string
    alamat: string
    tipe: 'UMUM' | 'BPJS'
    antrian: number
    catatan: string
    status: StatusPasien
}

const dataPasien: Pasien[] = [
    {
        noAntri: '3B',
        noRm: '135157',
        nama: 'Ahmad Subarjo',
        alamat: 'Tegalsari 20, Pakembinangun, Pakem, Sleman',
        tipe: 'UMUM',
        antrian: 3,
        catatan: 'Catatan Dokter: Alergi : PRO OC',
        status: 'belum',
    },
    {
        noAntri: '3C',
        noRm: '135158',
        nama: 'Siti Aminah',
        alamat: 'Kaliurang Km. 9, Sleman',
        tipe: 'BPJS',
        antrian: 4,
        catatan: 'Kontrol pasca operasi',
        status: 'belum',
    },
    {
        noAntri: '2A',
        noRm: '135132',
        nama: 'Bambang Wijaya',
        alamat: 'Jl. Magelang Km. 5, Sleman',
        tipe: 'BPJS',
        antrian: 2,
        catatan: '-',
        status: 'sudah',
    },
    {
        noAntri: '1A',
        noRm: '135101',
        nama: 'Rina Wulandari',
        alamat: 'Jl. Kaliurang Km. 12, Sleman',
        tipe: 'UMUM',
        antrian: 1,
        catatan: 'Rawat inap',
        status: 'mutasi',
    },
    {
        noAntri: '2A',
        noRm: '135132',
        nama: 'Bambang Wijaya',
        alamat: 'Jl. Magelang Km. 5, Sleman',
        tipe: 'BPJS',
        antrian: 2,
        catatan: '-',
        status: 'sudah',
    },
    {
        noAntri: '1A',
        noRm: '135101',
        nama: 'Rina Wulandari',
        alamat: 'Jl. Kaliurang Km. 12, Sleman',
        tipe: 'UMUM',
        antrian: 1,
        catatan: 'Rawat inap',
        status: 'mutasi',
    },
    {
        noAntri: '2QQ',
        noRm: '135132',
        nama: 'Bambang Wijaya',
        alamat: 'Jl. Magelang Km. 5, Sleman',
        tipe: 'BPJS',
        antrian: 2,
        catatan: '-',
        status: 'sudah',
    },
    {
        noAntri: '1SS',
        noRm: '135101',
        nama: 'Rina Wulandari',
        alamat: 'Jl. Kaliurang Km. 12, Sleman',
        tipe: 'UMUM',
        antrian: 1,
        catatan: 'Rawat inap',
        status: 'mutasi',
    },
    {
        noAntri: '1A',
        noRm: '135101',
        nama: 'Rina Wulandari',
        alamat: 'Jl. Kaliurang Km. 12, Sleman',
        tipe: 'UMUM',
        antrian: 1,
        catatan: 'Rawat inap',
        status: 'mutasi',
    },
    {
        noAntri: '2QQ',
        noRm: '135132',
        nama: 'Bambang Wijaya',
        alamat: 'Jl. Magelang Km. 5, Sleman',
        tipe: 'BPJS',
        antrian: 2,
        catatan: '-',
        status: 'sudah',
    },
    {
        noAntri: '1SS',
        noRm: '135101',
        nama: 'Rina Wulandari',
        alamat: 'Jl. Kaliurang Km. 12, Sleman',
        tipe: 'UMUM',
        antrian: 1,
        catatan: 'Rawat inap',
        status: 'mutasi',
    },
]

const features = tableFeatures({
    columnFilteringFeature,
    globalFilteringFeature,
    filteredRowModel: createFilteredRowModel(),
})

const columnHelper = createColumnHelper<typeof features, Pasien>()

const columns = columnHelper.columns([
    columnHelper.accessor('noAntri', {
        header: 'No. Antri',
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
    }),
    columnHelper.accessor('noRm', { header: 'No. RM' }),
    columnHelper.accessor('nama', {
        header: 'Nama Pasien',
        cell: (info) => <span className="font-medium">{info.getValue()}</span>,
    }),
    columnHelper.accessor('alamat', {
        header: 'Alamat',
        cell: (info) => (
            <span className="block max-w-96 truncate" title={info.getValue()}>
                {info.getValue()}
            </span>
        ),
    }),
    columnHelper.accessor('tipe', {
        header: 'Tipe',
        cell: (info) => (
            <span className="inline-flex rounded-full bg-muted px-2 py-0.5 text-xs font-medium">{info.getValue()}</span>
        ),
    }),
    columnHelper.accessor('antrian', { header: 'Antrian' }),
    columnHelper.accessor('catatan', {
        header: 'Catatan',
        cell: (info) => (
            <span className="block max-w-72 truncate text-muted-foreground" title={info.getValue()}>
                {info.getValue()}
            </span>
        ),
    }),
])

function FilterButton({
    value,
    label,
    status,
    onSelect,
}: {
    value: StatusFilter
    label: string
    status: StatusFilter
    onSelect: (value: StatusFilter) => void
}) {
    return (
        <Button size="sm" variant={status === value ? 'default' : 'outline'} onClick={() => onSelect(value)}>
            {label}
        </Button>
    )
}

function ListPasien() {
    const [status, setStatus] = useState<StatusFilter>('belum')
    const [search, setSearch] = useState('')

    const filteredPasien = useMemo(
        () => (status === 'semua' ? dataPasien : dataPasien.filter((pasien) => pasien.status === status)),
        [status],
    )

    const table = useTable({
        features,
        columns,
        data: filteredPasien,
        state: { globalFilter: search },
        onGlobalFilterChange: (value) => setSearch(typeof value === 'function' ? value(search) : value),
    })

    const handleRefresh = () => {
        setStatus('belum')
        setSearch('')
    }

    const rows = table.getRowModel().rows

    return (
        <div className="flex flex-col gap-4">
            <Card className="gap-0 py-0">
                <CardHeader className="flex flex-col gap-3 p-4">
                    <div className="flex flex-wrap items-center gap-2">
                        <FilterButton
                            value="belum"
                            label="Pasien Belum Selesai Diperiksa"
                            status={status}
                            onSelect={setStatus}
                        />
                        <FilterButton
                            value="sudah"
                            label="Pasien Sudah Selesai Diperiksa"
                            status={status}
                            onSelect={setStatus}
                        />

                        <div className="ml-auto flex flex-wrap items-center gap-2">
                            <Label htmlFor="cari-pasien" className="text-sm">
                                Cari Pasien:
                            </Label>
                            <InputGroup className="w-full sm:w-64">
                                <InputGroupAddon>
                                    <SearchIcon />
                                </InputGroupAddon>
                                <InputGroupInput
                                    id="cari-pasien"
                                    placeholder="Nama, No. RM, alamat..."
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                />
                            </InputGroup>
                            <Button variant="outline" size="sm" onClick={handleRefresh}>
                                <RefreshCwIcon data-icon="inline-start" />
                                Refresh
                            </Button>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <FilterButton value="mutasi" label="Pasien Mutasi Ranap" status={status} onSelect={setStatus} />
                        <FilterButton value="semua" label="Semua Pasien" status={status} onSelect={setStatus} />
                    </div>
                </CardHeader>
            </Card>

            <Card className="gap-0 py-0">
                <CardHeader className="flex flex-row items-center justify-between border-b p-4">
                    <CardTitle className="text-base">Daftar Pasien</CardTitle>
                    <span className="text-sm text-muted-foreground">{rows.length} pasien ditampilkan</span>
                </CardHeader>

                <CardContent className="p-0">
                    <div className="[&_[data-slot=table-container]]:overflow-visible">
                        <Table>
                            <TableHeader className="bg-muted">
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <TableRow key={headerGroup.id}>
                                        {headerGroup.headers.map((header) => (
                                            <TableHead key={header.id} className="sticky top-0 z-10 bg-muted px-4">
                                                {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                                            </TableHead>
                                        ))}
                                    </TableRow>
                                ))}
                            </TableHeader>
                            <TableBody>
                                {rows.length ? (
                                    rows.map((row) => (
                                        <TableRow key={row.id}>
                                            {row.getAllCells().map((cell) => (
                                                <TableCell key={cell.id} className="px-4">
                                                    <table.FlexRender cell={cell} />
                                                </TableCell>
                                            ))}
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={columns.length}
                                            className="h-24 text-center text-muted-foreground"
                                        >
                                            Tidak ada data pasien.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default ListPasien
