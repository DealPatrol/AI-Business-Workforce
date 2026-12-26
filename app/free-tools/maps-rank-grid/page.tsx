import { RankGridApp } from '@/components/fpg/RankGridApp';
import { FpgToolPage } from '@/components/fpg/ToolPage';
import { RANK_GRID_PATH } from '@/lib/fpg/rank-grid';
import { fpgMetadata } from '@/lib/fpg/seo';

export const metadata = fpgMetadata(RANK_GRID_PATH);

export default function Page() {
  return (
    <FpgToolPage
      path={RANK_GRID_PATH}
      name="Google Maps rank grid"
      h1="Where does your shop show up on Google Maps?"
      lede="Type your business name, your town and what customers search. We run that Google search from a grid of spots around you and show your position at each one, so you can see where you win the map pack and where you disappear."
      how={[
        'Each square is one Google search for your phrase, centered on that spot. The middle square is your business and the top row is north.',
        'Green is the top 3 (the map pack customers see first), yellow is 4 to 10, orange is 11 to 20, and red means you were not in the top 20.',
        'Real results also depend on the searcher’s phone, history and exact location, so compare grids week to week instead of reading one square as fact.',
        'The free check is a 3 × 3 grid. The Local Profile plan ($99 a month) includes a 5 × 5 grid every week, with a printable report.',
      ]}
      faqs={[
        { q: 'Is this the same as what my customers see?', a: 'It is close, not exact. Each square is a Google Places search for your phrase biased to that spot. Google also uses the searcher’s device and history, which no outside tool can copy.' },
        { q: 'Do you save my business or my results?', a: 'No. The search runs when you press the button and the result is shown only to you. Nothing is stored.' },
        { q: 'How do I move more squares to green?', a: 'Complete every field on your Google Business Profile, post weekly, answer every review and ask every customer for one. That is what the Local Profile plan does for you.' },
      ]}
      next={{ href: '/pricing', label: 'See the Local Profile plan' }}
    >
      <RankGridApp />
    </FpgToolPage>
  );
}
