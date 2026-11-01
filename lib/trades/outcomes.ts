/**
 * Plain-English copy for the redesigned trade pages.
 * Metadata (title/description) still comes from lib/trades/pages.ts.
 */
export type TradeOutcome = {
  slug: string;
  h1: string;
  lede: string;
  calls: string[];
  receptionist: string;
  mailer: string;
  faq: { q: string; a: string };
};

export const TRADE_OUTCOMES: TradeOutcome[] = [
  {
    slug: 'plumbers',
    h1: 'Never miss the leak call again.',
    lede: 'You’re under a sink when the phone rings. Your AI receptionist answers, gets the details, and texts you, so you can call back and win the job.',
    calls: ['Water still running', 'Drain or sewer backup', 'No hot water', 'A fixture that can wait until tomorrow'],
    receptionist: 'She can ask whether the water is shut off, get the address and a callback number, and text it all to you. You decide who to call back first.',
    mailer: 'Water heaters, repipes, and bathroom remodels. A postcard on the right street puts your name in front of homeowners before something breaks.',
    faq: {
      q: 'Will she quote a price?',
      a: 'Only if you give her a line to say. Otherwise she collects the details and you quote the job yourself.',
    },
  },
  {
    slug: 'hvac',
    h1: 'Answer every no-heat and no-cool call.',
    lede: 'July and January bring a pile of urgent calls. While your techs are in a crawlspace, your AI receptionist picks up and texts you the lead.',
    calls: ['No cooling or no heat', 'A system that keeps shutting off', 'A maintenance visit', 'A replacement question'],
    receptionist: 'She asks whether the house has heat or cooling, gets the address and when someone is home, then texts you. You book it on the calendar you already use.',
    mailer: 'Tune-up and replacement season. Mail the streets with older homes and invite them to request an estimate with one scan.',
    faq: {
      q: 'Does this replace my scheduling software?',
      a: 'No. Keep using whatever you use to schedule and invoice. The receptionist just makes sure every call turns into a lead you can follow up on.',
    },
  },
  {
    slug: 'roofers',
    h1: 'Be the roofer who picks up after the storm.',
    lede: 'After hail or wind the phone fills with leak calls while your crews are already on roofs. The roofer who answers first usually books the inspection.',
    calls: ['An active leak after rain', 'Missing shingles', 'Questions about an inspection', 'A replacement that can be scheduled'],
    receptionist: 'She gets the address, whether water is coming in, and a callback number. Tell her what not to discuss, like insurance policies, and she sticks to your rules.',
    mailer: 'Older roofs in the same neighborhood, or streets hit by the last storm. Show them a new roof and let them scan to request an estimate.',
    faq: {
      q: 'Can she talk about insurance claims?',
      a: 'You set the rules. Most roofers have her take the details and let the owner handle anything about insurance.',
    },
  },
  {
    slug: 'lawn-care',
    h1: 'Turn spring calls into full mowing routes.',
    lede: 'The first warm week brings a burst of “can you come this week?” calls. Catch every one, and mail the streets where you want more stops.',
    calls: ['Weekly mowing', 'A one-time cleanup', 'Leaf removal', 'A customer already on your route'],
    receptionist: 'She asks for the address, a rough lot size if they know it, and whether they want a weekly route or a single visit. Then she texts you.',
    mailer: 'Fill in your routes. Mail the streets next to the lawns you already mow, with a before-and-after of the yard they could have.',
    faq: {
      q: 'Can I mail just the streets I already work?',
      a: 'Yes. You tell us the neighborhoods, so you can build routes where you already have trucks.',
    },
  },
  {
    slug: 'cleaners',
    h1: 'Book more cleanings without playing phone tag.',
    lede: 'Callers want to know about bedrooms, bathrooms, and pets before they book. Your AI receptionist gets those answers and texts them to you.',
    calls: ['A recurring house clean', 'Move-out cleaning', 'A deep clean after guests', 'A one-time clean before a party'],
    receptionist: 'She asks the questions you choose, like bedrooms, bathrooms, pets, and one-time versus recurring. She leaves the pricing to you unless you give her a starting rate to share.',
    mailer: 'Recurring cleans are built on neighborhoods. Mail the streets near your current clients and let new homeowners scan to request a quote.',
    faq: {
      q: 'Can she give a price?',
      a: 'Only the starting rate you tell her to share. Otherwise she gathers the details so you can quote accurately.',
    },
  },
];

export const getTradeOutcome = (slug: string) => TRADE_OUTCOMES.find((t) => t.slug === slug);
