
import { Users } from 'lucide-react'

interface ContactActivityProps {
    totalContacts: number
}

function ContactActivity({ totalContacts }: ContactActivityProps) {
    return (
        <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div>
                <h3 className="font-bold text-slate-900">Contact Overview</h3>
                <p className="mt-1 text-xs text-slate-400">
                    Your contact collection summary
                </p>
            </div>

            <div className="mt-8 flex flex-col items-center justify-center">
                <div className="flex h-44 w-44 items-center justify-center rounded-full border-[12px] border-blue-100">
                    <div className="flex flex-col items-center justify-center">
                        <Users size={24} className="text-blue-600" />
                        <span className="mt-2 text-2xl font-bold text-slate-900">
                            {totalContacts.toLocaleString()}
                        </span>
                        <span className="mt-1 text-xs text-slate-400">
                            Total contacts
                        </span>
                    </div>
                </div>
            </div>

            <div className="mt-8 rounded-xl bg-blue-50 p-3 text-center">
                <p className="text-xs font-medium text-blue-700">
                    All contacts in your account
                </p>
            </div>
        </section>
    )
}

export default ContactActivity
