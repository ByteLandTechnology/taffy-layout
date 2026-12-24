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

test("styling_overflow example 1", async () => {
  const tree = new TaffyTree();
  const style = new Style({
    overflow: { x: Overflow.Scroll, y: Overflow.Scroll },
    scrollbarWidth: 15, // Helper to set estimated scrollbar size
  });

  // After layout computation:
  const node = tree.newLeaf(style);
  tree.computeLayout(node, { width: 100, height: 100 });
  const layout = tree.getLayout(node);
  console.log(
    `Scrollbar Size: ${layout.scrollbarWidth} x ${layout.scrollbarHeight}`,
  );
});

test("styling_overflow example 2", async () => {
  const tree = new TaffyTree();

  const container = tree.newLeaf(
    new Style({
      size: { width: 100, height: 100 },
      padding: { left: 10, right: 10, top: 10, bottom: 10 },
      // Try changing this to Hidden
      overflow: { x: Overflow.Visible, y: Overflow.Visible },
    }),
  );

  const bigContent = tree.newLeaf(
    new Style({
      size: { width: 200, height: 200 },
    }),
  );

  tree.addChild(container, bigContent);

  tree.computeLayout(container, { width: 100, height: 100 });

  return <TaffyTreePreview tree={tree} root={container} />;
});
