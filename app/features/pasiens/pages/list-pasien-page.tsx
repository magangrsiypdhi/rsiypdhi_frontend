import { RefreshCw, Search } from 'lucide-react'
import { Button } from '~/components/ui/button'
import { ButtonGroup } from '~/components/ui/button-group'
import { InputGroup, InputGroupAddon, InputGroupInput } from '~/components/ui/input-group'

function ListPasienPage() {
    return (
        <div className="h-full w-full p-4">
            {/* Filter */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 bg-primary/5">
                <ButtonGroup>
                    <Button variant="outline">Pasien Belum Selesai Diperiksa</Button>
                    <Button variant="outline">Pasien Sudah Selesai Diperiksa</Button>
                    <Button variant="outline">Pasien Mutasi Ranap</Button>
                    <Button variant="outline">Semua Pasien</Button>
                </ButtonGroup>

                <div className="flex items-center gap-2">
                    <InputGroup className="w-72">
                        <InputGroupInput placeholder="Cari nama atau nomor RM..." />
                        <InputGroupAddon>
                            <Search />
                        </InputGroupAddon>
                        <InputGroupAddon align="inline-end">12 results</InputGroupAddon>
                    </InputGroup>

                    <ButtonGroup>
                        <Button variant="outline" size="icon" title="Refresh">
                            <RefreshCw />
                        </Button>
                    </ButtonGroup>
                </div>
            </div>

            {/* Table */}
            {/* Tanstack table */}
            <div className="mt-4">{/* Table content */}</div>
        </div>
    )
}

export default ListPasienPage
