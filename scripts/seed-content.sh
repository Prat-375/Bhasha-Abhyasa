#!/usr/bin/env bash
# Load the lesson content from backend/seed/*.json into a MongoDB database.
# Usage: SEED_URI='mongodb+srv://USER:PASS@HOST/DB_NAME' ./scripts/seed-content.sh
set -euo pipefail

: "${SEED_URI:?Set SEED_URI to the target database (including the database name).}"
SEED_DIR="$(cd "$(dirname "$0")/../backend/seed" && pwd)"
NETWORK="${SEED_NETWORK:-bridge}"

echo "Target: $(printf '%s' "$SEED_URI" | sed 's#://[^@]*@#://USER:***@#')"
read -rp "Type 'seed' to continue: " answer
[ "$answer" = "seed" ] || { echo "Aborted."; exit 1; }

for file in "$SEED_DIR"/*.json; do
  collection="$(basename "$file" .json)"
    docker run --rm --network "$NETWORK" -e SEED_URI -v "$SEED_DIR:/seed:ro" mongo:8 \
    	sh -c 'mongoimport --uri "$SEED_URI" --collection "$1" --file "/seed/$1.json" --jsonArray --mode=upsert --quiet' _ "$collection"
  echo "seeded $collection"
done
