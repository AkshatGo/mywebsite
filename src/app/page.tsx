import { CardCatalogue } from "@/components/room/CardCatalogue";
import { CaseDesk } from "@/components/room/CaseDesk";
import { FieldLog } from "@/components/room/FieldLog";
import { Letter } from "@/components/room/Letter";
import { RoomHero } from "@/components/room/RoomHero";

export default function HomePage() {
  return (
    <>
      <RoomHero />
      <CaseDesk />
      <FieldLog />
      <CardCatalogue />
      <Letter />
    </>
  );
}
