#!/bin/sh
# macOS double-click entry; keep server output in the user's Terminal.
set -eu
SCRIPT_DIR=$(CDPATH= cd -P "$(dirname "$0")" && pwd)
exec /bin/sh "$SCRIPT_DIR/start.sh" "$@"
