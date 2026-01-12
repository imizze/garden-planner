
import { Zone } from '../types';

// Average frost dates (Month-Day) for USDA hardiness zones.
// These are approximations.
export const FROST_DATES_BY_ZONE: Record<Zone, { last: string; first: string }> = {
  '5': { last: '05-15', first: '10-15' }, // Mid-May to Mid-Oct
  '6': { last: '05-01', first: '11-01' }, // May to Nov
  '7': { last: '04-15', first: '11-15' }, // Mid-April to Mid-Nov
  '8': { last: '04-01', first: '12-01' }, // April to Dec
  '9': { last: '03-01', first: '12-15' }, // March to Mid-Dec
  '10': { last: '01-28', first: '01-07' }, // Late Jan to Early Jan (Year + 1)
};
