// For stops the search missed: looks through named Wikimedia Commons categories. Usage: node scripts/photos-more.mjs <folder>
import { mkdirSync, writeFileSync } from 'node:fs';
const dir = `${process.argv[2]}/more`;
mkdirSync(`${dir}/small`, { recursive: true });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const head = { 'User-Agent': 'photo-credit-finder/1.0 (non-commercial, one request at a time)' };
const CATS = {
  'mumbai-gateway-of-india': ['Gateway of India', 'Gateway of India, Mumbai'], 'mumbai-haji-ali-dargah': ['Haji Ali Dargah', 'Haji Ali'], 'mumbai-marine-drive': ['Marine Drive, Mumbai', 'Marine Drive (Mumbai)'],
  'goa-fontainhas': ['Fontainhas', 'Fontainhas, Goa', 'Fontainhas (Panjim)', 'Fontainhas, Panaji'], 'goa-mapusa-market': ['Mapusa Market', 'Mapusa', 'Markets in Goa'], 'goa-viva-panjim': ['Cuisine of Goa', 'Goan cuisine'],
  'gokarna-om-beach': ['Om Beach', 'Om Beach, Gokarna'], 'gokarna-kudle-beach': ['Kudle Beach', 'Kudle Beach, Gokarna'], 'gokarna-half-moon-beach': ['Half Moon Beach, Gokarna', 'Half Moon Beach', 'Beaches of Gokarna', 'Gokarna beach'], 'gokarna-namaste-cafe': ['Beaches in Gokarna', 'Gokarna Beach'], 'gokarna-maha-ganapati-temple': ['Temples in Gokarna', 'Gokarna, Karnataka', 'Gokarna, India'],
  'hampi-hemakuta-hill': ['Hemakuta hill', 'Hemakuta Hill', 'Hemakuta Hill Temples', 'Hemakuta group of temples'], 'hampi-vittala-temple': ['Vitthala Temple, Hampi', 'Vittala Temple', 'Vijaya Vitthala Temple', 'Stone Chariot, Hampi', 'Vittala Temple, Hampi'], 'hampi-royal-enclosure': ['Royal Enclosure, Hampi', 'Royal Enclosure (Hampi)', 'Mahanavami Dibba', 'Stepped tank, Hampi'], 'hampi-matanga-hill': ['Matanga Hill', 'Matanga Hill, Hampi', 'Views from Matanga Hill'], 'hampi-bazaar-thali': ['Hampi Bazaar', 'Virupaksha Bazaar', 'Hampi bazaar'],
  'mysuru-palace': ['Mysore Palace', 'Exterior of Mysore Palace', 'Mysore Palace at night'], 'mysuru-chamundi-lookout': ['Views from Chamundi Hills', 'Chamundi Hills', 'Chamundi Hill'],
  'kochi-park-jetty-ferry': ['Ferries in Kochi', 'Boats in Kochi', 'Ferries of Kerala', 'Water transport in Kochi', 'Ernakulam Boat Jetty', 'Kerala State Water Transport Department'], 'kochi-chinese-fishing-nets': ['Chinese fishing nets in Fort Kochi', 'Chinese fishing nets in Kochi', 'Chinese fishing nets', 'Chinese fishing nets of Kochi', 'Chinese fishing nets in Kerala'], 'kochi-spice-market': ['Jew Town, Kochi', 'Jew Town', 'Mattancherry', 'Spices of Kerala'],
  'munnar-tea-museum': ['Tea Museum, Munnar', 'KDHP Tea Museum', 'Tea Museum (Munnar)', 'Munnar Tea Museum'], 'munnar-echo-point': ['Echo Point, Munnar', 'Echo Point (Munnar)'], 'munnar-top-station': ['Top Station', 'Top Station, Munnar'], 'munnar-floriculture-centre': ['Flowers of Munnar', 'Gardens in Munnar', 'Blossom Park, Munnar', 'Rose Garden, Munnar', 'Munnar'],
  'varkala-kappil-lagoon': ['Kappil', 'Kappil Beach', 'Kappil, Thiruvananthapuram', 'Kappil lake'], 'varkala-north-cliff-seafood': ['Varkala Cliff', 'Varkala cliff', 'Varkala Beach', 'Varkala'],
  'kanyakumari-bhagavathi-temple': ['Bhagavathi Amman Temple, Kanyakumari', 'Devi Kanya Kumari Temple', 'Kumari Amman Temple', 'Devi Kanyakumari Temple', 'Kanyakumari Temple', 'Bhagavathy Amman Temple'], 'kanyakumari-gandhi-mandapam': ['Gandhi Memorial, Kanyakumari', 'Gandhi Mandapam, Kanyakumari', 'Gandhi Mandapam (Kanyakumari)', 'Gandhi Memorial Mandapam'], 'kanyakumari-government-museum': ['Government Museum, Kanyakumari', 'Kanyakumari'], 'kanyakumari-thali-triveni-sangam': ['South Indian thali', 'Meals on banana leaves', 'Food served on banana leaves', 'Thali', 'Cuisine of Tamil Nadu'],
  'madurai-thirumalai-nayakkar-mahal': ['Thirumalai Nayakkar Mahal', 'Thirumalai Nayak Palace', 'Thirumalai Nayakkar Palace', 'Tirumalai Nayak Palace'], 'madurai-modern-restaurant-thali': ['Idli', 'Cuisine of Tamil Nadu', 'South Indian meals', 'Dosa'],
  'puri-netaji-museum': ['Netaji Birth Place Museum', 'Netaji Birthplace Museum', 'Netaji Museum, Cuttack', 'Janakinath Bhawan'], 'puri-lighthouse': ['Puri Lighthouse', 'Lighthouse, Puri', 'Lighthouses in Odisha'], 'puri-beach-market': ['Puri Beach', 'Beach in Puri', 'Puri beach'],
  'darjeeling-japanese-peace-pagoda': ['Peace Pagoda, Darjeeling', 'Japanese Peace Pagoda, Darjeeling', 'Peace Pagoda (Darjeeling)', 'Darjeeling Peace Pagoda'], 'darjeeling-glenarys-bakery': ["Glenary's", "Glenary's, Darjeeling", 'Glenarys'],
  'shillong-don-bosco-museum': ['Don Bosco Museum', 'Don Bosco Museum, Shillong', 'Don Bosco Centre for Indigenous Cultures'], 'shillong-cathedral-mary-help': ['Cathedral of Mary Help of Christians, Shillong', 'Cathedral of Mary Help of Christians (Shillong)', 'Mary Help of Christians Cathedral, Shillong'], 'shillong-lady-hydari-park': ['Lady Hydari Park', 'Lady Hydari Park, Shillong'], 'shillong-police-bazaar': ['Police Bazar', 'Police Bazaar', 'Police Bazar, Shillong', 'Shillong'], 'shillong-trattoria-khasi-food': ['Cuisine of Meghalaya', 'Khasi cuisine', 'Jadoh', 'Meghalayan cuisine'],
  'rishikesh-chaurasi-kutia': ['Beatles Ashram', 'Beatles Ashram, Rishikesh', 'Chaurasi Kutia', 'Maharishi Mahesh Yogi Ashram'], 'rishikesh-chotiwala': ['Chotiwala', 'Chotiwala Restaurant', 'Thali'], 'udaipur-hathi-pol-bazaar': ['Hathi Pol', 'Hathi Pol, Udaipur', 'Markets in Udaipur', 'Streets in Udaipur'],
  'bhuj-hamirsar-lake': ['Hamirsar Lake', 'Hamirsar Talav'], 'bhuj-bhujodi-village': ['Bhujodi', 'Kutch weaving', 'Handicrafts of Kutch'], 'bhuj-white-rann-dhordo': ['White Rann', 'Rann Utsav', 'Rann of Kutch', 'Great Rann of Kutch', 'Dhordo'],
  'amritsar-hall-bazaar': ['Hall Bazaar, Amritsar', 'Hall Bazaar', 'Hall Gate, Amritsar', 'Markets in Amritsar', 'Streets in Amritsar', 'Town Hall, Amritsar'], 'jaipur-bapu-bazaar': ['Bapu Bazaar', 'Bapu Bazar', 'Bapu Bazaar, Jaipur', 'Markets in Jaipur', 'Bazaars in Jaipur', 'Johari Bazaar'], 'jaisalmer-folklore-museum': ['Desert Culture Centre and Museum', 'Jaisalmer Folklore Museum', 'Museums in Jaisalmer', 'Kathputli', 'Puppets of Rajasthan'],
  'kolkata-park-street-christmas-lights': ['Christmas in Kolkata', 'Christmas at Park Street, Kolkata', 'Kolkata Christmas Festival', 'Christmas in India'], 'agra-itimad-ud-daulah': ["Tomb of I'timād-ud-Daulah", 'Tomb of Itimad-ud-Daulah', "Exterior of the Tomb of I'timad-ud-Daulah", "Itmad-ud-Daula's tomb"], 'darjeeling-batasia-loop': ['Batasia Loop'], 'varanasi-dashashwamedh-ghat': ['Ganga Aarti at Dashashwamedh Ghat', 'Dashashwamedh Ghat', 'Ganga Aarti in Varanasi'],
};
async function api(params) {
  for (let i = 0; i < 6; i++) {
    try {
      const r = await fetch(`https://commons.wikimedia.org/w/api.php?${new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', ...params })}`, { headers: head });
      if (r.ok) { const j = await r.json(); if (!j.error) return j.query ?? {}; }
      await wait(r.status === 429 ? 12000 : 2500);
    } catch { await wait(3000); }
  }
  return {};
}
const text = (h) => (h ?? '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const free = (l) => /^(cc0|cc[ -]by|public domain|pd\b|no restrictions|attribution)/i.test(l) && !/[ -]n[cd]\b/i.test(l);
const found = {};
for (const [id, cats] of Object.entries(CATS)) {
  const list = [];
  for (const c of cats) {
    if (list.length >= 7) break;
    const q = await api({ generator: 'categorymembers', gcmtitle: `Category:${c}`, gcmtype: 'file', gcmlimit: '25', prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '250', iiextmetadatafilter: 'LicenseShortName|LicenseUrl|Artist|ImageDescription' });
    for (const p of q.pages ?? []) {
      const i = p.imageinfo?.[0];
      if (!i || !/jpeg|png|webp/.test(i.mime) || i.width < 700 || i.height < 460 || i.width < i.height * 0.9) continue;
      const m = i.extmetadata ?? {}, licence = text(m.LicenseShortName?.value);
      if (!free(licence) || list.some((x) => x.title === p.title)) continue;
      list.push({ title: p.title, from: c, thumb: i.thumburl, width: i.width, height: i.height, page: i.descriptionurl, author: text(m.Artist?.value).slice(0, 90), licence, licenceUrl: m.LicenseUrl?.value ?? null, about: text(m.ImageDescription?.value).slice(0, 160) });
    }
    await wait(120);
  }
  found[id] = [];
  for (const c of list.slice(0, 7)) {
    const r = await fetch(c.thumb, { headers: head }).catch(() => null);
    if (!r?.ok) { if (r?.status === 429) await wait(12000); continue; }
    writeFileSync(`${dir}/small/${id}-${found[id].length}.jpg`, Buffer.from(await r.arrayBuffer()));
    found[id].push(c);
    await wait(100);
  }
  writeFileSync(`${dir}/found.json`, JSON.stringify(found, null, 1));
  console.log(id, found[id].length, found[id][0]?.from ?? '');
}
console.log('done');
