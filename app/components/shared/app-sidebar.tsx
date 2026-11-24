'use client'

import { useQuery } from '@tanstack/react-query'
import {
    GalleryVerticalEndIcon,
    HomeIcon,
    KeyRoundIcon,
    LayoutDashboardIcon,
    LogInIcon,
    Settings2Icon,
    ShieldCheckIcon,
    StethoscopeIcon,
} from 'lucide-react'
import * as React from 'react'
import { NavMain } from '~/components/shared/nav-main'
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
    navMain: [
        {
            title: 'Beranda',
            url: '/',
            icon: <HomeIcon />,
        },
        {
            title: 'Dashboard',
            url: '/dashboard',
            icon: <LayoutDashboardIcon />,
            isActive: true,
            items: [
                {
                    title: 'Pemeriksaan',
                    url: '/dashboard/pemeriksaan',
                    icon: <StethoscopeIcon />,
                },
                {
                    title: 'Pengaturan',
                    url: '/dashboard/settings',
                    icon: <Settings2Icon />,
                },
            ],
        },
        {
            title: 'Autentikasi',
            url: '#',
            icon: <ShieldCheckIcon />,
            items: [
                {
                    title: 'Login',
                    url: '/login',
                    icon: <LogInIcon />,
                },
                {
                    title: 'Lupa Password',
                    url: '/ubah-password',
                    icon: <KeyRoundIcon />,
                },
            ],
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
                const data = await apiInternal.get('/api/dashboard-layout/sidebar-menu-list')
                const menuList = data.data as DashboardRsMenuList
                return parseDashboardMenu(menuList)
            } catch (err) {
                const getErrObject = getErrorOnCatch(err)
                return getErrObject
            }
        },
    })

    console.log({ menuListData, isLoading, isError })

    return (
        <Sidebar collapsible="icon" {...props}>
            <SidebarHeader>
                <TeamSwitcher teams={data.teams} />
            </SidebarHeader>
            <SidebarContent>
                {/* recursive style list menu, data coming from @menuListData */}
                <NavMain items={data.navMain} />
            </SidebarContent>
            <SidebarFooter>
                <NavUser user={data.user} />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    )
}
