import Link from "next/link";
import {
  ActionGroup,
  Heading,
  Icon,
  Paragraph,
  UnorderedList,
  UnorderedListItem,
} from "@/components/rhc";
import type { DemoZaak } from "@/demo";

/**
 * Lopende zaken op de homepage: eerst de zaken die iets van u vragen, dan
 * hoeveel er verder lopen. De hele lijst staat bij Lopende zaken.
 */
const LopendeZaken = ({ zaken }: { zaken: DemoZaak[] }) => {
  const actie = zaken.filter((zaak) => zaak.actieNodig);
  const overig = zaken.length - actie.length;

  return (
    <section
      className="rhc-mox-card rhc-mox-stack"
      aria-labelledby="home-zaken"
    >
      <Heading level={2} id="home-zaken">
        Lopende zaken
      </Heading>
      {actie.length > 0 && (
        <>
          <Paragraph>
            {actie.length === 1
              ? "Deze zaak vraagt iets van u:"
              : "Deze zaken vragen iets van u:"}
          </Paragraph>
          <UnorderedList>
            {actie.map((zaak) => (
              <UnorderedListItem key={zaak.id}>
                <Link
                  href={`/lopendezaken/${zaak.id}`}
                  className="utrecht-link utrecht-link--html-a"
                >
                  {zaak.titel}
                </Link>
                : {zaak.status?.toLowerCase()} ({zaak.organisatie})
              </UnorderedListItem>
            ))}
          </UnorderedList>
        </>
      )}
      <Paragraph>
        {zaken.length === 0
          ? "Er loopt nu geen zaak. Een aanvraag die u verstuurt, ziet u hier terug."
          : overig === 0
            ? "Er lopen geen andere zaken."
            : `Er ${overig === 1 ? "loopt" : "lopen"}${actie.length > 0 ? " nog" : ""} ${overig} ${
                overig === 1 ? "zaak" : "zaken"
              }. Daarvoor hoeft u nu niets te doen. Wij laten het u weten als dat verandert.`}
      </Paragraph>
      <ActionGroup>
        <Link
          href="/lopendezaken"
          className="utrecht-button-link utrecht-button-link--html-a utrecht-button-link--secondary-action"
        >
          Lopende zaken
          <Icon icon="chevron-right" />
        </Link>
      </ActionGroup>
    </section>
  );
};

export default LopendeZaken;
