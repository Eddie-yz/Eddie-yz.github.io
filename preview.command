#!/bin/sh
set -eu
cd "$(dirname "$0")"
if command -v quarto >/dev/null 2>&1; then
  exec quarto preview site
fi
for cli in ../../work/quarto-*/bin/quarto ../../work/bin/quarto; do
  if [ -x "$cli" ]; then exec "$cli" preview site; fi
done
echo "请先安装 Quarto CLI：https://quarto.org/docs/get-started/"
exit 1
