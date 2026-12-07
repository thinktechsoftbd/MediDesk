import { unstable_cache, revalidateTag } from "next/cache";
import { db } from "@/lib/prisma";

// The active organization's name for the browser tab. Read on every page of the app, so it is
// kept for 5 minutes instead of costing a database round trip each time; Security > Organization
// clears it when an organization is added, edited or deleted.
export const getOrgName = unstable_cache(
    async () => {
        const org = await db.organization.findFirst({ where: { isActive: true }, orderBy: { id: "asc" }, select: { nameEn: true } });
        return org?.nameEn ?? null;
    },
    ["active-org-name"],
    { revalidate: 300, tags: ["org-name"] }
);

export const forgetOrgName = () => revalidateTag("org-name");
