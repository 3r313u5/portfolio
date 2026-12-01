import { ReactiveBackdrop } from "@/components/ReactiveBackdrop";
import { Navbar } from "@/components/Navbar";
import { ScrollReel } from "@/components/ScrollReel";
import { ProjectsBento } from "@/components/ProjectsBento";
import { ArchitecturePlayground } from "@/components/ArchitecturePlayground";
import { StackExplorer } from "@/components/StackExplorer";
import { SocialHubFooter } from "@/components/SocialHubFooter";
import { fetchPublicRepos } from "@/lib/github";

export const revalidate = 3600;

export default async function Home() {
  const { repos, live } = await fetchPublicRepos();

  return (
    <>
      <ReactiveBackdrop />
      <Navbar />
      <main>
        <ScrollReel />
        <ProjectsBento repos={repos} githubLive={live} />
        <ArchitecturePlayground />
        <StackExplorer />
      </main>
      <SocialHubFooter />
    </>
  );
}
