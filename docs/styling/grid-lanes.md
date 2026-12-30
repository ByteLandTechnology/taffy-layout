---
title: Grid Lanes
sidebar_position: 21.5
---

# Grid Lanes

**Pack items of different sizes into lanes, also known as masonry layout.**

`Display.GridLanes` implements [CSS Grid Level 3 Grid Lanes](https://drafts.csswg.org/css-grid-3/). The container has tracks in only one axis. Along the other axis, the stacking axis, each item goes into the lane with the most room instead of lining up in rows.

The specification is still a draft, so the names and behavior can change in later Taffy releases.

## Example

```tsx live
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
```

## Properties

| Property                 | Description                                                                                         |
| :----------------------- | :-------------------------------------------------------------------------------------------------- |
| **`gridLanesDirection`** | Which axis has tracks. See the values below.                                                        |
| **`fitTolerance`**       | How close two lanes must be to count as tied: a length, a percentage, or `"infinite"`. Default `0`. |

### `gridLanesDirection`

| Value        | Description                                                                         |
| :----------- | :---------------------------------------------------------------------------------- |
| **`Normal`** | **Default**. Row tracks if only `gridTemplateRows` is set, otherwise column tracks. |
| **`Column`** | Tracks come from `gridTemplateColumns`; items stack vertically.                     |
| **`Row`**    | Tracks come from `gridTemplateRows`; items stack horizontally.                      |

### `fitTolerance`

With the default of `0`, an item moves to another lane even when it is only slightly shorter. A larger value keeps items closer to source order, and `"infinite"` places them strictly in order. Percentages resolve against the container's content box in the axis that has tracks. The CSS keyword `normal` (`1em`) is not available because Taffy has no font size; pass a length instead.

### Other Grid Properties

Track sizing, `gap`, alignment, and item spans such as `gridColumn: { start: { span: 2 }, end: "auto" }` work as in [Grid](./grid.md). The dense values of [`gridAutoFlow`](./grid-auto-flow.md) let later items fill gaps left behind by earlier ones.

## Inspecting Computed Lanes

`tree.detailedGridLanesInfo(node)` returns the last stored lane details, or `null` if there are none:

- `gridAxis`: `"horizontal"` for column lanes, `"vertical"` for row lanes.
- `tracks`: the same structure as `rows` and `columns` in [`detailedLayoutInfo()`](./grid.md#inspecting-computed-tracks).
- `items`: the one-based `start` and `end` lines of each in-flow item.

`detailedLayoutInfo()` returns `null` for a Grid Lanes container.

## Next Steps

- [Grid](./grid.md)
- [Grid Templates](./grid-templates.md)
- [Grid Auto Flow](./grid-auto-flow.md)
