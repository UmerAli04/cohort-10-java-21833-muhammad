
import api from './api'

export interface ContactEmail {
    id?: number
    label: string
    emailAddress: string
}

export interface ContactPhone {
    id?: number
    label: string
    phoneNumber: string
}

export interface CreateContactRequest {
    firstName: string
    lastName: string
    title: string
    emails: ContactEmail[]
    phones: ContactPhone[]
}

export const createContact = async (
    contactData: CreateContactRequest
) => {
    const response = await api.post('/contacts', contactData)
    return response.data
}

export const getContactById = async (id: number) => {
    const response = await api.get(`/contacts/${id}`)
    return response.data
}

export const updateContact = async (
    id: number,
    contactData: CreateContactRequest
) => {
    const response = await api.put(`/contacts/${id}`, contactData)
    return response.data
}

export const getContacts = async (page = 0, size = 10) => {
    const response = await api.get('/contacts', {
        params: { page, size },
    })
    return response.data
}

export const deleteContact = async (id: number) => {
    await api.delete(`/contacts/${id}`)
}

export const searchContacts = async (
    keyword: string,
    page = 0,
    size = 10
) => {
    const response = await api.get('/contacts/search', {
        params: { keyword, page, size },
    })
    return response.data
}
