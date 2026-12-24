// The ready-made trips. Change the places or nights here and every page follows.
import { known } from './data';

export interface Ready { id: string; name: string; from: string; line: string; stays: { place: string; nights: number }[] }

const all: Ready[] = [
  { id: 'rajasthan', name: 'Forts of Rajasthan', from: 'delhi', line: 'Three forts, two lakes and a night train into the desert.', stays: [{ place: 'jaipur', nights: 2 }, { place: 'jaisalmer', nights: 2 }, { place: 'udaipur', nights: 2 }] },
  { id: 'triangle', name: 'Delhi, Agra and Jaipur', from: 'mumbai', line: 'Short train hops between three old capitals.', stays: [{ place: 'delhi', nights: 2 }, { place: 'agra', nights: 1 }, { place: 'jaipur', nights: 2 }] },
  { id: 'konkan', name: 'Down the Konkan coast', from: 'mumbai', line: 'The sea on one side of the train, the ghats on the other.', stays: [{ place: 'goa', nights: 3 }, { place: 'gokarna', nights: 2 }] },
  { id: 'hills', name: 'Amritsar and Shimla', from: 'delhi', line: 'Langar at the Golden Temple, then the narrow line up from Kalka.', stays: [{ place: 'amritsar', nights: 2 }, { place: 'shimla', nights: 2 }] },
  { id: 'ganga', name: 'Along the Ganga', from: 'delhi', line: 'The river leaving the hills, then the ghats at first light.', stays: [{ place: 'rishikesh', nights: 2 }, { place: 'varanasi', nights: 2 }] },
  { id: 'darjeeling', name: 'Kolkata and Darjeeling', from: 'kolkata', line: 'Trams, then tea gardens and the toy train.', stays: [{ place: 'kolkata', nights: 2 }, { place: 'darjeeling', nights: 3 }] },
  { id: 'puri', name: 'Puri by the sea', from: 'kolkata', line: 'One overnight train, a temple town and a long beach.', stays: [{ place: 'puri', nights: 3 }] },
  { id: 'south', name: 'Temple towns to the last beach', from: 'chennai', line: 'Madurai at night, then sunrise where the land ends.', stays: [{ place: 'madurai', nights: 2 }, { place: 'kanyakumari', nights: 1 }] },
  { id: 'kerala', name: 'Kochi and the tea hills', from: 'bengaluru', line: 'Chinese fishing nets, then a bus up into the tea.', stays: [{ place: 'kochi', nights: 2 }, { place: 'munnar', nights: 2 }] },
  { id: 'deccan', name: 'Hyderabad and Hampi', from: 'hyderabad', line: 'Biryani first, boulders and ruins after.', stays: [{ place: 'hyderabad', nights: 2 }, { place: 'hampi', nights: 2 }] },
  { id: 'mysuru', name: 'A long weekend in Mysuru', from: 'bengaluru', line: 'The palace, the market and Chamundi hill.', stays: [{ place: 'mysuru', nights: 2 }] },
  { id: 'kutch', name: 'Kutch in the cold months', from: 'ahmedabad', line: 'Craft villages by day, the white desert by moonlight.', stays: [{ place: 'bhuj', nights: 3 }] },
  { id: 'meghalaya', name: 'Up to Shillong', from: 'guwahati', line: 'Pine hills, waterfalls and living root bridges.', stays: [{ place: 'shillong', nights: 3 }] },
];
export const ready = all.filter((t) => t.stays.every((s) => known.places.has(s.place)));
