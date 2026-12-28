#!/bin/zsh
set -e
cd -- "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/homebrew2/bin:$PATH"
exec npm run studio -- "$@"
