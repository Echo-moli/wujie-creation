import { PlazaClient } from "@/components/PlazaClient";
import { workRepository } from "@/lib/repository";

export default function HomePage() {
  const works = workRepository.listWorks();
  return <PlazaClient works={works} />;
}