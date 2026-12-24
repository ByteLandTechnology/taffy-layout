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

test("core-concepts_measure-functions example 1", async () => {
  const tree = new TaffyTree();

  const style = new Style();
  // This node has no fixed size, so Taffy will ask the measure function
  style.size = { width: "auto", height: "auto" };

  const measuredNode = tree.newLeaf(style);

  const rootStyle = new Style();
  rootStyle.display = Display.Flex;
  rootStyle.size = { width: 300, height: 100 };
  rootStyle.alignItems = AlignItems.Center;
  rootStyle.justifyContent = JustifyContent.Center;

  const root = tree.newWithChildren(rootStyle, [measuredNode]);

  // We use computeLayoutWithMeasure instead of computeLayout
  tree.computeLayoutWithMeasure(
    root,
    { width: 300, height: 100 },
    (knownDims, availableSpace, node, context, measuredStyle) => {
      measuredStyle.free();
      // 1. Preserve dimensions already known for this measurement
      // 2. Otherwise, calculate based on available space or content intrinsic size
      const width =
        knownDims.width ??
        (typeof availableSpace.width === "number"
          ? Math.min(availableSpace.width, 150)
          : 150);

      const height = knownDims.height ?? 50;

      return { width, height };
    },
  );

  return (
    <div style={{ display: "flex", gap: 10 }}>
      <TaffyTreePreview tree={tree} root={root} />
      <div style={{ padding: 10, background: "#f0f0f0", borderRadius: 4 }}>
        <strong>Measured Size:</strong>
        <br />
        {tree.getLayout(measuredNode).width} x{" "}
        {tree.getLayout(measuredNode).height}
      </div>
    </div>
  );
});
