import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { useAuth } from '@/hooks/useAuth';
import { useNotifications } from '@/hooks/useNotifications';
import { useSettingsStore } from '@/state/settings.store';

const SettingsPage = () => {
  const { profile, signOut } = useAuth();
  const { requestPermission, permission, notificationsEnabled } = useNotifications();
  const sidebarCollapsed = useSettingsStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useSettingsStore((state) => state.toggleSidebar);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-wide text-slate-400">Settings</p>
        <h1 className="text-2xl font-semibold text-secondary">Profile & preferences</h1>
      </div>

      <Card title="Profile" description="Synced with Firebase Auth">
        <div className="flex flex-wrap items-center gap-4 text-sm text-secondary">
          <Avatar src={profile?.photoURL} alt={profile?.displayName} size="lg" />
          <div>
            <p className="text-lg font-semibold">{profile?.displayName}</p>
            <p className="text-slate-500">{profile?.email}</p>
          </div>
          <div className="flex flex-1 justify-end gap-3">
            <Button variant="outline" onClick={signOut}>
              Sign out
            </Button>
          </div>
        </div>
      </Card>

      <Card title="Appearance" description="Switch between light/dark and layout states">
        <div className="flex flex-wrap items-center gap-4">
          <ThemeToggle />
          <Button variant="outline" onClick={toggleSidebar}>
            {sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          </Button>
        </div>
      </Card>

      <Card title="Notifications" description="Browser push alerts via Firebase Cloud Messaging">
        <div className="flex flex-col gap-2 text-sm text-secondary">
          <p>Status: {permission}</p>
          <p>Enabled: {notificationsEnabled ? 'Yes' : 'No'}</p>
          <Button variant="outline" onClick={requestPermission}>
            Enable push notifications
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default SettingsPage;
