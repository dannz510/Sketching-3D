import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type ComponentType } from "react";

export const Route = createFileRoute("/studio")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>) => ({
    id: typeof s.id === "string" ? s.id : undefined,
  }),
  component: StudioPage,
});

function StudioPage() {
  const { id } = Route.useSearch();
  const [App, setApp] = useState<null | ComponentType<{ projectId?: string }>>(
    null,
  );

  useEffect(() => {
    void import("@/components/studio/StudioApp").then((m) => {
      setApp(() => m.StudioApp);
    });
  }, []);

  if (!App) {
    return (
      <div className="grid h-dvh place-items-center bg-bg text-sm text-muted">
        Opening studio…
      </div>
    );
  }
  return <App projectId={id} />;
}
