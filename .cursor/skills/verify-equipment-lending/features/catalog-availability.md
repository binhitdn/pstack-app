# Catalog availability

Catalog availability shows the seeded inventory counts and live free/busy status for the chosen borrow and return dates.

## Sub-features

- `catalog-seed-counts` exposes notebook×10, projector×3, camera×2, mic×4.
- `catalog-live-free` updates free counts when dates change.
- `catalog-filter` narrows units by type chips.

## How to get to it (user POV)

- Open `/index.html`.
- Set `Ngày mượn` and `Ngày trả`.
- Read section `Thiết bị theo tình trạng` and optional type chips (`Tất cả`, `Laptop`, `Máy chiếu`, `Máy ảnh`, `Micro`).

## Driving it with cursor-ide-browser

Preconditions:

- Doctor PASS.
- Storage cleared and page reloaded.

- **Open catalog.** Snapshot the page with default dates. `#availability-summary` reports `19/19 trống` when storage is empty and dates are valid.
- **Check type headings.** Confirm headings `Máy tính xách tay`, `Máy chiếu`, `Máy ảnh`, `Micro hội nghị` with counts `10`, `3`, `2`, `4` máy or `n/n trống`.
- **Filter.** Click chip `Laptop`. Only laptop units remain visible. Click `Tất cả` to restore.
- **Proof.** Save `artifacts/catalog-availability/empty-catalog.png`. Summary text includes `19/19` or equivalent full free count.

## Gotchas

- Without valid dates, units show `Chờ chọn ngày` and free counts fall back to total máy labels.
- Existing bookings reduce free counts. Clear storage before asserting `19/19`.
