import assert from 'node:assert/strict';
import { test } from 'node:test';
import { callsToCsv, csvField, exportRange, outcomesFor } from './export';

test('csv fields are quoted and formula-safe', () => {
  assert.equal(csvField('plain'), 'plain');
  assert.equal(csvField('a, b'), '"a, b"');
  assert.equal(csvField('say "hi"'), '"say ""hi"""');
  assert.equal(csvField('=HYPERLINK("x")'), `"'=HYPERLINK(""x"")"`);
  assert.equal(csvField('+15555550100'), "'+15555550100");
  assert.equal(csvField(null), '');
});

test('export range falls back to 30 days', () => {
  assert.equal(exportRange('90'), 90);
  assert.equal(exportRange('9999'), 30);
});

test('outcomes prefer Won, then appointments, then callbacks', () => {
  const map = outcomesFor(
    [
      { conversation_id: 'a', status: 'booked', kind: 'callback' },
      { conversation_id: 'a', status: 'booked', kind: 'visit' },
      { conversation_id: 'b', status: 'booked', kind: 'callback' },
      { conversation_id: 'c', status: 'canceled' },
      { conversation_id: 'd', status: 'booked', is_demo: true },
    ],
    [{ conversation_id: 'b', status: 'Booked' }],
  );
  assert.equal(map.get('a'), 'Appointment booked');
  assert.equal(map.get('b'), 'Won');
  assert.equal(map.has('c'), false);
  assert.equal(map.has('d'), false);
});

test('builds a file with one row per call in local time', () => {
  const csv = callsToCsv(
    [
      {
        conversation_id: 'a',
        caller_name: 'Pat Lee',
        caller_phone: '+12055550100',
        service_job_type: 'AC not cooling',
        property_address: '12 Oak St, Cullman',
        intent_urgency: 'urgent',
        summary: 'Unit off since morning,\nwants today',
        call_duration_secs: 150,
        created_at: '2026-12-20T15:30:00Z',
      },
    ],
    new Map([['a', 'Appointment booked']]),
  );
  const lines = csv.replace(/^\uFEFF/, '').trim().split('\r\n');
  assert.equal(lines.length, 2);
  assert.match(lines[0], /^Date,Time,Caller,Phone/);
  assert.match(lines[1], /^2026-12-20,9:30 AM,Pat Lee,'\+12055550100,AC not cooling,"12 Oak St, Cullman",urgent,Appointment booked,2\.5,"Unit off since morning,\nwants today"$/);
});
