import type { User } from './types'

export function requireUserGroupIds(currentUser: User, roles: string[]) {
    return currentUser.groups.some((group) => roles.includes(group.id))
}
