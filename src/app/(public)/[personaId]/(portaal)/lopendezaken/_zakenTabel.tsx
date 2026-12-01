"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
  Paragraph,
} from "@/components/rhc";
import TextBadge from "@/components/TextBadge";
import SortableHeaderCell, {
  nextSorting,
  type Sorting,
} from "@/components/SortableHeaderCell";
import type { DemoZaak } from "@/demo";
import AssistentZakenRijen from "./_assistentZakenRijen";
import { useAssistentZaken } from "./_assistentZaken";

type SorteerSleutel = "organisatie" | "titel" | "datum" | "status";

const MAANDEN = [
  "januari",
  "februari",
  "maart",
  "april",
  "mei",
  "juni",
  "juli",
  "augustus",
  "september",
  "oktober",
  "november",
  "december",
];

/** "14 januari 2026" als "2026-01-14", zodat datums op volgorde sorteren. */
const sorteerbareDatum = (datum: string) => {
  const [dag, maand, jaar] = datum.split(" ");
  const nummer = MAANDEN.indexOf(maand?.toLowerCase() ?? "") + 1;
  return `${jaar}-${String(nummer).padStart(2, "0")}-${dag?.padStart(2, "0")}`;
};

const waardeVan = (zaak: DemoZaak, sleutel: SorteerSleutel) =>
  sleutel === "datum" ? sorteerbareDatum(zaak.datum) : (zaak[sleutel] ?? "");

/**
 * De status als tekst. Vraagt de zaak iets van u, dan als waarschuwing. De
 * rij zelf is de link naar de zaak, net als in de berichtenbox.
 */
const Status = ({ zaak }: { zaak: DemoZaak }) =>
  zaak.actieNodig ? (
    <TextBadge variant="warning">{zaak.status}</TextBadge>
  ) : (
    zaak.status
  );

/**
 * Tabel met zaken, per kolom te sorteren. Afgehandelde zaken hebben geen
 * statuskolom. Zaken uit de Digitale assistent blijven bovenaan.
 */
const ZakenTabel = ({
  zaken,
  soort,
}: {
  zaken: DemoZaak[];
  soort: DemoZaak["soort"];
}) => {
  const [sortering, setSortering] = useState<Sorting<SorteerSleutel> | null>(
    null,
  );
  const assistentZaken = useAssistentZaken();
  const gesorteerd = sortering
    ? [...zaken].sort(
        (a, b) =>
          (sortering.ascending ? 1 : -1) *
          waardeVan(a, sortering.key).localeCompare(
            waardeVan(b, sortering.key),
            "nl",
            { sensitivity: "base" },
          ),
      )
    : zaken;
  const sorteer = (sleutel: SorteerSleutel) =>
    setSortering(nextSorting(sortering, sleutel));
  const kop = (sleutel: SorteerSleutel, label: string) => (
    <SortableHeaderCell sortKey={sleutel} sorting={sortering} onSort={sorteer}>
      {label}
    </SortableHeaderCell>
  );

  if (zaken.length === 0 && (soort !== "lopend" || !assistentZaken?.length))
    return (
      <Paragraph>
        {soort === "lopend"
          ? "U hebt nu geen lopende zaken. Een aanvraag die u verstuurt, ziet u hier terug."
          : "U hebt nog geen afgehandelde zaken. Een zaak staat hier zodra die klaar is."}
      </Paragraph>
    );

  return (
    <div className="rhc-mox-table-container">
      <Table role="table" className="rhc-mox-case-table">
        <TableHeader role="rowgroup">
          <TableRow role="row">
            {kop("organisatie", "Organisatie")}
            {kop("titel", "Onderwerp")}
            {kop(
              "datum",
              soort === "lopend" ? "Laatste wijziging" : "Afgehandeld op",
            )}
            {soort === "lopend" && kop("status", "Status")}
          </TableRow>
        </TableHeader>
        <TableBody role="rowgroup">
          {soort === "lopend" && <AssistentZakenRijen />}
          {gesorteerd.map((zaak) => (
            // The link of the subject covers the whole row (rhc-mox-row-linked).
            <TableRow key={zaak.id} role="row" className="rhc-mox-row-linked">
              <TableCell role="cell">{zaak.organisatie}</TableCell>
              <TableCell role="cell">
                <Link
                  href={`/lopendezaken/${zaak.id}`}
                  className="utrecht-link utrecht-link--html-a rhc-mox-row-linked__link"
                >
                  {zaak.titel}
                </Link>
              </TableCell>
              <TableCell role="cell" className="rhc-mox-table-cell-date">
                {zaak.datum}
              </TableCell>
              {soort === "lopend" && (
                <TableCell role="cell">
                  <Status zaak={zaak} />
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default ZakenTabel;
