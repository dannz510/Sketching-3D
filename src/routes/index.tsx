import { createFileRoute } from "@tanstack/react-router";
import { GalleryHome } from "@/components/gallery/GalleryHome";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <GalleryHome />;
}
