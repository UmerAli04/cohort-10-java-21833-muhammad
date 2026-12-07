
import RecentContacts from './RecentContacts'

interface Contact {
    id: number
    name: string
    email: string
    company: string
    phone: string
    status: string
    date: string
    initials: string
    color: string
}

interface ContactsPageProps {
    search: string
    setSearch: (value: string) => void
    filteredContacts: Contact[]
    totalContacts: number
    currentPage: number
    totalPages: number
    onPageChange: (page: number) => void
    onContactDeleted: () => void
}

function ContactsPage({
    search,
    setSearch,
    filteredContacts,
    totalContacts,
    onContactDeleted,
    currentPage,
    totalPages,
    onPageChange,
}: ContactsPageProps) {
    return (
        <div>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-[30px]">
                        All Contacts
                    </h2>
                    <p className="mt-1.5 text-sm text-slate-500">
                        View and manage all your contacts in one place.
                    </p>
                </div>
            </div>

            <div className="mt-6">
                <RecentContacts
                    search={search}
                    setSearch={setSearch}
                    filteredContacts={filteredContacts}
                    totalContacts={totalContacts}
                    onContactDeleted={onContactDeleted}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={onPageChange}
                />
            </div>
        </div>
    )
}

export default ContactsPage
