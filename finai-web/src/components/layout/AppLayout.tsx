import { useState } from 'react';
import type { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { UploadReceiptModal } from '@/components/modals/UploadReceiptModal';
import { useSettingsStore } from '@/state/settings.store';

interface AppLayoutProps {
  children: ReactNode;
}

const AppLayout = ({ children }: AppLayoutProps) => {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const sidebarCollapsed = useSettingsStore((state) => state.sidebarCollapsed);

  const desktopMargin = sidebarCollapsed ? 'md:ml-24' : 'md:ml-64';

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <Sidebar mobileOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
      <div className={`flex flex-1 flex-col ${desktopMargin}`}>
        <div className="px-4 pt-4 md:px-8 md:pt-6">
          <Topbar
            onMenuClick={() => setMobileNavOpen(true)}
            onUploadClick={() => setUploadOpen(true)}
          />
          <main className="pb-10">{children}</main>
        </div>
      </div>
      <UploadReceiptModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
    </div>
  );
};

export default AppLayout;
