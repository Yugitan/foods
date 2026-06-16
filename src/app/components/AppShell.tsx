import type { ReactNode } from 'react';

export const PAGE_BOTTOM_CLASS = 'pb-6';
export const PAGE_SAVE_BOTTOM_CLASS = 'pb-[var(--page-save-bottom-padding)]';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="app-shell-outer">
      <div className="app-shell-inner bg-background">{children}</div>
    </div>
  );
}
