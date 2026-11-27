#!/usr/bin/env bash
set -euo pipefail
node --test tests/*.test.mjs tests/divination/engine.test.mjs
