#!/bin/sh
# Foreground local launcher. No credentials, database reset, or port cleanup.
set -eu

SCRIPT_DIR=$(CDPATH= cd -P "$(dirname "$0")" && pwd)
if [ -f "$SCRIPT_DIR/src/platform_server.py" ]; then
    SOURCE_ROOT=$SCRIPT_DIR
elif [ -f "$SCRIPT_DIR/source/src/platform_server.py" ]; then
    SOURCE_ROOT=$SCRIPT_DIR/source
else
    printf '%s\n' '未找到完整平台入口：请保留启动脚本与 src 或 source/src 的相对位置。' >&2
    exit 1
fi

if ! command -v python3 >/dev/null 2>&1; then
    printf '%s\n' '需要 Python 3.12+；未找到 python3。' >&2
    exit 1
fi
python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3, 12) else "需要 Python 3.12+")'

# The server prints the actual address only after successfully binding.
printf '%s\n' '云外呼平台 2.2.0 · 仅本地模拟 · Ctrl+C 停止。' '启动成功后会显示实际访问地址；新库初始口令仅在本终端首次显示。'
exec python3 "$SOURCE_ROOT/src/platform_server.py" "$@"
