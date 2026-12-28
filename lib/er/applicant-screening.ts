/**
 * Applicant pre-screening add-on demo (executivereceptionist.com/applicant-screening).
 * Templates only. Nothing is sent. All answers stay in the browser.
 */

export const APPLICANT_SCREENING_PATH = '/applicant-screening';
export const APPLICANT_SCREENING_PRICE = 49;
export const APPLICANT_SCREENING_PRICE_LABEL = '$49/mo';
export const APPLICANT_SCREENING_LEAD_SOURCE = 'applicant-screening';

export const APPLICANT_SCREENING_PAGE_TITLE = 'AI Receptionist Applicant Screening for Trades';
export const APPLICANT_SCREENING_PAGE_DESCRIPTION =
  'Pre-screen trade applicants in your browser. Draft after-hours texts, paste replies, get interview questions. $49/mo display only.';

export type ApplicantRole = 'hvac' | 'plumbing' | 'electrical' | 'roofing' | 'general';

export const APPLICANT_ROLES: Array<{ id: ApplicantRole; label: string }> = [
  { id: 'hvac', label: 'HVAC' },
  { id: 'plumbing', label: 'Plumbing' },
  { id: 'electrical', label: 'Electrical' },
  { id: 'roofing', label: 'Roofing' },
  { id: 'general', label: 'General / other small business' },
];

export const ROLE_QUESTIONS: Record<ApplicantRole, string[]> = {
  hvac: [
    'Do you have EPA 608 certification, and which type?',
    'How many years have you worked on residential HVAC?',
    'Can you work on-call evenings or weekends when the shop needs it?',
    'Do you have a valid driver license and reliable transportation to job sites?',
    'Which equipment have you installed or repaired most: split systems, heat pumps, or package units?',
  ],
  plumbing: [
    'Do you hold a plumbing license or apprentice card, and in which state?',
    'How many years have you worked on residential service calls?',
    'Can you handle after-hours leak or no-water calls when the shop needs it?',
    'Do you have a valid driver license and reliable transportation to job sites?',
    'Which jobs do you do most: drain cleaning, water heaters, or repipes?',
  ],
  electrical: [
    'Do you hold a journeyman or apprentice electrical license, and in which state?',
    'How many years have you worked on residential electrical service?',
    'Can you work on-call for no-power or safety calls when the shop needs it?',
    'Do you have a valid driver license and reliable transportation to job sites?',
    'Which work do you do most: service calls, panel upgrades, or new construction?',
  ],
  roofing: [
    'How many years have you worked on residential roofing crews?',
    'Are you comfortable working at height with the shop’s safety gear?',
    'Can you start early and work weather-dependent hours when the shop needs it?',
    'Do you have a valid driver license and reliable transportation to job sites?',
    'Which roofs have you done most: shingle, metal, or repair work?',
  ],
  general: [
    'What role are you applying for, and how many years have you done that work?',
    'Which days and hours can you work?',
    'Do you have a valid driver license if the job needs driving?',
    'When could you start if the shop offered the job?',
    'What tools, licenses, or software does this role need that you already use?',
  ],
};

export const PROTECTED_PATTERNS: Array<{ label: string; pattern: RegExp }> = [
  { label: 'age', pattern: /\b(age|how old|birth ?date|date of birth|birthday|over 40|under 30)\b/i },
  { label: 'religion', pattern: /\b(religion|religious|church|christian|muslim|jewish|faith)\b/i },
  { label: 'disability', pattern: /\b(disability|disabled|handicap|medical condition|health condition)\b/i },
  { label: 'family status', pattern: /\b(married|marriage|pregnan|children|kids|childcare|family status|spouse)\b/i },
  { label: 'race or national origin', pattern: /\b(race|ethnicity|national origin|citizen of|where were you born)\b/i },
  { label: 'sex or gender', pattern: /\b(gender|sex assigned|sexual orientation)\b/i },
];

export function protectedQuestionHits(questions: string[]) {
  const hits: Array<{ question: string; label: string }> = [];
  for (const question of questions) {
    for (const rule of PROTECTED_PATTERNS) {
      if (rule.pattern.test(question)) hits.push({ question, label: rule.label });
    }
  }
  return hits;
}

export function defaultQuestions(role: ApplicantRole) {
  return [...ROLE_QUESTIONS[role]];
}

export type SmsDraftInput = {
  business: string;
  roleLabel: string;
  questions: string[];
};

export function afterHoursSmsDraft(input: SmsDraftInput) {
  const business = input.business.trim() || '[Business name]';
  const role = input.roleLabel.trim() || 'this role';
  const questions = input.questions.map((question) => question.trim()).filter(Boolean);
  const numbered = questions.map((question, index) => `${index + 1}) ${question}`).join('\n');
  return (
    `Hi, this is ${business}. Thanks for applying for the ${role} job after hours. ` +
    `If you still want to be considered, reply with:\n${numbered}\n` +
    `Msg & data rates may apply. Reply STOP to opt out. Reply HELP for help. ` +
    `Only reply if you agreed to receive texts from ${business} about this application.`
  );
}

/** Questions that actually go in the draft: trimmed, non-blank, and not flagged as protected topics. */
export function askedQuestions(questions: string[]) {
  return questions.map((question) => question.trim()).filter((question) => question && protectedQuestionHits([question]).length === 0);
}

export function consentChecklist() {
  return [
    'Only text applicants who agreed to receive texts about this job.',
    'Identify the business by name in every draft.',
    'Include STOP opt-out wording, and honor STOP.',
    'Do not ask about age, religion, disability, family status, or other protected characteristics.',
    'Final hiring decisions stay with the business. This demo does not hire, reject, or send anything.',
  ];
}

export type ReplySummary = {
  answered: number;
  missing: string[];
  notes: string[];
  interviewQuestions: string[];
  caution: string | null;
};

function numberedAnswers(text: string) {
  // `1)` and `1.)` can appear inline. Line-start `1.` and `1:` count unless a digit follows,
  // so `3.5` and `7:30` stay inside the answer. Line-start `1-` counts only before whitespace,
  // so `8-5` and `3-phase` stay inside the answer.
  const marker = /(^|[^\d])(\d{1,2})(?:\.?\))\s*|(^|\n)[ \t]*(\d{1,2})(?:[.:](?!\d)|-(?=\s))\s*/g;
  const hits: Array<{ n: number; markerStart: number; contentStart: number }> = [];
  let match: RegExpExecArray | null;
  while ((match = marker.exec(text))) {
    if (match[2]) {
      hits.push({
        n: Number(match[2]),
        markerStart: match.index + match[1].length,
        contentStart: match.index + match[0].length,
      });
    } else {
      hits.push({
        n: Number(match[4]),
        markerStart: match.index + match[3].length,
        contentStart: match.index + match[0].length,
      });
    }
  }
  if (hits.length < 2) return null;
  const map = new Map<number, string>();
  for (let i = 0; i < hits.length; i += 1) {
    const end = i + 1 < hits.length ? hits[i + 1].markerStart : text.length;
    const answer = text.slice(hits[i].contentStart, end).trim();
    if (answer) map.set(hits[i].n, answer);
  }
  return map.size ? map : null;
}

function splitReplies(text: string) {
  return text
    .split(/\n+/)
    .map((line) => line.replace(/^\s*[-*]\s*/, '').trim())
    .filter(Boolean);
}

export function summarizeApplicantReply(questions: string[], reply: string): ReplySummary {
  const asked = askedQuestions(questions);
  const numbered = numberedAnswers(reply);
  const lines = numbered ? [] : splitReplies(reply);
  const missing: string[] = [];
  const notes: string[] = [];
  asked.forEach((question, index) => {
    const answer = numbered ? numbered.get(index + 1) : lines[index];
    if (!answer) missing.push(question);
    else notes.push(`${question} → ${answer}`);
  });
  if (numbered) {
    const extras = [...numbered.entries()].filter(([n]) => n < 1 || n > asked.length).map(([, answer]) => answer);
    if (extras.length) notes.push(`Extra detail: ${extras.join(' ')}`);
  } else if (lines.length > asked.length) {
    notes.push(`Extra detail: ${lines.slice(asked.length).join(' ')}`);
  }

  const blob = reply.toLowerCase();
  const interviewQuestions: string[] = [];
  if (missing.length) {
    interviewQuestions.push(`You did not cover: ${missing[0]} Can you answer that now?`);
  }
  if (/\b(\d+)\s*(year|yr)/.test(blob) || /years have you/.test(asked.join(' ').toLowerCase())) {
    interviewQuestions.push('Walk me through the last job like this that you finished without a callback.');
  } else {
    interviewQuestions.push('How many years have you done this work, and where did you do it?');
  }
  if (/license|certif|epa|journeyman|apprentice/.test(asked.join(' ').toLowerCase())) {
    interviewQuestions.push('Can you show the license or certification on interview day?');
  }
  if (/driver|transport/.test(asked.join(' ').toLowerCase())) {
    interviewQuestions.push('How would you get to a 7 a.m. job on the other side of the service area?');
  }
  interviewQuestions.push('What hours can you work in a normal week, and what would make you turn down on-call?');
  interviewQuestions.push('Why do you want this shop, and when could you start?');

  const hits = protectedQuestionHits([reply]);
  const caution = hits.length
    ? 'The pasted reply mentions a protected topic. Do not follow up on age, religion, disability, family status, or similar traits. Stick to job duties.'
    : null;

  return {
    answered: asked.length - missing.length,
    missing,
    notes,
    interviewQuestions: interviewQuestions.slice(0, 6),
    caution,
  };
}

export const SAMPLE_REPLY = `1) Yes, EPA 608 Universal
2) 6 years residential
3) Yes, I can take a weekend rotation
4) Yes, I have a truck
5) Mostly heat pumps and split systems`;

export const APPLICANT_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'Does this demo send texts?',
    a: 'No. It writes copy-only drafts. Nothing is sent. This page is not wired to Twilio or any other sender.',
  },
  {
    q: 'Who can I text?',
    a: 'Only applicants who agreed to receive texts about the job. Identify the business, include STOP opt-out wording, and stop if they reply STOP.',
  },
  {
    q: 'What questions are off limits?',
    a: 'Do not ask about age, religion, disability, family status, or other protected characteristics. Keep questions on licenses, experience, hours, tools, and the work itself.',
  },
  {
    q: 'Who makes the hiring decision?',
    a: 'The business does. This add-on drafts texts and summarizes replies. It does not hire, reject, or rank people as a final decision.',
  },
  {
    q: 'Is $49/mo charged on this page?',
    a: 'No. $49/mo is a display price for the add-on. There is no checkout. Use the contact form and we confirm scope before any invoice. Existing receptionist plan prices are unchanged.',
  },
];
