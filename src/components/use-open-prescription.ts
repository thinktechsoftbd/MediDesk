"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

// Click a patient -> their prescription: the latest open case, else a new case for today
// (POST /api/patients/{id}/rx-case). No case and no right to open one -> their case history.
// leaving: run just before the page changes (e.g. close a search popup).
export function useOpenPrescription(leaving?: () => void) {
    const router = useRouter();
    const [opening, setOpening] = useState<number | null>(null);

    const openPrescription = async (p: { id: number; name: string }) => {
        if (opening) return;
        setOpening(p.id);
        const r = await fetch(`/api/patients/${p.id}/rx-case`, { method: "POST" });
        const d = await r.json().catch(() => null);
        setOpening(null);
        leaving?.();
        if (r.ok && d?.id) {
            if (d.created) toast.success(`New case opened for ${p.name}`);
            router.push(d.patientObjectId ? `/cases/${d.id}/${d.patientObjectId}/prescription` : `/cases/${d.id}/prescription`);
        } else {
            if (!r.ok) toast.error(d?.error || "Could not open the prescription.");
            else toast("No open case, and you may not open one. Showing the case history.", { icon: "ℹ️" });
            router.push(`/cases/patient/${p.id}`);
        }
    };

    return { openPrescription, opening };
}
