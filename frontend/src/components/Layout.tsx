import type { ReactNode } from "react";
import { Separator } from "@/components/ui/separator";

interface Props {
  sidebar: ReactNode;
  children: ReactNode;
}

export function Layout({ sidebar, children }: Props) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside className="w-72 flex-shrink-0 flex flex-col">
        {sidebar}
      </aside>
      <Separator orientation="vertical" />
      <main className="flex-1 flex flex-col min-w-0 bg-muted/30">{children}</main>
    </div>
  );
}
