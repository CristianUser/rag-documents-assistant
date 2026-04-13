import type { ReactNode } from "react";

interface Props {
  sidebar: ReactNode;
  children: ReactNode;
}

export function Layout({ sidebar, children }: Props) {
  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-72 flex-shrink-0 border-r border-gray-200 bg-white flex flex-col">
        {sidebar}
      </aside>
      <main className="flex-1 flex flex-col min-w-0 bg-gray-50">{children}</main>
    </div>
  );
}
