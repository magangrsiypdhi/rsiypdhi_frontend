import { format, parseISO } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { useState } from 'react'
import { cn, formatTanggal } from '~/lib/utils'
import { Button } from './button'
import { Calendar } from './calendar'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

export default function DatePicker({
    id,
    value,
    onChange,
    className,
}: {
    id?: string
    value: string
    onChange: (iso: string) => void
    className?: string
}) {
    const [open, setOpen] = useState(false)

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
                render={
                    <Button
                        id={id}
                        type="button"
                        variant="outline"
                        className={cn(
                            'h-8 w-full justify-start px-2.5 text-xs font-normal',
                            !value && 'text-muted-foreground',
                            className,
                        )}
                    />
                }
            >
                <CalendarIcon className="mr-1.5 size-3.5 shrink-0 text-muted-foreground" />
                <span className="truncate">{value ? formatTanggal(value) : 'Pilih tanggal'}</span>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                    captionLayout="dropdown"
                    mode="single"
                    selected={value ? parseISO(value) : undefined}
                    onSelect={(date) => {
                        if (date) onChange(format(date, 'yyyy-MM-dd'))
                        setOpen(false)
                    }}
                />
            </PopoverContent>
        </Popover>
    )
}
