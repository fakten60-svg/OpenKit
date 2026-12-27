import { Hero } from "@/components/home/hero";
import { ToolDirectory } from "@/components/home/tool-directory";
import { WhyDevKit } from "@/components/home/why-devkit";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ToolDirectory />
      <WhyDevKit />
    </>
  );
}
