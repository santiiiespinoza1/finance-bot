#!/bin/bash

/home/santiago/finance-bot/whisper.cpp/build/bin/whisper-cli \
  -m /home/santiago/finance-bot/whisper.cpp/models/ggml-tiny.bin \
  -f /home/santiago/finance-bot/audios/audio.wav \
  -l es -p 1 | grep -E '^\[.*\]' > /home/santiago/finance-bot/audios/salida.txt
