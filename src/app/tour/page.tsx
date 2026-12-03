import type { Metadata } from "next";
import { TourExperience } from "@/components/tour/TourExperience";
import { CATALOG_REVALIDATE_SECONDS, fetchPortfolioCatalog } from "@/lib/github";

export const revalidate = 600;
void CATALOG_REVALIDATE_SECONDS;

export const metadata: Metadata = {
  title: "Recorrido narrado · Daniel Martín (@3r313u5)",
  description:
    "Recorrido interactivo paso a paso con voz, esquemas animados y demos en vivo: metodología determinista, contratación técnica, servicios freelance por hitos y productos propios.",
};

export default async function TourPage() {
  const catalog = await fetchPortfolioCatalog();

  return (
    <TourExperience
      products={catalog.products}
      githubLive={catalog.githubLive}
      liveManifestCount={catalog.liveManifestCount}
    />
  );
}
