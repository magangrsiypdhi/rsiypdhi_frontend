import { type RouteConfig, index, route } from '@react-router/dev/routes'

export default [
    index('features/landing/pages/landing-page.tsx'),
    route('login', 'features/auth/pages/login-page.tsx'),
    route('register', 'features/auth/pages/register-page.tsx'),
    route('lupa-password', 'features/auth/pages/lupa-password-page.tsx'),
] satisfies RouteConfig
