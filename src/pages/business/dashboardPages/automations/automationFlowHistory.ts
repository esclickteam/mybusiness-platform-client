export type FlowSnapshot = {
  nodes: string;
  edges: string;
};

export type FlowHistory = {
  past: FlowSnapshot[];
  present: FlowSnapshot;
  future: FlowSnapshot[];
};

const IGNORED_KEYS = new Set(["selected", "dragging", "measured", "resizing"]);

export function snapshotFlow(nodes: unknown, edges: unknown): FlowSnapshot {
  return {
    nodes: JSON.stringify(nodes, omitTransient),
    edges: JSON.stringify(edges, omitTransient),
  };
}

function omitTransient(key: string, value: unknown) {
  if (IGNORED_KEYS.has(key)) return undefined;
  return value;
}

export function createHistory(present: FlowSnapshot): FlowHistory {
  return { past: [], present, future: [] };
}

export function pushHistory(history: FlowHistory, next: FlowSnapshot, limit = 50): FlowHistory {
  if (next.nodes === history.present.nodes && next.edges === history.present.edges) {
    return history;
  }
  return {
    past: [...history.past, history.present].slice(-limit),
    present: next,
    future: [],
  };
}

export function undoHistory(history: FlowHistory): FlowHistory {
  const present = history.past.at(-1);
  if (!present) return history;
  return {
    past: history.past.slice(0, -1),
    present,
    future: [history.present, ...history.future],
  };
}

export function redoHistory(history: FlowHistory): FlowHistory {
  const present = history.future[0];
  if (!present) return history;
  return {
    past: [...history.past, history.present],
    present,
    future: history.future.slice(1),
  };
}
