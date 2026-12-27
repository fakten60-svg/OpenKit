import { Hero } from "@/components/home/hero";
import { Privacy } from "@/components/home/privacy";
import { ToolDirectory } from "@/components/home/tool-directory";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ToolDirectory />
      <Privacy />
    </>
  );
}
