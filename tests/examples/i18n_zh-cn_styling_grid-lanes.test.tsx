import React from "react";
import { test } from "vitest";
import init, {
  TaffyTree,
  Style,
  // Add all other exports that might be needed
  Display,
  Direction,
  Float,
  Clear,
  FlexDirection,
  AlignItems,
  AlignContent,
  JustifyContent,
  Position,
  FlexWrap,
  BoxSizing,
  GridAutoFlow,
  GridLanesDirection,
  Overflow,
  AlignSelf,
  TextAlign,
  Dimension,
  AvailableSpace,
  Size,
  GridPlacement,
  Rect,
  LengthPercentage,
  LengthPercentageAuto,
  DetailedLayoutInfo,
  DetailedGridInfo,
  DetailedGridTracksInfo,
  DetailedGridItemsInfo,
  DetailedGridLanesInfo,
  DetailedGridLanesItemInfo,
  FitTolerance,
  TrackSizingFunction,
  MinTrackSizingFunction,
  MaxTrackSizingFunction,
  GridTemplateArea,
  GridTemplateComponent,
  GridTemplateRepetition,
  RepetitionCount,
  StyleProperty,
  StylePropertyValues,
  LayoutProperty,
  Line,
  Point,
  TaffyError,
  Layout,
  MeasureFunction,
} from "taffy-layout";

// Global init for the suite
await init();

// Mock TaffyTreePreview component
const TaffyTreePreview = (_props: any) => null;

test("i18n_zh-CN_styling_grid-lanes example 1", async () => {
  const tree = new TaffyTree();
  const heights = [80, 40, 60, 30, 70, 50];
  const items = heights.map((height) => tree.newLeaf(new Style({ height })));

  const root = tree.newWithChildren(
    new Style({
      display: Display.GridLanes,
      gridTemplateColumns: [
        { min: 0, max: "1fr" },
        { min: 0, max: "1fr" },
        { min: 0, max: "1fr" },
      ],
      gap: { width: 8, height: 8 },
      padding: { left: 8, right: 8, top: 8, bottom: 8 },
      width: 240,
    }),
    items,
  );

  tree.computeLayout(root, { width: 240, height: "max-content" });

  return <TaffyTreePreview tree={tree} root={root} />;
});
