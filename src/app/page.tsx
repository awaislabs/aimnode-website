import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";

/** Home page. Section content will be composed from `src/features/*` as it is approved. */
export default function HomePage() {
  return (
    <Container as="section" className="py-24">
      <Reveal>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{siteConfig.name}</h1>
      </Reveal>
    </Container>
  );
}
