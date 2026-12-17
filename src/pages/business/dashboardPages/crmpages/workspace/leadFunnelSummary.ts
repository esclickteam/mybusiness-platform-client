export type FunnelStage = {
  key: string;
  count: number;
  mapsToStatus?: string;
};

const PROGRESS = new Set(["contacted", "interested", "in_progress", "quote", "negotiation"]);

export function summarizeLeadFunnel(stages: FunnelStage[]) {
  const total = stages.reduce((sum, stage) => sum + (Number(stage.count) || 0), 0);
  let fresh = 0;
  let progress = 0;
  let converted = 0;
  for (const stage of stages) {
    const count = Number(stage.count) || 0;
    const status = stage.mapsToStatus || stage.key;
    if (status === "new") fresh += count;
    else if (PROGRESS.has(status)) progress += count;
    else if (status === "converted" || status === "won") converted += count;
  }
  return { total, fresh, progress, converted };
}
