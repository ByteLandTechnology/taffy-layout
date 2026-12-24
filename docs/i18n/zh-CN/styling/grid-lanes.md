---
title: Grid Lanes
sidebar_position: 21.5
---

# Grid Lanes

**将不同尺寸的子元素紧密排入各条轨道，即瀑布流（masonry）布局。**

`Display.GridLanes` 实现了 [CSS Grid Level 3 Grid Lanes](https://drafts.csswg.org/css-grid-3/)。容器只在一个轴上有轨道；在另一个轴（堆叠轴）上，每个子元素会放入当前最短的轨道，而不会按行对齐。

该规范仍是草案，名称与行为可能在后续 Taffy 版本中变化。

## 示例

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

## 属性

| 属性                     | 描述                                                                    |
| :----------------------- | :---------------------------------------------------------------------- |
| **`gridLanesDirection`** | 哪个轴有轨道，取值见下文。                                              |
| **`fitTolerance`**       | 两条轨道相差多少以内视为等长：长度、百分比或 `"infinite"`。默认为 `0`。 |

### `gridLanesDirection`

| 值           | 描述                                                                   |
| :----------- | :--------------------------------------------------------------------- |
| **`Normal`** | **默认值**。只设置了 `gridTemplateRows` 时使用行轨道，否则使用列轨道。 |
| **`Column`** | 轨道来自 `gridTemplateColumns`，子元素纵向堆叠。                       |
| **`Row`**    | 轨道来自 `gridTemplateRows`，子元素横向堆叠。                          |

### `fitTolerance`

默认值为 `0` 时，另一条轨道只要略短一点，子元素就会放到那里。较大的值会让排列更接近源顺序，`"infinite"` 则严格按顺序放置。百分比相对于容器在有轨道的轴上的内容盒尺寸解析。Taffy 没有字号概念，因此不支持 CSS 关键字 `normal`（`1em`），请直接传入长度。

### 其他 Grid 属性

轨道尺寸、`gap`、对齐以及 `gridColumn: { start: { span: 2 }, end: "auto" }` 之类的跨轨道设置，用法与 [Grid](./grid.md) 相同。[`gridAutoFlow`](./grid-auto-flow.md) 的 dense 取值允许后面的子元素回填前面留下的空隙。

## 查看计算后的轨道

`tree.detailedGridLanesInfo(node)` 返回最近存储的详细结果，没有时返回 `null`：

- `gridAxis`：列轨道为 `"horizontal"`，行轨道为 `"vertical"`。
- `tracks`：结构与 `detailedLayoutInfo()` 的 `rows`、`columns` 相同。
- `items`：每个流内子元素从 1 开始的 `start` 与 `end` 网格线编号。

对 Grid Lanes 容器调用 `detailedLayoutInfo()` 会返回 `null`。

## 下一步

- [Grid](./grid.md)
- [Grid 模板](./grid-templates.md)
- [Grid 自动流](./grid-auto-flow.md)
