"""Render the Foundations regex move clips with local Kokoro weights."""

import argparse
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from time import perf_counter

import onnxruntime
import soundfile
from kokoro_onnx import Kokoro


VOICES = {
    "af_heart": "en-us",
    "am_michael": "en-us",
    "bf_emma": "en-gb",
    "bm_george": "en-gb",
}
AUDITION = (
    "Zero repeats leaves the row empty. We call that empty string epsilon. "
    "Choose zero once, and now the row has one digit. "
    "Add the required one at the end. The whole row reads zero, then one."
)
NARRATION = {
    "choice": (
        "Zero or one. The bar means you choose one side.",
        "Choose the left side. Put zero in the row.",
        "Start a fresh row and choose one instead. Each choice gives one digit. The exam word for this choice is union.",
    ),
    "join": (
        "Zero goes first. Put it in the first place in the row.",
        "One goes next. Joining patterns in this order is called concatenation.",
    ),
    "star": (
        "The star allows zero or more copies of the letter ay. Zero copies leaves an empty row. We call that empty string epsilon.",
        "With one copy, put one letter ay in the row.",
        "Copy the letter ay again. Now the row has two copies.",
    ),
    "repeat": (
        "The parentheses group the choice, zero or one. The star repeats that whole choice. Zero repeats leaves the row empty. That's epsilon.",
        "Choose zero once. Now there is one real digit in the row.",
        "Choose again from the same group. This time, put one after the zero.",
        "You get both options on every repeat. You can choose one again.",
    ),
    "ending": (
        "Start with the repeated group. Its first choice puts one in the row. The last place is still waiting.",
        "Next, choose zero from the group. The row so far reads one, then zero.",
        "Add the required one at the end. The whole row reads one, then zero, then one. It matches.",
        "Try the row with one, then zero. Its last digit is zero. The last place requires one.",
        "Try zero repeats before the end. That part stays empty. The required final one still goes in. The string with only one matches.",
    ),
}


def encode(wav, clip, rate):
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(wav),
         "-af", "loudnorm=I=-19:TP=-2:LRA=7,adelay=60,apad=pad_dur=0.12",
         "-ar", str(rate), "-c:a", "libmp3lame", "-b:a", "64k", str(clip)],
        check=True,
    )


def render(kokoro, script, voice, wav, clip):
    start = perf_counter()
    samples, rate = kokoro.create(script, voice=voice, lang=VOICES[voice], speed=0.88)
    soundfile.write(wav, samples, rate)
    encode(wav, clip, rate)
    print(f"{clip.name}: {len(samples) / rate:.2f}s audio in {perf_counter() - start:.2f}s", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model_dir", type=Path)
    parser.add_argument("--output", type=Path, default=Path(__file__).with_name("audio"))
    parser.add_argument("--scene", choices=NARRATION, help="Render just this scene")
    parser.add_argument("--voice", choices=VOICES, default="af_heart", help="Voice for the lesson clips")
    parser.add_argument("--audition", action="store_true", help="Render the same sample with all four Kokoro voices")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)

    options = onnxruntime.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1
    session = onnxruntime.InferenceSession(
        str(args.model_dir / "kokoro-v1.0.int8.onnx"),
        sess_options=options,
        providers=["CPUExecutionProvider"],
    )
    kokoro = Kokoro.from_session(session, str(args.model_dir / "voices-v1.0.bin"))

    scenes = (args.scene,) if args.scene else NARRATION
    with TemporaryDirectory() as scratch:
        wav = Path(scratch) / "clip.wav"
        if args.audition:
            for voice in VOICES:
                render(kokoro, AUDITION, voice, wav, args.output / f"sample-{voice}.mp3")
            return

        for scene in scenes:
            for move, script in enumerate(NARRATION[scene], start=1):
                render(kokoro, script, args.voice, wav, args.output / f"{scene}-{move}.mp3")


if __name__ == "__main__":
    main()
