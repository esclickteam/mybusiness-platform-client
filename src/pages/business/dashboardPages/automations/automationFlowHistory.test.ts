import { describe, expect, it } from "vitest";
import {
  createHistory,
  pushHistory,
  redoHistory,
  snapshotFlow,
  undoHistory,
} from "./automationFlowHistory";

describe("automation flow history", () => {
  it("undoes and redoes a node change and ignores selection", () => {
    const first = snapshotFlow([{ id: "a", position: { x: 0, y: 0 } }], []);
    const moved = snapshotFlow([{ id: "a", position: { x: 40, y: 0 } }], []);
    const selected = snapshotFlow(
      [{ id: "a", position: { x: 40, y: 0 }, selected: true }],
      []
    );
    expect(selected.nodes).toBe(moved.nodes);

    let history = pushHistory(createHistory(first), moved);
    expect(history.past).toHaveLength(1);
    history = undoHistory(history);
    expect(history.present).toEqual(first);
    history = redoHistory(history);
    expect(history.present).toEqual(moved);
    expect(undoHistory(createHistory(first))).toEqual(createHistory(first));
  });
});