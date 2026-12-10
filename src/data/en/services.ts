import { SERVICES_EN_1 } from './services-1'
import type { ServiceEn } from './services-1'
import { SERVICES_EN_2 } from './services-2'
import { SERVICES_EN_3 } from './services-3'
import { SERVICES_EN_4 } from './services-4'

/** English description, answer, hint and exam tips for every CLF-C02 service, keyed by service id. */
export const SERVICES_EN: Readonly<Record<string, ServiceEn>> = {
  ...SERVICES_EN_1,
  ...SERVICES_EN_2,
  ...SERVICES_EN_3,
  ...SERVICES_EN_4,
}

/** English full names for the few services whose Thai full name carries a note. */
export const SERVICE_FULL_NAMES_EN: Readonly<Record<string, { fullName: string }>> = {
  quicksight: { fullName: 'Amazon QuickSight (part of Amazon Quick Suite)' },
  appstream: { fullName: 'Amazon AppStream 2.0 (now named Amazon WorkSpaces Applications)' },
  'workspaces-secure-browser': { fullName: 'Amazon WorkSpaces Secure Browser (formerly WorkSpaces Web)' },
}
