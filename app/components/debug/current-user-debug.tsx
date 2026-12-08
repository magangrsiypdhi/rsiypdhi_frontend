import { useQuery } from '@tanstack/react-query'
import { ChevronDown, ChevronRight, FolderTree, KeyRound, ShieldCheck, UserCheck, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '~/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card'
import { ScrollArea } from '~/components/ui/scroll-area'
import { apiInternal, getErrorOnCatch } from '~/lib/axios'
import type { User } from '~/lib/types'
import { cn } from '~/lib/utils'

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

function MenuTreeNode({ menu, depth = 0 }: { menu: DashboardRsMenu; depth?: number }) {
    const hasChildren = Boolean(menu.children?.length)
    const [expanded, setExpanded] = useState(depth === 0)

    return (
        <div className={cn(depth > 0 && 'ml-3 border-l pl-2')}>
            <div
                onClick={() => hasChildren && setExpanded((prev) => !prev)}
                className={cn(
                    'flex items-center justify-between gap-2 rounded px-1.5 py-1 text-[11px]',
                    hasChildren ? 'cursor-pointer hover:bg-muted/70' : 'hover:bg-muted/40',
                )}
            >
                <div className="flex min-w-0 items-center gap-1.5">
                    {hasChildren ? (
                        expanded ? (
                            <ChevronDown className="size-3 shrink-0 text-muted-foreground" />
                        ) : (
                            <ChevronRight className="size-3 shrink-0 text-muted-foreground" />
                        )
                    ) : (
                        <span className="inline-block size-3 shrink-0" />
                    )}
                    <span className="truncate font-medium text-foreground">{menu.menu_name}</span>
                    <span className="shrink-0 font-mono text-[10px] text-muted-foreground">#{menu.menu_id}</span>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                    {menu.menu_active_status && (
                        <span
                            className={cn(
                                'rounded px-1.5 py-0.5 text-[10px] font-medium',
                                menu.menu_active_status === '1' || menu.menu_active_status.toLowerCase() === 'aktif'
                                    ? 'bg-emerald-500/15 text-emerald-700'
                                    : 'bg-muted text-muted-foreground',
                            )}
                        >
                            {menu.menu_active_status}
                        </span>
                    )}
                    {menu.menu_url && (
                        <span className="max-w-28 truncate font-mono text-[10px] text-muted-foreground">
                            {menu.menu_url}
                        </span>
                    )}
                </div>
            </div>

            {hasChildren && expanded && (
                <div className="mt-0.5 flex flex-col gap-0.5">
                    {menu.children.map((child) => (
                        <MenuTreeNode key={child.menu_id} menu={child} depth={depth + 1} />
                    ))}
                </div>
            )}
        </div>
    )
}

export default function CurrentUserDebug() {
    const {
        data: menus = [],
        isLoading: isMenusLoading,
        isError: isMenusError,
    } = useQuery({
        queryKey: ['dashboard-layout-sidebar'],
        queryFn: async () => {
            try {
                const response = await apiInternal.get('/webservice/dashboard/layout/menu-items?formatter=tree')
                return (response.data ?? []) as DashboardRsMenu[]
            } catch (err) {
                throw getErrorOnCatch(err)
            }
        },
    })

    const { data: user } = useQuery({
        queryKey: ['current-user'],
        queryFn: async () => {
            try {
                const response = await apiInternal.get('/webservice/auth/current-user')
                return (response.data ?? null) as User | null
            } catch {
                return null
            }
        },
    })

    const [open, setOpen] = useState(false)
    const [activeSection, setActiveSection] = useState<'profile' | 'groups' | 'menus'>('profile')

    if (!open) {
        return (
            <div className="fixed bottom-5 transition-all duration-300 left-1/2 z-50 -translate-x-1/2">
                <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => setOpen(true)}
                    className={`w-20 hover:w-75 text-transparent hover:text-black h-7 overflow-hidden transition-all duration-300 gap-1.5 border bg-muted/30 rounded-full px-4 text-[11px] font-medium shadow-sm backdrop-blur`}
                >
                    <UserCheck className="size-3.5 text-emerald-700" />
                    <span>current user debug</span>
                    {user?.username && <span className="font-mono text-muted-foreground">{user.username}</span>}
                </Button>
            </div>
        )
    }

    return (
        <div className="fixed bottom-3 left-1/2 z-50 w-[min(94vw,680px)] -translate-x-1/2">
            <Card className="gap-0 overflow-hidden border bg-background/98 py-0 shadow-lg backdrop-blur">
                <CardHeader className="flex flex-row items-center justify-between gap-2 border-b px-3 py-2">
                    <div className="flex min-w-0 items-center gap-2">
                        <UserCheck className="size-4 shrink-0 text-emerald-700" />
                        <CardTitle className="truncate text-xs font-semibold">
                            Current User Debug {user ? `- ${user.user_name} (${user.username})` : '- Tidak ada user'}
                        </CardTitle>
                    </div>

                    <div className="flex items-center gap-1">
                        <Button
                            type="button"
                            variant={activeSection === 'profile' ? 'secondary' : 'ghost'}
                            size="xs"
                            onClick={() => setActiveSection('profile')}
                            className="h-6 px-2 text-[11px]"
                        >
                            Profil
                        </Button>
                        <Button
                            type="button"
                            variant={activeSection === 'groups' ? 'secondary' : 'ghost'}
                            size="xs"
                            onClick={() => setActiveSection('groups')}
                            className="h-6 gap-1 px-2 text-[11px]"
                        >
                            <ShieldCheck className="size-3" />
                            <span>Groups ({user?.groups?.length ?? 0})</span>
                        </Button>
                        <Button
                            type="button"
                            variant={activeSection === 'menus' ? 'secondary' : 'ghost'}
                            size="xs"
                            onClick={() => setActiveSection('menus')}
                            className="h-6 gap-1 px-2 text-[11px]"
                        >
                            <FolderTree className="size-3" />
                            <span>Menus ({menus.length})</span>
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => setOpen(false)}
                            className="size-6"
                            aria-label="Tutup debug panel"
                        >
                            <X className="size-3.5" />
                        </Button>
                    </div>
                </CardHeader>

                <CardContent className="p-0">
                    <ScrollArea className="h-64 p-3 text-xs">
                        {activeSection === 'menus' ? (
                            isMenusLoading ? (
                                <p className="text-muted-foreground">Memuat data menu RS...</p>
                            ) : isMenusError ? (
                                <p className="text-destructive">Gagal memuat data menu RS.</p>
                            ) : menus.length === 0 ? (
                                <p className="text-muted-foreground">Data menu RS kosong.</p>
                            ) : (
                                <div className="flex flex-col gap-1">
                                    {menus.map((menu) => (
                                        <MenuTreeNode key={menu.menu_id} menu={menu} />
                                    ))}
                                </div>
                            )
                        ) : !user ? (
                            <div className="flex h-full items-center justify-center text-muted-foreground">
                                Data <code className="mx-1 font-mono">user</code> belum tersedia.
                            </div>
                        ) : activeSection === 'profile' ? (
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <div className="rounded border bg-muted/30 p-2">
                                    <span className="text-[10px] text-muted-foreground">ID / User ID</span>
                                    <p className="font-mono font-medium">
                                        {user.id} / {user.user_id}
                                    </p>
                                </div>
                                <div className="rounded border bg-muted/30 p-2">
                                    <span className="text-[10px] text-muted-foreground">User Name / Username</span>
                                    <p className="font-medium">
                                        {user.user_name}{' '}
                                        <span className="font-mono text-muted-foreground">({user.username})</span>
                                    </p>
                                </div>
                                <div className="rounded border bg-muted/30 p-2">
                                    <span className="text-[10px] text-muted-foreground">Group ID / User Rule</span>
                                    <p className="font-mono">
                                        {user.group_id || '-'} · {user.user_rule || '-'}
                                    </p>
                                </div>
                                <div className="rounded border bg-muted/30 p-2">
                                    <span className="text-[10px] text-muted-foreground">Login / Lock Status</span>
                                    <p className="font-mono">
                                        {user.login_status} · Lock: {user.lock_status}
                                    </p>
                                </div>
                                <div className="rounded border bg-muted/30 p-2">
                                    <span className="text-[10px] text-muted-foreground">Default Poli / Bangsal</span>
                                    <p className="font-mono">
                                        {user.default_poli || '-'} / {user.default_bangsal || '-'}
                                    </p>
                                </div>
                                <div className="rounded border bg-muted/30 p-2">
                                    <span className="text-[10px] text-muted-foreground">
                                        Dokter ID / Perawat ID / NIK
                                    </span>
                                    <p className="font-mono">
                                        dr: {user.dr_id || '-'} · pw: {user.perawat_id || '-'} · nik:{' '}
                                        {user.nik_karyawan || '-'}
                                    </p>
                                </div>
                                <div className="rounded border bg-muted/30 p-2">
                                    <span className="text-[10px] text-muted-foreground">Last Login</span>
                                    <p className="font-mono">{user.last_login ?? '-'}</p>
                                </div>
                                <div className="rounded border bg-muted/30 p-2">
                                    <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                                        <KeyRound className="size-3" /> Change Password / Password Date
                                    </span>
                                    <p className="font-mono">
                                        {user.change_password} · {user.password_date ?? '-'}
                                    </p>
                                </div>
                            </div>
                        ) : (user.groups?.length ?? 0) === 0 ? (
                            <p className="text-muted-foreground">User tidak memiliki grup terdaftar.</p>
                        ) : (
                            <div className="flex flex-col gap-2">
                                {user.groups.map((group) => (
                                    <div key={group.id} className="rounded border bg-muted/30 p-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="font-semibold text-foreground">{group.name}</span>
                                            <span className="font-mono text-[10px] text-muted-foreground">
                                                ID: {group.id}
                                            </span>
                                        </div>
                                        <p className="mt-0.5 text-muted-foreground">{group.description || '-'}</p>
                                        <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                                            Modi: {group.modiby ?? '-'} ({group.modidate ?? '-'})
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </ScrollArea>
                </CardContent>
            </Card>
        </div>
    )
}
