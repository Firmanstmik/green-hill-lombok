import { Link } from 'react-router-dom';
import { useAdminPath } from '../paths';
import { ArrowLeft } from './icons';

export function SettingsBack() {
  const { admin } = useAdminPath();
  return (
    <Link className="gha-back" to={admin('/settings')}>
      <ArrowLeft size={18} aria-hidden />
      Settings
    </Link>
  );
}
