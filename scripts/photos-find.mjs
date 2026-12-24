// Looks for a free, credited photograph of every stop on Wikimedia Commons and saves small previews to choose from.
// Usage: node scripts/photos-find.mjs <folder for previews> [stop id...]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const [out, ...only] = process.argv.slice(2);
mkdirSync(`${out}/small`, { recursive: true });
const places = JSON.parse(readFileSync('src/data/places.json', 'utf8'));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const head = { 'User-Agent': 'photo-credit-finder/1.0 (non-commercial, one request at a time)' };

// Where the name of the stop would find the wrong thing, or the stop is a dish.
const ASK = {
  'delhi-chandni-chowk-paratha': ['Paranthe Wali Gali', 'Chandni Chowk paratha'], 'delhi-dilli-haat': ['Dilli Haat'], 'delhi-lotus-temple': ['Lotus Temple Delhi'],
  'agra-taj-ganj': ['Taj Ganj market Agra', 'Taj Ganj'], 'agra-petha-sadar': ['Petha sweet Agra', 'Agra petha'], 'agra-jama-masjid': ['Jama Masjid Agra'], 'agra-akbars-tomb': ["Akbar's tomb Sikandra"],
  'amritsar-golden-temple': ['Golden Temple Amritsar'], 'amritsar-wagah-border': ['Wagah border ceremony', 'Attari border ceremony'], 'amritsar-hall-bazaar': ['Hall Bazaar Amritsar', 'Hall Gate Amritsar'], 'amritsar-kesar-da-dhaba': ['Kesar Da Dhaba', 'Amritsari kulcha', 'Dal makhani paratha Amritsar'],
  'shimla-the-ridge': ['The Ridge Shimla'], 'shimla-mall-road': ['Mall Road Shimla'], 'shimla-viceregal-lodge': ['Viceregal Lodge Shimla', 'Rashtrapati Niwas Shimla'], 'shimla-state-museum': ['Himachal State Museum Shimla'], 'shimla-ashiana-goofa': ['Ashiana Goofa Shimla', 'Himachali dham food', 'Siddu Himachal'],
  'rishikesh-chaurasi-kutia': ['Beatles Ashram Rishikesh', 'Chaurasi Kutia'], 'rishikesh-chotiwala': ['Chotiwala Rishikesh', 'North Indian thali'], 'rishikesh-lakshman-jhula': ['Lakshman Jhula Rishikesh', 'Lakshman Jhula'], 'rishikesh-parmarth-niketan': ['Parmarth Niketan Rishikesh', 'Parmarth Niketan'],
  'varanasi-ramnagar-fort': ['Ramnagar Fort Varanasi'], 'varanasi-sarnath-dhamek': ['Dhamek Stupa Sarnath'], 'varanasi-vishwanath-gali': ['Vishwanath Gali Varanasi', 'Varanasi old city lane market'], 'varanasi-malaiyyo-kachori': ['Malaiyo Varanasi', 'Malaiyyo', 'Kachori sabzi Varanasi'],
  'jaipur-rawat-kachori': ['Pyaaz kachori', 'Rawat Mishthan Bhandar', 'Kachori Jaipur'], 'jaipur-albert-hall': ['Albert Hall Museum Jaipur'], 'jaipur-birla-mandir': ['Birla Mandir Jaipur'], 'jaipur-bapu-bazaar': ['Bapu Bazaar Jaipur', 'Jaipur bazaar mojari'],
  'jaisalmer-folklore-museum': ['Desert Cultural Centre Museum Jaisalmer', 'Kathputli puppets Jaisalmer'], 'jaisalmer-anchal-sweets': ['Ghotua ladoo', 'Rajasthani sweets shop Jaisalmer', 'Indian sweets shop Rajasthan'], 'jaisalmer-fort': ['Jaisalmer Fort'], 'jaisalmer-jain-temples': ['Jain temple Jaisalmer Fort'], 'jaisalmer-patwon-haveli': ['Patwon Ki Haveli Jaisalmer'],
  'udaipur-natraj-thali': ['Rajasthani thali', 'Gujarati thali'], 'udaipur-hathi-pol-bazaar': ['Hathi Pol Udaipur', 'Udaipur bazaar'], 'udaipur-sajjangarh': ['Sajjangarh Monsoon Palace Udaipur', 'Monsoon Palace Udaipur'], 'udaipur-saheliyon-ki-bari': ['Saheliyon Ki Bari Udaipur'],
  'bhuj-binharif-dabeli': ['Dabeli'], 'bhuj-bhujodi-village': ['Bhujodi weaving Kutch', 'Bhujodi'], 'bhuj-bhujiyo-hill': ['Bhujia Fort Bhuj', 'Bhujiyo Dungar'], 'bhuj-white-rann-dhordo': ['White Rann of Kutch Dhordo', 'Rann of Kutch white desert'], 'bhuj-kutch-museum': ['Kutch Museum Bhuj'],
  'mumbai-csmvs-museum': ['Chhatrapati Shivaji Maharaj Vastu Sangrahalaya Mumbai', 'Prince of Wales Museum Mumbai'], 'mumbai-girgaon-chowpatty': ['Girgaon Chowpatty beach', 'Chowpatty Mumbai'], 'mumbai-bademiya-colaba': ['Bademiya Mumbai', 'Seekh kebab India', 'Kebab roll Mumbai street food'], 'mumbai-marine-drive': ['Marine Drive Mumbai'], 'mumbai-crawford-market': ['Crawford Market Mumbai'],
  'goa-immaculate-conception': ['Our Lady of the Immaculate Conception Church Panjim'], 'goa-fontainhas': ['Fontainhas Panjim'], 'goa-se-cathedral': ['Se Cathedral Goa'], 'goa-viva-panjim': ['Goan fish curry rice', 'Goan fish thali', 'Goan cuisine'], 'goa-mapusa-market': ['Mapusa Market Goa', 'Mapusa'], 'goa-miramar-beach': ['Miramar Beach Goa'],
  'gokarna-namaste-cafe': ['Namaste Cafe Gokarna', 'Om Beach Gokarna cafe'], 'gokarna-maha-ganapati-temple': ['Gokarna Ganapati Temple', 'Gokarna temple street'], 'gokarna-half-moon-beach': ['Half Moon Beach Gokarna'], 'gokarna-mahabaleshwar-temple': ['Mahabaleshwar Temple Gokarna'],
  'hampi-virupaksha-temple': ['Virupaksha Temple Hampi'], 'hampi-hemakuta-hill': ['Hemakuta Hill Hampi'], 'hampi-vittala-temple': ['Vittala Temple Hampi stone chariot'], 'hampi-royal-enclosure': ['Royal Enclosure Hampi', 'Mahanavami Dibba Hampi'], 'hampi-matanga-hill': ['Matanga Hill Hampi'], 'hampi-bazaar-thali': ['Hampi Bazaar', 'South Indian thali banana leaf'],
  'mysuru-chamundi-lookout': ['Chamundi Hill view Mysore', 'View from Chamundi Hills'], 'mysuru-jaganmohan-palace': ['Jaganmohan Palace Mysore'], 'mysuru-gayathri-tiffin-room': ['Mysore masala dosa', 'Masala dosa'], 'mysuru-zoo': ['Mysore Zoo'], 'mysuru-karanji-lake': ['Karanji Lake Mysore'], 'mysuru-chamundeshwari-temple': ['Chamundeshwari Temple Mysore'], 'mysuru-brindavan-gardens': ['Brindavan Gardens Mysore'],
  'kochi-park-jetty-ferry': ['Ernakulam Fort Kochi ferry boat', 'Kochi ferry'], 'kochi-chinese-fishing-nets': ['Chinese fishing nets Fort Kochi'], 'kochi-spice-market': ['Mattancherry spice market', 'Spices Jew Town Kochi'], 'kochi-kayees-biriyani': ['Kerala biryani', 'Thalassery biryani'], 'kochi-kathakali-centre': ['Kathakali Kochi', 'Kathakali performance Kerala'], 'kochi-paradesi-synagogue': ['Paradesi Synagogue Kochi'],
  'munnar-tea-museum': ['Tea Museum Munnar', 'KDHP Tea Museum'], 'munnar-echo-point': ['Echo Point Munnar'], 'munnar-top-station': ['Top Station Munnar'], 'munnar-floriculture-centre': ['Munnar flower garden', 'Rose Garden Munnar'], 'munnar-thirumeni-cultural-centre': ['Kalaripayattu performance Kerala', 'Kathakali Munnar'], 'munnar-saravana-bhavan': ['Kerala sadya banana leaf meals', 'South Indian meals banana leaf'], 'munnar-mattupetty-dam': ['Mattupetty Dam'], 'munnar-eravikulam-park': ['Eravikulam National Park Nilgiri tahr', 'Eravikulam National Park'],
  'varkala-north-cliff-seafood': ['Varkala cliff restaurants', 'Varkala North Cliff'], 'varkala-kappil-lagoon': ['Kappil Beach Varkala', 'Kappil lake Varkala'], 'varkala-edava-beach': ['Edava beach Varkala', 'Edava'], 'varkala-anchuthengu-fort': ['Anchuthengu Fort', 'Anjengo Fort'], 'varkala-sivagiri-mutt': ['Sivagiri Mutt Varkala', 'Sivagiri Varkala'], 'varkala-papanasam-beach': ['Papanasam Beach Varkala', 'Varkala beach'], 'varkala-janardanaswamy-temple': ['Janardanaswamy Temple Varkala'],
  'kanyakumari-gandhi-mandapam': ['Gandhi Mandapam Kanyakumari', 'Gandhi Memorial Kanyakumari'], 'kanyakumari-government-museum': ['Government Museum Kanyakumari'], 'kanyakumari-our-lady-of-ransom': ['Our Lady of Ransom Church Kanyakumari'], 'kanyakumari-thali-triveni-sangam': ['South Indian thali', 'Tamil meals banana leaf'], 'kanyakumari-thiruvalluvar-statue': ['Thiruvalluvar Statue Kanyakumari'], 'kanyakumari-vivekananda-rock': ['Vivekananda Rock Memorial Kanyakumari'], 'kanyakumari-bhagavathi-temple': ['Bhagavathi Amman Temple Kanyakumari', 'Kanyakumari Temple'],
  'madurai-gandhi-memorial-museum': ['Gandhi Memorial Museum Madurai'], 'madurai-kazimar-big-mosque': ['Kazimar Big Mosque Madurai', 'Kazimar mosque'], 'madurai-vandiyur-mariamman-teppakulam': ['Vandiyur Mariamman Teppakulam Madurai'], 'madurai-modern-restaurant-thali': ['Tamil Nadu meals banana leaf', 'Madurai food', 'South Indian thali'], 'madurai-meenakshi-temple': ['Meenakshi Amman Temple Madurai'], 'madurai-koodal-azhagar-temple': ['Koodal Azhagar Temple Madurai'],
  'hyderabad-birla-mandir': ['Birla Mandir Hyderabad'], 'hyderabad-lumbini-park': ['Lumbini Park Hyderabad', 'Hussain Sagar Buddha statue'], 'hyderabad-laad-bazaar': ['Laad Bazaar bangles Hyderabad'], 'hyderabad-irani-chai-nimrah': ['Irani chai Osmania biscuit', 'Nimrah Cafe Hyderabad', 'Osmania biscuit'],
  'puri-jagannath-temple': ['Jagannath Temple Puri'], 'puri-gundicha-temple': ['Gundicha Temple Puri'], 'puri-netaji-museum': ['Netaji Birth Place Museum Cuttack', 'Janakinath Bhawan'], 'puri-lighthouse': ['Puri Lighthouse', 'Puri light house'], 'puri-beach-market': ['Puri beach market', 'Puri beach stalls'], 'puri-chhena-poda-swargadwar': ['Chhena poda'], 'puri-beach': ['Puri Beach'],
  'kolkata-new-market': ['New Market Kolkata', 'Hogg Market Kolkata'], 'kolkata-park-street-christmas-lights': ['Park Street Kolkata Christmas lights', 'Park Street Christmas Kolkata'], 'kolkata-flurys-park-street': ["Flury's Park Street Kolkata", 'Flurys Kolkata'], 'kolkata-st-pauls-cathedral': ["St. Paul's Cathedral Kolkata"], 'kolkata-indian-museum': ['Indian Museum Kolkata'], 'kolkata-prinsep-ghat': ['Prinsep Ghat Kolkata'],
  'darjeeling-tiger-hill': ['Tiger Hill Darjeeling Kangchenjunga sunrise', 'Tiger Hill Darjeeling'], 'darjeeling-batasia-loop': ['Batasia Loop Darjeeling'], 'darjeeling-observatory-hill': ['Mahakal Temple Darjeeling', 'Observatory Hill Darjeeling'], 'darjeeling-glenarys-bakery': ["Glenary's Darjeeling", 'Glenarys'], 'darjeeling-happy-valley-tea': ['Happy Valley Tea Estate Darjeeling'], 'darjeeling-japanese-peace-pagoda': ['Peace Pagoda Darjeeling'], 'darjeeling-ghum-monastery': ['Ghum Monastery Darjeeling', 'Yiga Choeling Monastery'],
  'shillong-trattoria-khasi-food': ['Jadoh Khasi food', 'Khasi cuisine', 'Jadoh'], 'shillong-police-bazaar': ['Police Bazar Shillong'], 'shillong-don-bosco-museum': ['Don Bosco Museum Shillong', 'Don Bosco Centre for Indigenous Cultures'], 'shillong-cathedral-mary-help': ['Cathedral of Mary Help of Christians Shillong', 'Shillong cathedral'], 'shillong-lady-hydari-park': ['Lady Hydari Park Shillong'], 'shillong-elephant-falls': ['Elephant Falls Shillong'], 'shillong-umiam-lake': ['Umiam Lake'],
};

async function api(host, params) {
  const url = `https://${host}/w/api.php?${new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', maxlag: '5', ...params })}`;
  for (let i = 0; i < 5; i++) {
    try {
      const r = await fetch(url, { headers: head });
      if (r.ok) { const j = await r.json(); if (!j.error) return j.query?.pages ?? []; }
      await wait(r.status === 429 ? 15000 : 3000);
    } catch { await wait(4000); }
  }
  return [];
}
const INFO = { prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '250', iiextmetadatafilter: 'LicenseShortName|LicenseUrl|Artist|ObjectName|ImageDescription|Credit' };
const text = (h) => (h ?? '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const free = (l) => /^(cc0|cc[ -]by(-sa)?[ -]?\d|public domain|pd|no restrictions)/i.test(l) && !/nc|nd/i.test(l.replace(/^cc[ -]by(-sa)?/i, ''));
function read(pages, from) {
  return pages.sort((a, b) => (a.index ?? 0) - (b.index ?? 0)).flatMap((p) => {
    const i = p.imageinfo?.[0];
    if (!i || !/jpeg|png|webp/.test(i.mime) || i.width < 700 || i.height < 460) return [];
    const m = i.extmetadata ?? {}, licence = text(m.LicenseShortName?.value);
    if (!free(licence)) return [];
    return [{ title: p.title, from, thumb: i.thumburl, width: i.width, height: i.height, page: i.descriptionurl, author: text(m.Artist?.value).slice(0, 90), licence, licenceUrl: m.LicenseUrl?.value ?? null, about: text(m.ImageDescription?.value).slice(0, 160) }];
  });
}
const file = `${out}/found.json`;
const found = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
for (const p of places) for (const s of p.stops) {
  if (only.length ? !only.includes(s.id) : found[s.id]?.length) continue;
  const asks = ASK[s.id] ?? [`${s.name.replace(/\(.*?\)|,.*$/g, '').trim()} ${p.name}`];
  const list = [];
  const wiki = await api('en.wikipedia.org', { generator: 'search', gsrsearch: asks[0], gsrlimit: '1', prop: 'pageimages', piprop: 'name', pilicense: 'free' });
  if (wiki[0]?.pageimage) list.push(...read(await api('commons.wikimedia.org', { titles: `File:${wiki[0].pageimage}`, ...INFO }), `wiki: ${wiki[0].title}`));
  for (const ask of asks) {
    if (list.length >= 7) break;
    list.push(...read(await api('commons.wikimedia.org', { generator: 'search', gsrnamespace: '6', gsrlimit: '10', gsrsearch: `${ask} filetype:bitmap`, ...INFO }), ask));
    await wait(250);
  }
  const wide = list.filter((c, i) => list.findIndex((d) => d.title === c.title) === i).sort((a, b) => Number(b.width >= b.height) - Number(a.width >= a.height)).slice(0, 6);
  found[s.id] = [];
  for (const [i, c] of wide.entries()) {
    try {
      const r = await fetch(c.thumb, { headers: head });
      if (!r.ok) { if (r.status === 429) await wait(20000); continue; }
      writeFileSync(`${out}/small/${s.id}-${found[s.id].length}.jpg`, Buffer.from(await r.arrayBuffer()));
      found[s.id].push(c);
    } catch { /* leave this one out */ }
    await wait(200);
  }
  writeFileSync(file, JSON.stringify(found, null, 1));
  console.log(s.id, found[s.id].length);
}
console.log('done', Object.keys(found).length, 'stops,', Object.values(found).filter((l) => !l.length).length, 'with nothing');
