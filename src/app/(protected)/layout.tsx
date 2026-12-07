import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import LayoutShell from "@/components/layout-shell";
import { getOrgName } from "@/lib/org-name";

// The browser tab shows the active organization's name.
export async function generateMetadata() {
    return { title: (await getOrgName()) ?? "MediDesk" };
}

export default async function ProtectedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getSession();

    if (!session) {
        redirect("/login");
    }

    return <LayoutShell>{children}</LayoutShell>;
}