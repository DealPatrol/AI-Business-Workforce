import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  APPLICANT_FAQS,
  APPLICANT_SCREENING_PAGE_DESCRIPTION,
  APPLICANT_SCREENING_PAGE_TITLE,
  APPLICANT_SCREENING_PATH,
  APPLICANT_SCREENING_PRICE,
  APPLICANT_SCREENING_PRICE_LABEL,
  SAMPLE_REPLY,
  afterHoursSmsDraft,
  consentChecklist,
  defaultQuestions,
  protectedQuestionHits,
  summarizeApplicantReply,
} from './applicant-screening';
import { SEO_DESCRIPTION_MAX, SEO_TITLE_MAX, pageSeo, renderedTitle } from '@/lib/seo/pages';

describe('applicant screening templates', () => {
  it('ships job-related questions for every role and flags protected topics', () => {
    for (const role of ['hvac', 'plumbing', 'electrical', 'roofing', 'general'] as const) {
      const questions = defaultQuestions(role);
      assert.ok(questions.length >= 4, role);
      assert.equal(protectedQuestionHits(questions).length, 0, role);
    }
    assert.ok(protectedQuestionHits(['How old are you?']).some((hit) => hit.label === 'age'));
    assert.ok(protectedQuestionHits(['Do you have children at home?']).some((hit) => hit.label === 'family status'));
  });

  it('writes a copy-only after-hours draft with business name, STOP, and consent', () => {
    const draft = afterHoursSmsDraft({
      business: 'Porchlight Heating & Air',
      roleLabel: 'HVAC',
      questions: defaultQuestions('hvac'),
    });
    assert.match(draft, /Porchlight Heating & Air/);
    assert.match(draft, /STOP/);
    assert.match(draft, /agreed to receive texts/);
    assert.match(draft, /EPA 608/);
    assert.equal(draft.toLowerCase().includes('twilio'), false);
  });

  it('summarizes a pasted reply and suggests interview questions without sending', () => {
    const summary = summarizeApplicantReply(defaultQuestions('hvac'), SAMPLE_REPLY);
    assert.equal(summary.answered, 5);
    assert.equal(summary.missing.length, 0);
    assert.ok(summary.interviewQuestions.length >= 3);
    const thin = summarizeApplicantReply(defaultQuestions('hvac'), 'I can start Monday');
    assert.ok(thin.missing.length > 0);
    const oneLine = summarizeApplicantReply(
      defaultQuestions('hvac'),
      '1) Yes, EPA 608 Universal 2) 6 years residential 3) Yes, weekends 4) Yes, I have a truck 5) Heat pumps',
    );
    assert.equal(oneLine.answered, 5);
    assert.equal(oneLine.missing.length, 0);
    const skipped = summarizeApplicantReply(defaultQuestions('hvac'), '1) Yes, Universal\n3) Yes, weekends\n5) Heat pumps');
    assert.equal(skipped.answered, 3);
    assert.equal(skipped.missing.length, 2);
    assert.match(skipped.notes.join(' '), /on-call evenings/);
    assert.doesNotMatch(skipped.notes.join(' '), /How many years have you worked on residential HVAC\? → Yes, weekends/);
    const timed = summarizeApplicantReply(
      defaultQuestions('hvac'),
      '1) Yes, Universal 2) 3.5 years 3) I can start at 7:30 and work 8-5 4) Yes, truck 5) Heat pumps',
    );
    assert.equal(timed.answered, 5);
    assert.match(timed.notes.join(' '), /3\.5 years/);
    assert.match(timed.notes.join(' '), /7:30/);
    assert.match(timed.notes.join(' '), /8-5/);
    const dotted = summarizeApplicantReply(defaultQuestions('hvac'), '1.Yes, Universal\n3.) Yes, weekends\n5- Heat pumps');
    assert.equal(dotted.answered, 3);
    assert.equal(dotted.missing.length, 2);
    assert.match(dotted.notes.join(' '), /on-call evenings/);
    assert.doesNotMatch(dotted.notes.join(' '), /How many years have you worked on residential HVAC\? → Yes, weekends/);
    const hyphen = summarizeApplicantReply(
      defaultQuestions('hvac'),
      '1) Yes, Universal\n2) 6 years\n3-phase certified and weekends\n4) Yes, truck\n5) Heat pumps',
    );
    assert.equal(hyphen.answered, 4);
    assert.ok(hyphen.missing.some((question) => /on-call evenings/.test(question)));
    assert.match(hyphen.notes.join(' '), /3-phase certified and weekends/);
  });

  it('keeps consent rules and the display price on the page copy', () => {
    const rules = consentChecklist().join(' ');
    assert.match(rules, /agreed to receive texts/);
    assert.match(rules, /STOP/);
    assert.match(rules, /protected characteristics/);
    assert.match(rules, /Final hiring decisions stay with the business/);
    assert.equal(APPLICANT_SCREENING_PRICE, 49);
    assert.equal(APPLICANT_SCREENING_PRICE_LABEL, '$49/mo');
    assert.ok(APPLICANT_FAQS.length >= 4);
  });

  it('keeps the title and description inside the snippet limits', () => {
    const seo = pageSeo(APPLICANT_SCREENING_PATH);
    assert.equal(renderedTitle(seo), APPLICANT_SCREENING_PAGE_TITLE);
    assert.equal(seo.description, APPLICANT_SCREENING_PAGE_DESCRIPTION);
    assert.ok(APPLICANT_SCREENING_PAGE_TITLE.length <= SEO_TITLE_MAX);
    assert.ok(APPLICANT_SCREENING_PAGE_DESCRIPTION.length <= SEO_DESCRIPTION_MAX);
    assert.match(APPLICANT_SCREENING_PAGE_TITLE, /AI Receptionist/);
  });
});
