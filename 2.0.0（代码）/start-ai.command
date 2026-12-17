#!/bin/sh
# Open the normal shell with a dedicated, persistent simulation database.
set -eu
SCRIPT_DIR=$(CDPATH= cd -P "$(dirname "$0")" && pwd)
if [ -f "$SCRIPT_DIR/src/platform_server.py" ]; then
    RUNTIME=$SCRIPT_DIR/runtime
else
    RUNTIME=$SCRIPT_DIR/source/runtime
fi
exec "$SCRIPT_DIR/start.command" --demo-ai --resume-demo-ai --port 0 --db "$RUNTIME/ai-simulation.sqlite3" "$@"
