import { PlazaClient } from "@/components/PlazaClient";
import { WORKS } from "@/data/works";

export default function HomePage() {
  return <PlazaClient works={WORKS} />;
}