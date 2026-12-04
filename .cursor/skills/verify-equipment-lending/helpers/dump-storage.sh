#!/usr/bin/env bash
set -euo pipefail

cat <<'EOF'
Dump localStorage from the verification browser tab with CDP Runtime.evaluate:

(() => {
  const key = "pstack.equipment.reservations.v1";
  const raw = localStorage.getItem(key);
  return { key, raw, parsed: raw ? JSON.parse(raw) : [] };
})()

Write the returned JSON to:
.cursor/skills/verify-equipment-lending/artifacts/<feature-id>/storage.json
EOF
