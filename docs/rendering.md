# Reproducing the ManimGL films

Open the committed videos from `study.html` to review the current lessons.
The tools here are for creating or changing media. The reference setup is
Apple Silicon macOS with Python 3.12, FFmpeg, Pango, and the Avenir Next
and Menlo fonts used in the scene files.

## Set up ManimGL and Heart

From the repository root, with Homebrew and `uv` available:

```sh
brew install ffmpeg cairo pango pkgconf
uv venv --python 3.12 .venv
uv pip install --python .venv/bin/python 'av==19.0.2' \
  'manimgl @ git+https://github.com/3b1b/manim.git@fafa083a4fb274bba9cabde0b6e2f50ba6da0622'
.venv/bin/manimgl --version
```

The pinned revision reports ManimGL 1.7.2. Use its `manimlib` API. The
[Manim production notes](../research/manim.md) cover techniques and
differences from Community Edition. Rendering on another platform may
need font substitutions and a separate layout check.

```sh
export CD_TTS_DIR="$HOME/.local/share/compiler-study-tts"
mkdir -p "$CD_TTS_DIR"
uv venv --python 3.12 "$CD_TTS_DIR/venv"
uv pip install --python "$CD_TTS_DIR/venv/bin/python" \
  'kokoro-onnx==0.6.1' 'onnxruntime==1.32.0' 'soundfile==0.14.0'
kokoro_release=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
curl -fL "$kokoro_release/kokoro-v1.0.int8.onnx" -o "$CD_TTS_DIR/kokoro-v1.0.int8.onnx"
curl -fL "$kokoro_release/voices-v1.0.bin" -o "$CD_TTS_DIR/voices-v1.0.bin"
```

Keep the voice preset `af_heart`. The package setup and weights download
need network access. Rendering uses the local files after setup.
The [move narration notes](../research/local-narration.md) describe the
related MP3 generators and voice samples.

## Render from the scene source

This command writes a draft and chapter timeline without replacing the
checked-in film. Substitute the scene and timeline variable from the table
for other topics. Use `--hd` to render the final 1080p picture.

```sh
mkdir -p render-output/predictive
CD_PREDICTIVE_TIMELINE=render-output/predictive/timeline.json \
  .venv/bin/manimgl lessons/04-predictive/predictive_film.py PredictiveFilm \
  -w -q -m --fps 30 --video_dir render-output/predictive --file_name lesson-draft
```

| Film | Scene source | Class and frame rate | Timeline variable |
| --- | --- | --- | --- |
| Writing patterns | [Regex](../lessons/00-foundations/regex_film.py) | `RegexFilm` at 30 fps | `CD_REGEX_TIMELINE` |
| Automata first look | [Basics](../lessons/01-automata/basics_film.py) | `BasicsFilm` at 30 fps | `CD_BASICS_TIMELINE` |
| DFA | [DFA](../lessons/01-automata/dfa_film.py) | `DfaFilm` at 30 fps | `CD_DFA_TIMELINE` |
| NFA | [NFA](../lessons/01-automata/nfa_film.py) | `NfaFilm` at 30 fps | `CD_NFA_TIMELINE` |
| Lex/Flex | [Lexer](../lessons/02-lexer/film.py) | `LexerFilm` at 30 fps | `CD_LEXER_TIMELINE` |
| CFG and PDA | [CFG](../lessons/03-cfg/film.py) | `CfgFilm` at 24 fps | `CD_CFG_TIMELINE` |
| Predictive parsing | [Predictive](../lessons/04-predictive/predictive_film.py) | `PredictiveFilm` at 30 fps | `CD_PREDICTIVE_TIMELINE` |

## Check and package

1. Open the draft at laptop scale. Check the crucial move with sound off
   and with Heart. Keep the caption readable and the evidence visible before
   the result. Inspect the final hold at the end of the export.
2. Preserve playable H.264 video and AAC audio. Build embedded chapter
   metadata from the timeline. Use the same start times and walkthrough
   links in `video/*-chapters.js` for Foundations and Automata, or the
   `chapters` array in `lesson.js` for lessons using the shared player.
   The [Lex film source](../lessons/02-lexer/film.py) includes an FFmpeg
   example for chapter muxing, loudness normalization, and poster export.
3. Decode the publishable file end to end with `ffmpeg -v error -xerror -i
   PATH_TO_MP4 -f null -`. Use `ffprobe -show_chapters PATH_TO_MP4` to verify
   start times. Open the local lesson and exercise its playback and chapter
   controls. Commit the MP4, poster, and timing data together.
