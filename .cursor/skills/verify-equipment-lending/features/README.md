# Equipment lending verification map

This directory is the maintained source for verifying the employee reservation UI in `app/index.html`. Read this index before driving the app, then use the matching feature file.

## Baseline preconditions

- Launch with `.cursor/skills/verify-equipment-lending/helpers/serve.sh` on a free `VERIFY_PORT` (default `8891`).
- Run `.cursor/skills/verify-equipment-lending/helpers/doctor.sh` and require PASS.
- Open `http://127.0.0.1:$VERIFY_PORT/index.html` in the Cursor browser MCP.
- Clear `localStorage["pstack.equipment.reservations.v1"]` on that origin, then reload.
- Never drive an instance that was not started by this verification run.

## Driving conventions

- Start every recipe from a cleared storage state unless the feature file seeds otherwise.
- Prefer ARIA names (`Tên nhân viên`, `Ngày mượn`, `Ngày trả`, `Đặt trước`) and `#` ids over coordinates.
- Capture proof under `.cursor/skills/verify-equipment-lending/artifacts/<feature-id>/`.
- Cleanup stops only the verification server PID. Keep artifacts.

## Proof and skip reporting

- Exercise the real form and `Đặt trước` button. Do not seed success cases only through internal JS helpers.
- Capture the action and the resulting state. Reload proofs need before-reload and after-reload evidence.
- Always dump `localStorage` for mutation journeys.
- Report unreachable paths with the unmet precondition. Do not claim a skipped entry point as verified.

## Features

- [Reserve equipment](./reserve.md) covers seeing free units and booking with name and dates.
- [Overlap after reload](./overlap-after-reload.md) covers conflict rejection that still holds after reopening the page.
- [Catalog availability](./catalog-availability.md) covers live free/busy counts for the seeded inventory.
