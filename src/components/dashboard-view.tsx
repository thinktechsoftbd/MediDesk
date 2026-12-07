"use client";

import Link from "@/components/app-link";
import { Users, ClipboardList, Pill, CalendarClock, Loader2 } from "lucide-react";
import { Card, Badge } from "@/components/ui";
import MonthBarChart from "@/components/month-bar-chart";
import { useOpenPrescription } from "@/components/use-open-prescription";

// Stat cards, this month's charts and recent patients (collections are on the Finance Desk)
export default function DashboardView({ d }: { d: any }) {
    // a recent patient opens their prescription, as in patient search
    const { openPrescription, opening } = useOpenPrescription();
    const stats: any[] = [
        { label: "Active Patients", value: d.patients, icon: Users, tone: "bg-teal-50 border-teal-100", chip: "bg-teal-100 text-teal-700", href: "/patients", tip: "Open patient list" },
        { label: "Case Histories", value: d.cases, icon: ClipboardList, tone: "bg-sky-50 border-sky-100", chip: "bg-sky-100 text-sky-700", href: "/cases/list", tip: "Open case history list" },
        { label: "Prescriptions", value: d.prescriptions, icon: Pill, tone: "bg-violet-50 border-violet-100", chip: "bg-violet-100 text-violet-700" },
        {
            label: "Today's Appointments",
            value: d.todayAppointments,
            icon: CalendarClock,
            tone: "bg-amber-50 border-amber-100",
            chip: "bg-amber-100 text-amber-700",
            href: "/follow-ups",
            tip: "Open Next Follow-up list",
        },
    ];

    return (
        <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((s) => {
                    const card = (
                        <div className={`flex h-full items-center gap-3 rounded-2xl border p-4 ${s.tone}`}>
                            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${s.chip}`}>
                                <s.icon size={20} />
                            </span>
                            <div className="min-w-0">
                                <div className="truncate text-xs font-medium text-slate-600">{s.label}</div>
                                <div className="text-xl font-bold text-slate-900">{s.value}</div>
                            </div>
                        </div>
                    );
                    return s.href ? (
                        <Link key={s.label} href={s.href} className="block transition hover:-translate-y-0.5" title={s.tip}>
                            {card}
                        </Link>
                    ) : (
                        <div key={s.label}>{card}</div>
                    );
                })}
            </div>

            {d.month && (
                <>
                    <h2 className="mb-2 mt-4 text-sm font-semibold uppercase tracking-wide text-slate-500">{d.month.label}</h2>
                    <div className="grid gap-3 lg:grid-cols-2">
                        <MonthBarChart title="Patient Enrollment" data={d.month.enrollment} color="#6366f1" today={d.month.today} href="/patients" />
                        <MonthBarChart title="Follow-ups" data={d.month.followUps} color="#d97706" today={d.month.today} href="/follow-ups" />
                    </div>
                </>
            )}

            <Card className="mt-4 p-4">
                <div className="mb-2 flex justify-between">
                    <h2 className="font-semibold">Recent Patients</h2>
                    <Badge>Live</Badge>
                </div>
                <div className="-mx-2 divide-y">
                    {d.recentPatients.map((p: any) => (
                        <button
                            key={p.id}
                            type="button"
                            onClick={() => openPrescription(p)}
                            disabled={opening !== null}
                            title="Write prescription"
                            className="flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-left text-sm hover:bg-teal-50 disabled:cursor-wait"
                        >
                            <span className="flex min-w-0 items-center font-medium text-slate-800">
                                {opening === p.id && <Loader2 size={14} className="mr-1.5 shrink-0 animate-spin text-teal-700" />}
                                <span className="truncate">{p.name}</span>
                                {p.patientNo && <span className="ml-1.5 shrink-0 text-xs font-normal text-slate-500">({p.patientNo})</span>}
                            </span>
                            <span className="shrink-0 text-slate-500">{p.phone}</span>
                        </button>
                    ))}
                </div>
            </Card>
        </>
    );
}
