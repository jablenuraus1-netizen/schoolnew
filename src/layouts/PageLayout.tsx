import type { ReactNode } from 'react';

export interface PageLayoutProps {
  children: ReactNode;
  className?: string;
}

export function PageLayout({ children, className = '' }: PageLayoutProps) {
  return (
    <div
      className={`ui-page-shell mx-auto flex w-full max-w-[1280px] flex-col gap-8 p-6 md:p-8 ${className}`}
    >
      {children}
    </div>
  );
}
