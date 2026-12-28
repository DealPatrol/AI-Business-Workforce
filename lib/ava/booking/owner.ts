import { createAdminClient } from '@/lib/supabase/admin';

export type OwnerOnboarding = {
  id: string;
  business_name: string | null;
  business_hours: string;
  services: string;
  call_handling_rules: string;
  staff_name: string;
  staff_contact: string;
  calendar_preference: string;
  urgent_call_rules: string;
  selected_plan: string | null;
  elevenlabs_agent_id: string | null;
  transfer_phone?: string | null;
};

/** The onboarding behind the signed-in owner's customer record (exact email match). */
export async function onboardingForOwnerEmail(email: string): Promise<OwnerOnboarding | null> {
  const needle = email.trim().toLowerCase();
  if (!needle) return null;
  const supabase = createAdminClient();
  const emailPattern = needle.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');
  const { data: customers, error } = await supabase
    .from('ava_customers')
    .select('email, onboarding_id, created_at')
    .ilike('email', `%${emailPattern}%`)
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  const matches = (customers ?? []).filter(
    (row) => String(row.email ?? '').trim().toLowerCase() === needle && row.onboarding_id,
  );
  // Same rule as the Desk page: newest customer row that already has an onboarding.
  const onboardingId = matches[0]?.onboarding_id;
  if (!onboardingId) return null;
  const { data, error: onboardingError } = await supabase.from('ava_onboardings').select('*').eq('id', onboardingId).maybeSingle();
  if (onboardingError) throw new Error(onboardingError.message);
  return (data as OwnerOnboarding | null) ?? null;
}
