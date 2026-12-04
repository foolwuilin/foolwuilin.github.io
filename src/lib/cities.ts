// Groups Scratch the World sessions by city, for the city index pages.
// City is derived from each entry's location/country fields.
export interface CityInfo { city: string; cityZh: string; country: string; countryZh: string; }

export function cityOf(location = '', country = ''): CityInfo | null {
  const loc = location.toLowerCase();
  const c = country.toLowerCase();
  if (!c) return null; // multi-country recaps (e.g. year in review)
  if (c.includes('taiwan')) {
    if (loc.includes('tamsui') || loc.includes('new taipei')) return { city: 'New Taipei (Tamsui)', cityZh: '新北（淡水）', country: 'Taiwan', countryZh: '台灣' };
    if (loc.includes('taoyuan')) return { city: 'Taoyuan', cityZh: '桃園', country: 'Taiwan', countryZh: '台灣' };
    return { city: 'Taipei', cityZh: '台北', country: 'Taiwan', countryZh: '台灣' };
  }
  if (c.includes('united states') || c === 'usa') {
    if (loc.includes('paterson')) return { city: 'Paterson, New Jersey', cityZh: '新澤西 Paterson', country: 'United States', countryZh: '美國' };
    if (loc.includes('hoboken')) return { city: 'Hoboken, New Jersey', cityZh: '新澤西 Hoboken', country: 'United States', countryZh: '美國' };
    return { city: 'New York City', cityZh: '紐約', country: 'United States', countryZh: '美國' };
  }
  if (c.includes('china')) return { city: 'Shanghai', cityZh: '上海', country: 'China', countryZh: '中國' };
  if (c.includes('arab')) return { city: 'Dubai', cityZh: '杜拜', country: 'United Arab Emirates', countryZh: '阿拉伯聯合大公國' };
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
