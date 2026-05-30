#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"

: "${RESOURCES_JSON:?Set RESOURCES_JSON to a governed resources JSON file}"
: "${CONTROLS_JSON:?Set CONTROLS_JSON to a governed controls JSON file}"
: "${POLICIES_JSON:?Set POLICIES_JSON to a governed policies JSON file}"
: "${DECISION_INPUT_JSON:?Set DECISION_INPUT_JSON to a governed policy evaluation JSON file}"

STATE_FILE="${STATE_FILE:-control-plane-output/wtc-control-plane.json}"
OUTPUT_DIR="${OUTPUT_DIR:-control-plane-output}"

mkdir -p "${OUTPUT_DIR}"

read_items() {
  node --input-type=module -e '
    import { readFile } from "node:fs/promises";
    const payload = JSON.parse(await readFile(process.argv[1], "utf8"));
    const items = Array.isArray(payload) ? payload : payload.items;
    if (!Array.isArray(items)) {
      throw new Error(`${process.argv[1]} must contain an array or an object with an items array`);
    }
    for (const item of items) {
      console.log(JSON.stringify(item));
    }
  ' "$1"
}

node "${ROOT_DIR}/bin/wtc-control-plane.js" init --file "${STATE_FILE}" >/dev/null

while IFS= read -r item; do
  node "${ROOT_DIR}/bin/wtc-control-plane.js" add-resource --file "${STATE_FILE}" --json "${item}" >/dev/null
done < <(read_items "${RESOURCES_JSON}")

while IFS= read -r item; do
  node "${ROOT_DIR}/bin/wtc-control-plane.js" add-control --file "${STATE_FILE}" --json "${item}" >/dev/null
done < <(read_items "${CONTROLS_JSON}")

while IFS= read -r item; do
  node "${ROOT_DIR}/bin/wtc-control-plane.js" add-policy --file "${STATE_FILE}" --json "${item}" >/dev/null
done < <(read_items "${POLICIES_JSON}")

decision_input="$(node --input-type=module -e '
  import { readFile } from "node:fs/promises";
  console.log(JSON.stringify(JSON.parse(await readFile(process.argv[1], "utf8"))));
' "${DECISION_INPUT_JSON}")"

node "${ROOT_DIR}/bin/wtc-control-plane.js" evaluate \
  --file "${STATE_FILE}" \
  --json "${decision_input}" \
  >"${OUTPUT_DIR}/policy-decision.json"

node "${ROOT_DIR}/bin/wtc-control-plane.js" snapshot \
  --file "${STATE_FILE}" \
  >"${OUTPUT_DIR}/control-plane-snapshot.json"

node "${ROOT_DIR}/bin/wtc-control-plane.js" list-audit-events \
  --file "${STATE_FILE}" \
  >"${OUTPUT_DIR}/audit-events.json"

printf 'Wrote:\n  %s\n  %s\n  %s\n  %s\n' \
  "${STATE_FILE}" \
  "${OUTPUT_DIR}/policy-decision.json" \
  "${OUTPUT_DIR}/control-plane-snapshot.json" \
  "${OUTPUT_DIR}/audit-events.json"
