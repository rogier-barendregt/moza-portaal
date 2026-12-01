import { NumberBadge, VisuallyHidden } from "@/components/rhc";

/**
 * Aantal in het menu: lopende zaken die iets van u vragen. Een getal dat er
 * altijd staat, valt na een tijd niet meer op.
 */
const ZakenBadge = ({ actieNodig = 0 }: { actieNodig?: number }) => {
  if (actieNodig === 0) return null;
  // Het getal staat al in de badge; zeg alleen nog waar het over gaat.
  return (
    <span className="mox-badge-holder">
      <NumberBadge>{actieNodig}</NumberBadge>
      <VisuallyHidden>
        {actieNodig === 1
          ? " zaak vraagt iets van u"
          : " zaken vragen iets van u"}
      </VisuallyHidden>
    </span>
  );
};

export default ZakenBadge;
