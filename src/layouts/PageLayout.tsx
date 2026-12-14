import type { ReactNode } from 'react';

export interface PageLayoutProps {
  children: ReactNode;
  className?: string;
}

export function PageLayout({ children, className = '' }: PageLayoutProps) {
  return (
    <div
      className={`ui-page-shell mx-auto flex w-full max-w-[1280px] flex-col gap-6 p-4 sm:p-6 md:gap-8 md:p-8 ${className}`}
    >
      {children}
    </div>
  );
}
