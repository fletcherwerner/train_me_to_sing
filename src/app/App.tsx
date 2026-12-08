import { HashRouter } from 'react-router-dom';
import { AppRoutes } from './routes';
import { RouteEffects } from './Shell';
import { UpdateBanner } from '../ui/components/UpdateBanner';
import { ProfileNotices } from '../ui/components/ProfileNotices';

export function App() {
  return (
    <HashRouter>
      <RouteEffects />
      <AppRoutes />
      <UpdateBanner />
      <ProfileNotices />
    </HashRouter>
  );
}
