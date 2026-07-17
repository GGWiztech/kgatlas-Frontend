// ─── Shared ───────────────────────────────────────────────────────────────────

export interface PagedList<T> {
  items: T[];
  totalCount: number;
  pageSize: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  totalPages: number;
}

export interface ApiError {
  type: string;
  title: string;
  status: number;
  detail?: string;
  code?: string;
  errors?: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
}

// ─── Worker ───────────────────────────────────────────────────────────────────

export type WorkerStatus = 'Pending' | 'Active' | 'OnLeave' | 'Suspended' | 'Terminated';

export interface WorkerSummary {
  id: string;
  workerReference: string;
  fullName: string;
  nationality: string;
  passportNumber: string;
  passportExpiry: string;
  status: WorkerStatus;
  createdAt: string;
}

export interface WorkerDetail {
  id: string;
  tenantId: string;
  workerReference: string;
  firstName: string;
  lastName: string;
  fullName: string;
  dateOfBirth: string;
  age: number;
  nationality: string;
  placeOfBirth: string | null;
  passport: PassportInfo;
  contact: ContactInfo;
  status: WorkerStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string | null;
}

export interface PassportInfo {
  passportNumber: string;
  issuingCountry: string;
  issueDate: string;
  expiryDate: string;
  isExpired: boolean;
  daysUntilExpiry: number;
}

export interface ContactInfo {
  phoneNumber: string | null;
  email: string | null;
}

export interface CreateWorkerRequest {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  nationality: string;
  passportNumber: string;
  passportIssuingCountry: string;
  passportIssueDate: string;
  passportExpiryDate: string;
  placeOfBirth?: string;
  phoneNumber?: string;
  email?: string;
  notes?: string;
}

export interface ListWorkersParams {
  page?: number;
  pageSize?: number;
  searchTerm?: string;
  status?: WorkerStatus;
  nationality?: string;
  sortBy?: string;
  descending?: boolean;
}

// ─── Permit ───────────────────────────────────────────────────────────────────

export type PermitStatus =
  | 'Draft' | 'Submitted' | 'UnderReview' | 'Approved'
  | 'Active' | 'Expired' | 'Revoked' | 'Rejected';

export type PermitType = 'NewApplication' | 'Renewal' | 'Replacement';

export interface PermitSummary {
  id: string;
  permitReference: string;
  workerId: string;
  workerFullName: string;
  permitType: PermitType;
  status: PermitStatus;
  permitNumber: string | null;
  validFrom: string | null;
  validUntil: string | null;
  daysUntilExpiry: number | null;
  isEligibleForRenewal: boolean;
  createdAt: string;
}

export interface PermitDetail extends PermitSummary {
  tenantId: string;
  workerReference: string;
  employmentCaseId: string;
  renewalEligibility: RenewalEligibility;
  govReference: GovReference | null;
  submittedAt: string | null;
  approvedAt: string | null;
  rejectionReason: string | null;
  updatedAt: string | null;
}

export interface RenewalEligibility {
  eligible: boolean;
  reason: string | null;
  daysUntilExpiry: number | null;
  expiryDate: string | null;
}

export interface GovReference {
  referenceNumber: string;
  department: string;
  submissionDate: string;
  receiptNumber: string | null;
}

export interface ListPermitsParams {
  page?: number;
  pageSize?: number;
  workerId?: string;
  status?: PermitStatus;
  permitType?: PermitType;
  expiringWithin60Days?: boolean;
}

// ─── Employment ───────────────────────────────────────────────────────────────

export type EmploymentStatus = 'Draft' | 'Active' | 'OnNotice' | 'Completed' | 'Terminated';

export interface EmploymentSummary {
  id: string;
  caseReference: string;
  workerId: string;
  workerFullName: string;
  companyName: string;
  jobTitle: string;
  status: EmploymentStatus;
  startDate: string;
  endDate: string | null;
  createdAt: string;
}

export interface EmploymentDetail extends EmploymentSummary {
  workerReference: string;
  terminationReason: string | null;
  employer: EmployerInfo;
  jobDetails: JobDetails;
  updatedAt: string | null;
}

export interface EmployerInfo {
  companyName: string;
  registrationNumber: string;
  industry: string;
  contactEmail: string;
  contactPhone: string;
  registeredAddress: Address;
}

export interface JobDetails {
  jobTitle: string;
  jobCategory: string;
  workLocation: string;
  monthlySalary: number;
  salaryCurrency: string;
}

export interface Address {
  line1: string;
  line2: string | null;
  city: string;
  state: string | null;
  postalCode: string;
  countryCode: string;
}

// ─── Medical ──────────────────────────────────────────────────────────────────

export type MedicalResult = 'Pending' | 'Fit' | 'Unfit' | 'ConditionallyFit';
export type ExaminationType = 'PreEmployment' | 'Annual' | 'PostIllness' | 'SpecialCircumstances';

export interface MedicalRecordDto {
  id: string;
  workerId: string;
  workerFullName: string;
  permitId: string | null;
  examinationType: ExaminationType;
  result: MedicalResult;
  examinationDate: string;
  receivedDate: string | null;
  submissionDate: string | null;
  validUntil: string | null;
  clinicName: string | null;
  clinicCode: string | null;
  doctorName: string | null;
  notes: string | null;
  isExpired: boolean;
  createdAt: string;
}

// ─── Document ─────────────────────────────────────────────────────────────────

export type DocumentType =
  | 'Passport' | 'WorkVisa' | 'EmploymentContract' | 'OfferLetter'
  | 'PersonalPhoto' | 'PermitApplication' | 'PermitApprovalLetter'
  | 'GovernmentReceipt' | 'ImmigrationForm' | 'EntryVisa'
  | 'FlightTicket' | 'HotelBooking' | 'SupportingDocument' | 'InternalMemo';

export interface DocumentDto {
  id: string;
  tenantId: string;
  fileName: string;
  documentType: DocumentType;
  status: 'Active' | 'SoftDeleted' | 'PermanentlyDeleted';
  entityType: string;
  entityId: string;
  description: string | null;
  tags: string[];
  versionCount: number;
  sizeBytes: number;
  createdAt: string;
  createdBy: string;
}

export interface DocumentAccessResult {
  documentId: string;
  fileName: string;
  contentType: string;
  signedUrl: string;
  expiresAt: string;
}

// ─── Auth / Session ───────────────────────────────────────────────────────────

export interface UserSession {
  sub: string;
  email: string;
  name: string;
  tenantId: string;
  tenantName: string;
  roles: string[];
  permissions: string[];
}
