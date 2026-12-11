import { ReactiveBackdrop } from "@/components/ReactiveBackdrop";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { TrajectorySection } from "@/components/TrajectorySection";
import { DoorsAndServicesSection } from "@/components/DoorsAndServicesSection";
import { ProductsShowcase } from "@/components/ProductsShowcase";
import { TraceLaneLabSection } from "@/components/TraceLaneLabSection";
import { StackExplorer } from "@/components/StackExplorer";
import { LeadFunnel } from "@/components/LeadFunnel";
import { SocialHubFooter } from "@/components/SocialHubFooter";
import { FloatingFunnelButton } from "@/components/FloatingFunnelButton";
import { CATALOG_REVALIDATE_SECONDS, fetchPortfolioCatalog } from "@/lib/github";

export const revalidate = 600;
void CATALOG_REVALIDATE_SECONDS;

export default async function Home() {
  const catalog = await fetchPortfolioCatalog();

  return (
    <>
      <ReactiveBackdrop />
      <Navbar />
      <main>
        <HeroSection />
        <TrajectorySection />
        <DoorsAndServicesSection />
        <ProductsShowcase
          products={catalog.products}
          githubLive={catalog.githubLive}
          liveManifestCount={catalog.liveManifestCount}
        />
        <TraceLaneLabSection
          repos={catalog.repos}
          githubLive={catalog.githubLive}
        />
        <StackExplorer />
      </main>
      {/* `#contacto` envuelve al embudo determinista y al pie (que conserva `#canales`). */}
      <div id="contacto">
        <LeadFunnel />
        <SocialHubFooter />
      </div>
      <FloatingFunnelButton />
    </>
  );
}
