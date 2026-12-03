import { AVA_OFFER } from '@/lib/ava/pricing';

export const AVA_HOME_FAQS = [
  {
    q: 'How much does Executive Receptionist cost?',
    a: `${AVA_OFFER.summary} ${AVA_OFFER.voiceSummary} No free plan or trial, but the first month's subscription has a 30-day money-back guarantee.`,
  },
  {
    q: 'Is there a money-back guarantee?',
    a: `${AVA_OFFER.guarantee} ${AVA_OFFER.catchFive}`,
  },
  {
    q: 'Can I hear Executive Receptionist before I pay?',
    a: 'Yes. Play the prerecorded sample call at the top of this page, or talk to Executive Receptionist in the browser. The sample is a landscaping estimate, not a recording of your customers. The live demo uses your microphone and does not need a credit card.',
  },
  {
    q: 'How do customers reach the receptionist — phone, chat, or text?',
    a: 'Voice calls and a website chat box are available now (chat is a paste-in widget; phone needs Cole to attach your number and a live test). Lead summaries go out by email. Ava does not text you or the caller.',
  },
  {
    q: 'How do I start?',
    a: 'Pick Core or Elite and check out. Core is $397 a month and Elite is $789 a month, with no setup fee. Then the monthly price renews. Sending the setup form without checkout only emails Cole your notes. It does not start the subscription.',
  },
  {
    q: 'What does Executive Receptionist do on a call?',
    a: 'She answers, asks for the caller’s name, number, and what they need, and emails that lead to you. Urgent handling follows rules you write. She is an AI receptionist, and the greeting says so.',
  },
  {
    q: 'Which businesses is this for?',
    a: 'Home-service shops are the main fit: HVAC, plumbing, roofing, lawn care, and similar trades. Dentists, law firms, and other small businesses can use the same offer if the questions you approve are appropriate. Executive Receptionist is not a HIPAA product and is not legal advice.',
  },
] as const;
