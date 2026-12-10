import { apiInternal } from './axios'
import type { User } from './types'

export async function requireCurrentUser() {
    const response = await apiInternal.get('/webservice/auth/current-user')
    const data = response.data as User
    return data
}

type RequireUserGroupIds = {
    isExist: boolean
}

export function requireUserGroupIds(currentUser: User, roles: string[]): RequireUserGroupIds {
    const isExist = currentUser.groups.some((group) => roles.includes(group.id))
    return { isExist }
}
