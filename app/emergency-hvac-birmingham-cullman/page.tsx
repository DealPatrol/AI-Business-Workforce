import type { Metadata } from 'next';
import Link from 'next/link';
import { BlogChrome } from '@/components/blog/BlogChrome';
import { JsonLd } from '@/components/ava/JsonLd';
import { FPG_PAGE_SEO, breadcrumbNode, fpgMetadata } from '@/lib/fpg/seo';
import { FRONT_PORCH_GROWTH_ORIGIN, absoluteUrl } from '@/lib/site-url';
import '../blog/blog.css';

/**
 * DRAFT emergency HVAC page for Birmingham to Cullman (keyword: "emergency hvac near me").
 * Ships NOINDEX, unlinked and out of the sitemap. Before it is indexed, Cole must confirm who answers
 * (855) 360-3990, the hours, the town list, and the footer wording. No arrival times, prices, or 24/7
 * claims are made here on purpose. See /workspace/fpg-videos/content/05-emergency-hvac-landing-page.md.
 */
const PATH = '/emergency-hvac-birmingham-cullman';
const HOTLINE_DISPLAY = '(855) 360-3990';
const HOTLINE_TEL = 'tel:+18553603990';

export const dynamic = 'force-dynamic';

export function generateMetadata(): Metadata {
  return { ...fpgMetadata(PATH), robots: { index: false, follow: false } };
}

const FAQ: Array<{ q: string; a: string }> = [
  {
    q: 'What should I do first if my heat goes out?',
    a: 'Check the thermostat, the breaker (reset it once), and the air filter. If you smell gas, hear a carbon monoxide alarm, or see smoke, leave the house and call 911 or your gas utility before anything else.',
  },
  {
    q: 'Is no AC an emergency?',
    a: 'It can be, if the heat is dangerous or someone at home is vulnerable. If it is uncomfortable but safe, you may be able to wait until morning. If you are unsure, call and describe it.',
  },
  {
    q: 'Why is my AC running but not cooling?',
    a: 'Common causes include a dirty air filter, a thermostat setting, a blocked outdoor unit, or a frozen coil. Try the safe checks on this page. If the unit is iced over, turn it off and let it thaw.',
  },
  {
    q: 'What if I smell gas?',
    a: 'Leave the house immediately with everyone inside, including pets. Do not use light switches or lighters. Call 911 or your gas utility from outside, and do not go back in until they say it is safe.',
  },
  {
    q: 'Can I relight my pilot light myself?',
    a: 'We do not recommend it. If you smell gas, leave first. A licensed technician should inspect the system.',
  },
  { q: 'What number do I call?', a: `${HOTLINE_DISPLAY}.` },
];

export default function EmergencyHvacPage() {
  const seo = FPG_PAGE_SEO[PATH];
  const url = absoluteUrl(FRONT_PORCH_GROWTH_ORIGIN, PATH);
  return (
    <BlogChrome site="fpg">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            { '@type': 'WebPage', name: seo.title, description: seo.description, url, inLanguage: 'en-US' },
            breadcrumbNode([
              { name: 'Front Porch Growth', path: '/' },
              { name: 'Emergency HVAC Birmingham to Cullman', path: PATH },
            ]),
            {
              '@type': 'FAQPage',
              mainEntity: FAQ.map((item) => ({
                '@type': 'Question',
                name: item.q,
                acceptedAnswer: { '@type': 'Answer', text: item.a },
              })),
            },
          ],
        }}
      />
      <main className="blog-main">
        <h1>Emergency HVAC Help: Birmingham to Cullman</h1>
        <p className="blog-lede">
          No heat or no cooling in Birmingham, Hoover, Trussville, Cullman, Hanceville, Jasper, Decatur or nearby?
        </p>
        <p>
          <a className="blog-cta-btn" href={HOTLINE_TEL}>
            Call {HOTLINE_DISPLAY}
          </a>
        </p>
        <p>Have your address and a short description of what is happening ready.</p>
        <aside className="blog-cta">
          <h2>Safety first</h2>
          <p>
            If you smell gas, hear a carbon monoxide alarm, or see smoke, leave the house now, then call 911 or your gas utility from
            outside. Do not try to relight a pilot light or find the cause yourself. Call a heating pro only after it is safe.
          </p>
        </aside>
        <article className="blog-article">
          <h2>Is this an HVAC emergency?</h2>
          <p>
            <strong>Short answer:</strong> call now if you have no heat in freezing weather or no cooling in serious heat, especially with
            children, older family members, or pets at home. If there is a gas smell, a CO alarm, or smoke, leave first and call 911 or your
            gas utility.
          </p>
          <h3>Call now</h3>
          <ul>
            <li>No heat when it is freezing outside, especially with children, older adults, or pets at home</li>
            <li>No cooling during dangerous heat for someone vulnerable</li>
            <li>A system that stopped completely and will not restart after the safe checks below</li>
            <li>Water leaking from the system near electrical equipment (turn the system off if you can safely reach the switch)</li>
          </ul>
          <h3>Leave first, then call 911 or the gas utility</h3>
          <ul>
            <li>Smell of gas</li>
            <li>Carbon monoxide alarm sounding</li>
            <li>Smoke or a strong burning smell from the system</li>
          </ul>
          <h3>Can usually wait until morning</h3>
          <ul>
            <li>A system that runs but heats or cools a little less than usual</li>
            <li>Strange noises with no other symptoms (turn it off if you are worried)</li>
          </ul>
          <p>Not sure? Call and describe what you are seeing.</p>

          <h2>Safe checks before you call</h2>
          <p>
            <em>General safety information, not a substitute for a licensed technician. No tools, no panels.</em>
          </p>
          <h3>No heat</h3>
          <ol>
            <li>Thermostat: set to Heat, a few degrees above room temperature. Replace the batteries if it has them.</li>
            <li>Breaker: if the furnace breaker is tripped, reset it once. If it trips again, stop.</li>
            <li>Air filter: a badly clogged filter can shut a system down. Replace it if you have one.</li>
            <li>Service switch and vents: make sure the furnace wall switch is on and supply vents are not blocked.</li>
          </ol>
          <h3>No cooling</h3>
          <ol>
            <li>Thermostat: set to Cool, below room temperature.</li>
            <li>Filter: replace it if it is gray and clogged.</li>
            <li>Outdoor unit: clear leaves and debris, and check that it is running.</li>
            <li>Ice on the lines or coil: turn the AC off and let it thaw. Running a frozen system can cause damage.</li>
          </ol>
          <p>If you smell burning, see water near electrical parts, or the checks do not help, stop and call.</p>

          <h2>Where to call: Birmingham to Cullman</h2>
          <p>
            For HVAC emergencies in Birmingham, Hoover, Trussville, Cullman, Hanceville, Jasper, Decatur and nearby, call{' '}
            <a href={HOTLINE_TEL}>{HOTLINE_DISPLAY}</a>.
          </p>

          <h2>What to say when you call</h2>
          <ul>
            <li>Your address and nearest town</li>
            <li>What is happening: no heat, no cooling, noise, smell, water</li>
            <li>How long it has been out</li>
            <li>Whether anyone at home is very young, older, or medically vulnerable</li>
            <li>Whether you have already checked the thermostat, filter, and breaker</li>
          </ul>

          <h2>Frequently asked questions</h2>
          {FAQ.map((item) => (
            <div key={item.q}>
              <h3>{item.q}</h3>
              <p>{item.a}</p>
            </div>
          ))}
        </article>
        <p className="blog-meta">
          Front Porch Growth is a local marketing company run by Cole Collins in North Alabama. <Link href="/">Home</Link>
        </p>
      </main>
    </BlogChrome>
  );
}
