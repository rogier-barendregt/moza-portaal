"use client";

import { useState, type ReactNode } from "react";

import {
  Alert,
  Paragraph,
  Table,
  TableBody,
  TableHeader,
  TableHeaderCell,
  TableRow,
  VisuallyHidden,
} from "@/components/rhc";
import SortableHeaderCell, {
  nextSorting,
  type Sorting,
} from "@/components/SortableHeaderCell";
import type { DemoBericht } from "@/demo";
import BerichtRij from "./berichtenbox/_berichtRij";
import LaadTabel from "./berichtenbox/_laadTabel";
import {
  bronnenVan,
  useDruppelen,
  useNieuweBerichten,
  useUitval,
} from "./berichtenbox/_demoSimulatie";
import OphaalVoortgang, {
  useNagebootstOphalen,
} from "./berichtenbox/_ophaalVoortgang";
import {
  isGemarkeerd,
  isOngelezen,
  statusVanBericht,
  useBerichtenboxState,
} from "./berichtenbox/_useBerichtenboxState";
import { ketenFoutTekst, useKeten } from "./berichtenbox/_useKeten";

const AANTAL = 5;

type SorteerSleutel = "afzender" | "onderwerp" | "datum";

/** Kolomkoppen; met `onSort` zijn Afzender, Onderwerp en Datum te sorteren. */
const Tabelkop = ({
  sortering = null,
  onSort,
}: {
  sortering?: Sorting<SorteerSleutel> | null;
  onSort?: (sleutel: SorteerSleutel) => void;
}) => {
  const kop = (sleutel: SorteerSleutel, label: string) =>
    onSort ? (
      <SortableHeaderCell sortKey={sleutel} sorting={sortering} onSort={onSort}>
        {label}
      </SortableHeaderCell>
    ) : (
      <TableHeaderCell scope="col" role="columnheader">
        {label}
      </TableHeaderCell>
    );
  return (
    <TableHeader role="rowgroup">
      <TableRow role="row">
        <TableHeaderCell scope="col" role="columnheader">
          <VisuallyHidden>Gemarkeerd</VisuallyHidden>
        </TableHeaderCell>
        {kop("afzender", "Afzender")}
        {kop("onderwerp", "Onderwerp")}
        {kop("datum", "Datum")}
        <TableHeaderCell scope="col" role="columnheader">
          <VisuallyHidden>Bijlage</VisuallyHidden>
        </TableHeaderCell>
      </TableRow>
    </TableHeader>
  );
};

/**
 * De vijf nieuwste berichten uit de berichtenbox. Net als in de berichtenbox worden
 * ze eerst opgehaald bij de organisaties, met de voortgang erbij: nagebootst
 * voor demo-berichten, echt voor een persona op het Federatief Berichtenstelsel.
 *
 * @param ontvanger Voor een aangesloten persona; zonder: de demo-berichten.
 * @param children Shown only once the messages have loaded, such as a link
 *   to the Berichtenbox.
 */
const RecenteBerichten = ({
  berichten: demo,
  ontvanger = null,
  children,
}: {
  berichten: DemoBericht[];
  ontvanger?: string | null;
  children?: ReactNode;
}) => {
  const { staat, zetGemarkeerd } = useBerichtenboxState();
  const [sortering, setSortering] = useState<Sorting<SorteerSleutel> | null>(
    null,
  );
  const stelsel = !!ontvanger;
  const keten = useKeten(ontvanger);
  const nieuwe = useNieuweBerichten();
  const uitval = useUitval();

  const alle = stelsel ? keten.berichten : [...(nieuwe ?? []), ...demo];
  // Een organisatie die niet antwoordt, levert geen berichten.
  const storing = !stelsel && uitval.scenario ? uitval : null;
  const berichten = storing
    ? alle.filter((bericht) => !storing.blokkeert(bericht))
    : alle;
  const inInbox = (lijst: typeof alle) =>
    staat
      ? lijst.filter((bericht) => statusVanBericht(staat, bericht) === "inbox")
      : null;
  const inboxAlle = inInbox(alle);
  const inbox = inInbox(berichten);

  const nagebootst = useNagebootstOphalen(
    !stelsel,
    inboxAlle ? bronnenVan(inboxAlle).length : null,
    inbox?.length ?? 0,
    inbox ? bronnenVan(inbox).length : 0,
  );
  // Ook op de homepage komen nieuwe berichten vanzelf binnen.
  useDruppelen(!stelsel && !!staat && !nagebootst.bezig, bronnenVan(demo));

  const bezig = stelsel
    ? keten.fase !== "klaar" && keten.fase !== "fout"
    : nagebootst.bezig;
  const voortgang = stelsel ? keten.voortgang : nagebootst.voortgang;

  if (!staat || !inbox || bezig)
    return (
      <>
        <OphaalVoortgang voortgang={voortgang} />
        <LaadTabel regels={AANTAL} />
      </>
    );

  if (keten.fout)
    return (
      <>
        <Alert type="error">{ketenFoutTekst[keten.fout]}</Alert>
        {children}
      </>
    );

  if (storing?.scenario === "geen") {
    return (
      <>
        <Alert type="error">
          <Paragraph>
            Er gaat iets mis met het ophalen van berichten bij de organisaties.
            Probeer het later opnieuw.
          </Paragraph>
        </Alert>
        {children}
      </>
    );
  }

  // De vijf nieuwste; daarna in de volgorde die de gebruiker kiest.
  const nieuwste = [...inbox]
    .sort((a, b) => b.datum.localeCompare(a.datum))
    .slice(0, AANTAL);
  const recent = sortering
    ? [...nieuwste].sort(
        (a, b) =>
          (sortering.ascending ? 1 : -1) *
          a[sortering.key].localeCompare(b[sortering.key], "nl", {
            numeric: true,
          }),
      )
    : nieuwste;

  return (
    <>
      {storing?.bron && (
        <Alert type="warning">
          <Paragraph>
            <b>{storing.bron.naam}</b> is nu niet bereikbaar. Berichten van deze
            organisatie staan daarom niet in de lijst. Probeer het later
            opnieuw.
          </Paragraph>
        </Alert>
      )}
      {recent.length === 0 ? (
        <Paragraph>
          U hebt nu geen berichten in Ontvangen. Berichten die u archiveerde,
          vindt u in het archief van uw berichtenbox.
        </Paragraph>
      ) : (
        <div className="rhc-mox-table-container">
          <Table role="table" className="rhc-mox-message-table">
            <Tabelkop
              sortering={sortering}
              onSort={(sleutel) =>
                setSortering(nextSorting(sortering, sleutel))
              }
            />
            <TableBody role="rowgroup">
              {recent.map((bericht) => {
                const gemarkeerd = isGemarkeerd(staat, bericht.id);
                return (
                  <BerichtRij
                    key={bericht.id}
                    bericht={bericht}
                    ongelezen={isOngelezen(
                      staat,
                      bericht.id,
                      bericht.isOngelezen,
                    )}
                    gemarkeerd={gemarkeerd}
                    onMarkeer={() => zetGemarkeerd(bericht.id, !gemarkeerd)}
                  />
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
      {children}
    </>
  );
};

export default RecenteBerichten;
