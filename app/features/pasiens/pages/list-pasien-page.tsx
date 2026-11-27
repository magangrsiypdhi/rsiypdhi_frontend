import {
    columnFilteringFeature,
    createColumnHelper,
    createFilteredRowModel,
    globalFilteringFeature,
    tableFeatures,
    useTable,
} from '@tanstack/react-table'
import { MoreHorizontal, RefreshCw, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { data, Link, redirect, useSearchParams, type ClientLoaderFunctionArgs } from 'react-router'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { ButtonGroup } from '~/components/ui/button-group'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '~/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { apiInternal, getErrorOnCatch } from '~/lib/axios'
import type { Route } from './+types/list-pasien-page'
import { utils } from '~/lib/utils'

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
        nama: 'Caesari Hidayatun Nurrohmah, NN',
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
        noAntri: '4A',
        noRm: '135160',
        nama: 'Dwi Prasetyo',
        alamat: 'Jl. Raya Tajem, Sleman',
        tipe: 'UMUM',
        antrian: 5,
        catatan: '-',
        status: 'belum',
    },
    {
        noAntri: '4B',
        noRm: '135161',
        nama: 'Nur Aisyah',
        alamat: 'Jl. Palagan Tentara Pelajar, Sleman',
        tipe: 'BPJS',
        antrian: 6,
        catatan: 'Kontrol hipertensi',
        status: 'sudah',
    },
    {
        noAntri: '5A',
        noRm: '135165',
        nama: 'Joko Susilo',
        alamat: 'Jl. Monjali, Sleman',
        tipe: 'BPJS',
        antrian: 7,
        catatan: '-',
        status: 'sudah',
    },
    {
        noAntri: '5B',
        noRm: '135166',
        nama: 'Maya Sari',
        alamat: 'Jl. Kaliurang Km. 7, Sleman',
        tipe: 'UMUM',
        antrian: 8,
        catatan: 'Alergi amoxicillin',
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
        cell: (info) => (
            <span className="block max-w-48 truncate font-medium" title={info.getValue()}>
                {info.getValue()}
            </span>
        ),
    }),
    columnHelper.accessor('alamat', {
        header: 'Alamat',
        cell: (info) => (
            <span className="block max-w-60 truncate" title={info.getValue()}>
                {info.getValue()}
            </span>
        ),
    }),
    columnHelper.accessor('tipe', {
        header: 'Tipe',
        cell: (info) => <Badge variant="secondary">{info.getValue()}</Badge>,
    }),
    columnHelper.accessor('antrian', { header: 'Antrian' }),
    columnHelper.accessor('catatan', {
        header: 'Catatan',
        cell: (info) => (
            <span className="block max-w-48 truncate text-muted-foreground" title={info.getValue()}>
                {info.getValue()}
            </span>
        ),
    }),
    columnHelper.display({
        id: 'actions',
        header: 'Aksi',
        cell: ({ row }) => {
            const pasien = row.original

            return (
                <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="ghost" className="h-8 w-8 p-0" />}>
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuGroup>
                            <DropdownMenuLabel>Aksi</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => navigator.clipboard.writeText(pasien.noRm)}>
                                Copy No. RM
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem render={<Link to={`/dashboard/pasien/${pasien.noRm}`} />}>
                                ERM
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                    </DropdownMenuContent>
                </DropdownMenu>
            )
        },
    }),
])

export async function clientLoader({ request }: ClientLoaderFunctionArgs) {
    try {
        await apiInternal.get('/sanctum/csrf-cookie')
        const response = await apiInternal.get('/api/auth/current-user')

        utils.logFn('log')({ currentUser: response.data })
        return { currentUser: response.data }
    } catch (err) {
        const errObject = getErrorOnCatch(err)
        throw data(errObject.message ?? 'Terjadi kesalahan', { status: errObject.status_code ?? 500 })
    }
}

function ListPasienPage({ loaderData }: Route.ComponentProps) {
    const [status, setStatus] = useState<StatusFilter>('belum')
    const [search, setSearch] = useState('')
    const [_, setSearchParams] = useSearchParams()

    const filteredData = useMemo(
        () => (status === 'semua' ? dataPasien : dataPasien.filter((pasien) => pasien.status === status)),
        [status],
    )

    const table = useTable({
        features,
        columns,
        data: filteredData,
        state: { globalFilter: search },
        onGlobalFilterChange: (value) => setSearch(typeof value === 'function' ? value(search) : value),
    })

    const rows = table.getRowModel().rows

    const handleRefresh = () => {
        setStatus('semua')
        setSearch('')
    }

    useEffect(() => {
        setSearchParams({ lyt: 'true' })
    }, [])

    return (
        <div className="h-full w-full p-4">
            {/* Filter */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 bg-primary/5">
                <ButtonGroup>
                    <Button
                        type="button"
                        variant={status === 'belum' ? 'default' : 'outline'}
                        onClick={() => setStatus('belum')}
                    >
                        Pasien Belum Selesai Diperiksa
                    </Button>
                    <Button
                        type="button"
                        variant={status === 'sudah' ? 'default' : 'outline'}
                        onClick={() => setStatus('sudah')}
                    >
                        Pasien Sudah Selesai Diperiksa
                    </Button>
                    <Button
                        type="button"
                        variant={status === 'mutasi' ? 'default' : 'outline'}
                        onClick={() => setStatus('mutasi')}
                    >
                        Pasien Mutasi Ranap
                    </Button>
                    <Button
                        type="button"
                        variant={status === 'semua' ? 'default' : 'outline'}
                        onClick={() => setStatus('semua')}
                    >
                        Semua Pasien
                    </Button>
                </ButtonGroup>

                <div className="flex items-center gap-2">
                    <InputGroup className="w-72">
                        <InputGroupInput
                            placeholder="Cari nama atau nomor RM..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                        <InputGroupAddon>
                            <Search />
                        </InputGroupAddon>
                        <InputGroupAddon align="inline-end">{rows.length} results</InputGroupAddon>
                    </InputGroup>

                    <ButtonGroup>
                        <Button type="button" variant="outline" size="icon" title="Refresh" onClick={handleRefresh}>
                            <RefreshCw />
                        </Button>
                    </ButtonGroup>
                </div>
            </div>

            {/* Table */}
            <div className="mt-4 overflow-hidden rounded-lg border">
                <Table>
                    <TableHeader className="bg-muted/50">
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id} className="px-3">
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
                                        <TableCell key={cell.id} className="px-3">
                                            <table.FlexRender cell={cell} />
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                                    Tidak ada data pasien.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}

export default ListPasienPage
