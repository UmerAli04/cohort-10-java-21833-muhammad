
import { useEffect, useState, useRef } from 'react'
import {
  Plus,
  Download,
  CalendarDays,
} from 'lucide-react'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import DashboardStats from './components/DashboardStats'
import ContactGrowthChart from './components/ContactGrowthChart'
import ContactActivity from './components/ContactActivity'
import RecentContacts from './components/RecentContacts'
import ContactsPage from './components/ContactsPage'
import AddContactPage from './components/AddContactPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import EditContactPage from './pages/EditContactPage'
import { getContacts, searchContacts } from './services/contactService'
import { Route, Routes, useNavigate, Navigate } from 'react-router-dom'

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

interface BackendContact {
  id: number
  firstName: string
  lastName: string
  title: string | null
  emails: { emailAddress: string; label: string }[]
  phones: { phoneNumber: string; label: string }[]
  createdAt: string
}

function App() {
  const [search, setSearch] = useState('')
  const [contacts, setContacts] = useState<Contact[]>([])
  const [totalContacts, setTotalContacts] = useState(0)
  const [currentPage, setCurrentPage] = useState(0)
  const lastSuccessfulPage = useRef(0)
  const [totalPages, setTotalPages] = useState(0)
  const [mobileMenu, setMobileMenu] = useState(false)
  const token = localStorage.getItem('token')

  const navigate = useNavigate()
  const [refreshContacts, setRefreshContacts] = useState(0)
  const [isDarkMode, setIsDarkMode] = useState(
    () => localStorage.getItem('theme') === 'dark'
  )
  useEffect(() => {
    setCurrentPage(0)
    lastSuccessfulPage.current = 0
  }, [search])

  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light')
  }, [isDarkMode])

  useEffect(() => {
    let isCancelled = false

    const fetchContacts = async () => {
      try {
        const keyword = search.trim()

        const response = keyword
          ? await searchContacts(keyword, currentPage, 10)
          : await getContacts(currentPage, 10)

        if (isCancelled) return

        setTotalPages(response.totalPages)

        if (!keyword) {
          setTotalContacts(response.totalElements)
        }

        // Handle page changes after contact deletion.
        if (response.totalPages === 0) {
          setContacts([])
          lastSuccessfulPage.current = 0

          if (currentPage !== 0) {
            setCurrentPage(0)
          }

          return
        }

        if (currentPage >= response.totalPages) {
          lastSuccessfulPage.current = Math.min(
            lastSuccessfulPage.current,
            response.totalPages - 1
          )

          setCurrentPage(response.totalPages - 1)
          return
        }

        const formattedContacts: Contact[] = response.content.map(
          (contact: BackendContact) => ({
            id: contact.id,
            name: `${contact.firstName} ${contact.lastName}`,
            email: contact.emails?.[0]?.emailAddress || 'No email',
            company: contact.title || '—',
            phone: contact.phones?.[0]?.phoneNumber || 'No phone',
            status: '—',
            date: contact.createdAt
              ? new Date(contact.createdAt).toLocaleDateString()
              : '—',
            initials: `${contact.firstName.charAt(0)}${contact.lastName.charAt(0)}`.toUpperCase(),
            color: 'bg-blue-100 text-blue-700',
          })
        )

        setContacts(formattedContacts)
        lastSuccessfulPage.current = currentPage
      } catch (error) {
        if (!isCancelled) {
          console.error('Failed to fetch contacts:', error)

          // Restore the last page whose data loaded successfully.
          if (currentPage !== lastSuccessfulPage.current) {
            setCurrentPage(lastSuccessfulPage.current)
          }
        }
      }
    }

    fetchContacts()

    return () => {
      isCancelled = true
    }
  }, [search, currentPage, refreshContacts, token])

  const filteredContacts = contacts

  if (!token) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }
  return (
    <div className={`${isDarkMode ? 'dark min-h-screen bg-[#0b1120] text-slate-100' : 'min-h-screen bg-[#f7f8fc] text-slate-900'}`}>
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <Sidebar
          mobileMenu={mobileMenu}
          setMobileMenu={setMobileMenu}
          totalContacts={totalContacts}
        />

        {/* Main content */}
        <main className="min-w-0 flex-1">
          {/* Topbar */}
          <Header
            search={search}
            setSearch={setSearch}
            setMobileMenu={setMobileMenu}
            isDarkMode={isDarkMode}
            setIsDarkMode={setIsDarkMode}
          />

          <div className="mx-auto max-w-[1500px] p-5 md:p-9">
            <Routes>
              {/* Dashboard Page */}
              <Route
                path="/"
                element={
                  <>
                    {/* Heading */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div>
                        <div className="mb-2 flex items-center gap-2">
                          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                            Workspace overview
                          </span>
                          <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            All systems operational
                          </span>
                        </div>
                        <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-[30px]">
                          Good morning, Umer <span>👋</span>
                        </h2>
                        <p className="mt-1.5 text-sm text-slate-500">
                          Here’s what’s happening with your contacts today.
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm hover:bg-slate-50">
                          <Download size={16} />
                          <span className="hidden sm:inline">Export</span>
                        </button>
                        <button
                          onClick={() => navigate('/contacts/new')}
                          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
                        >
                          <Plus size={17} /> Add contact
                        </button>
                      </div>
                    </div>

                    {/* Statistics */}
                    <div className="mt-8">
                      <DashboardStats
                        totalContacts={totalContacts}
                      />
                    </div>

                    {/* Analytics */}
                    <div className="mt-6 grid gap-5 xl:grid-cols-[1.65fr_1fr]">
                      <ContactGrowthChart totalContacts={totalContacts} />
                      <ContactActivity totalContacts={totalContacts} />
                    </div>
                    {/* Contacts table */}
                    <RecentContacts
                      search={search}
                      setSearch={setSearch}
                      filteredContacts={filteredContacts}
                      totalContacts={totalContacts}
                      onContactDeleted={() =>
                        setRefreshContacts((prev) => prev + 1)
                      }
                      currentPage={currentPage}
                      totalPages={totalPages}
                      onPageChange={setCurrentPage}
                    />

                    <footer className="mt-8 flex flex-col justify-between gap-2 pb-4 text-[11px] text-slate-400 sm:flex-row">
                      <p>© 2026 Connectly. All rights reserved.</p>
                      <p className="flex items-center gap-1">
                        <CalendarDays size={12} />
                        Your contacts, beautifully organized.
                      </p>
                    </footer>
                  </>
                }
              />

              {/* Contacts Page */}
              <Route
                path="/contacts"
                element={
                  <ContactsPage
                    search={search}
                    setSearch={setSearch}
                    filteredContacts={filteredContacts}
                    totalContacts={totalContacts}
                    onContactDeleted={() =>
                      setRefreshContacts((prev) => prev + 1)
                    }
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                }
              />

              {/* Add Contact Page */}
              <Route
                path="/contacts/new"
                element={
                  <AddContactPage
                    onContactCreated={() =>
                      setRefreshContacts((prev) => prev + 1)
                    }
                  />
                }
              />
              {/* Edit Contact Page */}
              <Route
                path="/contacts/edit/:id"
                element={
                  <EditContactPage
                    onContactUpdated={() =>
                      setRefreshContacts((prev) => prev + 1)
                    }
                  />
                }
              />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  )
}

export default App
