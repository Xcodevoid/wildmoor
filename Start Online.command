#!/bin/zsh
cd -- "${0:A:h}" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null || ! command -v cloudflared >/dev/null; then
  echo 'The optional bridge needs Node.js and cloudflared. See README.md for download links.'
  read -k 1 '?Press a key to close.'
  exit 1
fi
node relay.cjs --open
if (( $? )); then
  read -k 1 '?Press a key to close.'
fi
