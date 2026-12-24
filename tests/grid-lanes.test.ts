import { beforeAll, describe, expect, it } from "vitest";
import {
  Display,
  GridAutoFlow,
  GridLanesDirection,
  Style,
  TaffyTree,
  type FitTolerance,
  type StylePropertyValues,
} from "../src/index";
import { setupTaffy } from "./utils";

const track = (size: number) => ({ min: size, max: size });

/** Lays out one child per style and returns the container info and child layouts. */
function layoutLanes(
  container: StylePropertyValues,
  children: StylePropertyValues[],
) {
  const tree = new TaffyTree();
  const root = tree.newWithChildren(
    new Style({ display: Display.GridLanes, ...container }),
    children.map((props) => tree.newLeaf(new Style(props))),
  );
  tree.computeLayout(root, { width: 300, height: 300 });
  const boxes = tree.children(root).map((id) => {
    const { x, y, width, height } = tree.getLayout(id);
    return { x, y, width, height };
  });
  const rootLayout = tree.getLayout(root);
  const result = {
    boxes,
    size: { width: rootLayout.width, height: rootLayout.height },
    info: tree.detailedGridLanesInfo(root),
    gridInfo: tree.detailedLayoutInfo(root),
  };
  tree.free();
  return result;
}

describe("Grid lanes", () => {
  beforeAll(setupTaffy);

  it("round-trips the style properties", () => {
    const style = new Style();
    expect(style.gridLanesDirection).toBe(GridLanesDirection.Normal);
    expect(style.fitTolerance).toBe(0);

    for (const direction of [
      GridLanesDirection.Row,
      GridLanesDirection.Column,
      GridLanesDirection.Normal,
    ]) {
      style.gridLanesDirection = direction;
      expect(style.gridLanesDirection).toBe(direction);
      style.set({ gridLanesDirection: direction });
      expect(style.get("gridLanesDirection")).toBe(direction);
    }

    const tolerances: FitTolerance[] = [12.5, "25%", "infinite", 0];
    for (const tolerance of tolerances) {
      style.fitTolerance = tolerance;
      expect(style.fitTolerance).toBe(tolerance);
      expect(style.get("fitTolerance")).toBe(tolerance);
      style.fitTolerance = 1;
      style.set({ fitTolerance: tolerance });
      expect(style.fitTolerance).toBe(tolerance);
    }

    style.display = Display.GridLanes;
    expect(style.display).toBe(Display.GridLanes);
    expect(style.get("display")).toBe(Display.GridLanes);
    style.free();
  });

  it("ignores invalid style values", () => {
    const style = new Style({
      gridLanesDirection: GridLanesDirection.Row,
      fitTolerance: 5,
    });
    style.set({ gridLanesDirection: 9, fitTolerance: "normal" } as never);
    expect(style.gridLanesDirection).toBe(GridLanesDirection.Row);
    expect(style.fitTolerance).toBe(5);
    style.fitTolerance = "auto" as never;
    expect(style.fitTolerance).toBe(5);
    style.free();
  });

  it("stacks items into the shortest column", () => {
    const { boxes, size, info, gridInfo } = layoutLanes(
      {
        width: 210,
        columnGap: 10,
        rowGap: 5,
        gridTemplateColumns: [track(100), track(100)],
      },
      [{ height: 80 }, { height: 30 }, { height: 40 }, { height: 20 }],
    );
    expect(boxes).toEqual([
      { x: 0, y: 0, width: 100, height: 80 },
      { x: 110, y: 0, width: 100, height: 30 },
      { x: 110, y: 35, width: 100, height: 40 },
      { x: 110, y: 80, width: 100, height: 20 },
    ]);
    expect(size).toEqual({ width: 210, height: 100 });
    expect(info).toEqual({
      gridAxis: "horizontal",
      tracks: {
        negativeImplicitTracks: 0,
        explicitTracks: 2,
        positiveImplicitTracks: 0,
        sizes: [100, 100],
        gutters: [0, 10, 0],
        positions: [
          { start: 0, end: 100 },
          { start: 110, end: 210 },
        ],
      },
      items: [
        { start: 1, end: 2 },
        { start: 2, end: 3 },
        { start: 2, end: 3 },
        { start: 2, end: 3 },
      ],
    });
    expect(gridInfo).toBeNull();
  });

  it("stacks along the inline axis for row lanes", () => {
    const { boxes, info } = layoutLanes(
      {
        gridLanesDirection: GridLanesDirection.Row,
        width: 300,
        height: 100,
        gridTemplateRows: [track(50), track(50)],
      },
      [{ width: 80 }, { width: 30 }, { width: 40 }],
    );
    expect(boxes).toEqual([
      { x: 0, y: 0, width: 80, height: 50 },
      { x: 0, y: 50, width: 30, height: 50 },
      { x: 30, y: 50, width: 40, height: 50 },
    ]);
    expect(info?.gridAxis).toBe("vertical");
  });

  it("uses fitTolerance to decide which tracks are tied", () => {
    // The first two items leave the columns at 45 and 40.
    const lanes = (fitTolerance: FitTolerance) =>
      layoutLanes(
        {
          width: 200,
          gridTemplateColumns: [track(100), track(100)],
          fitTolerance,
        },
        [{ height: 45 }, { height: 40 }, { height: 10 }],
      ).info?.items[2].start;
    expect(lanes(0)).toBe(2);
    expect(lanes(10)).toBe(1);
    expect(lanes("5%")).toBe(1);
    expect(lanes("infinite")).toBe(1);
  });

  it("supports spans and dense backfilling", () => {
    const lanes = (gridAutoFlow: GridAutoFlow) =>
      layoutLanes(
        {
          width: 200,
          gridTemplateColumns: [track(100), track(100)],
          gridAutoFlow,
        },
        [
          { height: 60 },
          { height: 20 },
          { height: 10, gridColumn: { start: { span: 2 }, end: "auto" } },
          { height: 30 },
        ],
      ).boxes;
    expect(lanes(GridAutoFlow.Row)[2]).toEqual({
      x: 0,
      y: 60,
      width: 200,
      height: 10,
    });
    expect(lanes(GridAutoFlow.Row)[3].y).toBe(70);
    expect(lanes(GridAutoFlow.RowDense)[3]).toMatchObject({ x: 100, y: 20 });
  });

  it("returns no grid lanes details for other layouts", () => {
    const { info, gridInfo } = layoutLanes({ display: Display.Grid }, [
      { height: 10 },
    ]);
    expect(info).toBeNull();
    expect(gridInfo).not.toBeNull();
  });
});
