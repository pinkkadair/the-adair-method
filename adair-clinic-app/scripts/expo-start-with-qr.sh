#!/usr/bin/env bash
# Expo only renders the QR code when stdout is a TTY. IDE-integrated terminals often
# are not TTYs, so `npm start` can show Metro without a QR. On macOS, `script` allocates
# a pseudo-TTY so the QR appears.
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ "$(uname -s)" == "Darwin" ]]; then
  exec script -q /dev/null env -u CI npx expo start "$@"
fi
echo >&2 "Note: If you do not see a QR code, run this from Terminal.app/iTerm or: script -q -c 'npx expo start' /dev/null"
exec env -u CI npx expo start "$@"
