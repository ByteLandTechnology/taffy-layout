//! # Layout Result Module
//!
//! This module provides the [`JsLayout`] struct, which represents the computed layout
//! for a node after calling `TaffyTree.computeLayout()`. All values are in pixels.
//!
//! ## Overview
//!
//! After computing the layout for a tree, you can retrieve the layout for each node
//! to get its final position, size, and spacing values. The `Layout` object is read-only
//! and contains all the information needed to render the node.
//!
//! @example
//! ```typescript
//! import { TaffyTree, Style } from "taffy-layout";
//!
//! // Compute layout first
//! const tree = new TaffyTree();
//! const rootNode = tree.newLeaf(new Style());
//! tree.computeLayout(rootNode, { width: 800, height: 600 });
//!
//! // Get layout for a specific node
//! const layout = tree.getLayout(rootNode);
//!
//! // Access layout properties
//! console.log(`Position: (${layout.x}, ${layout.y})`);
//! console.log(`Size: ${layout.width} x ${layout.height}`);
//! console.log(`Padding: top=${layout.paddingTop}, left=${layout.paddingLeft}`);
//!
//! tree.free();
//! ```
//!
//! ## Coordinate System
//!
//! - In-flow nodes have `x` and `y` relative to their parent's border box
//! - Absolute nodes use their nearest non-static ancestor's border box
//! - Fixed nodes and absolute nodes with no positioned ancestor use the initial
//!   containing block for layout, but report coordinates relative to the root's border box
//! - Positive `x` is to the right
//! - Positive `y` is downward
//! - Root coordinates are in the canvas coordinate system and account for its margins,
//!   direction and applicable insets; neither coordinate is necessarily zero

use crate::types::*;
use crate::utils::serialize;
use taffy;
use wasm_bindgen::prelude::*;

// =============================================================================
// Layout Result Struct
// =============================================================================

/// Computed layout result containing position, size, and spacing values for a node.
///
/// This class wraps the native [`taffy::Layout`] and provides read-only access
/// to all computed layout values. All dimensions are in pixels.
///
/// In-flow positions are relative to the parent's border box. Absolute positions
/// are relative to the nearest non-static ancestor's border box. Fixed positions
/// and absolute positions without a positioned ancestor are reported relative to
/// the root's border box, although their layout area is the initial containing block
/// defined by the available space. Root positions use canvas coordinates, including
/// margins and applicable insets. Add the corresponding ancestor's canvas position
/// when rendering; do not always add the direct parent's position.
///
/// @example
/// ```typescript
/// const tree = new TaffyTree();
/// const rootId = tree.newLeaf(new Style());
/// const node = rootId;
///
/// tree.computeLayout(rootId, { width: 800, height: 600 });
/// const layout = tree.getLayout(node);
///
/// console.log("Position:", layout.x, layout.y);
/// console.log("Size:", layout.width, layout.height);
/// console.log("Content:", layout.contentWidth, layout.contentHeight);
/// console.log("Padding:", layout.paddingTop, layout.paddingRight, layout.paddingBottom, layout.paddingLeft);
/// console.log("Border:", layout.borderTop, layout.borderRight, layout.borderBottom, layout.borderLeft);
/// console.log("Margin:", layout.marginTop, layout.marginRight, layout.marginBottom, layout.marginLeft);
/// console.log("Scrollbar:", layout.scrollbarWidth, layout.scrollbarHeight);
/// console.log("Order:", layout.order);
/// ```
#[wasm_bindgen(js_name = Layout)]
#[derive(Clone, Debug)]
pub struct JsLayout {
    /// The internal Taffy layout object (crate-visible for tree module)
    pub(crate) inner: taffy::Layout,
}

#[wasm_bindgen(js_class = "Layout")]
impl JsLayout {
    // =========================================================================
    // Rendering Order
    // =========================================================================

    /// Gets the rendering order of the node
    ///
    /// This value determines the z-order for overlapping elements.
    /// Lower values are rendered first (behind higher values).
    ///
    /// @returns - The rendering order as an unsigned 32-bit integer
    #[wasm_bindgen(getter)]
    pub fn order(&self) -> u32 {
        self.inner.order
    }

    // =========================================================================
    // Position
    // =========================================================================

    /// Gets the X coordinate of the node's top-left corner
    ///
    /// Relative to the parent's border box for in-flow nodes, or the nearest
    /// non-static ancestor's border box for absolute nodes. Fixed nodes and absolute
    /// nodes without a positioned ancestor report coordinates relative to the root's
    /// border box. The root itself uses canvas coordinates, accounting for direction,
    /// margins and applicable insets.
    ///
    /// @returns - The horizontal position in pixels
    #[wasm_bindgen(getter)]
    pub fn x(&self) -> f32 {
        self.inner.location.x
    }

    /// Gets the Y coordinate of the node's top-left corner
    ///
    /// Uses the same reference box as `x`: the parent for in-flow nodes, the nearest
    /// non-static ancestor for absolute nodes, or the root for fixed nodes and absolute
    /// nodes without a positioned ancestor. The root itself uses canvas coordinates,
    /// accounting for margins and applicable insets.
    ///
    /// @returns - The vertical position in pixels
    #[wasm_bindgen(getter)]
    pub fn y(&self) -> f32 {
        self.inner.location.y
    }

    // =========================================================================
    // Size
    // =========================================================================

    /// Gets the computed width of the node
    ///
    /// This is the final width after layout computation, including
    /// any constraints from min/max size or flex properties.
    ///
    /// @returns - The width in pixels
    #[wasm_bindgen(getter)]
    pub fn width(&self) -> f32 {
        self.inner.size.width
    }

    /// Gets the computed height of the node
    ///
    /// This is the final height after layout computation, including
    /// any constraints from min/max size or flex properties.
    ///
    /// @returns - The height in pixels
    #[wasm_bindgen(getter)]
    pub fn height(&self) -> f32 {
        self.inner.size.height
    }

    // =========================================================================
    // Content Size (for scrollable content)
    // =========================================================================

    /// Gets the horizontal content extent from the scroll origin
    ///
    /// Measures the reachable end of the content from the padding-box scroll
    /// origin: the left edge for LTR and the right edge for RTL. Content before
    /// that origin does not increase this extent, which may exceed `width`.
    ///
    /// @returns - The content width in pixels
    #[wasm_bindgen(getter, js_name = contentWidth)]
    pub fn content_width(&self) -> f32 {
        self.inner.scrollable_overflow_rect.right()
    }

    /// Gets the vertical content extent from the scroll origin
    ///
    /// Measures the reachable bottom edge from the padding-box top edge.
    /// Content above the scroll origin does not increase this extent,
    /// which may exceed `height`.
    ///
    /// @returns - The content height in pixels
    #[wasm_bindgen(getter, js_name = contentHeight)]
    pub fn content_height(&self) -> f32 {
        self.inner.scrollable_overflow_rect.bottom()
    }

    // =========================================================================
    // Scrollbar Size
    // =========================================================================

    /// Gets the width of the vertical scrollbar
    ///
    /// When overflow is set to scroll, this indicates the space
    /// reserved for the vertical scrollbar.
    ///
    /// @returns - The scrollbar width in pixels (0 if no scrollbar)
    #[wasm_bindgen(getter, js_name = scrollbarWidth)]
    pub fn scrollbar_width(&self) -> f32 {
        self.inner.scrollbar_size.width
    }

    /// Gets the height of the horizontal scrollbar
    ///
    /// When overflow is set to scroll, this indicates the space
    /// reserved for the horizontal scrollbar.
    ///
    /// @returns - The scrollbar height in pixels (0 if no scrollbar)
    #[wasm_bindgen(getter, js_name = scrollbarHeight)]
    pub fn scrollbar_height(&self) -> f32 {
        self.inner.scrollbar_size.height
    }

    // =========================================================================
    // Border Widths
    // =========================================================================

    /// Gets the left border width
    ///
    /// @returns - The computed left border width in pixels
    #[wasm_bindgen(getter, js_name = borderLeft)]
    pub fn border_left(&self) -> f32 {
        self.inner.border.left
    }

    /// Gets the right border width
    ///
    /// @returns - The computed right border width in pixels
    #[wasm_bindgen(getter, js_name = borderRight)]
    pub fn border_right(&self) -> f32 {
        self.inner.border.right
    }

    /// Gets the top border width
    ///
    /// @returns - The computed top border width in pixels
    #[wasm_bindgen(getter, js_name = borderTop)]
    pub fn border_top(&self) -> f32 {
        self.inner.border.top
    }

    /// Gets the bottom border width
    ///
    /// @returns - The computed bottom border width in pixels
    #[wasm_bindgen(getter, js_name = borderBottom)]
    pub fn border_bottom(&self) -> f32 {
        self.inner.border.bottom
    }

    // =========================================================================
    // Padding
    // =========================================================================

    /// Gets the left padding
    ///
    /// @returns - The computed left padding in pixels
    #[wasm_bindgen(getter, js_name = paddingLeft)]
    pub fn padding_left(&self) -> f32 {
        self.inner.padding.left
    }

    /// Gets the right padding
    ///
    /// @returns - The computed right padding in pixels
    #[wasm_bindgen(getter, js_name = paddingRight)]
    pub fn padding_right(&self) -> f32 {
        self.inner.padding.right
    }

    /// Gets the top padding
    ///
    /// @returns - The computed top padding in pixels
    #[wasm_bindgen(getter, js_name = paddingTop)]
    pub fn padding_top(&self) -> f32 {
        self.inner.padding.top
    }

    /// Gets the bottom padding
    ///
    /// @returns - The computed bottom padding in pixels
    #[wasm_bindgen(getter, js_name = paddingBottom)]
    pub fn padding_bottom(&self) -> f32 {
        self.inner.padding.bottom
    }

    // =========================================================================
    // Margins
    // =========================================================================

    /// Gets the left margin
    ///
    /// @returns - The computed left margin in pixels
    #[wasm_bindgen(getter, js_name = marginLeft)]
    pub fn margin_left(&self) -> f32 {
        self.inner.margin.left
    }

    /// Gets the right margin
    ///
    /// @returns - The computed right margin in pixels
    #[wasm_bindgen(getter, js_name = marginRight)]
    pub fn margin_right(&self) -> f32 {
        self.inner.margin.right
    }

    /// Gets the top margin
    ///
    /// @returns - The computed top margin in pixels
    #[wasm_bindgen(getter, js_name = marginTop)]
    pub fn margin_top(&self) -> f32 {
        self.inner.margin.top
    }

    /// Gets the bottom margin
    ///
    /// @returns - The computed bottom margin in pixels
    #[wasm_bindgen(getter, js_name = marginBottom)]
    pub fn margin_bottom(&self) -> f32 {
        self.inner.margin.bottom
    }

    // =========================================================================
    // Compound Getters
    // =========================================================================

    /// Gets the position as a Point with x and y coordinates
    ///
    /// Uses the same coordinate system as the `x` and `y` getters. For out-of-flow
    /// nodes, the reference box may be an ancestor other than the direct parent.
    ///
    /// @returns - A Point with x and y coordinates in pixels
    ///
    /// @example
    /// ```typescript
    /// import { TaffyTree, Style } from "taffy-layout";
    ///
    /// const tree = new TaffyTree();
    /// const root = tree.newLeaf(new Style());
    /// tree.computeLayout(root, { width: 100, height: 100 });
    /// const layout = tree.getLayout(root);
    /// const pos = layout.position;
    /// console.log(`Position: (${pos.x}, ${pos.y})`);
    /// tree.free();
    /// ```
    #[wasm_bindgen(getter)]
    pub fn position(&self) -> JsValue {
        let p: PointDto<f32> = PointDto {
            x: self.inner.location.x,
            y: self.inner.location.y,
        };
        serialize(&p).unchecked_into()
    }

    /// Gets the size as a Size with width and height
    ///
    /// @returns - A Size with width and height in pixels
    ///
    /// @example
    /// ```typescript
    /// import { TaffyTree, Style } from "taffy-layout";
    ///
    /// const tree = new TaffyTree();
    /// const root = tree.newLeaf(new Style());
    /// tree.computeLayout(root, { width: 100, height: 100 });
    /// const layout = tree.getLayout(root);
    /// const size = layout.size;
    /// console.log(`Size: ${size.width} x ${size.height}`);
    /// tree.free();
    /// ```
    #[wasm_bindgen(getter)]
    pub fn size(&self) -> JsValue {
        let s: SizeDto<f32> = SizeDto {
            width: self.inner.size.width,
            height: self.inner.size.height,
        };
        serialize(&s).unchecked_into()
    }

    /// Gets the reachable content extents as `{ width, height }`
    ///
    /// Extents are measured from the padding-box scroll origin: top-left for LTR
    /// and top-right for RTL. They may exceed the node's width and height.
    ///
    /// @returns - A Size containing `contentWidth` and `contentHeight` in pixels,
    /// measured from the scroll origin and excluding overflow before that origin
    ///
    /// @example
    /// ```typescript
    /// import { TaffyTree, Style } from "taffy-layout";
    ///
    /// const tree = new TaffyTree();
    /// const root = tree.newLeaf(new Style());
    /// tree.computeLayout(root, { width: 100, height: 100 });
    /// const layout = tree.getLayout(root);
    /// const contentSize = layout.contentSize;
    /// console.log(`Content: ${contentSize.width} x ${contentSize.height}`);
    /// tree.free();
    /// ```
    #[wasm_bindgen(getter, js_name = contentSize)]
    pub fn content_size(&self) -> JsValue {
        let s: SizeDto<f32> = SizeDto {
            width: self.content_width(),
            height: self.content_height(),
        };
        serialize(&s).unchecked_into()
    }

    /// Gets the scrollbar size as a Size with scrollbarWidth and scrollbarHeight
    ///
    /// When overflow is set to scroll, this indicates the space reserved for scrollbars.
    ///
    /// @returns - A Size with scrollbarWidth and scrollbarHeight in pixels
    ///
    /// @example
    /// ```typescript
    /// import { TaffyTree, Style } from "taffy-layout";
    ///
    /// const tree = new TaffyTree();
    /// const root = tree.newLeaf(new Style());
    /// tree.computeLayout(root, { width: 100, height: 100 });
    /// const layout = tree.getLayout(root);
    /// const scrollbarSize = layout.scrollbarSize;
    /// console.log(`Scrollbar: ${scrollbarSize.width} x ${scrollbarSize.height}`);
    /// tree.free();
    /// ```
    #[wasm_bindgen(getter, js_name = scrollbarSize)]
    pub fn scrollbar_size(&self) -> JsValue {
        let s: SizeDto<f32> = SizeDto {
            width: self.inner.scrollbar_size.width,
            height: self.inner.scrollbar_size.height,
        };
        serialize(&s).unchecked_into()
    }

    /// Gets the border as a Rect with left, right, top, bottom border widths
    ///
    /// @returns - A Rect with border widths in pixels
    ///
    /// @example
    /// ```typescript
    /// import { TaffyTree, Style } from "taffy-layout";
    ///
    /// const tree = new TaffyTree();
    /// const root = tree.newLeaf(new Style());
    /// tree.computeLayout(root, { width: 100, height: 100 });
    /// const layout = tree.getLayout(root);
    /// const border = layout.border;
    /// console.log(`Border: ${border.left} ${border.right} ${border.top} ${border.bottom}`);
    /// tree.free();
    /// ```
    #[wasm_bindgen(getter)]
    pub fn border(&self) -> JsValue {
        let r: RectDto<f32> = RectDto {
            left: self.inner.border.left,
            right: self.inner.border.right,
            top: self.inner.border.top,
            bottom: self.inner.border.bottom,
        };
        serialize(&r).unchecked_into()
    }

    /// Gets the padding as a Rect with left, right, top, bottom padding
    ///
    /// @returns - A Rect with padding values in pixels
    ///
    /// @example
    /// ```typescript
    /// import { TaffyTree, Style } from "taffy-layout";
    ///
    /// const tree = new TaffyTree();
    /// const root = tree.newLeaf(new Style());
    /// tree.computeLayout(root, { width: 100, height: 100 });
    /// const layout = tree.getLayout(root);
    /// const padding = layout.padding;
    /// console.log(`Padding: ${padding.left} ${padding.right} ${padding.top} ${padding.bottom}`);
    /// tree.free();
    /// ```
    #[wasm_bindgen(getter)]
    pub fn padding(&self) -> JsValue {
        let r: RectDto<f32> = RectDto {
            left: self.inner.padding.left,
            right: self.inner.padding.right,
            top: self.inner.padding.top,
            bottom: self.inner.padding.bottom,
        };
        serialize(&r).unchecked_into()
    }

    /// Gets the margin as a Rect with left, right, top, bottom margins
    ///
    /// @returns - A Rect with margin values in pixels
    ///
    /// @example
    /// ```typescript
    /// import { TaffyTree, Style } from "taffy-layout";
    ///
    /// const tree = new TaffyTree();
    /// const root = tree.newLeaf(new Style());
    /// tree.computeLayout(root, { width: 100, height: 100 });
    /// const layout = tree.getLayout(root);
    /// const margin = layout.margin;
    /// console.log(`Margin: ${margin.left} ${margin.right} ${margin.top} ${margin.bottom}`);
    /// tree.free();
    /// ```
    #[wasm_bindgen(getter)]
    pub fn margin(&self) -> JsValue {
        let r: RectDto<f32> = RectDto {
            left: self.inner.margin.left,
            right: self.inner.margin.right,
            top: self.inner.margin.top,
            bottom: self.inner.margin.bottom,
        };
        serialize(&r).unchecked_into()
    }

    // =========================================================================
    // Batch Property Reading
    // =========================================================================

    /// Reads multiple layout properties in a single WASM call.
    ///
    /// Supports both compound properties and individual flat properties.
    ///
    /// @throws Error if any property key is unknown.
    ///
    /// @param keys - Property keys to read
    /// @returns - Single value if one key, array of values if multiple keys
    ///
    /// @example
    /// ```typescript
    /// import { TaffyTree, Style } from "taffy-layout";
    ///
    /// const tree = new TaffyTree();
    /// const root = tree.newLeaf(new Style());
    /// tree.computeLayout(root, { width: 800, height: 600 });
    /// const layout = tree.getLayout(root);
    ///
    /// // Read single property
    /// const width = layout.get("width");
    ///
    /// // Read compound property
    /// const pos = layout.get("position");
    ///
    /// // Read multiple properties with destructuring
    /// const [position, size] = layout.get("position", "size");
    ///
    /// tree.free();
    /// ```
    #[wasm_bindgen(variadic, skip_typescript)]
    pub fn get(&self, keys: Vec<String>) -> Result<JsValue, JsValue> {
        if keys.is_empty() {
            return Ok(JsValue::UNDEFINED);
        }

        let results: Vec<JsValue> = keys
            .iter()
            .map(|key| self.get_property(key))
            .collect::<Result<Vec<JsValue>, JsValue>>()?;

        if results.len() == 1 {
            Ok(results.into_iter().next().unwrap())
        } else {
            Ok(js_sys::Array::from_iter(results).into())
        }
    }

    /// Internal helper to get a property value by its key
    ///
    /// @throws Error if the key is unknown.
    fn get_property(&self, path: &str) -> Result<JsValue, JsValue> {
        let value = match path {
            // Rendering order
            "order" => JsValue::from(self.inner.order),

            // Position
            "position" => {
                let p: PointDto<f32> = PointDto {
                    x: self.inner.location.x,
                    y: self.inner.location.y,
                };
                serialize(&p)
            }
            "x" => JsValue::from(self.inner.location.x),
            "y" => JsValue::from(self.inner.location.y),

            // Size
            "size" => {
                let s: SizeDto<f32> = SizeDto {
                    width: self.inner.size.width,
                    height: self.inner.size.height,
                };
                serialize(&s)
            }
            "width" => JsValue::from(self.inner.size.width),
            "height" => JsValue::from(self.inner.size.height),

            // Content size
            "contentSize" => self.content_size(),
            "contentWidth" => JsValue::from(self.content_width()),
            "contentHeight" => JsValue::from(self.content_height()),

            // Scrollbar size
            "scrollbarSize" => {
                let s: SizeDto<f32> = SizeDto {
                    width: self.inner.scrollbar_size.width,
                    height: self.inner.scrollbar_size.height,
                };
                serialize(&s)
            }
            "scrollbarWidth" => JsValue::from(self.inner.scrollbar_size.width),
            "scrollbarHeight" => JsValue::from(self.inner.scrollbar_size.height),

            // Border
            "border" => {
                let r: RectDto<f32> = RectDto {
                    left: self.inner.border.left,
                    right: self.inner.border.right,
                    top: self.inner.border.top,
                    bottom: self.inner.border.bottom,
                };
                serialize(&r)
            }
            "borderLeft" => JsValue::from(self.inner.border.left),
            "borderRight" => JsValue::from(self.inner.border.right),
            "borderTop" => JsValue::from(self.inner.border.top),
            "borderBottom" => JsValue::from(self.inner.border.bottom),

            // Padding
            "padding" => {
                let r: RectDto<f32> = RectDto {
                    left: self.inner.padding.left,
                    right: self.inner.padding.right,
                    top: self.inner.padding.top,
                    bottom: self.inner.padding.bottom,
                };
                serialize(&r)
            }
            "paddingLeft" => JsValue::from(self.inner.padding.left),
            "paddingRight" => JsValue::from(self.inner.padding.right),
            "paddingTop" => JsValue::from(self.inner.padding.top),
            "paddingBottom" => JsValue::from(self.inner.padding.bottom),

            // Margin
            "margin" => {
                let r: RectDto<f32> = RectDto {
                    left: self.inner.margin.left,
                    right: self.inner.margin.right,
                    top: self.inner.margin.top,
                    bottom: self.inner.margin.bottom,
                };
                serialize(&r)
            }
            "marginLeft" => JsValue::from(self.inner.margin.left),
            "marginRight" => JsValue::from(self.inner.margin.right),
            "marginTop" => JsValue::from(self.inner.margin.top),
            "marginBottom" => JsValue::from(self.inner.margin.bottom),

            // Unknown property path
            _ => {
                return Err(js_sys::Error::new(&format!("Unknown property path: {}", path)).into());
            }
        };

        Ok(value)
    }
}

// =============================================================================
// Conversion Implementations
// =============================================================================

impl From<&taffy::Layout> for JsLayout {
    fn from(layout: &taffy::Layout) -> Self {
        JsLayout { inner: *layout }
    }
}

impl From<taffy::Layout> for JsLayout {
    fn from(layout: taffy::Layout) -> Self {
        JsLayout { inner: layout }
    }
}
