import type { Config } from '@react-router/dev/config'

export default {
    // Disable runtime SSR: routes are rendered and loaders run on the client (SPA).
    ssr: false,
} satisfies Config
