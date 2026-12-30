import { createFileRoute } from "@tanstack/react-router";
import { NewYearExperience } from "@/components/NewYearExperience";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "سحر 2027 — مصطفى" },
      { name: "description", content: "رحلة رأس سنة مليانة ذكريات وتهاني ومفاجآت من مصطفى لكل الناس الغالية على قلبه." },
      { property: "og:title", content: "سحر 2027 — مصطفى" },
      { property: "og:description", content: "كل سنة وأنت طيب.. مفاجأة مخصوصة ليك من مصطفى." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <NewYearExperience />;
}
