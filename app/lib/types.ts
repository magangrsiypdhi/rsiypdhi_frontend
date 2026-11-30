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
