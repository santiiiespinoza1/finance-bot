#!/bin/bash

ROOT="/home/santiago/finance-bot"

"$ROOT/whisper.cpp/build/bin/whisper-cli" \
  -m "$ROOT/models/ggml-tiny.bin" \
  -f "$ROOT/audios/audio.wav" \
  -l es -p 1 | grep -E '^\[.*\]' > "$ROOT/audios/salida.txt"