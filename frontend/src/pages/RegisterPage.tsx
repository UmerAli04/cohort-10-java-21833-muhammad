
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { registerUser } from '../services/authService'

export default function RegisterPage() {
    const navigate = useNavigate()

    const [fullName, setFullName] = useState('')
    const [loginIdentifier, setLoginIdentifier] = useState('')
    const [identifierType, setIdentifierType] = useState<'EMAIL' | 'PHONE'>('EMAIL')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            await registerUser({
                fullName,
                loginIdentifier,
                identifierType,
                password,
            })
            navigate('/')
        } catch (err) {
            if (axios.isAxiosError(err)) {
                const responseData = err.response?.data

                const identifierError = responseData?.errors?.loginIdentifier

                const firstFieldError =
                    responseData?.errors &&
                    Object.values(responseData.errors).find(
                        (value): value is string => typeof value === 'string'
                    )

                setError(
                    (typeof identifierError === 'string' && identifierError) ||
                    (typeof firstFieldError === 'string' && firstFieldError) ||
                    responseData?.message ||
                    'Registration failed. Please check your details and try again.'
                )
            } else {
                setError('Something went wrong. Please try again.')
            }
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-8">
            <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-blue-600">Connectly</h1>
                    <h2 className="mt-4 text-2xl font-semibold text-slate-800">
                        Create Account
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">
                        Start managing your contacts today
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="fullName" className="mb-2 block text-sm font-medium text-slate-700">
                            Full Name
                        </label>
                        <input
                            id="fullName"
                            name="fullName"
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Enter your full name"
                            required
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    <div>
                        <label htmlFor="identifierType" className="mb-2 block text-sm font-medium text-slate-700">
                            Account Type
                        </label>
                        <select
                            id="identifierType"
                            name="identifierType"
                            value={identifierType}
                            onChange={(e) => setIdentifierType(e.target.value as 'EMAIL' | 'PHONE')}
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                        >
                            <option value="EMAIL">Email</option>
                            <option value="PHONE">Phone Number</option>
                        </select>
                    </div>

                    <div>
                        <label htmlFor="loginIdentifier" className="mb-2 block text-sm font-medium text-slate-700">
                            {identifierType === 'EMAIL' ? 'Email Address' : 'Phone Number'}
                        </label>
                        <input
                            id="loginIdentifier"
                            name="loginIdentifier"
                            type={identifierType === 'EMAIL' ? 'email' : 'tel'}
                            value={loginIdentifier}
                            onChange={(e) => setLoginIdentifier(e.target.value)}
                            placeholder={identifierType === 'EMAIL' ? 'Enter your email' : 'Enter your phone number'}
                            required
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
                            Password
                        </label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Minimum 8 characters"
                            minLength={8}
                            maxLength={100}
                            required
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>

                    {error && (
                        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                    >
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-slate-600">
                    Already have an account?{' '}
                    <Link to="/login" className="font-semibold text-blue-600 hover:underline">
                        Sign In
                    </Link>
                </p>
            </div>
        </div>
    )
}
