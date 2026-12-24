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

test("styling_grid-column example 1", async () => {
  const tree = new TaffyTree();

  const childStyle = new Style();
  // Occupy columns from grid line 1 to 3
  childStyle.gridColumn = { start: 1, end: { span: 2 } };
  childStyle.size = { width: "auto", height: "auto" };
  const child = tree.newLeaf(childStyle);

  const rootStyle = new Style();
  rootStyle.display = Display.Grid;
  rootStyle.gridTemplateColumns = [
    { min: 60, max: 60 },
    { min: 60, max: 60 },
    { min: 60, max: 60 },
  ];
  rootStyle.gridTemplateRows = [{ min: 40, max: 40 }];
  rootStyle.gap = { width: 8, height: 8 };
  rootStyle.size = { width: 220, height: 60 };
  rootStyle.padding = { left: 8, right: 8, top: 8, bottom: 8 };

  const root = tree.newWithChildren(rootStyle, [child]);

  tree.computeLayout(root, {
    width: 220,
    height: 60,
  });

  console.log(`Column span: 2`);

  return <TaffyTreePreview tree={tree} root={root} />;
});
