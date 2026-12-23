/**
 * PERMANENTLY LOCKED BRAND IDENTITY
 * ---------------------------------------------------------------------------
 * This module defines the Gym Name and Logo Mark exclusively at the code level.
 * It is intentionally frozen via Object.freeze() and MUST NOT be exposed as an
 * editable field in the Admin Dashboard. Only the Developer may modify these
 * values in source control.
 */

export interface LockedBrandConfig {
  readonly wordmark: string;
  readonly fullName: string;
  readonly legalEntity: string;
  readonly logoVariant: 'vantage-chevron';
  readonly editableByAdmin: false;
  readonly cityLabel: string;
  readonly foundedYear: number;
  readonly address: string;
  readonly phone: string;
  readonly email: string;
}

export const LOCKED_BRAND_CONFIG: LockedBrandConfig = Object.freeze({
  wordmark: 'VANTAGE',
  fullName: 'Vantage Athletic Club',
  legalEntity: 'Vantage Performance Holdings LLC',
  logoVariant: 'vantage-chevron',
  editableByAdmin: false,
  cityLabel: 'Chicago · West Loop',
  foundedYear: 2021,
  address: '842 West Fulton Market, Chicago, IL 60607',
  phone: '+1 (312) 555-0194',
  email: 'concierge@vantageclub.com',
});
