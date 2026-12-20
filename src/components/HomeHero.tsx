import { Container } from "@mantine/core";
import type { ResponsiveImage } from "../lib/images";
import { Mantine } from "./Mantine";
import classes from "./HomeHero.module.css";

const links = [
  { href: "/portfolio", label: "Event Portfolio", style: classes.filled },
  { href: "/projects", label: "Projects Portfolio", style: classes.outline },
  { href: "/cv", label: "CV", style: classes.plain },
  { href: "/contact", label: "Contact", style: classes.plain },
];

/** A full-height photo with the site's name over it. The site header is laid over the top of it */
export function HomeHero({
  name,
  tagline,
  background,
  showCv,
}: {
  name: string;
  tagline?: string;
  background: ResponsiveImage;
  /** Whether to link to the CV, which is left out while it has nothing on it */
  showCv: boolean;
}) {
  return (
    <Mantine>
      <section className={classes.hero} aria-labelledby="hero-title">
        <img
          className={classes.background}
          src={background.src}
          srcSet={background.srcSet}
          sizes={background.sizes}
          width={background.width}
          height={background.height}
          alt=""
          fetchPriority="high"
          decoding="async"
        />
        <Container size="lg" className={classes.content}>
          <p className={classes.kicker}>
            Live events &amp; software{tagline && ` · ${tagline}`}
          </p>
          <h1 id="hero-title" className={classes.name}>
            {/* One word per line */}
            {name.split(" ").map((word, i) => (
              <span key={i}>{word} </span>
            ))}
          </h1>
          <nav aria-label="Sections" className={classes.links}>
            {links
              .filter((link) => showCv || link.href !== "/cv")
              .map((link) => (
                <a key={link.href} href={link.href} className={`${classes.link} ${link.style}`}>
                  {link.label}
                </a>
              ))}
          </nav>
        </Container>
      </section>
    </Mantine>
  );
}
