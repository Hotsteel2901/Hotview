#!/bin/sh
# Single source for the SemVer used by desktop, Android CI, and releases.
set -eu
root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
if [ -n "${HOTVIEW_VERSION:-}" ]; then
    printf '%s\n' "$HOTVIEW_VERSION"
else
    sed -n 's/^version *= *"\([^"]*\)".*/\1/p' "$root/crates/hotview-desktop/Cargo.toml" | head -n 1
fi
