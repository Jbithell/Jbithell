import { Container } from "@mantine/core";
import { IconArrowRight, IconCode } from "@tabler/icons-react";
import type { ResponsiveImage } from "../lib/images";
import type { EventCardData } from "./EventCard";
import { Mantine } from "./Mantine";
import type { ProjectCardData } from "./ProjectCard";
import classes from "./HomeSections.module.css";

interface MoreLink {
  href: string;
  label: string;
}

function SectionHead({ id, title, more }: { id: string; title: string; more: MoreLink }) {
  return (
    <div className={classes.head}>
      <h2 id={id} className={classes.heading}>
        {title}
      </h2>
      <a href={more.href} className={classes.more}>
        {more.label}
        <IconArrowRight size={18} aria-hidden="true" />
      </a>
    </div>
  );
}

export interface HomeStat {
  label: string;
  value: number;
  /** Counts up from zero when it scrolls into view (see the script in index.astro) */
  countUp?: boolean;
}

/** Headline numbers, drawn from the portfolios */
export function HomeStats({ stats }: { stats: HomeStat[] }) {
  return (
    <Mantine>
      <section className={classes.stats} aria-label="At a glance">
        <Container size="lg">
          <dl className={`${classes.statList} ${classes.reveal}`}>
            {stats.map((stat) => (
              <div key={stat.label} className={classes.stat}>
                <dt>{stat.label}</dt>
                <dd data-count-up={stat.countUp ? "" : undefined}>{stat.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>
    </Mantine>
  );
}

/** The most recent events with a photo, as a strip that scrolls sideways off the edge of the page */
export function HomeEvents({ events, more }: { events: EventCardData[]; more: MoreLink }) {
  return (
    <Mantine>
      <section className={classes.events} aria-labelledby="recent-events">
        <Container size="lg">
          <SectionHead id="recent-events" title="Recent events" more={more} />
        </Container>
        <ul className={`${classes.strip} ${classes.reveal}`} role="list">
          {events.map((event) => (
            <li key={event.href} className={classes.stripItem}>
              <a href={event.href} className={classes.stripCard}>
                <div
                  className={classes.stripMedia}
                  style={{ backgroundColor: event.image?.style?.backgroundColor }}
                >
                  {event.image && (
                    <img
                      src={event.image.src}
                      srcSet={event.image.srcSet}
                      sizes={event.image.sizes}
                      width={event.image.width}
                      height={event.image.height}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: event.image.style?.objectPosition }}
                    />
                  )}
                </div>
                <time dateTime={event.dateTime} className={classes.eyebrow}>
                  {event.dateLabel}
                </time>
                <h3 className={classes.cardTitle}>{event.title}</h3>
                <p className={classes.cardText}>
                  {[event.roles.join(" · "), event.venue].filter(Boolean).join(" · ")}
                </p>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </Mantine>
  );
}

/** Projects on a dark band, whichever colour scheme the rest of the page is in */
export function HomeProjects({ projects, more }: { projects: ProjectCardData[]; more: MoreLink }) {
  return (
    <Mantine>
      <section className={classes.projects} aria-labelledby="recent-projects">
        <Container size="lg">
          <SectionHead id="recent-projects" title="Projects" more={more} />
          <ul className={classes.projectGrid} role="list">
            {projects.map((project) => (
              <li key={project.href} className={classes.reveal}>
                <a href={project.href} className={classes.projectCard}>
                  <div className={classes.projectMedia}>
                    {project.image ? (
                      <img
                        src={project.image.src}
                        srcSet={project.image.srcSet}
                        sizes={project.image.sizes}
                        width={project.image.width}
                        height={project.image.height}
                        alt=""
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <IconCode size={48} stroke={1.25} aria-hidden="true" />
                    )}
                  </div>
                  {project.year && <p className={classes.eyebrow}>Since {project.year}</p>}
                  <h3 className={classes.cardTitle}>{project.title}</h3>
                  {project.summary && <p className={classes.cardText}>{project.summary}</p>}
                  {project.badges.length > 0 && (
                    <p className={classes.badges}>
                      {project.badges.map((badge) => (
                        <span key={badge}>{badge}</span>
                      ))}
                    </p>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </Mantine>
  );
}

/** Closes the page with contact details over a photo */
export function HomeContact({
  name,
  email,
  links,
  profile,
  background,
}: {
  name: string;
  email: string;
  links: { href: string; label: string; rel?: string }[];
  profile: ResponsiveImage;
  background: ResponsiveImage;
}) {
  return (
    <Mantine>
      <section className={classes.contact} aria-labelledby="get-in-touch">
        <img
          className={classes.contactBackground}
          src={background.src}
          srcSet={background.srcSet}
          sizes={background.sizes}
          width={background.width}
          height={background.height}
          alt=""
          loading="lazy"
          decoding="async"
        />
        <Container size="lg" className={classes.reveal}>
          <p className={classes.person}>
            <img
              src={profile.src}
              srcSet={profile.srcSet}
              sizes={profile.sizes}
              width={64}
              height={64}
              alt={profile.alt}
              loading="lazy"
              decoding="async"
            />
            {name}
          </p>
          <h2 id="get-in-touch" className={classes.contactHeading}>
            Get in touch
          </h2>
          <p className={classes.contactLinks}>
            <a href={`mailto:${email}`} className={classes.email}>
              {email}
            </a>
            {links.map((link) => (
              <a key={link.href} href={link.href} rel={link.rel}>
                {link.label}
              </a>
            ))}
          </p>
        </Container>
      </section>
    </Mantine>
  );
}
