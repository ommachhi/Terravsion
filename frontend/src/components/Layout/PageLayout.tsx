import React, { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { BottomPanel } from './BottomPanel';

interface PageLayoutProps {
  children: ReactNode;
  showSidebar?: boolean;
  showBottomPanel?: boolean;
  sidebarProps?: React.ComponentProps<typeof Sidebar>;
  bottomPanelProps?: React.ComponentProps<typeof BottomPanel>;
}

export const PageLayout: React.FC<PageLayoutProps> = ({
  children,
  showSidebar = true,
  showBottomPanel = true,
  sidebarProps,
  bottomPanelProps,
}) => {
  const [bottomPanelOpen, setBottomPanelOpen] = React.useState(bottomPanelProps?.isOpen ?? false);

  React.useEffect(() => {
    setBottomPanelOpen(bottomPanelProps?.isOpen ?? false);
  }, [bottomPanelProps?.isOpen]);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#0d1117]">
      <Navbar />
      <div className="flex-1 flex mt-16 relative">
        {showSidebar && <Sidebar {...sidebarProps} />}
        <main
          className={`flex-1 flex flex-col transition-all duration-300 ${
            showSidebar ? (sidebarProps?.isCollapsed ? 'md:ml-0' : 'md:ml-[360px]') : ''
          }`}
        >
          <div className="flex-1 flex flex-col relative overflow-hidden h-full">
            {children}
          </div>
          {showBottomPanel && (
            <BottomPanel
              {...bottomPanelProps}
              isOpen={bottomPanelOpen}
              onToggle={setBottomPanelOpen}
            />
          )}
        </main>
      </div>
    </div>
  );
};
