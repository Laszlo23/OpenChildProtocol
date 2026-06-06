import { api, APIError } from "encore.dev/api";
import { db } from "../shared/db";

export interface CaseMasterData {
  childFullName: string;
  childBirthDate: string;
  guardianFullName: string;
  guardianAddress?: string;
  guardianPostalCode?: string;
  guardianCity?: string;
  guardianPhone?: string;
  caseNumber?: string;
  courtName?: string;
  courtAddress?: string;
  region?: string;
}

interface MasterDataResponse extends CaseMasterData {
  caseId: string;
  title: string;
  complete: boolean;
}

function mapMasterRow(row: {
  id: string;
  title: string;
  region: string | null;
  child_full_name: string | null;
  child_birth_date: Date | null;
  guardian_full_name: string | null;
  guardian_address: string | null;
  guardian_postal_code: string | null;
  guardian_city: string | null;
  guardian_phone: string | null;
  case_number: string | null;
  court_name: string | null;
  court_address: string | null;
}): MasterDataResponse {
  const childFullName = row.child_full_name ?? "";
  const childBirthDate = row.child_birth_date ? row.child_birth_date.toISOString().slice(0, 10) : "";
  const guardianFullName = row.guardian_full_name ?? "";
  const complete = Boolean(childFullName && childBirthDate && guardianFullName);

  return {
    caseId: row.id,
    title: row.title,
    complete,
    childFullName,
    childBirthDate,
    guardianFullName,
    ...(row.guardian_address ? { guardianAddress: row.guardian_address } : {}),
    ...(row.guardian_postal_code ? { guardianPostalCode: row.guardian_postal_code } : {}),
    ...(row.guardian_city ? { guardianCity: row.guardian_city } : {}),
    ...(row.guardian_phone ? { guardianPhone: row.guardian_phone } : {}),
    ...(row.case_number ? { caseNumber: row.case_number } : {}),
    ...(row.court_name ? { courtName: row.court_name } : {}),
    ...(row.court_address ? { courtAddress: row.court_address } : {}),
    ...(row.region ? { region: row.region } : {}),
  };
}

export const getMasterData = api(
  { expose: true, method: "GET", path: "/cases/:caseId/master-data" },
  async ({ caseId }: { caseId: string }): Promise<MasterDataResponse> => {
    const row = await db.queryRow<{
      id: string;
      title: string;
      region: string | null;
      child_full_name: string | null;
      child_birth_date: Date | null;
      guardian_full_name: string | null;
      guardian_address: string | null;
      guardian_postal_code: string | null;
      guardian_city: string | null;
      guardian_phone: string | null;
      case_number: string | null;
      court_name: string | null;
      court_address: string | null;
    }>`
      SELECT id, title, region, child_full_name, child_birth_date, guardian_full_name,
             guardian_address, guardian_postal_code, guardian_city, guardian_phone,
             case_number, court_name, court_address
      FROM cases WHERE id = ${caseId}
    `;
    if (!row) throw APIError.notFound("case not found");
    return mapMasterRow(row);
  },
);

interface UpdateMasterDataRequest extends CaseMasterData {
  caseId: string;
  title?: string;
}

export const updateMasterData = api(
  { expose: true, method: "PATCH", path: "/cases/master-data" },
  async (req: UpdateMasterDataRequest): Promise<MasterDataResponse> => {
    const row = await db.queryRow<{
      id: string;
      title: string;
      region: string | null;
      child_full_name: string | null;
      child_birth_date: Date | null;
      guardian_full_name: string | null;
      guardian_address: string | null;
      guardian_postal_code: string | null;
      guardian_city: string | null;
      guardian_phone: string | null;
      case_number: string | null;
      court_name: string | null;
      court_address: string | null;
    }>`
      UPDATE cases SET
        title = COALESCE(${req.title ?? null}, title),
        region = COALESCE(${req.region ?? null}, region),
        child_full_name = ${req.childFullName},
        child_birth_date = ${req.childBirthDate}::date,
        guardian_full_name = ${req.guardianFullName},
        guardian_address = ${req.guardianAddress ?? null},
        guardian_postal_code = ${req.guardianPostalCode ?? null},
        guardian_city = ${req.guardianCity ?? null},
        guardian_phone = ${req.guardianPhone ?? null},
        case_number = ${req.caseNumber ?? null},
        court_name = ${req.courtName ?? null},
        court_address = ${req.courtAddress ?? null},
        updated_at = NOW()
      WHERE id = ${req.caseId}
      RETURNING id, title, region, child_full_name, child_birth_date, guardian_full_name,
                guardian_address, guardian_postal_code, guardian_city, guardian_phone,
                case_number, court_name, court_address
    `;
    if (!row) throw APIError.notFound("case not found");
    return mapMasterRow(row);
  },
);

export { mapMasterRow };
