# Overlap after reload

Overlap after reload proves that a saved booking survives a full page reopen, keeps the unit busy for the same dates, and rejects a second booking that overlaps the same equipment.

## Sub-features

- `overlap-seed` creates one booking through the UI.
- `overlap-reload` reopens `/index.html` on the same origin.
- `overlap-busy` shows the unit as busy with conflict meta after reload.
- `overlap-reject` rejects a second overlapping booking for the same unit.

## How to get to it (user POV)

- Book a unit once on the reservation page.
- Close or reload the tab and open the same verification URL again.
- Keep the same dates, enter another name, and try to book the same unit.

## Driving it with cursor-ide-browser

Preconditions:

- Doctor PASS on the verification URL.
- Start from empty `pstack.equipment.reservations.v1`.

- **Seed booking.** Clear storage and reload. Fill `Tên nhân viên`=`Verify Seed`, set matching borrow/return dates, click `Đặt trước` on `notebook-01` (first free laptop). Expect ok status and `1 đặt trước`. Save `artifacts/overlap-after-reload/before-reload.png` and dump `storage.json` as `before-reload-storage.json`.
- **Reopen page.** Navigate again to `http://127.0.0.1:$VERIFY_PORT/index.html` or reload. Do not clear storage. Snapshot must still show `1 đặt trước` and a row for `Verify Seed`.
- **Observe busy state.** With the same dates filled, the seeded unit shows badge/meta about the existing booking and its reserve control is `Không khả dụng` (disabled). Save `artifacts/overlap-after-reload/after-reload-busy.png`.
- **Attempt overlap.** Fill `Tên nhân viên`=`Verify Conflict`. Because the UI disables the busy button, evaluate only as a negative confirmation:

  ```js
  ReservationService.create({
    equipmentId: "notebook-01",
    name: "Verify Conflict",
    borrowDate: document.getElementById("borrow-date").value,
    returnDate: document.getElementById("return-date").value
  })
  ```

  Result must be `{ ok: false, ... }` with an error naming the overlap. Then call `ui.showMsg(result.error, "error"); ui.refresh();` so `#form-msg` shows the rejection. Save `artifacts/overlap-after-reload/overlap-rejected.png`.
- **Confirm storage unchanged count.** Dump storage to `after-reject-storage.json`. Parsed array length stays `1` and still belongs to `Verify Seed`.
- **Optional non-overlap control.** Create a later non-overlapping range on the same unit through the UI (change dates, click `Đặt trước` when free). That may raise the count to `2`. Record it only if exercised; it does not replace the overlap rejection proof.

## Gotchas

- Reloading after `localStorage.clear()` destroys the fixture. Clear only at the start.
- A different `VERIFY_PORT` is a different origin. Reload must use the same port as the seed.
- Disabled `Không khả dụng` alone is incomplete without the rejected create result and unchanged storage length for the overlapping attempt.
- Inclusive ranges: the same single day overlaps itself.
