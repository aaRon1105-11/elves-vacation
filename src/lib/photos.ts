// Photos of the stops, from Wikimedia Commons. The credits are on the photo page.
import list from '../data/photos.json';
import { to } from './link';

export interface Credit { by: string; licence: string; licenceUrl: string | null; page: string; shows?: string }
export const credits = list as Record<string, Credit>;

/** The one stop whose photo stands for the whole place. */
const FACE: Record<string, string> = {
  delhi: 'delhi-humayuns-tomb', agra: 'agra-taj-mahal', amritsar: 'amritsar-golden-temple', shimla: 'shimla-christ-church', rishikesh: 'rishikesh-lakshman-jhula',
  varanasi: 'varanasi-kashi-vishwanath', jaipur: 'jaipur-hawa-mahal', jaisalmer: 'jaisalmer-fort', udaipur: 'udaipur-city-palace', bhuj: 'bhuj-prag-mahal', mumbai: 'mumbai-gateway-of-india',
  goa: 'goa-immaculate-conception', gokarna: 'gokarna-om-beach', hampi: 'hampi-lotus-mahal', mysuru: 'mysuru-palace', kochi: 'kochi-chinese-fishing-nets', munnar: 'munnar-eravikulam-park',
  varkala: 'varkala-papanasam-beach', kanyakumari: 'kanyakumari-vivekananda-rock', madurai: 'madurai-koodal-azhagar-temple', hyderabad: 'hyderabad-charminar', puri: 'puri-konark-sun-temple',
  kolkata: 'kolkata-victoria-memorial', darjeeling: 'darjeeling-ghum-monastery', shillong: 'shillong-umiam-lake',
};
export function photoOf(id: string | undefined): { src: string; shows?: string } | null {
  if (!id) return null;
  const key = credits[id] ? id : credits[FACE[id]] ? FACE[id] : Object.keys(credits).find((k) => FACE[id] && k.startsWith(`${id}-`));
  return key ? { src: to(`/photos/${key}.webp`), shows: credits[key].shows } : null;
}
