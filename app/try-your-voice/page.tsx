import { ErShell } from '@/components/er/ErSite';
import { breadcrumbNode, executiveReceptionistOrganization, jsonLdGraph } from '@/lib/ava/structured-data';
import { erMetadata } from '@/lib/er/page-meta';
import { TryYourVoiceForm } from './try-form';
import styles from './try.module.css';

const PATH = '/try-your-voice';

export const metadata = erMetadata(
  PATH,
  'Hear the AI Receptionist in Your Voice',
  'Record a short sample and hear an AI Receptionist greeting in your own voice. Free preview, then put it live on your phone line.',
);

export default function TryYourVoicePage() {
  const jsonLd = jsonLdGraph([
    executiveReceptionistOrganization(),
    breadcrumbNode([
      ['Home', '/'],
      ['Try your voice', PATH],
    ]),
  ]);
  return (
    <ErShell jsonLd={jsonLd}>
      <section className={styles.hero}>
        <div className={styles.wrap}>
          <p className={styles.eyebrow}>Free preview</p>
          <h1>Hear the AI Receptionist in your own voice.</h1>
          <p className={styles.lede}>
            Record or upload about 30–60 seconds of your voice. We clone it just long enough to play a sample greeting,
            then delete the temporary clone. No plan required.
          </p>
          <TryYourVoiceForm />
        </div>
      </section>
    </ErShell>
  );
}
