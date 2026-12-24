# DetailedGridLanesItemInfo

```ts
type DetailedGridLanesItemInfo = {
  end: number;
  start: number;
};
```

Lane placement of a grid lanes item along the axis that has tracks.

Line numbers are 1-indexed from the first generated line, including leading
implicit tracks.

## Properties

| Property                   | Type     | Description                      |
| -------------------------- | -------- | -------------------------------- |
| <a id="end"></a> `end`     | `number` | Ending line number (exclusive)   |
| <a id="start"></a> `start` | `number` | Starting line number (1-indexed) |
