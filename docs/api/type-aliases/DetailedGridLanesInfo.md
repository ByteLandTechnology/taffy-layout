# DetailedGridLanesInfo

```ts
type DetailedGridLanesInfo = {
  gridAxis: "horizontal" | "vertical";
  items: DetailedGridLanesItemInfo[];
  tracks: DetailedGridTracksInfo;
};
```

Detailed information about a grid lanes layout.

Returned by `detailedGridLanesInfo()`. A grid lanes container has tracks in only
one axis; the perpendicular stacking axis has no tracks or grid lines.

## Properties

| Property                         | Type                                                          | Description                                            |
| -------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------ |
| <a id="gridaxis"></a> `gridAxis` | `"horizontal"` \| `"vertical"`                                | The axis that has tracks                               |
| <a id="items"></a> `items`       | [`DetailedGridLanesItemInfo`](DetailedGridLanesItemInfo.md)[] | Lane placement of each in-flow item, in document order |
| <a id="tracks"></a> `tracks`     | [`DetailedGridTracksInfo`](DetailedGridTracksInfo.md)         | Information about the tracks along `gridAxis`          |
