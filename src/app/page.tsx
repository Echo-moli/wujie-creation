import { LandingClient } from "@/components/LandingClient";
import {
  ALL_AGENTS,
  ALL_MODELS,
  MODEL_GROUPS,
  WORK_TYPE_OPTIONS,
} from "@/data/catalog";

export default function LandingPage() {
  const marqueeAgents = ALL_AGENTS.slice(0, 18).map((a) => a.name);
  const domestic = MODEL_GROUPS.filter((g) => g.region === "domestic")
    .flatMap((grp) =>
      grp.items.map((item) => ({
        name: item.name,
        region: grp.region,
        vision: item.vision,
      })),
    )
    .slice(0, 14);
  const global = MODEL_GROUPS.filter((g) => g.region === "global")
    .flatMap((grp) =>
      grp.items.map((item) => ({
        name: item.name,
        region: grp.region,
        vision: item.vision,
      })),
    )
    .slice(0, 10);

  const marqueeModels: typeof domestic = [];
  const maxLen = Math.max(domestic.length, global.length);
  for (let i = 0; i < maxLen; i++) {
    if (domestic[i]) marqueeModels.push(domestic[i]);
    if (global[i]) marqueeModels.push(global[i]);
  }

  return (
    <LandingClient
      agentCount={ALL_AGENTS.length}
      modelCount={ALL_MODELS.length}
      workTypeCount={WORK_TYPE_OPTIONS.length}
      marqueeAgents={marqueeAgents}
      marqueeModels={marqueeModels}
    />
  );
}
