# Local narration for the study lessons

The [Foundations lesson](../lessons/00-foundations/start-here.html) has 17
short clips for steps 12–16. **Narrate moves** starts off. Turning it on reads
the current move. Back, Next, and Replay play the selected move from the
beginning, and the lesson waits for the learner to advance. The browser loads
the bundled MP3s directly, so the model is needed only to make new clips.
The [voice audition](../lessons/00-foundations/voice-audition.html) plays
the same Foundations passage with four Kokoro voices and one Pocket TTS voice.

## Models reviewed

| Model | Why it fits |
| --- | --- |
| **Kokoro 82M v1.0 INT8** | The pilot uses the `af_heart` US English preset at 0.88 speed. On the Apple M2 with 8 GB of memory, CPU synthesis and MP3 encoding took 20.6 seconds for 17 clips. Peak resident memory was about 502 MiB. The model and voice bundle total about 121 MB. The model is Apache-2.0 and the ONNX wrapper is MIT. [Model and license](https://huggingface.co/hexgrad/Kokoro-82M) · [ONNX wrapper and model files](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) |
| **Pocket TTS** | The research reviewer ran the native arm64 CLI and the Alba voice on this Mac. It rendered 12.6 seconds of sample narration in about two seconds after startup. The code is MIT. The ungated weights and Alba recording are CC BY 4.0. [CPU runtime](https://github.com/kyutai-labs/pocket-tts) · [Ungated model](https://huggingface.co/kyutai/pocket-tts-without-voice-cloning) · [Voice attribution](https://huggingface.co/kyutai/tts-voices) |
| **Qwen3-TTS 1.7B CustomVoice** | The 6-bit MLX build is about 2.69 GB and supports directions for delivery and pacing. It is a candidate for an English voice comparison. Local memory and voice quality still need measurement on this Mac. [Upstream model](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice) · [MLX checkpoint](https://huggingface.co/mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-6bit) |
| **Rumik OSS 1** | The model card includes Hindi–English recordings for auditioning Hinglish. The weights are CC BY-NC 4.0 with additional acceptable-use terms. We reviewed the model card and kept the current pilot in English. [Model, demos, and terms](https://huggingface.co/rumik-ai/rumik-oss-1) |

Use the spoken forms in the [generation script](../lessons/00-foundations/generate-narration.py).
For example, the board displays `101`, while the narration says “one, then
zero, then one.” This preserves the visual notation and makes each digit
audible. Automated checks covered MP3 decoding and transcription of key
phrases. Voice preference and studio-quality delivery still need a listening
comparison.

## Render the clips on this Mac

The environment and weights are installed under
`~/.local/share/compiler-study-tts`. Run at the project root with FFmpeg on PATH.

```sh
tts_dir="$HOME/.local/share/compiler-study-tts"
"$tts_dir/venv/bin/python" lessons/00-foundations/generate-narration.py "$tts_dir"
```

Add `--scene repeat` to regenerate only the repeat-a-choice clips,
`--voice bf_emma` to choose Emma for the lesson, or `--audition` to render
the four matching Kokoro samples. To recreate
the environment, use Python 3.12 and `uv pip install kokoro-onnx==0.6.1
soundfile==0.14.0` in a virtual environment. Download
`kokoro-v1.0.int8.onnx` and `voices-v1.0.bin` from the
[ONNX model release](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0)
into the same model directory. Synthesis works from these local files.

## Render the Writing patterns video

[The video scene](../lessons/00-foundations/regex_film.py) renders the six
teaching sections as one film. It uses the same local Kokoro setup and bakes
the narration captions into the frame. Run it with the ManimGL environment
described in [the project guidance](../AGENTS.md#re-render-the-original-narrated-pilot):

```sh
mkdir -p /tmp/regex-film-render
CD_REGEX_TIMELINE=/tmp/regex-film-render/timeline.json PYTHONDONTWRITEBYTECODE=1 /tmp/cd-manim-env/bin/manimgl lessons/00-foundations/regex_film.py RegexFilm -w -q --hd --fps 30 --video_dir /tmp/regex-film-render --file_name writing-patterns
```

Set `CD_TTS_DIR` if the model and its virtual environment are installed in
a different directory. The timeline file records each chapter start and its
matching walkthrough step. Use those times for the MP4 chapter markers and the
[offline player index](../lessons/00-foundations/video/writing-patterns-chapters.js).
The browser asset uses H.264 and normalized AAC narration.

## DFA and NFA

The two tutor films are rendered from the [DFA scene](../lessons/01-automata/dfa_film.py)
and [NFA scene](../lessons/01-automata/nfa_film.py) with ManimGL and Heart.
The [walkthrough data](../lessons/01-automata/walkthrough-steps.js) is the
source for both the in-scene captions and optional move narration. Render
the move MP3s at the project root with Node and FFmpeg on PATH.

```sh
PYTHONDONTWRITEBYTECODE=1 ~/.local/share/compiler-study-tts/venv/bin/python lessons/01-automata/generate-move-audio.py
```

After changing a film, update its offline chapter index alongside the MP4.
After changing a move caption, regenerate the related narration before using
it in the lesson.
