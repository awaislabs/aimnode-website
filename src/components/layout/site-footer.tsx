import { Container } from "@/components/ui/container";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <Container className="py-8 text-sm text-muted-foreground">
        © {new Date().getFullYear()} {siteConfig.name}
      </Container>
    </footer>
  );
}
