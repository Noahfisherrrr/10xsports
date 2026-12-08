import { Formik, Form, Field, type FormikHelpers, type ErrorMessageProps } from 'formik'
import { ErrorMessage } from 'formik'
import * as Yup from 'yup'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import SocialSignInButtons from '../components/auth/SocialSignInButtons'

interface LoginFormValues {
  email: string
  password: string
}

const LoginSchema = Yup.object({
  email: Yup.string().trim().email('Enter a valid email address').required('Email is required'),
  password: Yup.string().required('Password is required').min(6, 'Password must be at least 6 characters'),
})

function FieldError({ name }: { name: ErrorMessageProps['name'] }) {
  return <ErrorMessage name={name}>{(msg) => <p className="mt-1 text-xs text-red-600">{msg}</p>}</ErrorMessage>
}

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [formError, setFormError] = useState<string | null>(null)

  // /checkout and other protected pages hand us back { from } in location
  // state so a successful sign-in returns the user where they started.
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/account'

  async function handleSubmit(values: LoginFormValues, helpers: FormikHelpers<LoginFormValues>): Promise<void> {
    setFormError(null)
    try {
      await signIn({ email: values.email.trim(), password: values.password })
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      helpers.setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 lg:px-8">
      <h1 className="text-2xl font-bold uppercase">Sign In</h1>
      <div className="mt-6">
        <SocialSignInButtons onError={setFormError} />
      </div>
      <div className="my-6 flex items-center gap-3 text-xs uppercase text-black/40">
        <span className="h-px flex-1 bg-black/10" />
        or
        <span className="h-px flex-1 bg-black/10" />
      </div>
      <Formik<LoginFormValues>
        initialValues={{ email: '', password: '' }}
        validationSchema={LoginSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form className="space-y-4" noValidate>
            <div>
              <Field
                type="email"
                name="email"
                placeholder="Email"
                autoComplete="email"
                className="w-full border border-black/20 px-3 py-2 text-sm focus:border-black focus:outline-none"
              />
              <FieldError name="email" />
            </div>
            <div>
              <Field
                type="password"
                name="password"
                placeholder="Password"
                autoComplete="current-password"
                className="w-full border border-black/20 px-3 py-2 text-sm focus:border-black focus:outline-none"
              />
              <FieldError name="password" />
            </div>
            {formError && <p className="text-sm text-red-600">{formError}</p>}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-brand-black py-3 text-sm font-semibold uppercase text-brand-white disabled:opacity-40"
            >
              {isSubmitting ? 'Signing in…' : 'Sign In'}
            </button>
          </Form>
        )}
      </Formik>
      <p className="mt-4 text-sm text-black/60">
        No account? <Link to="/register" className="underline">Create one</Link>.
      </p>
    </div>
  )
}
