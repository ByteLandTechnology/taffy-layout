---
title: Grid Lanes
sidebar_position: 21.5
---

# Grid Lanes

**サイズの異なるアイテムをレーンに詰めて配置する、いわゆる masonry レイアウトです。**

`Display.GridLanes` は [CSS Grid Level 3 Grid Lanes](https://drafts.csswg.org/css-grid-3/) を実装します。コンテナは一方の軸にのみトラックを持ちます。もう一方の軸（スタック軸）では、アイテムは行に揃えられず、その時点で最も短いレーンに配置されます。

仕様はまだ草案のため、名前や動作は今後の Taffy リリースで変わる可能性があります。

## 例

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

## プロパティ

| プロパティ               | 説明                                                                                       |
| :----------------------- | :----------------------------------------------------------------------------------------- |
| **`gridLanesDirection`** | どちらの軸にトラックを持つか。値は下記を参照してください。                                 |
| **`fitTolerance`**       | レーンの長さを同じとみなす差の上限。長さ、パーセンテージ、`"infinite"`。デフォルトは `0`。 |

### `gridLanesDirection`

| 値           | 説明                                                                                        |
| :----------- | :------------------------------------------------------------------------------------------ |
| **`Normal`** | **デフォルト**。`gridTemplateRows` のみが設定されていれば行トラック、それ以外は列トラック。 |
| **`Column`** | `gridTemplateColumns` のトラックを使い、アイテムを縦に積みます。                            |
| **`Row`**    | `gridTemplateRows` のトラックを使い、アイテムを横に積みます。                               |

### `fitTolerance`

デフォルトの `0` では、わずかでも短いレーンがあればアイテムはそこへ移ります。値を大きくするとソース順に近づき、`"infinite"` では厳密に順番どおり配置されます。パーセンテージは、トラックを持つ軸のコンテナのコンテンツボックスを基準に解決されます。Taffy にはフォントサイズがないため、CSS キーワード `normal`（`1em`）は使えません。代わりに長さを指定してください。

### その他の Grid プロパティ

トラックサイズ、`gap`、配置、`gridColumn: { start: { span: 2 }, end: "auto" }` のようなスパンは [Grid](./grid.md) と同じように使えます。[`gridAutoFlow`](./grid-auto-flow.md) の dense 系の値を使うと、後のアイテムが前に残された隙間を埋めます。

## 計算されたレーンの確認

`tree.detailedGridLanesInfo(node)` は最後に保存された詳細を返し、なければ `null` を返します。

- `gridAxis`: 列レーンは `"horizontal"`、行レーンは `"vertical"`。
- `tracks`: `detailedLayoutInfo()` の `rows`、`columns` と同じ構造。
- `items`: フロー内の各アイテムの、1 から始まる `start` と `end` のライン番号。

Grid Lanes コンテナに対する `detailedLayoutInfo()` は `null` を返します。

## 次のステップ

- [Grid](./grid.md)
- [Grid テンプレート](./grid-templates.md)
- [Grid 自動フロー](./grid-auto-flow.md)
