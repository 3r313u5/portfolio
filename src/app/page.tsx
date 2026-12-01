import { ReactiveBackdrop } from "@/components/ReactiveBackdrop";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { ScrollReel } from "@/components/ScrollReel";
import { AgentRouterDemo } from "@/components/AgentRouterDemo";
import { ProductsShowcase } from "@/components/ProductsShowcase";
import { ProjectsBento } from "@/components/ProjectsBento";
import { ArchitecturePlayground } from "@/components/ArchitecturePlayground";
import { StackExplorer } from "@/components/StackExplorer";
import { SocialHubFooter } from "@/components/SocialHubFooter";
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
        <ScrollReel />
        <AgentRouterDemo />
        <ProductsShowcase
          products={catalog.products}
          githubLive={catalog.githubLive}
          liveManifestCount={catalog.liveManifestCount}
        />
        <ProjectsBento repos={catalog.repos} githubLive={catalog.githubLive} />
        <ArchitecturePlayground />
        <StackExplorer />
      </main>
      {/* `#contacto` envuelve al pie (que conserva su propio `#canales`). */}
      <div id="contacto">
        <SocialHubFooter />
      </div>
    </>
  );
}
