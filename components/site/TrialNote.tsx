import { Check } from 'lucide-react';
import { CONTACT_EMAIL } from '@/lib/site-content';

/** Honest fine print that sits right under every free-trial button. */
export function TrialNote({ price, dark = false, center = false }: { price?: string; dark?: boolean; center?: boolean }) {
  return (
    <div className={`trial-note${dark ? ' dark' : ''}${center ? ' center' : ''}`}>
      <p className="tn-lead">
        <Check size={18} aria-hidden="true" /> First 7 days free{price ? `, then ${price}` : ''}
      </p>
      <p>
        A card is required to start, but you won&rsquo;t be charged during your 7 days. Cancel before they end and you pay
        nothing. To cancel, just email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </div>
  );
}
