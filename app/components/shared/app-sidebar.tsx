import { useQuery } from '@tanstack/react-query'
import { GalleryVerticalEndIcon } from 'lucide-react'
import * as React from 'react'
import { NavMenu, NavMenuSkeleton } from '~/components/shared/nav-menu'
import { NavUser } from '~/components/shared/nav-user'
import { TeamSwitcher } from '~/components/shared/team-switcher'
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from '~/components/ui/sidebar'
import { apiInternal, getErrorOnCatch } from '~/lib/axios'
import { parseDashboardMenu, type DashboardRsMenuList } from '~/lib/utils'

const data = {
    user: {
        name: 'shadcn',
        email: 'm@example.com',
        avatar: '/placeholder.svg',
    },
    teams: [
        {
            name: 'SIMRS Rsiy Pdhi',
            logo: <GalleryVerticalEndIcon />,
            plan: 'Enterprise',
        },
    ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const {
        data: menuListData,
        isLoading,
        isError,
    } = useQuery({
        queryKey: ['dashboard-layout-sidebar'],
        queryFn: async () => {
            try {
                const data = await apiInternal.get('/api/dashboard/layout/menu-items')
                const menuList = data.data as DashboardRsMenuList
                return parseDashboardMenu(menuList)
            } catch (err) {
                const getErrObject = getErrorOnCatch(err)
                return getErrObject
            }
        },
    })

    console.log(menuListData)

    return (
        <Sidebar collapsible="offcanvas" {...props} variant="floating">
            <SidebarHeader>
                <TeamSwitcher teams={data.teams} />
            </SidebarHeader>
            <SidebarContent>
                {isLoading ? (
                    <NavMenuSkeleton />
                ) : (
                    <NavMenu items={Array.isArray(menuListData) && !isError ? menuListData : []} />
                )}
            </SidebarContent>
            <SidebarFooter>
                <NavUser user={data.user} />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    )
}
