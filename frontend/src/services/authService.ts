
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

export const getCurrentUser = (): AuthResponse | null => {
    const storedUser = localStorage.getItem('user')

    if (!storedUser) {
        return null
    }

    try {
        return JSON.parse(storedUser) as AuthResponse
    } catch {
        localStorage.removeItem('user')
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
