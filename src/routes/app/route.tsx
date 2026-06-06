import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AppProvider } from "@/lib/app-context";
import { AppNav } from "@/components/app/AppNav";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

function AppLayout() {
  return (
    <AppProvider>
      <div className="min-h-screen bg-background text-foreground pb-[calc(3.25rem+env(safe-area-inset-bottom))] md:pb-0">
        <AppNav />
        <main className="mx-auto max-w-6xl px-4 py-8 md:px-10 md:py-12">
          <Outlet />
        </main>
      </div>
    </AppProvider>
  );
}
