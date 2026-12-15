// Groups Scratch the World sessions by city, for the city index pages.
// City is derived from each entry's location/country fields.
export interface CityInfo { city: string; cityZh: string; country: string; countryZh: string; }

const US = { country: 'United States', countryZh: '美國' };
const TW = { country: 'Taiwan', countryZh: '台灣' };
const CN = { country: 'China', countryZh: '中國' };
const AE = { country: 'United Arab Emirates', countryZh: '阿拉伯聯合大公國' };

/** Country field spellings each rule accepts. */
const COUNTRY: Record<string, RegExp> = {
  'United States': /united states|usa|^us$|america/,
  Taiwan: /taiwan|台灣|臺灣/,
  China: /china|中國|中国/,
  'Hong Kong': /hong kong|香港|china|中國|中国/,
  'United Arab Emirates': /arab|uae|emirates/,
  Japan: /japan|日本/,
  'United Kingdom': /united kingdom|^uk$|england|britain|英國/,
};

/** City rules, checked in order against the location (and country) text.
 *  Articles should name the city in `location`; these rules also catch landmarks
 *  and spellings that appear in the Instagram sheet. A rule only applies when the country matches,
 *  so landmarks with shared names (e.g. Fisherman's Wharf in San Francisco and in Tamsui) stay apart. */
const RULES: { re: RegExp; info: CityInfo }[] = [
  // United States
  { re: /san francisco|berkeley|oakland|alcatraz|golden gate|fisherman'?s wharf|pier 39|ghirardelli|ferry building|at&t park|alta plaza|lafayette park|dragon'?s gate|bay area/, info: { city: 'San Francisco Bay Area', cityZh: '舊金山灣區', ...US } },
  { re: /los angeles|hollywood|santa monica|venice beach/, info: { city: 'Los Angeles', cityZh: '洛杉磯', ...US } },
  { re: /paterson/, info: { city: 'Paterson, New Jersey', cityZh: '新澤西 Paterson', ...US } },
  { re: /hoboken/, info: { city: 'Hoboken, New Jersey', cityZh: '新澤西 Hoboken', ...US } },
  { re: /jersey city/, info: { city: 'Jersey City, New Jersey', cityZh: '新澤西 Jersey City', ...US } },
  // Taiwan
  { re: /new taipei|新北|tamsui|danshui|淡水|banqiao|板橋|xinzhuang|新莊|sanchong|三重|zhonghe|中和|yonghe|永和|xindian|新店|linkou|林口|tucheng|土城/, info: { city: 'New Taipei', cityZh: '新北', ...TW } },
  { re: /taoyuan|桃園|zhongli|中壢|national central university|中央大學|chung yuan|中原大學/, info: { city: 'Taoyuan', cityZh: '桃園', ...TW } },
  { re: /taichung|台中|臺中|feng chia|逢甲/, info: { city: 'Taichung', cityZh: '台中', ...TW } },
  { re: /nantou|南投|puli|埔里|chi nan|暨南/, info: { city: 'Nantou', cityZh: '南投', ...TW } },
  { re: /kaohsiung|kaoshuing|高雄|zuoying|左營|formosa boulevard|美麗島/, info: { city: 'Kaohsiung', cityZh: '高雄', ...TW } },
  { re: /hsinchu|新竹/, info: { city: 'Hsinchu', cityZh: '新竹', ...TW } },
  { re: /miaoli|苗栗/, info: { city: 'Miaoli', cityZh: '苗栗', ...TW } },
  { re: /tainan|台南|臺南/, info: { city: 'Tainan', cityZh: '台南', ...TW } },
  { re: /keelung|基隆/, info: { city: 'Keelung', cityZh: '基隆', ...TW } },
  // China, Hong Kong
  { re: /hong kong|香港|kowloon|kawloon|九龍/, info: { city: 'Hong Kong', cityZh: '香港', country: 'Hong Kong', countryZh: '香港' } },
  { re: /guangzhou|廣州|广州|beijing road|北京路/, info: { city: 'Guangzhou', cityZh: '廣州', ...CN } },
  { re: /shenzhen|深圳|huaqiangbei|華強北|华强北|oct-loft|華僑城|华侨城/, info: { city: 'Shenzhen', cityZh: '深圳', ...CN } },
  { re: /chengdu|chendu|成都/, info: { city: 'Chengdu', cityZh: '成都', ...CN } },
  { re: /hangzhou|杭州/, info: { city: 'Hangzhou', cityZh: '杭州', ...CN } },
  { re: /shanghai|上海|pudong|浦東|浦东|minhang|閔行|闵行|qibao|七寶|七宝/, info: { city: 'Shanghai', cityZh: '上海', ...CN } },
  // United Arab Emirates
  { re: /abu dhabi|阿布達比/, info: { city: 'Abu Dhabi', cityZh: '阿布達比', ...AE } },
  { re: /dubai|杜拜|jumeirah/, info: { city: 'Dubai', cityZh: '杜拜', ...AE } },
  // Japan, United Kingdom
  { re: /tokyo|東京/, info: { city: 'Tokyo', cityZh: '東京', country: 'Japan', countryZh: '日本' } },
  { re: /osaka|大阪/, info: { city: 'Osaka', cityZh: '大阪', country: 'Japan', countryZh: '日本' } },
  { re: /kyoto|京都/, info: { city: 'Kyoto', cityZh: '京都', country: 'Japan', countryZh: '日本' } },
  { re: /london|倫敦/, info: { city: 'London', cityZh: '倫敦', country: 'United Kingdom', countryZh: '英國' } },
];

export function cityOf(location = '', country = ''): CityInfo | null {
  const loc = location.toLowerCase();
  const c = country.toLowerCase();
  if (!c) return null; // multi-country recaps (e.g. year in review)
  for (const r of RULES) if (COUNTRY[r.info.country].test(c) && r.re.test(loc)) return r.info;
  // No city named: fall back to the city most sessions in that country come from.
  if (c.includes('taiwan')) return { city: 'Taipei', cityZh: '台北', ...TW };
  if (c.includes('united states') || c === 'usa' || c === 'us') return { city: 'New York City', cityZh: '紐約', ...US };
  if (c.includes('china')) return { city: 'Shanghai', cityZh: '上海', ...CN };
  if (c.includes('arab') || c === 'uae') return { city: 'Dubai', cityZh: '杜拜', ...AE };
  return { city: location, cityZh: location, country, countryZh: country };
}

export interface Session { slug: string; title: string; date: Date; location: string; info: CityInfo; }
export interface CityGroup { info: CityInfo; sessions: Session[]; }

/** Group sessions into countries → cities, biggest first; sessions oldest first. */
export function groupByCountry(sessions: Session[]) {
  const byCity = new Map<string, CityGroup>();
  for (const s of sessions) {
    const k = `${s.info.country}|${s.info.city}`;
    if (!byCity.has(k)) byCity.set(k, { info: s.info, sessions: [] });
    byCity.get(k)!.sessions.push(s);
  }
  const countries = new Map<string, CityGroup[]>();
  for (const g of byCity.values()) {
    g.sessions.sort((a, b) => +a.date - +b.date);
    if (!countries.has(g.info.country)) countries.set(g.info.country, []);
    countries.get(g.info.country)!.push(g);
  }
  return [...countries.entries()]
    .map(([country, cities]) => ({ country, countryZh: cities[0].info.countryZh, cities: cities.sort((a, b) => b.sessions.length - a.sessions.length) }))
    .sort((a, b) => b.cities.reduce((n, c) => n + c.sessions.length, 0) - a.cities.reduce((n, c) => n + c.sessions.length, 0));
}
