import { describe, it, expect, beforeAll } from "vitest";
import { setupTaffy } from "./utils";
import {
  TaffyTree,
  Style,
  Display,
  FlexDirection,
  AlignItems,
  JustifyContent,
  GridAutoFlow,
  Position,
  type StylePropertyValues,
} from "../src/index";

describe("Layout Computation", () => {
  beforeAll(async () => {
    await setupTaffy();
  });

  it("validates basic Flex layout", () => {
    const tree = new TaffyTree();

    // Root: 100x100 Flex Column
    const rootStyle = new Style();
    rootStyle.display = Display.Flex;
    rootStyle.flexDirection = FlexDirection.Column;
    rootStyle.size = { width: 100, height: 100 };

    const root = tree.newLeaf(rootStyle); // Leaf for now

    // Child 1: 50x50
    const childStyle = new Style();
    childStyle.size = { width: 50, height: 50 };
    const child1 = tree.newLeaf(childStyle);

    // Child 2: 50x50
    const child2 = tree.newLeaf(childStyle);

    // Add children
    tree.addChild(root, child1);
    tree.addChild(root, child2);

    // Compute
    tree.computeLayout(root, { width: 100, height: 100 });

    // Verify Root
    const rootLayout = tree.getLayout(root);
    expect(rootLayout.width).toBe(100);
    expect(rootLayout.height).toBe(100);

    // Verify Children positions (stacked vertically)
    const child1Layout = tree.getLayout(child1);
    expect(child1Layout.x).toBe(0);
    expect(child1Layout.y).toBe(0);
    expect(child1Layout.width).toBe(50);
    expect(child1Layout.height).toBe(50);

    const child2Layout = tree.getLayout(child2);
    expect(child2Layout.x).toBe(0);
    expect(child2Layout.y).toBe(50); // Stacked below child1
    expect(child2Layout.width).toBe(50);
    expect(child2Layout.height).toBe(50);

    // Clean up
    tree.free();
    // Note: Styles are copied into tree or referenced?
    // TaffyTree owns the styles once added? No, Style passed to newLeaf is copied.
    rootStyle.free();
    childStyle.free();
  });

  it("validates Center alignment", () => {
    const tree = new TaffyTree();
    const rootStyle = new Style();
    rootStyle.display = Display.Flex;
    rootStyle.size = { width: 100, height: 100 };
    rootStyle.alignItems = AlignItems.Center;
    rootStyle.justifyContent = JustifyContent.Center;

    const root = tree.newLeaf(rootStyle);

    const childStyle = new Style();
    childStyle.size = { width: 20, height: 20 };
    const child = tree.newLeaf(childStyle);

    tree.addChild(root, child);

    tree.computeLayout(root, { width: 100, height: 100 });

    const layout = tree.getLayout(child);
    // Centered in 100x100: (100-20)/2 = 40
    expect(layout.x).toBe(40);
    expect(layout.y).toBe(40);

    tree.free();
    rootStyle.free();
    childStyle.free();
  });
});

describe("Grid Layout Computation", () => {
  beforeAll(async () => {
    await setupTaffy();
  });

  it("validates basic Grid layout with explicit placement", () => {
    const tree = new TaffyTree();

    // Root: 100x100 Grid container
    const rootStyle = new Style();
    rootStyle.display = Display.Grid;
    rootStyle.size = { width: 100, height: 100 };

    const root = tree.newLeaf(rootStyle);

    // Child 1: placed at grid row 1, column 1
    const child1Style = new Style();
    child1Style.gridRow = { start: 1, end: 2 };
    child1Style.gridColumn = { start: 1, end: 2 };
    const child1 = tree.newLeaf(child1Style);

    // Child 2: placed at grid row 1, column 2
    const child2Style = new Style();
    child2Style.gridRow = { start: 1, end: 2 };
    child2Style.gridColumn = { start: 2, end: 3 };
    const child2 = tree.newLeaf(child2Style);

    tree.addChild(root, child1);
    tree.addChild(root, child2);

    tree.computeLayout(root, { width: 100, height: 100 });

    const rootLayout = tree.getLayout(root);
    expect(rootLayout.width).toBe(100);
    expect(rootLayout.height).toBe(100);

    // Verify child layouts - they should be placed side by side
    const child1Layout = tree.getLayout(child1);
    const child2Layout = tree.getLayout(child2);

    // Children should be in different positions
    expect(child1Layout.x).toBeDefined();
    expect(child2Layout.x).toBeDefined();
    // Child 2 should be to the right of child 1
    expect(child2Layout.x).toBeGreaterThanOrEqual(child1Layout.x);

    tree.free();
    rootStyle.free();
    child1Style.free();
    child2Style.free();
  });

  it("validates Grid auto-flow row", () => {
    const tree = new TaffyTree();

    const rootStyle = new Style();
    rootStyle.display = Display.Grid;
    rootStyle.size = { width: 100, height: 100 };
    rootStyle.gridAutoFlow = GridAutoFlow.Row;

    const root = tree.newLeaf(rootStyle);

    // Create 4 auto-placed children
    const childStyles: Style[] = [];
    const children: bigint[] = [];
    for (let i = 0; i < 4; i++) {
      const style = new Style();
      style.size = { width: 20, height: 20 };
      childStyles.push(style);
      const child = tree.newLeaf(style);
      children.push(child);
      tree.addChild(root, child);
    }

    tree.computeLayout(root, { width: 100, height: 100 });

    // Verify all children are placed
    for (const child of children) {
      const layout = tree.getLayout(child);
      expect(layout.width).toBe(20);
      expect(layout.height).toBe(20);
    }

    tree.free();
    rootStyle.free();
    for (const style of childStyles) {
      style.free();
    }
  });

  it("validates Grid with span", () => {
    const tree = new TaffyTree();

    const rootStyle = new Style();
    rootStyle.display = Display.Grid;
    rootStyle.size = { width: 100, height: 100 };

    const root = tree.newLeaf(rootStyle);

    // Child that spans 2 columns
    const childStyle = new Style();
    childStyle.gridRow = { start: 1, end: 2 };
    childStyle.gridColumn = { start: 1, end: { span: 2 } };
    const child = tree.newLeaf(childStyle);

    tree.addChild(root, child);

    tree.computeLayout(root, { width: 100, height: 100 });

    const childLayout = tree.getLayout(child);
    expect(childLayout.width).toBeDefined();
    expect(childLayout.height).toBeDefined();

    tree.free();
    rootStyle.free();
    childStyle.free();
  });

  it("validates Grid with gap", () => {
    const tree = new TaffyTree();

    const rootStyle = new Style();
    rootStyle.display = Display.Grid;
    rootStyle.size = { width: 100, height: 100 };
    rootStyle.gap = { width: 10, height: 10 };

    const root = tree.newLeaf(rootStyle);

    // Two children side by side
    const child1Style = new Style();
    child1Style.gridRow = { start: 1, end: 2 };
    child1Style.gridColumn = { start: 1, end: 2 };
    const child1 = tree.newLeaf(child1Style);

    const child2Style = new Style();
    child2Style.gridRow = { start: 1, end: 2 };
    child2Style.gridColumn = { start: 2, end: 3 };
    const child2 = tree.newLeaf(child2Style);

    tree.addChild(root, child1);
    tree.addChild(root, child2);

    tree.computeLayout(root, { width: 100, height: 100 });

    const child1Layout = tree.getLayout(child1);
    const child2Layout = tree.getLayout(child2);

    // There should be a gap between the children
    const child1Right = child1Layout.x + child1Layout.width;
    expect(child2Layout.x - child1Right).toBeCloseTo(10, 0);

    tree.free();
    rootStyle.free();
    child1Style.free();
    child2Style.free();
  });

  it("validates Grid with scrollbarWidth", () => {
    const tree = new TaffyTree();

    const rootStyle = new Style();
    rootStyle.display = Display.Grid;
    rootStyle.size = { width: 100, height: 100 };
    rootStyle.scrollbarWidth = 15;

    const root = tree.newLeaf(rootStyle);

    const childStyle = new Style();
    childStyle.size = { width: "100%", height: "100%" };
    const child = tree.newLeaf(childStyle);

    tree.addChild(root, child);

    tree.computeLayout(root, { width: 100, height: 100 });

    // The child should account for scrollbar width
    const childLayout = tree.getLayout(child);
    // Content area should be reduced by scrollbar width
    expect(childLayout.width).toBeLessThanOrEqual(100);
    expect(childLayout.height).toBeLessThanOrEqual(100);

    tree.free();
    rootStyle.free();
    childStyle.free();
  });
});

describe("Block Layout Computation", () => {
  beforeAll(async () => {
    await setupTaffy();
  });

  it("validates Block layout", () => {
    const tree = new TaffyTree();

    const rootStyle = new Style();
    rootStyle.display = Display.Block;
    rootStyle.size = { width: 100, height: 100 };

    const root = tree.newLeaf(rootStyle);

    const childStyle = new Style();
    childStyle.size = { width: 50, height: 50 };
    const child = tree.newLeaf(childStyle);

    tree.addChild(root, child);

    tree.computeLayout(root, { width: 100, height: 100 });

    const childLayout = tree.getLayout(child);
    expect(childLayout.width).toBe(50);
    expect(childLayout.height).toBe(50);

    tree.free();
    rootStyle.free();
    childStyle.free();
  });

  it("aspect ratio: does not override two explicit dimensions", () => {
    const tree = new TaffyTree();
    const style = new Style({ width: 100, height: 20, aspectRatio: 2 });
    const node = tree.newLeaf(style);
    tree.computeLayout(node, { width: 500, height: 500 });
    const layout = tree.getLayout(node);
    expect([layout.width, layout.height]).toEqual([100, 20]);
    layout.free();
    style.free();
    tree.free();
  });

  it("validates Block layout with itemIsReplaced", () => {
    const tree = new TaffyTree();

    const rootStyle = new Style();
    rootStyle.display = Display.Block;
    rootStyle.size = { width: 100, height: 100 };

    const root = tree.newLeaf(rootStyle);

    // Replaced element (like img) with aspect ratio
    const childStyle = new Style();
    childStyle.itemIsReplaced = true;
    childStyle.aspectRatio = 2; // width = 2 * height
    childStyle.size = { width: 50, height: "auto" };
    const child = tree.newLeaf(childStyle);

    tree.addChild(root, child);

    tree.computeLayout(root, { width: 100, height: 100 });

    const childLayout = tree.getLayout(child);
    expect(childLayout.width).toBe(50);
    // Height should be computed from aspect ratio: 50 / 2 = 25
    expect(childLayout.height).toBe(25);

    tree.free();
    rootStyle.free();
    childStyle.free();
  });
});

describe("Layout compound getters", () => {
  beforeAll(async () => {
    await setupTaffy();
  });

  it("position getter returns Point with x and y", () => {
    const tree = new TaffyTree();
    const style = new Style();
    style.size = { width: 800, height: 600 };
    const root = tree.newLeaf(style);
    tree.computeLayout(root, { width: 800, height: 600 });

    const layout = tree.getLayout(root);
    const position = layout.position;

    expect(position).toBeDefined();
    expect(position.x).toBe(0);
    expect(position.y).toBe(0);

    tree.free();
    style.free();
  });

  it("size getter returns Size with width and height", () => {
    const tree = new TaffyTree();
    const style = new Style();
    style.size = { width: 800, height: 600 };
    const root = tree.newLeaf(style);
    tree.computeLayout(root, { width: 800, height: 600 });

    const layout = tree.getLayout(root);
    const size = layout.size;

    expect(size).toBeDefined();
    expect(size.width).toBe(800);
    expect(size.height).toBe(600);

    tree.free();
    style.free();
  });

  it("contentSize getter returns Size with contentWidth and contentHeight", () => {
    const tree = new TaffyTree();
    const root = tree.newLeaf(new Style());
    tree.computeLayout(root, { width: 800, height: 600 });

    const layout = tree.getLayout(root);
    const contentSize = layout.contentSize;

    expect(contentSize).toBeDefined();
    expect(contentSize.width).toBeGreaterThanOrEqual(0);
    expect(contentSize.height).toBeGreaterThanOrEqual(0);

    tree.free();
  });

  it("scrollbarSize getter returns Size with scrollbarWidth and scrollbarHeight", () => {
    const tree = new TaffyTree();
    const root = tree.newLeaf(new Style());
    tree.computeLayout(root, { width: 800, height: 600 });

    const layout = tree.getLayout(root);
    const scrollbarSize = layout.scrollbarSize;

    expect(scrollbarSize).toBeDefined();
    expect(scrollbarSize.width).toBe(0);
    expect(scrollbarSize.height).toBe(0);

    tree.free();
  });

  it("border getter returns Rect with all border widths", () => {
    const tree = new TaffyTree();
    const style = new Style();
    style.border = { left: 1, right: 2, top: 3, bottom: 4 };
    const node = tree.newLeaf(style);
    tree.computeLayout(node, { width: 100, height: 100 });

    const layout = tree.getLayout(node);
    const border = layout.border;

    expect(border).toBeDefined();
    expect(border.left).toBe(1);
    expect(border.right).toBe(2);
    expect(border.top).toBe(3);
    expect(border.bottom).toBe(4);

    tree.free();
    style.free();
  });

  it("padding getter returns Rect with all padding values", () => {
    const tree = new TaffyTree();
    const style = new Style();
    style.padding = { left: 10, right: 20, top: 5, bottom: 15 };
    const node = tree.newLeaf(style);
    tree.computeLayout(node, { width: 100, height: 100 });

    const layout = tree.getLayout(node);
    const padding = layout.padding;

    expect(padding).toBeDefined();
    expect(padding.left).toBe(10);
    expect(padding.right).toBe(20);
    expect(padding.top).toBe(5);
    expect(padding.bottom).toBe(15);

    tree.free();
    style.free();
  });

  it("margin getter returns Rect with all margin values", () => {
    const tree = new TaffyTree();
    const style = new Style();
    style.margin = { left: 5, right: 10, top: 8, bottom: 12 };
    const node = tree.newLeaf(style);
    tree.computeLayout(node, { width: 100, height: 100 });

    const layout = tree.getLayout(node);
    const margin = layout.margin;

    expect(margin).toBeDefined();
    expect(margin.left).toBe(5);
    expect(margin.right).toBe(10);
    expect(margin.top).toBe(8);
    expect(margin.bottom).toBe(12);

    tree.free();
    style.free();
  });
});

describe("Layout.get() batch property retrieval", () => {
  beforeAll(async () => {
    await setupTaffy();
  });

  it("get() returns single value for single key", () => {
    const tree = new TaffyTree();
    const style = new Style();
    style.size = { width: 800, height: 600 };
    const root = tree.newLeaf(style);
    tree.computeLayout(root, { width: 800, height: 600 });

    const layout = tree.getLayout(root);
    const width = layout.get("width");

    expect(width).toBe(800);

    tree.free();
    style.free();
  });

  it("get() returns array for multiple keys", () => {
    const tree = new TaffyTree();
    const style = new Style();
    style.size = { width: 800, height: 600 };
    const root = tree.newLeaf(style);
    tree.computeLayout(root, { width: 800, height: 600 });

    const layout = tree.getLayout(root);
    const result = layout.get("width", "height");

    expect(Array.isArray(result)).toBe(true);
    expect(result[0]).toBe(800);
    expect(result[1]).toBe(600);

    tree.free();
    style.free();
  });

  it("get() with compound property 'position'", () => {
    const tree = new TaffyTree();
    const style = new Style();
    style.size = { width: 800, height: 600 };
    const root = tree.newLeaf(style);
    tree.computeLayout(root, { width: 800, height: 600 });

    const layout = tree.getLayout(root);
    const position = layout.get("position");

    expect(position).toBeDefined();
    expect(position.x).toBe(0);
    expect(position.y).toBe(0);

    tree.free();
    style.free();
  });

  it("get() with compound property 'size'", () => {
    const tree = new TaffyTree();
    const style = new Style();
    style.size = { width: 800, height: 600 };
    const root = tree.newLeaf(style);
    tree.computeLayout(root, { width: 800, height: 600 });

    const layout = tree.getLayout(root);
    const size = layout.get("size");

    expect(size).toBeDefined();
    expect(size.width).toBe(800);
    expect(size.height).toBe(600);

    tree.free();
    style.free();
  });

  it("get() with compound property 'border'", () => {
    const tree = new TaffyTree();
    const style = new Style();
    style.border = { left: 1, right: 2, top: 3, bottom: 4 };
    const node = tree.newLeaf(style);
    tree.computeLayout(node, { width: 100, height: 100 });

    const layout = tree.getLayout(node);
    const border = layout.get("border");

    expect(border).toBeDefined();
    expect(border.left).toBe(1);
    expect(border.right).toBe(2);
    expect(border.top).toBe(3);
    expect(border.bottom).toBe(4);

    tree.free();
    style.free();
  });

  it("get() with compound property 'padding'", () => {
    const tree = new TaffyTree();
    const style = new Style();
    style.padding = { left: 10, right: 20, top: 5, bottom: 15 };
    const node = tree.newLeaf(style);
    tree.computeLayout(node, { width: 100, height: 100 });

    const layout = tree.getLayout(node);
    const padding = layout.get("padding");

    expect(padding).toBeDefined();
    expect(padding.left).toBe(10);
    expect(padding.right).toBe(20);
    expect(padding.top).toBe(5);
    expect(padding.bottom).toBe(15);

    tree.free();
    style.free();
  });

  it("get() with compound property 'margin'", () => {
    const tree = new TaffyTree();
    const style = new Style();
    style.margin = { left: 5, right: 10, top: 8, bottom: 12 };
    const node = tree.newLeaf(style);
    tree.computeLayout(node, { width: 100, height: 100 });

    const layout = tree.getLayout(node);
    const margin = layout.get("margin");

    expect(margin).toBeDefined();
    expect(margin.left).toBe(5);
    expect(margin.right).toBe(10);
    expect(margin.top).toBe(8);
    expect(margin.bottom).toBe(12);

    tree.free();
    style.free();
  });

  it("get() with mixed compound and individual properties", () => {
    const tree = new TaffyTree();
    const style = new Style();
    style.size = { width: 800, height: 600 };
    const root = tree.newLeaf(style);
    tree.computeLayout(root, { width: 800, height: 600 });

    const layout = tree.getLayout(root);
    const result = layout.get("position", "width", "paddingTop");

    expect(Array.isArray(result)).toBe(true);
    expect(result[0].x).toBe(0);
    expect(result[0].y).toBe(0);
    expect(result[1]).toBe(800);
    expect(result[2]).toBe(0);

    tree.free();
    style.free();
  });

  it("get() with all spacing properties (border, padding, margin)", () => {
    const tree = new TaffyTree();
    const style = new Style();
    style.border = { left: 1, right: 2, top: 3, bottom: 4 };
    style.padding = { left: 5, right: 6, top: 7, bottom: 8 };
    style.margin = { left: 9, right: 10, top: 11, bottom: 12 };
    const node = tree.newLeaf(style);
    tree.computeLayout(node, { width: 200, height: 200 });

    const layout = tree.getLayout(node);
    const result = layout.get("border", "padding", "margin");

    expect(Array.isArray(result)).toBe(true);

    expect(result[0].left).toBe(1);
    expect(result[0].right).toBe(2);
    expect(result[0].top).toBe(3);
    expect(result[0].bottom).toBe(4);

    expect(result[1].left).toBe(5);
    expect(result[1].right).toBe(6);
    expect(result[1].top).toBe(7);
    expect(result[1].bottom).toBe(8);

    expect(result[2].left).toBe(9);
    expect(result[2].right).toBe(10);
    expect(result[2].top).toBe(11);
    expect(result[2].bottom).toBe(12);

    tree.free();
    style.free();
  });

  it("get() works correctly with flex children positions", () => {
    const tree = new TaffyTree();

    const rootStyle = new Style();
    rootStyle.display = Display.Flex;
    rootStyle.flexDirection = FlexDirection.Column;
    rootStyle.size = { width: 100, height: 100 };
    const root = tree.newLeaf(rootStyle);

    const childStyle = new Style();
    childStyle.size = { width: 50, height: 50 };
    childStyle.margin = { left: 10, right: 10, top: 5, bottom: 5 };
    const child = tree.newLeaf(childStyle);

    tree.addChild(root, child);
    tree.computeLayout(root, { width: 100, height: 100 });

    const layout = tree.getLayout(child);
    const result = layout.get("position", "size", "margin");

    expect(Array.isArray(result)).toBe(true);
    expect(result[0].x).toBe(10);
    expect(result[0].y).toBe(5);
    expect(result[1].width).toBe(50);
    expect(result[1].height).toBe(50);
    expect(result[2].left).toBe(10);
    expect(result[2].right).toBe(10);
    expect(result[2].top).toBe(5);
    expect(result[2].bottom).toBe(5);

    tree.free();
    rootStyle.free();
    childStyle.free();
  });

  it("get() throws error for unknown property and releases borrow for reuse and free()", () => {
    const tree = new TaffyTree();
    const rootStyle = new Style({ width: 50, height: 50 });
    const root = tree.newLeaf(rootStyle);
    tree.computeLayout(root, { width: 100, height: 100 });

    const layout = tree.getLayout(root);

    expect(() => {
      // @ts-expect-error - intentionally testing error case
      layout.get("unknownProp");
    }).toThrow("Unknown property path: unknownProp");

    expect(() => {
      // @ts-expect-error - intentionally testing valid + unknown key case
      layout.get("width", "unknownProp");
    }).toThrow("Unknown property path: unknownProp");

    expect(layout.width).toBe(50);
    expect(layout.height).toBe(50);
    layout.free();

    expect(() =>
      tree.computeLayout(root, { width: 400, height: 300 }),
    ).not.toThrow();

    rootStyle.free();
    tree.free();
  });
});

describe("printTree", () => {
  beforeAll(async () => {
    await setupTaffy();
  });

  it("returns string representation of single node", () => {
    const tree = new TaffyTree();
    const style = new Style();
    style.size = { width: 100, height: 50 };
    const node = tree.newLeaf(style);
    tree.computeLayout(node, { width: 100, height: 50 });

    const output = tree.printTree(node);

    expect(typeof output).toBe("string");
    expect(output.length).toBeGreaterThan(0);
    expect(output).toContain("└──"); // tree marker
    expect(output).toContain("x:");
    expect(output).toContain("y:");
    expect(output).toContain("w:");
    expect(output).toContain("h:");

    tree.free();
    style.free();
  });

  it("returns string representation of tree with children", () => {
    const tree = new TaffyTree();

    const rootStyle = new Style();
    rootStyle.display = Display.Flex;
    rootStyle.flexDirection = FlexDirection.Column;
    rootStyle.size = { width: 100, height: 100 };

    const root = tree.newLeaf(rootStyle);

    const childStyle = new Style();
    childStyle.size = { width: 50, height: 50 };

    const child1 = tree.newLeaf(childStyle);
    const child2 = tree.newLeaf(childStyle);

    tree.addChild(root, child1);
    tree.addChild(root, child2);

    tree.computeLayout(root, { width: 100, height: 100 });

    const output = tree.printTree(root);

    expect(typeof output).toBe("string");
    expect(output).toContain("└──"); // root marker
    expect(output).toContain("├──"); // child with sibling marker

    // Should contain 3 nodes (root + 2 children)
    const lines = output.split("\n").filter((line) => line.includes(" [x:"));
    expect(lines.length).toBe(3);

    tree.free();
    rootStyle.free();
    childStyle.free();
  });

  it("includes layout information in output", () => {
    const tree = new TaffyTree();
    const style = new Style();
    style.size = { width: 100, height: 50 };
    style.padding = { left: 5, right: 10, top: 3, bottom: 7 };
    style.border = { left: 1, right: 2, top: 1, bottom: 2 };
    const node = tree.newLeaf(style);
    tree.computeLayout(node, { width: 100, height: 50 });

    const output = tree.printTree(node);

    expect(output).toContain("x: 0");
    expect(output).toContain("y: 0");
    expect(output).toContain("w: 100");
    expect(output).toContain("h: 50");
    expect(output).toContain("content_w:");
    expect(output).toContain("content_h:");
    expect(output).toContain("border: l:1 r:2 t:1 b:2");
    expect(output).toContain("padding: l:5 r:10 t:3 b:7");

    tree.free();
    style.free();
  });

  it("shows correct node id in output", () => {
    const tree = new TaffyTree();
    const style = new Style();
    style.size = { width: 100, height: 50 };
    const node = tree.newLeaf(style);
    tree.computeLayout(node, { width: 100, height: 50 });

    const output = tree.printTree(node);

    // Should contain node id in parentheses
    expect(output).toMatch(/\(\d+\)/);

    tree.free();
    style.free();
  });

  it("handles deep tree structure", () => {
    const tree = new TaffyTree();

    const rootStyle = new Style();
    rootStyle.display = Display.Flex;
    rootStyle.size = { width: 100, height: 100 };

    const root = tree.newLeaf(rootStyle);

    // Create 3 levels of children
    const childStyle = new Style();
    childStyle.size = { width: 30, height: 30 };

    const level1 = tree.newLeaf(childStyle);
    tree.addChild(root, level1);

    const level2 = tree.newLeaf(childStyle);
    tree.addChild(level1, level2);

    const level3 = tree.newLeaf(childStyle);
    tree.addChild(level2, level3);

    tree.computeLayout(root, { width: 100, height: 100 });

    const output = tree.printTree(root);

    // Should have proper indentation for each level
    const lines = output.split("\n").filter((line) => line.trim().length > 0);
    expect(lines.length).toBeGreaterThanOrEqual(4); // at least 4 nodes

    tree.free();
    rootStyle.free();
    childStyle.free();
  });
});

describe("Content size extents", () => {
  beforeAll(setupTaffy);

  it.each([
    {
      name: "overflow after the scroll origin",
      root: { padding: { left: 10, right: 10, top: 10, bottom: 10 } },
      child: { width: 150, height: 80, flexShrink: 0 },
      expected: { width: 160, height: 90 },
    },
    {
      name: "overflow before the scroll origin",
      root: { position: Position.Relative },
      child: {
        position: Position.Absolute,
        left: -30,
        top: -20,
        width: 40,
        height: 25,
      },
      expected: { width: 10, height: 5 },
    },
    {
      name: "an empty node",
      root: {},
      child: undefined,
      expected: { width: 0, height: 0 },
    },
  ] satisfies {
    name: string;
    root: StylePropertyValues;
    child: StylePropertyValues | undefined;
    expected: { width: number; height: number };
  }[])(
    "preserves content-size accessors for $name",
    ({ root, child, expected }) => {
      const tree = new TaffyTree();
      const children = child ? [tree.newLeaf(new Style(child))] : [];
      const node = tree.newWithChildren(
        new Style({ width: 100, height: 50, ...root }),
        children,
      );
      tree.computeLayout(node, { width: 100, height: 50 });
      // Negative start-side overflow must not be added to the reachable extent.
      const layout = tree.getLayout(node);
      expect(layout.contentWidth).toBe(expected.width);
      expect(layout.contentHeight).toBe(expected.height);
      expect(layout.contentSize).toEqual(expected);
      expect(
        layout.get("contentWidth", "contentHeight", "contentSize"),
      ).toEqual([expected.width, expected.height, expected]);
    },
  );
});

describe("Containing blocks", () => {
  beforeAll(setupTaffy);

  const layoutAbsoluteIn = (parentPosition: Position) => {
    const tree = new TaffyTree();
    const absolute = tree.newLeaf(
      new Style({
        position: Position.Absolute,
        size: { width: 10, height: 10 },
        inset: { left: 0, top: 0, right: "auto", bottom: "auto" },
      }),
    );
    const parent = tree.newWithChildren(
      new Style({
        position: parentPosition,
        size: { width: 50, height: 50 },
        margin: { left: 20, top: 30, right: 0, bottom: 0 },
      }),
      [absolute],
    );
    const root = tree.newWithChildren(
      new Style({
        position: Position.Relative,
        size: { width: 100, height: 100 },
        border: { left: 5, top: 5, right: 5, bottom: 5 },
      }),
      [parent],
    );
    tree.computeLayout(root, { width: 100, height: 100 });
    const layout = tree.getLayout(absolute);
    const result = { x: layout.x, y: layout.y };
    tree.free();
    return result;
  };

  it("places absolute children of a positioned parent in that parent", () => {
    expect(layoutAbsoluteIn(Position.Relative)).toEqual({ x: 0, y: 0 });
    expect(layoutAbsoluteIn(Position.Sticky)).toEqual({ x: 0, y: 0 });
  });

  it("places absolute children of a static parent in the nearest positioned ancestor", () => {
    // Positioned in the root's padding box, reported relative to its border box
    expect(layoutAbsoluteIn(Position.Static)).toEqual({ x: 5, y: 5 });
  });

  it.each([
    {
      name: "absolute with no positioned ancestor",
      position: Position.Absolute,
      rootPosition: Position.Static,
      availableSpace: { width: 300, height: 200 },
      size: { width: 10, height: 10 },
      expected: { x: 270, y: 160, width: 10, height: 10 },
    },
    {
      name: "fixed inside a static root",
      position: Position.Fixed,
      rootPosition: Position.Static,
      availableSpace: { width: 300, height: 200 },
      size: { width: 10, height: 10 },
      expected: { x: 270, y: 160, width: 10, height: 10 },
    },
    {
      name: "fixed inside a positioned root",
      position: Position.Fixed,
      rootPosition: Position.Relative,
      availableSpace: { width: 300, height: 200 },
      size: { width: 10, height: 10 },
      expected: { x: 270, y: 160, width: 10, height: 10 },
    },
    {
      name: "percentage sizes use the initial containing block",
      position: Position.Absolute,
      rootPosition: Position.Static,
      availableSpace: { width: 300, height: 200 },
      size: { width: "50%", height: "50%" },
      expected: { x: 130, y: 70, width: 150, height: 100 },
    },
    {
      name: "indefinite space falls back to the root padding box",
      position: Position.Fixed,
      rootPosition: Position.Static,
      availableSpace: { width: "max-content", height: "max-content" },
      size: { width: 10, height: 10 },
      expected: { x: 85, y: 85, width: 10, height: 10 },
    },
    {
      name: "the fallback is applied per axis",
      position: Position.Absolute,
      rootPosition: Position.Static,
      availableSpace: { width: 300, height: "max-content" },
      size: { width: 10, height: 10 },
      expected: { x: 270, y: 85, width: 10, height: 10 },
    },
  ] as const)(
    "$name: reports initial-containing-block positions relative to the root",
    ({ position, rootPosition, availableSpace, size, expected }) => {
      const tree = new TaffyTree();
      const childStyle = new Style({ position, size, right: 0, bottom: 0 });
      const child = tree.newLeaf(childStyle);
      childStyle.free();
      const rootStyle = new Style({
        position: rootPosition,
        size: { width: 100, height: 100 },
        margin: { left: 20, top: 30, right: 0, bottom: 0 },
        border: { left: 5, top: 5, right: 5, bottom: 5 },
      });
      const root = tree.newWithChildren(rootStyle, [child]);
      rootStyle.free();
      tree.computeLayout(root, availableSpace);
      const rootLayout = tree.getLayout(root);
      const layout = tree.getLayout(child);
      try {
        expect(rootLayout.position).toEqual({ x: 20, y: 30 });
        expect({
          x: layout.x,
          y: layout.y,
          width: layout.width,
          height: layout.height,
        }).toEqual(expected);
      } finally {
        layout.free();
        rootLayout.free();
        tree.free();
      }
    },
  );

  it("ignores insets on static and sticky nodes", () => {
    for (const position of [Position.Static, Position.Sticky]) {
      const tree = new TaffyTree();
      const child = tree.newLeaf(
        new Style({
          position,
          size: { width: 10, height: 10 },
          inset: { left: 15, top: 15, right: "auto", bottom: "auto" },
        }),
      );
      const root = tree.newWithChildren(
        new Style({ size: { width: 100, height: 100 } }),
        [child],
      );
      tree.computeLayout(root, { width: 100, height: 100 });
      const layout = tree.getLayout(child);
      expect({ x: layout.x, y: layout.y }).toEqual({ x: 0, y: 0 });
      tree.free();
    }
  });
});
