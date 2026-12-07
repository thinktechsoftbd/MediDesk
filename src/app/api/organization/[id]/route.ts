import { db } from "@/lib/prisma";
import { bad, ok, parseBody, requireSession } from "@/lib/api";
import { signatureOf } from "@/lib/signature";
import { isOrganizationType } from "@/lib/organization-type";
import { syncOrganizationToErp } from "@/lib/thinktech-erp";
import { forgetOrgName } from "@/lib/org-name";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  if (!await requireSession()) return bad("Unauthorized", 401);
  const body = await parseBody(req);
  if (!body?.nameEn) return bad("Organization Name (EN) is required.");
  if (!isOrganizationType(body.organizationType)) return bad("Organization Type is required.");
  const sig = signatureOf(body);
  if (sig === false) return bad("Signature must be an image under 500 KB.");
  const org = await db.organization.update({ where: { id: Number(params.id) }, data: {
    nameEn: body.nameEn, nameBn: body.nameBn || null, slogan: body.slogan || null,
    code: body.code || null, organizationType: body.organizationType, email: body.email || null, phone: body.phone || null,
    website: body.website || null, addressLine1: body.addressLine1 || null,
    addressLine2: body.addressLine2 || null, city: body.city || null,
    state: body.state || null, postalCode: body.postalCode || null,
    country: body.country || null, logoUrl: body.logoUrl || null,
    signatureUrl: sig,
    isActive: body.isActive ?? true,
  }});
  forgetOrgName();
  return ok({ ...org, erpSync: await syncOrganizationToErp(org) });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  if (!await requireSession()) return bad("Unauthorized", 401);
  await db.organization.delete({ where: { id: Number(params.id) } });
  forgetOrgName();
  return ok({ deleted: true });
}
