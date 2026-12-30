# GridLanesDirection

Grid lanes direction enumeration

Controls which axis of a `Display.GridLanes` container has grid tracks. Items are
stacked along the other axis. The upstream name and values are tentative while the
CSS Grid Level 3 specification is still being written.

## Example

```typescript
import { Style, Display, GridLanesDirection } from "taffy-layout";

const style = new Style();
style.display = Display.GridLanes;
style.gridLanesDirection = GridLanesDirection.Column; // Column tracks, items stack vertically
style.gridLanesDirection = GridLanesDirection.Row; // Row tracks, items stack horizontally
```

## Enumeration Members

| Enumeration Member                              | Value | Description                                                                |
| ----------------------------------------------- | ----- | -------------------------------------------------------------------------- |
| <a id="enumeration-member-column"></a> `Column` | `2`   | Column tracks from `gridTemplateColumns`; items stack along the block axis |
| <a id="enumeration-member-normal"></a> `Normal` | `0`   | Row tracks if only `gridTemplateRows` is set, otherwise column tracks      |
| <a id="enumeration-member-row"></a> `Row`       | `1`   | Row tracks from `gridTemplateRows`; items stack along the inline axis      |
