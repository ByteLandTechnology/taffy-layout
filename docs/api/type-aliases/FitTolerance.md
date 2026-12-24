# FitTolerance

```ts
type FitTolerance = LengthPercentage | "infinite";
```

Tie threshold for grid lanes auto-placement.

A length in pixels, a percentage of the container's content box size in the axis
that has tracks, or `"infinite"` to place items strictly in order.

## Example

```typescript
import { Display, Style } from "taffy-layout";

const style = new Style({
  display: Display.GridLanes,
  fitTolerance: "infinite",
});
```
