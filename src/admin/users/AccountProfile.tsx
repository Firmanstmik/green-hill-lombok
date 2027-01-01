import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Loader2 } from '../ui/icons';
import { Field } from '../ui/primitives';
import { Select } from '../ui/Select';
import { LANGUAGES, useSaveProfile, useSelf } from './usersApi';

/** Your own name, language and password. Changing the password uses the normal update-password page. */
export function AccountProfile() {
  const self = useSelf();
  const save = useSaveProfile();
  const [fullName, setFullName] = useState('');
  const [language, setLanguage] = useState('en');

  useEffect(() => {
    if (!self) return;
    setFullName(self.fullName);
    setLanguage(self.preferredLanguage);
  }, [self]);

  if (!self) return null;
  const changed = fullName.trim() !== self.fullName || language !== self.preferredLanguage;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!changed || save.isPending) return;
    try {
      await save.mutateAsync({ id: self.id, fullName: fullName.trim(), language });
      toast.success('Your profile is saved.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Your profile could not be saved.');
    }
  };

  return (
    <section className="gha-pair" aria-labelledby="gha-set-profile">
      <div className="gha-pair__about">
        <h2 className="gha-h2" id="gha-set-profile">
          Your profile
        </h2>
        <p>Your name greets you on the overview and shows who has access.</p>
      </div>
      <form className="gha-panel gha-panel--pad gha-profile-form" onSubmit={(event) => void submit(event)} noValidate>
        <div className="gha-grid gha-grid--2">
          <Field label="Full name">
            {(control) => (
              <input
                {...control}
                className="gha-input"
                autoComplete="name"
                maxLength={120}
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
              />
            )}
          </Field>
          <Field label="Preferred language">
            {(control) => (
              <Select {...control} value={language} options={LANGUAGES} onChange={setLanguage} />
            )}
          </Field>
        </div>
        <Field label="Email" hint="The address you sign in with.">
          {(control) => <input {...control} className="gha-input" type="email" value={self.email} readOnly />}
        </Field>
        <div className="gha-profile-form__foot">
          <button type="submit" className="gha-btn gha-btn--primary" disabled={!changed || save.isPending}>
            {save.isPending ? <Loader2 size={16} className="gha-spin" aria-hidden /> : null}
            Save profile
          </button>
        </div>
      </form>
    </section>
  );
}
