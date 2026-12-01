import type { Metadata } from "next";
import { Heading } from "@/components/rhc";
import { getDemoZaken } from "@/demo";
import ZakenTabel from "../_zakenTabel";
import ZakenTabs from "../_zakenTabs";
import PageSearch from "@/layouts/search";

export const metadata: Metadata = { title: "Afgehandeld - Lopende zaken" };

const AfgehandeldPage = async () => {
  const zaken = await getDemoZaken("afgehandeld");

  return (
    <>
      <Heading level={1}>Lopende zaken</Heading>
      <PageSearch />
      <div className="rhc-mox-card rhc-mox-stack rhc-mox-stack--2xl">
        <ZakenTabs actief="afgehandeld" />
        <ZakenTabel zaken={zaken} soort="afgehandeld" />
      </div>
    </>
  );
};

export default AfgehandeldPage;
