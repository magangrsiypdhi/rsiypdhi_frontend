import { toast } from '~/components/ui/toast'
import { Form, Link, redirect, useNavigation } from 'react-router'
import { Button } from '~/components/ui/button'
import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSeparator,
    FieldSet,
} from '~/components/ui/field'
import { Input } from '~/components/ui/input'
import { apiInternal, getErrorOnCatch } from '~/lib/axios'
import type { Route } from './+types/login-page'

export async function clientAction({ request }: Route.ClientActionArgs) {
    const formData = await request.formData()
    const email = String(formData.get('email') ?? '').trim()
    const password = String(formData.get('password') ?? '')

    try {
        await apiInternal.get('/sanctum/csrf-cookie')
        await apiInternal.post('/api/auth/login', { email, password })

        return redirect('/')
    } catch (error) {
        const apiError = getErrorOnCatch(error)
        const hasErrors = Object.keys(apiError.errors ?? {}).length > 0

        toast.add({
            title: 'Login gagal',
            description: apiError.message,
            type: 'error',
        })

        return {
            ok: false as const,
            message: apiError.message,
            ...(hasErrors ? { errors: apiError.errors } : {}),
            values: { email },
        }
    }
}

export default function LoginPage({ actionData }: Route.ComponentProps) {
    const navigation = useNavigation()
    const isSubmitting = navigation.state === 'submitting'

    const emailErrors = actionData?.errors?.email
    const passwordErrors = actionData?.errors?.password

    return (
        <div className="flex min-h-screen w-full items-center justify-center">
            <Form method="post" className="w-full max-w-xl rounded-md bg-white p-8">
                <FieldGroup>
                    <FieldSet>
                        <FieldLegend>RSIY PDHI</FieldLegend>
                        <FieldDescription>Login untuk akses resource RSIY PDHI</FieldDescription>
                        <FieldGroup>
                            <Field data-invalid={Boolean(emailErrors?.length)}>
                                <FieldLabel htmlFor="login-email">Email</FieldLabel>
                                <Input
                                    name="email"
                                    id="login-email"
                                    type="email"
                                    placeholder="nama@example.com"
                                    autoComplete="email"
                                    defaultValue={actionData?.values?.email}
                                    aria-invalid={Boolean(emailErrors?.length)}
                                    required
                                />
                                <FieldError errors={emailErrors?.map((message) => ({ message }))} />
                            </Field>
                            <Field data-invalid={Boolean(passwordErrors?.length)}>
                                <FieldLabel htmlFor="login-password">Password</FieldLabel>
                                <Input
                                    name="password"
                                    id="login-password"
                                    placeholder="••••••••"
                                    type="password"
                                    autoComplete="current-password"
                                    aria-invalid={Boolean(passwordErrors?.length)}
                                    required
                                />

                                <div className="flex items-center justify-between">
                                    <FieldDescription>Masukkan password anda</FieldDescription>
                                    <Link to="/lupa-password">
                                        <span className="text-sm text-blue-500 hover:underline">Lupa password?</span>
                                    </Link>
                                </div>
                                <FieldError errors={passwordErrors?.map((message) => ({ message }))} />
                            </Field>
                        </FieldGroup>
                    </FieldSet>
                    <FieldSeparator />
                    <Field orientation="horizontal">
                        <Button type="submit" className="w-full" disabled={isSubmitting}>
                            {isSubmitting ? 'Memproses...' : 'Login'}
                        </Button>
                    </Field>
                </FieldGroup>
            </Form>
        </div>
    )
}
