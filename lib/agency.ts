/** Staffing agencies use the employer account and approval model. */
export const AGENCY_COMPANY_TYPE = "Staffing agency";
export const AGENCY_SIGNUP = "/register-agency";
export const AGENCY_REVIEW = "/admin/agencies";
export const DIRECT_EMPLOYER_FILTER = `company_type.is.null,company_type.neq."${AGENCY_COMPANY_TYPE}"`;

export const EMPLOYER_COMPANY_TYPES = ["MSME", "Contractor", "Manufacturer", "Logistics", "Other"];
