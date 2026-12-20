import { Container, SimpleGrid, Stack, Title } from "@mantine/core";
import { EventCard, type EventCardData } from "./EventCard";
import { Mantine } from "./Mantine";
import classes from "./EventGrid.module.css";

/** Events grouped into a section per year */
export function EventGrid({ groups }: { groups: { year: string; events: EventCardData[] }[] }) {
  let index = 0;
  return (
    <Mantine>
      <Container size="lg">
        <Stack gap="xl">
          {groups.map((group) => (
            <section
              key={group.year}
              aria-labelledby={`year-${group.year}`}
              className={classes.year}
            >
              <Title order={2} id={`year-${group.year}`} mb="md">
                {group.year}
              </Title>
              <SimpleGrid cols={{ base: 1, xs: 2, md: 3 }} spacing="lg">
                {group.events.map((event) => (
                  <EventCard key={event.href} event={event} priority={index++ < 3} />
                ))}
              </SimpleGrid>
            </section>
          ))}
        </Stack>
      </Container>
    </Mantine>
  );
}
