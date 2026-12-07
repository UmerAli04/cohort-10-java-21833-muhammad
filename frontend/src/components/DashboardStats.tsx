
import { Users } from 'lucide-react'

interface DashboardStatsProps {
    totalContacts: number
}

function DashboardStats({ totalContacts }: DashboardStatsProps) {
    return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">
                        Total Contacts
                    </p>

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <Users size={21} />
                    </div>
                </div>

                <div className="mt-5">
                    <h3 className="text-2xl font-bold text-slate-900">
                        {totalContacts.toLocaleString()}
                    </h3>
                </div>

                <p className="mt-2 text-xs text-slate-400">
                    Total contacts in your account
                </p>
            </div>
        </div>
    )
}

export default DashboardStats
