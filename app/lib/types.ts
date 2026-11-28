export type DashboardRsMenu = {
    menu_id: string
    menu_name: string
    parent_menu: string
    menu_form: string
    menu_url: string | null
    menu_no: string
    menu_image: string | null
    menu_level: string | number
    active_status: string
    dir: string | null
    setting_user: string | null
    children: DashboardRsMenu[]
}

export type UserGroup = {
    id: string
    name: string
    description: string
    modiby: string | null
    modidate: string | null
}

export type User = {
    id: string
    user_id: string
    group_id: string
    user_name: string
    login_status: string
    last_login: string | null
    lock_status: string
    change_password: string
    password_date: string | null
    user_rule: string
    modiby: string | null
    modidate: string | null
    default_poli: string
    default_bangsal: string
    dr_id: string
    perawat_id: string
    nik_karyawan: string | null
    user_asli: string | null
    menu_user: string | null
    username: string
    groups: UserGroup[]
}
