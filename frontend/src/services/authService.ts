
import api from './api'

export interface AuthResponse {
    token: string
    userId: number
    fullName: string
    loginIdentifier: string
    identifierType: string
}

export interface LoginRequest {
    loginIdentifier: string
    password: string
}

export interface RegisterRequest {
    fullName: string
    loginIdentifier: string
    identifierType: 'EMAIL' | 'PHONE'
    password: string
}


const isAuthResponse = (value: unknown): value is AuthResponse => {
    if (typeof value !== 'object' || value === null) {
        return false
    }

    const user = value as Record<string, unknown>

    return (
        typeof user.token === 'string' &&
        user.token.trim().length > 0 &&
        typeof user.userId === 'number' &&
        Number.isFinite(user.userId) &&
        typeof user.fullName === 'string' &&
        user.fullName.trim().length > 0 &&
        typeof user.loginIdentifier === 'string' &&
        user.loginIdentifier.trim().length > 0 &&
        typeof user.identifierType === 'string' &&
        user.identifierType.trim().length > 0
    )
}

const removeStoredUser = (): void => {
    try {
        localStorage.removeItem('user')
    } catch {
        // Storage cleanup is best-effort.
    }
}

export const getCurrentUser = (): AuthResponse | null => {
    try {
        const storedUser = localStorage.getItem('user')

        if (!storedUser) {
            return null
        }

        const parsedUser: unknown = JSON.parse(storedUser)

        if (!isAuthResponse(parsedUser)) {
            removeStoredUser()
            return null
        }

        return parsedUser
    } catch {
        removeStoredUser()
        return null
    }
}


export const loginUser = async (
    credentials: LoginRequest,
): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>(
        '/auth/login',
        credentials,
    )

    localStorage.setItem('token', response.data.token)
    localStorage.setItem('user', JSON.stringify(response.data))

    return response.data
}

export const registerUser = async (
    userData: RegisterRequest,
): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>(
        '/auth/register',
        userData,
    )

    localStorage.setItem('token', response.data.token)
    localStorage.setItem('user', JSON.stringify(response.data))

    return response.data
}

export const logoutUser = (): void => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
}
