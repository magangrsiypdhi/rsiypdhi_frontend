import { ChevronRight, FolderTree, Pin, ShieldCheck, UserRound, X } from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { ScrollArea } from '~/components/ui/scroll-area'
import { useFetchInternalUser } from '~/hooks/use-fetch-internal-user'
import { cn } from '~/lib/utils'

// File logo ditaruh di folder public/
const LOGO_SRC = '/rsiy-pdhi-logo-1.png'

export type DashboardRsMenu = {
    group_id: string | null
    group_name: string | null
    menu_id: string
    parent_menu: string | null
    menu_name: string
    menu_form: string | null
    menu_url: string | null
    menu_no: string | null
    menu_image: string | null
    menu_level: string | number | null
    menu_active_status: string | null
    menu_setting_user: string | null
    menu_dir: string | null
    menu_modidate: string | null
    menu_modiby: string | null
    children: DashboardRsMenu[]
}

type Section = 'profile' | 'groups' | 'menus'

function MenuTreeNode({ menu, depth = 0 }: { menu: DashboardRsMenu; depth?: number }) {
    const hasChildren = Boolean(menu.children?.length)
    const [expanded, setExpanded] = useState(depth === 0)
    const status = menu.menu_active_status
    const isActive = status === '1' || status?.toLowerCase() === 'aktif'

    return (
        <div className={cn(depth > 0 && 'ml-3 border-l border-emerald-600/20 pl-2')}>
            <button
                type="button"
                onClick={() => hasChildren && setExpanded((prev) => !prev)}
                aria-expanded={hasChildren ? expanded : undefined}
                className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-md px-1.5 py-1 text-left text-[11px] hover:bg-emerald-500/10',
                    hasChildren ? 'cursor-pointer' : 'cursor-default',
                )}
            >
                <span className="flex min-w-0 items-center gap-1.5">
                    <ChevronRight
                        className={cn(
                            'size-3 shrink-0 text-emerald-700 transition-transform',
                            expanded && 'rotate-90',
                            !hasChildren && 'invisible',
                        )}
                    />
                    <span className="truncate font-medium">{menu.menu_name}</span>
                    <span className="shrink-0 font-mono text-[10px] text-muted-foreground">#{menu.menu_id}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5">
                    {menu.menu_url && (
                        <span className="max-w-28 truncate font-mono text-[10px] text-muted-foreground">
                            {menu.menu_url}
                        </span>
                    )}
                    {status && (
                        <span
                            className={cn(
                                'rounded-full px-1.5 py-0.5 text-[10px] font-medium',
                                isActive
                                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                                    : 'bg-muted text-muted-foreground',
                            )}
                        >
                            {status}
                        </span>
                    )}
                </span>
            </button>

            {hasChildren &&
                expanded &&
                menu.children.map((child) => <MenuTreeNode key={child.menu_id} menu={child} depth={depth + 1} />)}
        </div>
    )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div className="min-w-0 border-b border-border/60 pb-1.5">
            <dt className="text-[10px] text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 wrap-break-word font-mono text-xs font-medium">{children}</dd>
        </div>
    )
}

export default function CurrentUserDebug() {
    const {
        internalUser: { userData: user },
        dashboardLayoutSidebar: {
            menuData: menus = [],
            isMenuDataLoading: isMenusLoading,
            isMenuDataErr: isMenusError,
        },
    } = useFetchInternalUser()

    const [open, setOpen] = useState(false)
    const [pinned, setPinned] = useState(false)
    const [section, setSection] = useState<Section>('profile')
    const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

    useEffect(() => () => clearTimeout(closeTimer.current), [])

    function show() {
        clearTimeout(closeTimer.current)
        setOpen(true)
    }

    function close() {
        clearTimeout(closeTimer.current)
        setPinned(false)
        setOpen(false)
    }

    const tabs = [
        { id: 'profile', label: 'Profil', icon: UserRound },
        { id: 'groups', label: `Grup (${user?.groups?.length ?? 0})`, icon: ShieldCheck },
        { id: 'menus', label: `Menu (${menus.length})`, icon: FolderTree },
    ] as const

    function renderContent() {
        if (section === 'menus') {
            if (isMenusLoading) return <p className="text-muted-foreground">Memuat data menu RS...</p>
            if (isMenusError) return <p className="text-destructive">Gagal memuat data menu RS.</p>
            if (!menus.length) return <p className="text-muted-foreground">Data menu RS kosong.</p>
            return menus.map((menu) => <MenuTreeNode key={menu.menu_id} menu={menu} />)
        }

        if (!user) return <p className="text-muted-foreground">Data user belum tersedia.</p>

        if (section === 'profile') {
            return (
                <dl className="grid grid-cols-1 gap-x-5 gap-y-2.5 sm:grid-cols-2">
                    <Field label="ID / User ID">
                        {user.id} / {user.user_id}
                    </Field>
                    <Field label="Nama / Username">
                        {user.user_name} ({user.username})
                    </Field>
                    <Field label="Group ID / User rule">
                        {user.group_id || '-'} / {user.user_rule || '-'}
                    </Field>
                    <Field label="Status login / Lock">
                        {user.login_status} / {user.lock_status}
                    </Field>
                    <Field label="Default poli / Bangsal">
                        {user.default_poli || '-'} / {user.default_bangsal || '-'}
                    </Field>
                    <Field label="Dokter ID / Perawat ID / NIK">
                        {user.dr_id || '-'} / {user.perawat_id || '-'} / {user.nik_karyawan || '-'}
                    </Field>
                    <Field label="Login terakhir">{user.last_login ?? '-'}</Field>
                    <Field label="Ganti password / Tanggal password">
                        {user.change_password} / {user.password_date ?? '-'}
                    </Field>
                </dl>
            )
        }

        if (!user.groups?.length) return <p className="text-muted-foreground">User tidak memiliki grup terdaftar.</p>

        return (
            <div className="flex flex-col gap-2">
                {user.groups.map((group) => (
                    <div key={group.id} className="rounded-lg bg-emerald-500/5 p-2.5">
                        <div className="flex justify-between gap-2">
                            <span className="font-semibold">{group.name}</span>
                            <span className="font-mono text-[10px] text-muted-foreground">ID: {group.id}</span>
                        </div>
                        <p className="mt-0.5 text-muted-foreground">{group.description || '-'}</p>
                        <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                            Modi: {group.modiby ?? '-'} ({group.modidate ?? '-'})
                        </p>
                    </div>
                ))}
            </div>
        )
    }

    return (
        <div
            onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
            onPointerLeave={(e) => {
                // jangan tutup saat di-pin atau sedang drag scrollbar
                if (e.pointerType !== 'mouse' || pinned || e.buttons > 0) return
                closeTimer.current = setTimeout(() => setOpen(false), 200)
            }}
            onKeyDown={(e) => e.key === 'Escape' && close()}
            className={cn(
                'fixed bottom-4 left-1/2 z-50 -translate-x-1/2 overflow-hidden border bg-background shadow-xl shadow-emerald-950/10',
                'transition-[width,height,border-radius] duration-300 ease-out motion-reduce:transition-none',
                open ? 'h-88 w-[min(94vw,680px)] rounded-2xl' : 'size-12 rounded-3xl border-emerald-600/40',
            )}
        >
            {!open && (
                <button
                    type="button"
                    onClick={show}
                    aria-label="Buka current user debug"
                    className="absolute inset-0 z-10 flex items-center justify-center bg-white"
                >
                    <img src={LOGO_SRC} alt="" className="size-9 object-contain" />
                </button>
            )}

            <div
                className={cn(
                    'absolute bottom-0 left-1/2 flex h-88 w-[min(94vw,680px)] -translate-x-1/2 flex-col transition-opacity duration-300',
                    open ? 'opacity-100 delay-100' : 'invisible opacity-0',
                )}
            >
                <header className="flex items-center gap-3 bg-emerald-800 px-3 py-2.5 text-white">
                    <img
                        src={LOGO_SRC}
                        alt="Logo RSIY PDHI"
                        className="size-10 rounded-full bg-white object-contain p-1"
                    />
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{user?.user_name ?? 'Tidak ada user'}</p>
                        <p className="truncate text-[11px] text-emerald-100">
                            {user?.username ? `@${user.username}` : 'Current user debug'}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setPinned((prev) => !prev)}
                        aria-pressed={pinned}
                        aria-label="Pin panel"
                        className={cn('rounded-md p-1.5 hover:bg-white/15', pinned && 'bg-white/25')}
                    >
                        <Pin className="size-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={close}
                        aria-label="Tutup panel"
                        className="rounded-md p-1.5 hover:bg-white/15"
                    >
                        <X className="size-3.5" />
                    </button>
                </header>

                <nav className="flex gap-1 border-b px-2 py-1.5">
                    {tabs.map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            type="button"
                            onClick={() => setSection(id)}
                            aria-pressed={section === id}
                            className={cn(
                                'flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium',
                                section === id ? 'bg-emerald-700 text-white' : 'text-muted-foreground hover:bg-muted',
                            )}
                        >
                            <Icon className="size-3" />
                            {label}
                        </button>
                    ))}
                </nav>

                <ScrollArea className="min-h-0 flex-1">
                    <div className="p-3 text-xs">{renderContent()}</div>
                </ScrollArea>
            </div>
        </div>
    )
}
