import { api } from './axios'
import type { DashboardRsMenu, User } from './types'

export async function requireCurrentUser() {
    const response = await api.get('/api/auth/current-user')
    return response.data as User
}

type RequireUserGroupIds = {
    isExist: boolean
}

export function requireUserGroupIds(currentUser: User, roles: string[]): RequireUserGroupIds {
    const isExist = currentUser.groups.some((group) => roles.includes(group.id))
    return { isExist }
}

export async function requireDashboardListMenu() {
    const data = await api.get('/api/dashboard/layout/menu-items?formatter=tree')
    return data.data as DashboardRsMenu[]
}
