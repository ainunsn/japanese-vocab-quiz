import type { ReactNode } from 'react';

function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-orange-50 text-stone-900">
      <div className="mx-auto flex min-h-screen max-w-md flex-col px-5 py-6">{children}</div>
    </div>
  );
}

export default Layout;
