
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react'
import {
    getContactById,
    updateContact,
    type ContactEmail,
    type ContactPhone,
} from '../services/contactService'

interface EditContactPageProps {
    onContactUpdated: () => void
}

interface ContactDetails {
    firstName: string
    lastName: string
    title: string | null
    emails: ContactEmail[]
    phones: ContactPhone[]
}

function EditContactPage({ onContactUpdated }: EditContactPageProps) {
    const navigate = useNavigate()
    const { id } = useParams()

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        jobTitle: '',
    })

    const [emails, setEmails] = useState<ContactEmail[]>([])
    const [phones, setPhones] = useState<ContactPhone[]>([])

    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')

    const fields: {
        label: string
        name: keyof typeof formData
    }[] = [
            { label: 'First Name', name: 'firstName' },
            { label: 'Last Name', name: 'lastName' },
            { label: 'Job Title', name: 'jobTitle' },
        ]

    useEffect(() => {
        const fetchContact = async () => {
            try {
                if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {
                    throw new Error('Invalid contact ID.')
                }

                const contact: ContactDetails = await getContactById(Number(id))

                setFormData({
                    firstName: contact.firstName || '',
                    lastName: contact.lastName || '',
                    jobTitle: contact.title || '',
                })

                setEmails(contact.emails || [])
                setPhones(contact.phones || [])
            } catch (error: unknown) {
                console.error('Failed to load contact:', error)
                setErrorMessage(
                    error instanceof Error
                        ? error.message
                        : 'Unable to load contact.'
                )
            } finally {
                setIsLoading(false)
            }
        }

        fetchContact()
    }, [id])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleEmailChange = (
        index: number,
        field: keyof ContactEmail,
        value: string
    ) => {
        setEmails((prev) =>
            prev.map((email, i) =>
                i === index ? { ...email, [field]: value } : email
            )
        )
        setErrorMessage('')
    }

    const handlePhoneChange = (
        index: number,
        field: keyof ContactPhone,
        value: string
    ) => {
        setPhones((prev) =>
            prev.map((phone, i) =>
                i === index ? { ...phone, [field]: value } : phone
            )
        )
        setErrorMessage('')
    }


    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!id) return

        setErrorMessage('')

        const hasIncompleteEmail = emails.some(
            (email) => !email.label.trim() || !email.emailAddress.trim()
        )

        const hasIncompletePhone = phones.some(
            (phone) => !phone.label.trim() || !phone.phoneNumber.trim()
        )

        if (hasIncompleteEmail || hasIncompletePhone) {
            if (hasIncompleteEmail && hasIncompletePhone) {
                setErrorMessage(
                    'Please complete or remove all incomplete email and phone entries.'
                )
            } else if (hasIncompleteEmail) {
                setErrorMessage(
                    'Please complete or remove all incomplete email entries.'
                )
            } else {
                setErrorMessage(
                    'Please complete or remove all incomplete phone entries.'
                )
            }
            return
        }

        setIsSubmitting(true)

        try {
            await updateContact(Number(id), {
                firstName: formData.firstName.trim(),
                lastName: formData.lastName.trim(),
                title: formData.jobTitle.trim(),
                emails: emails.map((email) => ({
                    ...email,
                    label: email.label.trim(),
                    emailAddress: email.emailAddress.trim(),
                })),
                phones: phones.map((phone) => ({
                    ...phone,
                    label: phone.label.trim(),
                    phoneNumber: phone.phoneNumber.trim(),
                })),
            })

            onContactUpdated()
            alert('Contact updated successfully!')
            navigate('/contacts')
        } catch (error: unknown) {
            console.error('Contact update failed:', error)
            setErrorMessage(
                'Unable to update contact. Please check your details and try again.'
            )
        } finally {
            setIsSubmitting(false)
        }
    }

    if (isLoading) {
        return <p className="p-6 text-sm text-slate-500">Loading contact...</p>
    }

    if (errorMessage && !formData.firstName && !formData.lastName) {
        return (
            <div className="mx-auto max-w-4xl">
                <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
                    {errorMessage}
                </p>
                <button
                    onClick={() => navigate('/contacts')}
                    className="mt-4 text-sm font-semibold text-blue-600"
                >
                    Back to Contacts
                </button>
            </div>
        )
    }

    return (
        <div className="mx-auto max-w-4xl">
            <button
                onClick={() => navigate('/contacts')}
                className="mb-6 flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
            >
                <ArrowLeft size={17} />
                Back to Contacts
            </button>

            <div className="mb-6">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                    <Pencil size={23} />
                </div>

                <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-[30px]">
                    Edit Contact
                </h2>

                <p className="mt-1.5 text-sm text-slate-500">
                    Update the details of this contact.
                </p>
            </div>

            <form
                onSubmit={handleSubmit}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8"
            >
                <div className="grid gap-5 sm:grid-cols-2">
                    {fields.map((field) => (
                        <div key={field.name}>
                            <label
                                htmlFor={field.name}
                                className="mb-2 block text-sm font-semibold text-slate-700"
                            >
                                {field.label}
                            </label>
                            <input
                                id={field.name}
                                name={field.name}
                                value={formData[field.name]}
                                onChange={handleChange}
                                required={field.name !== 'jobTitle'}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                            />
                        </div>
                    ))}
                </div>

                <div className="mt-8 border-t border-slate-100 pt-6">
                    <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-base font-bold text-slate-900">
                            Email Addresses
                        </h3>
                        <button
                            type="button"
                            onClick={() => {
                                setEmails((prev) => [
                                    ...prev,
                                    { label: 'Work', emailAddress: '' },
                                ])
                                setErrorMessage('')
                            }}
                            className="flex items-center gap-1 text-sm font-semibold text-blue-600"
                        >
                            <Plus size={16} /> Add Email
                        </button>
                    </div>

                    {emails.map((email, index) => (
                        <div
                            key={email.id ?? `new-email-${index}`}
                            className="mb-4 grid gap-3 sm:grid-cols-[1fr_2fr_auto]"
                        >
                            <input
                                aria-label={`Email ${index + 1} label`}
                                value={email.label}
                                onChange={(e) =>
                                    handleEmailChange(index, 'label', e.target.value)
                                }
                                placeholder="Label (Work, Personal)"
                                className="min-w-0 rounded-xl border border-slate-200 px-4 py-3 text-sm"
                            />
                            <input
                                aria-label={`Email ${index + 1} address`}
                                type="email"
                                value={email.emailAddress}
                                onChange={(e) =>
                                    handleEmailChange(index, 'emailAddress', e.target.value)
                                }
                                placeholder="Email address"
                                className="min-w-0 rounded-xl border border-slate-200 px-4 py-3 text-sm"
                            />
                            <button
                                type="button"
                                aria-label={`Remove email ${index + 1}`}
                                onClick={() => {
                                    setEmails((prev) =>
                                        prev.filter((_, i) => i !== index)
                                    )
                                    setErrorMessage('')
                                }}
                                className="flex items-center justify-center rounded-xl px-3 text-red-500 hover:bg-red-50"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ))}
                </div>

                <div className="mt-8 border-t border-slate-100 pt-6">
                    <div className="mb-4 flex items-center justify-between">
                        <h3 className="text-base font-bold text-slate-900">
                            Phone Numbers
                        </h3>
                        <button
                            type="button"
                            onClick={() => {
                                setPhones((prev) => [
                                    ...prev,
                                    { label: 'Mobile', phoneNumber: '' },
                                ])
                                setErrorMessage('')
                            }}
                            className="flex items-center gap-1 text-sm font-semibold text-blue-600"
                        >
                            <Plus size={16} /> Add Phone
                        </button>
                    </div>

                    {phones.map((phone, index) => (
                        <div
                            key={phone.id ?? `new-phone-${index}`}
                            className="mb-4 grid gap-3 sm:grid-cols-[1fr_2fr_auto]"
                        >
                            <input
                                aria-label={`Phone ${index + 1} label`}
                                value={phone.label}
                                onChange={(e) =>
                                    handlePhoneChange(index, 'label', e.target.value)
                                }
                                placeholder="Label (Mobile, Home)"
                                className="min-w-0 rounded-xl border border-slate-200 px-4 py-3 text-sm"
                            />
                            <input
                                aria-label={`Phone ${index + 1} number`}
                                value={phone.phoneNumber}
                                onChange={(e) =>
                                    handlePhoneChange(index, 'phoneNumber', e.target.value)
                                }
                                placeholder="Phone number"
                                className="min-w-0 rounded-xl border border-slate-200 px-4 py-3 text-sm"
                            />
                            <button
                                type="button"
                                aria-label={`Remove phone ${index + 1}`}
                                onClick={() => {
                                    setPhones((prev) =>
                                        prev.filter((_, i) => i !== index)
                                    )
                                    setErrorMessage('')
                                }}
                                className="flex items-center justify-center rounded-xl px-3 text-red-500 hover:bg-red-50"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ))}
                </div>

                {errorMessage && (
                    <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                        {errorMessage}
                    </p>
                )}

                <div className="mt-8 flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row">
                    <button
                        type="button"
                        onClick={() => navigate('/contacts')}
                        className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting ? 'Updating...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    )
}

export default EditContactPage
