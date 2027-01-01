/**
 * Carrier call-forwarding codes for sending a business line to Ava.
 * GSM carriers (AT&T, T-Mobile and most MVNOs on them) use the standard ** codes, which also let the owner
 * set how long the phone rings before an unanswered call goes to Ava. Verizon uses *71/*72/*73 and does
 * not take a ring time by code. Landlines and VoIP systems use the provider's portal.
 *
 * Conditional forwarding (busy / no answer / unreachable) is what lets line 2 roll to Ava while
 * someone is already talking on line 1. Codes vary by carrier and plan; confirm with the carrier.
 */
export type CarrierKey = 'att' | 'tmobile' | 'verizon' | 'other';
export type ForwardMode = 'all' | 'missed';

export const CARRIERS: Array<{ key: CarrierKey; label: string }> = [
  { key: 'att', label: 'AT&T (and Cricket)' },
  { key: 'tmobile', label: 'T-Mobile (and Metro, Mint)' },
  { key: 'verizon', label: 'Verizon (and Visible)' },
  { key: 'other', label: 'Landline, VoIP, office PBX, or another carrier' },
];

/** Ring times the ** no-answer code accepts, in seconds. About 6 seconds per ring. */
export const RING_SECONDS = [5, 10, 15, 20, 25, 30] as const;

export function digitsOnly(phone: string): string {
  const d = phone.replace(/\D/g, '');
  return d.length === 11 && d.startsWith('1') ? d.slice(1) : d;
}

export function ringsLabel(seconds: number) {
  const rings = Math.max(1, Math.round(seconds / 6));
  return `about ${rings} ring${rings === 1 ? '' : 's'}`;
}

export type ForwardingSteps = {
  dial: string[];
  undo: string[];
  notes: string[];
};

/** Shown on every carrier so a busy first line can roll to Ava. */
export const BUSY_LINE_SUMMARY =
  'To have Ava pick up line 2 while you are talking on line 1, turn on conditional forwarding: forward when busy, when unanswered, and when unreachable. Do not use “forward all calls” if you still want your phone to ring first.';

export const CARRIER_CONFIRM_NOTE =
  'These are common US carrier codes. Business plans, landlines, and some phones use different menus. If a code fails, ask your carrier to turn on call forwarding when busy, unanswered, or unreachable, and confirm the destination is your receptionist number.';

export function genericStarCodes(avaNumber: string): { dial: string[]; undo: string[]; notes: string[] } {
  const n = digitsOnly(avaNumber) || 'AVANUMBER';
  return {
    dial: [`*71${n}`, `*72${n}`],
    undo: ['*73'],
    notes: [
      `On many US carriers, *71 plus the number forwards when the line is busy or unanswered. *72 plus the number forwards every call. *73 turns forwarding off.`,
      CARRIER_CONFIRM_NOTE,
    ],
  };
}

export function pbxOverflowSteps(avaNumber: string): string[] {
  const dest = formatUs(digitsOnly(avaNumber) || avaNumber) || 'your receptionist number';
  return [
    `On a multi-line office phone, PBX, or VoIP system, keep answering line 1 as usual. Set overflow so a second caller is not given a busy signal.`,
    `In the provider’s portal or admin app, set “forward on busy”, “forward on no answer”, or “call forward unreachable” to ${dest}. Some systems call this overflow, hunt-group overflow, or “if unanswered, send to”.`,
    `If the system uses a hunt group or ring group, add ${dest} as the last destination after your staff phones. A caller who finds every line busy then rolls to Ava.`,
    'Ask the phone vendor or IT person to confirm that a busy line forwards, not only an unanswered ring. Then test: stay on a call, place a second call to the main number, and confirm Ava answers.',
  ];
}

export function forwardingSteps(carrier: CarrierKey, mode: ForwardMode, avaNumber: string, ringSeconds = 20): ForwardingSteps {
  const n = digitsOnly(avaNumber) || 'AVANUMBER';
  const seconds = (RING_SECONDS as readonly number[]).includes(ringSeconds) ? ringSeconds : 20;
  if (carrier === 'att' || carrier === 'tmobile') {
    if (mode === 'all') {
      return {
        dial: [`**21*${n}#`],
        undo: ['##21#'],
        notes: [
          'Every call goes straight to Ava. Your phone will not ring.',
          carrier === 'att'
            ? 'AT&T’s support page says call forwarding is changed from the phone itself. If this code fails, open the phone’s Call forwarding settings and choose Always forward.'
            : 'T-Mobile’s published table writes the number as 1 plus the 10 digits. If this code fails, try **21*1' + n + '#.',
          CARRIER_CONFIRM_NOTE,
        ],
      };
    }
    const notes = [
      `Your phone rings for ${seconds} seconds (${ringsLabel(seconds)}) first. If nobody answers, Ava picks up.`,
      'The second code sends calls to Ava when you are on another call; the third when your phone is off or out of signal. Together they let line 2 roll to Ava while line 1 is busy.',
    ];
    if (carrier === 'att') {
      notes.push(
        'AT&T’s support page does not publish dial codes. It says call forwarding is changed from the phone. If these codes fail, open Call forwarding and turn on When busy, When unanswered, and When unreachable, each pointing at your receptionist number.',
      );
    } else {
      notes.push(
        `T-Mobile’s published table writes the number as 1 plus the 10 digits. If a code fails, try **61*1${n}**${seconds}#, **67*1${n}#, and **62*1${n}#.`,
      );
    }
    notes.push(CARRIER_CONFIRM_NOTE);
    return {
      dial: [`**61*${n}**${seconds}#`, `**67*${n}#`, `**62*${n}#`],
      undo: ['##61#', '##67#', '##62#'],
      notes,
    };
  }
  if (carrier === 'verizon') {
    if (mode === 'all') {
      return {
        dial: [`*72${n}`],
        undo: ['*73'],
        notes: ['Press call after the code and wait for the confirmation tone.', CARRIER_CONFIRM_NOTE],
      };
    }
    return {
      dial: [`*71${n}`],
      undo: ['*73'],
      notes: [
        'Calls go to Ava when you do not answer or are on another call. That is the setting that lets line 2 roll to Ava while line 1 is busy.',
        'Verizon sets the ring time on its side (usually about 4 to 5 rings); it cannot be changed with a code.',
        CARRIER_CONFIRM_NOTE,
      ],
    };
  }
  return {
    dial: [],
    undo: [],
    notes: [
      mode === 'all'
        ? `In your phone provider’s portal or app, set “forward all calls” to ${formatUs(n)}.`
        : `In your phone provider’s portal or app, set “forward when busy / no answer” to ${formatUs(n)}, and pick how many rings first.`,
      'Use the multi-line office steps below for a PBX, hunt group, or VoIP system. Confirm with the phone vendor that a busy line forwards, not only an unanswered ring.',
    ],
  };
}

export function formatUs(digits: string) {
  const d = digitsOnly(digits);
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : digits;
}
