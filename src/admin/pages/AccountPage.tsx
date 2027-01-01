import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useAdminSession } from '../AdminSession';
import { loadLocalStore } from '../data/localLoader';
import { useAdminPath } from '../paths';
import { KeyRound, LogOut } from '../ui/icons';
import { ConfirmDialog } from '../ui/overlays';
import { PageHead } from '../ui/primitives';
import { SettingsBack } from '../ui/SettingsBack';
import { AccountProfile } from '../users/AccountProfile';

/** Your name, your password, and the way out. */
export function AccountPage() {
  const { isLocalPreview, repository, signOut } = useAdminSession();
  const { site } = useAdminPath();
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    document.title = 'Your account · Green Hill Admin';
  }, []);

  const resetLocal = async () => {
    if (!loadLocalStore) return;
    const { resetLocalStore } = await loadLocalStore();
    resetLocalStore();
    toast.success('Local preview data cleared.');
    window.location.reload();
  };

  return (
    <div className="gha-enter gha-settings">
      <SettingsBack />
      <PageHead title="Your account" lead="Your name, your password and signing out." />

      {repository?.mode === 'supabase' ? <AccountProfile /> : null}

      <section className="gha-pair" aria-labelledby="gha-acc-password">
        <div className="gha-pair__about">
          <h2 className="gha-h2" id="gha-acc-password">
            Password
          </h2>
          <p>Use one you don’t use anywhere else. Nobody at Green Hill can see it.</p>
        </div>
        <div className="gha-panel gha-panel--pad gha-pair__line">
          <p>{isLocalPreview ? 'The local preview has no password.' : 'You stay signed in on this device after changing it.'}</p>
          {isLocalPreview ? null : (
            <Link className="gha-btn gha-btn--secondary" to={site('/auth/update-password')}>
              <KeyRound size={18} aria-hidden />
              Change password
            </Link>
          )}
        </div>
      </section>

      <section className="gha-pair" aria-labelledby="gha-acc-out">
        <div className="gha-pair__about">
          <h2 className="gha-h2" id="gha-acc-out">
            Sign out
          </h2>
          <p>Worth doing on a computer you share with someone.</p>
        </div>
        <div className="gha-panel gha-panel--pad gha-pair__line">
          <p>Everything you saved stays safe.</p>
          <button type="button" className="gha-btn gha-btn--secondary" onClick={() => void signOut()}>
            <LogOut size={18} aria-hidden />
            Sign out
          </button>
          {isLocalPreview ? (
            <button type="button" className="gha-btn gha-btn--danger" onClick={() => setResetOpen(true)}>
              Clear local preview data
            </button>
          ) : null}
        </div>
      </section>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Clear local preview data?"
        description="Every opportunity, enquiry, page edit and note kept in this browser is removed, and the demo opportunities are restored. The Green Hill database is not affected."
        confirmLabel="Clear data"
        tone="danger"
        onConfirm={() => void resetLocal()}
      />
    </div>
  );
}
