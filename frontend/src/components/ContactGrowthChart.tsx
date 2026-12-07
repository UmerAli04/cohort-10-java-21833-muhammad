
import { CalendarDays, TrendingUp } from 'lucide-react'

interface ContactGrowthChartProps {
    totalContacts: number
}

function ContactGrowthChart({ totalContacts }: ContactGrowthChartProps) {
    return (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h3 className="text-base font-bold text-slate-900">
                        Contact Growth
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                        Overview of your contact collection
                    </p>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600">
                    <CalendarDays size={14} />
                    All time
                </div>
            </div>

            <div className="mt-8 flex min-h-52 flex-col items-center justify-center rounded-xl bg-blue-50/70 p-6 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                    <TrendingUp size={26} />
                </div>

                <h2 className="mt-4 text-3xl font-bold text-slate-900">
                    {totalContacts.toLocaleString()}
                </h2>

                <p className="mt-2 text-sm font-medium text-slate-600">
                    Total contacts
                </p>

                <p className="mt-1 text-xs text-slate-400">
                    Current contacts in your account
                </p>
            </div>
        </div>
    )
}

export default ContactGrowthChart
