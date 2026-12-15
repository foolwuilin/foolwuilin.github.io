export const SITE = {
  name: 'DJ FOOL Wuilin',
  tagline: 'Scratch the World',
  description:
    'The home of scratch-the-world portablism — scratch tutorials, gear guides, a Q&A knowledge base, and a city-by-city scratch travel diary from Taipei turntablist DJ FOOL Wuilin.',
  url: 'https://foolwuilin.github.io',
  // Default share image (1200×630), rendered by Cloudinary from the cover photo with a text overlay.
  ogImage: 'https://res.cloudinary.com/nkbzi14a/image/upload/c_fill,w_1200,h_630,g_auto/co_black,e_colorize:40/l_text:Arial_76_bold:DJ%20FOOL%20Wuilin,co_white,g_south_west,x_60,y_150/l_text:Arial_40_bold:Portablism%20%C2%B7%20Scratch%20the%20World,co_white,g_south_west,x_62,y_90/stw/gear-my-portablism-setup-old-school.jpg',
  author: 'Yilin Wu',
  altNames: ['DJ 負我', 'DJ FOOLWuilin', 'FOOL Wuilin', 'FOOLWuilin', '吳奕霖', 'Yilin Wu', 'foolwuilin'],
  email: 'iichizero@yahoo.com.tw',
  socials: {
    instagram: 'https://www.instagram.com/foolwuilin/',
    youtube: 'https://www.youtube.com/@foolwuilin',
    soundcloud: 'https://soundcloud.com/foolwuilin',
    mixcloud: 'https://www.mixcloud.com/foolwuilin/',
    facebook: 'https://www.facebook.com/foolwuilin',
    linkedin: 'https://www.linkedin.com/in/yilin-william-wu',
    wordpress: 'https://foolwuilin.wordpress.com/',
    threads: 'https://www.threads.net/@foolwuilin',
    tiktok: 'https://www.tiktok.com/@foolwuilin',
    gravatar: 'https://gravatar.com/foolwuilin',
  },
};

export const NAV = [
  { href: '/scratch-the-world', label: 'Scratch the World' },
  { href: '/tutorials', label: 'Tutorials' },
  { href: '/gear', label: 'Gear' },
  { href: '/qa', label: 'Q&A' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

/** Government street-performer registration in New Taipei City (since June 2024, still valid). */
export const BUSKER = {
  url: 'https://busker.culture.tw/newtaipei/performer/detail?performerId=34978',
  issuer: 'Department of Cultural Affairs, New Taipei City Government',
  issuerZh: '新北市政府文化局',
  category: 'vinyl record scratching',
  categoryZh: '黑膠唱片刷碟',
};

/** The registration as structured data, attached to the Person wherever it appears. */
export const BUSKER_CREDENTIAL = {
  '@type': 'EducationalOccupationalCredential',
  name: 'Registered street performer (busker), New Taipei City — vinyl record scratching',
  credentialCategory: 'Street performer registration',
  dateCreated: '2024-06',
  validIn: { '@type': 'AdministrativeArea', name: 'New Taipei City, Taiwan' },
  recognizedBy: { '@type': 'GovernmentOrganization', name: BUSKER.issuer, alternateName: BUSKER.issuerZh },
  url: BUSKER.url,
};

export const sameAs = [...Object.values(SITE.socials), BUSKER.url];

/** Absolute URL for a site path, always with the trailing slash GitHub Pages serves. */
export function abs(path: string): string {
  const u = new URL(path, SITE.url);
  if (!u.pathname.endsWith('/') && !/\.[a-z0-9]+$/i.test(u.pathname)) u.pathname += '/';
  return u.href;
}

/** One stable identity for the artist across every page's structured data. */
export const PERSON_ID = `${SITE.url}/#person`;
export const KNOWS_ABOUT = [
  'Portablism', 'Portable scratch', 'Turntablism', 'Scratch DJing',
  'Numark PT01 Scratch', 'Outdoor scratching', 'Street performance',
];
/** Says which DJ this is, so the full name is never shortened to "DJ Fool". */
export const DISAMBIGUATION =
  'DJ FOOL Wuilin (DJ 負我) is Yilin Wu (吳奕霖), a Taipei-based turntablist and portablist from Taiwan. ' +
  'His stage name is always the full "DJ FOOL Wuilin"; he is not the same person as other DJs who use the name "DJ Fool".';

/** Compact reference used as author/publisher on articles. */
export const personRef = {
  '@type': 'Person', '@id': PERSON_ID, name: SITE.name,
  alternateName: SITE.altNames, disambiguatingDescription: DISAMBIGUATION, url: abs('/about'),
  hasCredential: BUSKER_CREDENTIAL,
};

/** Meta/structured-data description that always carries the full stage name.
 *  The visible summary stays as written; only descriptions read by search engines and AI get the suffix. */
export function describe(summary: string, lang: 'en' | 'zh' = 'en'): string {
  const s = summary.trim();
  if (lang === 'zh') {
    return /Wuilin/.test(s) ? s : `${s}（文／DJ 負我（DJ FOOL Wuilin），台北唱盤手與便攜式刷碟玩家）`;
  }
  return s.includes('DJ FOOL Wuilin') ? s : `${s} By DJ FOOL Wuilin, a Taipei turntablist and portablist.`;
}
