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

test("i18n_zh-CN_README example 1", async () => {
  // 初始化 WebAssembly 模块

  // 创建布局树
  const tree = new TaffyTree();

  // 容器样式
  const containerStyle = new Style();
  containerStyle.display = Display.Flex;
  containerStyle.flexDirection = FlexDirection.Column;
  containerStyle.alignItems = AlignItems.Center;

  // 可以设置 size 对象
  containerStyle.size = { width: 300, height: 200 };

  // 或使用独立的 width/height 属性
  containerStyle.width = 300;
  containerStyle.height = 200;

  // 设置 padding 对象
  containerStyle.padding = { left: 10, right: 10, top: 10, bottom: 10 };

  // 或使用独立的 padding 属性
  containerStyle.paddingLeft = 10;
  containerStyle.paddingRight = 10;
  containerStyle.paddingTop = 10;
  containerStyle.paddingBottom = 10;

  // 子元素样式
  const childStyle = new Style();
  childStyle.flexGrow = 1;
  childStyle.width = "100%";
  childStyle.height = "auto";

  // 创建节点
  const child1 = tree.newLeaf(childStyle);
  const child2 = tree.newLeaf(childStyle);
  const container = tree.newWithChildren(containerStyle, [child1, child2]);

  // 计算布局
  tree.computeLayout(container, { width: 300, height: 200 });

  // 读取结果
  const containerLayout = tree.getLayout(container);
  const child1Layout = tree.getLayout(child1);
  const child2Layout = tree.getLayout(child2);

  console.log(`Container: ${containerLayout.width}x${containerLayout.height}`);
  console.log(
    `Child 1: ${child1Layout.width}x${child1Layout.height} at (${child1Layout.x}, ${child1Layout.y})`,
  );
  console.log(
    `Child 2: ${child2Layout.width}x${child2Layout.height} at (${child2Layout.x}, ${child2Layout.y})`,
  );
});

test("i18n_zh-CN_README example 2", async () => {
  const tree = new TaffyTree();
  const textStyle = new Style();
  const measureTextWidth = (text: string) => text.length * 8;
  const measureTextHeight = (text: string, width: number) => 20;

  const textNode = tree.newLeafWithContext(textStyle, {
    text: "Hello, World!",
  });
  const rootNode = tree.newWithChildren(new Style(), [textNode]);

  tree.computeLayoutWithMeasure(
    rootNode,
    { width: 800, height: "max-content" },
    (known, available, node, context, style) => {
      style.free(); // 本例不需要测量回调传入的独立样式副本
      if (context?.text) {
        // 在这里实现文本测量逻辑
        const limit =
          typeof available.width === "number" ? available.width : Infinity;
        const width =
          known.width ?? Math.min(measureTextWidth(context.text), limit);
        const height = known.height ?? measureTextHeight(context.text, width);
        return { width, height };
      }
      return { width: 0, height: 0 };
    },
  );
});

test("i18n_zh-CN_README example 3", async () => {
  try {
    const tree = new TaffyTree();
    const style = new Style();
    const nodeId = tree.newLeaf(style);
    console.log("Created node:", nodeId);
  } catch (e) {
    if (e instanceof TaffyError) {
      console.error("Error:", e.message);
    }
  }
});

test("i18n_zh-CN_README example 4", async () => {
  const rowStyle = new Style();
  rowStyle.display = Display.Flex;
  rowStyle.flexDirection = FlexDirection.Row;
  rowStyle.justifyContent = JustifyContent.SpaceBetween;
  rowStyle.gap = { width: 10, height: 0 };
});

test("i18n_zh-CN_README example 5", async () => {
  const gridStyle = new Style();
  gridStyle.display = Display.Grid;
  gridStyle.gridAutoFlow = GridAutoFlow.Row;
  gridStyle.gap = { width: 10, height: 10 };

  // 网格项定位
  const itemStyle = new Style();
  itemStyle.gridRow = { start: 1, end: 3 }; // 跨 2 行
  itemStyle.gridColumn = { start: 1, end: { span: 2 } }; // 跨 2 列
});

test("i18n_zh-CN_README example 6", async () => {
  const gridStyle = new Style();
  gridStyle.display = Display.Grid;
  gridStyle.gridTemplateAreas = [
    { name: "header", rowStart: 1, rowEnd: 2, columnStart: 1, columnEnd: 4 },
    { name: "sidebar", rowStart: 2, rowEnd: 4, columnStart: 1, columnEnd: 2 },
    { name: "main", rowStart: 2, rowEnd: 4, columnStart: 2, columnEnd: 4 },
    { name: "footer", rowStart: 4, rowEnd: 5, columnStart: 1, columnEnd: 4 },
  ];

  // 命名网格线
  gridStyle.gridTemplateRowNames = [
    ["header-start"],
    ["header-end", "content-start"],
    [],
    ["content-end", "footer-start"],
    ["footer-end"],
  ];
});

test("i18n_zh-CN_README example 7", async () => {
  const absoluteStyle = new Style();
  absoluteStyle.position = Position.Absolute;
  absoluteStyle.inset = { left: 10, top: 10, right: "auto", bottom: "auto" };
  absoluteStyle.size = { width: 100, height: 50 };
});

test("i18n_zh-CN_README example 8", async () => {
  const percentStyle = new Style();
  percentStyle.size = {
    width: "50%", // 父级宽度的 50%
    height: "100%", // 父级高度的 100%
  };
});

test("i18n_zh-CN_README example 9", async () => {
  const imgStyle = new Style();
  imgStyle.itemIsReplaced = true;
  imgStyle.aspectRatio = 16 / 9; // 16:9 宽高比
  imgStyle.size = { width: "100%", height: "auto" };
});
