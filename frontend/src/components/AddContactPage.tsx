
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, UserPlus } from 'lucide-react'
import { createContact } from '../services/contactService'

interface AddContactPageProps {
    onContactCreated: () => void
}

function AddContactPage({ onContactCreated }: AddContactPageProps) {
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        jobTitle: '',
    })

    const [isSubmitting, setIsSubmitting] = useState(false)
    const [errorMessage, setErrorMessage] = useState('')

    type FormFieldName = keyof typeof formData

    const fields: {
        label: string
        name: FormFieldName
        placeholder: string
        type?: string
    }[] = [
            { label: 'First Name', name: 'firstName', placeholder: 'Enter first name' },
            { label: 'Last Name', name: 'lastName', placeholder: 'Enter last name' },
            { label: 'Email Address', name: 'email', placeholder: 'Enter email address', type: 'email' },
            { label: 'Phone Number', name: 'phone', placeholder: 'Enter phone number' },
            { label: 'Job Title', name: 'jobTitle', placeholder: 'Enter job title' },
        ]

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setErrorMessage('')
        setIsSubmitting(true)

        try {
            await createContact({
                firstName: formData.firstName.trim(),
                lastName: formData.lastName.trim(),
                title: formData.jobTitle.trim(),
                emails: [
                    {
                        label: 'Work',
                        emailAddress: formData.email.trim(),
                    },
                ],
                phones: [
                    {
                        label: 'Mobile',
                        phoneNumber: formData.phone.trim(),
                    },
                ],
            })
            onContactCreated()
            alert('Contact saved successfully!')
            navigate('/contacts')
        } catch (error: any) {
            console.error('Contact creation failed:', error)

            setErrorMessage(
                error.response?.data?.message ||
                'Unable to save contact. Please try again.'
            )
        } finally {
            setIsSubmitting(false)
        }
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
                    <UserPlus size={23} />
                </div>

                <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-[30px]">
                    Add New Contact
                </h2>

                <p className="mt-1.5 text-sm text-slate-500">
                    Add a new person to your contact directory.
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
                                type={field.type || 'text'}
                                value={formData[field.name]}
                                onChange={handleChange}
                                placeholder={field.placeholder}
                                required={field.name !== 'jobTitle'}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                            />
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
                        className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting ? 'Saving...' : 'Save Contact'}
                    </button>
                </div>
            </form>
        </div>
    )
}

export default AddContactPage
