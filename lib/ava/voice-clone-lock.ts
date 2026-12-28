/** Best-effort per-onboarding lock so two Desk clone requests cannot overlap in one instance. */
const tails = new Map<string, Promise<void>>();

export async function withVoiceCloneLock<T>(onboardingId: string, work: () => Promise<T>): Promise<T> {
  const previous = tails.get(onboardingId) ?? Promise.resolve();
  let release: () => void = () => undefined;
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  const chained = previous.then(() => current);
  tails.set(onboardingId, chained);
  await previous;
  try {
    return await work();
  } finally {
    release();
    if (tails.get(onboardingId) === chained) tails.delete(onboardingId);
  }
}
