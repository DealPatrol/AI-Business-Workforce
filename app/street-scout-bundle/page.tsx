import type { Metadata } from 'next';
import styles from './scout.module.css';

export const metadata: Metadata = {
  title: 'Street Scout + Aerial Leads',
  description: 'Plan focused outreach for your U.S. home-service business with Street Scout and Aerial Leads from Front Porch Growth.',
  alternates: { canonical: 'https://scout.frontporchgrowth.com/' },
  openGraph: { title: 'Street Scout + Aerial Leads', description: 'Pick streets worth working. See why they made the list.', url: 'https://scout.frontporchgrowth.com/', type: 'website' },
};

const coverage = `mailto:hello@frontporchgrowth.com?subject=${encodeURIComponent('Street Scout + Aerial Leads: coverage request')}&body=${encodeURIComponent('Hi Front Porch Growth,\n\nI’m interested in the Street Scout + Aerial Leads bundle. Can you confirm coverage and the next onboarding steps?\n\nBusiness name:\nService offered:\nCity, state, and general ZIP codes served (no street address):\nPreferred plan (monthly or prepaid):\n')}`;

function ScoutMap() {
  return (
    <figure className={styles.figure}>
      <div className={styles.mapbar}><span><i /> FIELD VIEW</span><span>ILLUSTRATIVE ONLY</span></div>
      <svg role="img" aria-label="Illustration of a neighborhood map with an outlined route and three example properties; not an actual location." viewBox="0 0 600 390" className={styles.map}>
        <defs>
          <pattern id="parcels" width="95" height="78" patternUnits="userSpaceOnUse" patternTransform="rotate(-16)">
            <rect width="95" height="78" fill="#2b4837"/>
            <path d="M6 6h36v32H6zM49 6h39v32H49zM6 45h36v27H6zM49 45h39v27H49z" fill="#395942" stroke="#577158"/>
            <path d="M14 13h21v13H14zM58 16h18v14H58zM12 49h21v13H12zM56 50h20v13H56z" fill="#9c9b78" opacity=".58"/>
            <circle cx="38" cy="29" r="4" fill="#183f2d"/><circle cx="79" cy="57" r="5" fill="#183f2d"/>
          </pattern>
          <pattern id="survey-grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M0 30V0h30" fill="none" stroke="#dcdfb4" opacity=".12"/></pattern>
        </defs>
        <rect width="600" height="390" fill="url(#parcels)"/>
        <path d="M-12 345C138 221 259 277 414 191S561 101 624 127" stroke="#a4a083" strokeWidth="27" fill="none"/>
        <path d="M379 -12C294 114 329 171 291 249s-58 94-84 159M-15 148C111 125 129 128 249 92S479 18 630 31" stroke="#a4a083" strokeWidth="17" fill="none"/>
        <path d="M-12 345C138 221 259 277 414 191S561 101 624 127" stroke="#e0d4ab" strokeWidth="2" strokeDasharray="8 12" opacity=".72" fill="none"/>
        <rect width="600" height="390" fill="url(#survey-grid)"/>
        <path d="M115 235 294 185 322 255 158 315Z" fill="#dfb05c" fillOpacity=".23" stroke="#ffd581" strokeWidth="2" strokeDasharray="7 5"/>
        <path d="M137 268C191 278 230 239 280 251s35-39 110-49 99-69 135-70" fill="none" stroke="#efc479" strokeWidth="4"/>
        {[['176','249','01'], ['290','253','02'], ['440','182','03']].map(([x,y,id]) => <g key={id} transform={`translate(${x} ${y})`}><circle r="15" fill="#ffe098" stroke="#1c382a" strokeWidth="2"/><text textAnchor="middle" y="4" fill="#173025" fontSize="11" fontWeight="bold">{id}</text></g>)}
        <text x="476" y="344" fill="#f9eccc" fontSize="13" letterSpacing="2">N ↑</text>
      </svg>
      <figcaption><span className={styles.key}>◉ Example property</span><span>— Example route</span><span>Not live data</span></figcaption>
    </figure>
  );
}

const steps = [
  ['01', 'Start with your service area', 'Request access with your general U.S. service area and trade. During onboarding, provide your service address securely, not by email. Coverage must be validated before any scan.'],
  ['02', 'Prioritize streets and properties', 'Street Scout is designed to help you plan routes. Aerial Leads adds visual context that can help you decide which properties to review first.'],
  ['03', 'Decide where to reach out', 'Review the shortlist, verify what you see, and choose your own outreach. No mailing or contacting property owners is included.'],
];

export default function StreetScoutBundle() {
  return <div className={styles.shell}>
    <header className={styles.nav}><span>FRONT PORCH <b>GROWTH</b></span><a href="#coverage">Check coverage <span aria-hidden="true">↗</span></a></header>
    <main>
      <section className={styles.hero} aria-labelledby="headline">
        <div><p className={styles.eyebrow}>Street Scout + Aerial Leads</p><h1 id="headline">Pick streets<br/>worth working.</h1>
        <p className={styles.intro}>Plan where to look next instead of covering every block. Pair street-level route planning with aerial property context for your home-service business.</p>
        <a className={styles.primary} href="#coverage">Request access <span aria-hidden="true">↗</span></a>
        <p className={styles.note}>Planned U.S. service only. No scan runs before coverage is validated.</p></div>
        <ScoutMap />
      </section>
      <section className={styles.steps} aria-labelledby="steps-title"><p className={styles.eyebrow}>The workflow</p><h2 id="steps-title">From service area to a shortlist.</h2><ol>{steps.map(([n,title,body]) => <li key={n}><span>{n} /</span><h3>{title}</h3><p>{body}</p></li>)}</ol></section>
      <section className={styles.offer} id="coverage" aria-labelledby="coverage-title">
        <div><p className={styles.eyebrow}>December offer · Both tools included</p><h2 id="coverage-title">Find out if we cover your area.</h2><p>Ask about coverage, plan options and onboarding. No payment is taken on this page.</p></div>
        <div className={styles.options}><div><b>$209</b> / month<p>December monthly rate, locked in through 2027.</p></div><div><b>$2,160</b> prepaid<p>One prepaid option for 12 months.</p></div></div>
        <a className={styles.primary} href={coverage}>Open a coverage request email <span aria-hidden="true">↗</span></a>
      </section>
    </main>
    <footer className={styles.footer}><span>Front Porch Growth</span><span>Street Scout + Aerial Leads</span></footer>
  </div>;
}
