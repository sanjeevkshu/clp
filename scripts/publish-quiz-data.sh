#!/usr/bin/env bash
set -euo pipefail
if [[ $# -ne 2 ]]; then echo "Usage: publish-quiz-data.sh <source-root> <site-output-root>" >&2; exit 2; fi
source_root="$1"; site_root="$2"
source_data="$source_root/_data/quizzes"; published_data="$site_root/assets/data/quiz"
python3 "$source_root/scripts/validate-quiz-data.py" --source-dir "$source_data"
mkdir -p "$published_data"
cp "$source_data"/*.json "$published_data/"
python3 "$source_root/scripts/validate-quiz-data.py" --source-dir "$source_data" --published-dir "$published_data"
