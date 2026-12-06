"""Build the optional Heart narration directly from the walkthrough captions."""

import json
from pathlib import Path
import re
from runpy import run_path
from subprocess import run
from tempfile import TemporaryDirectory

import onnxruntime
from kokoro_onnx import Kokoro


def spoken(caption):
    numbers = ("zero", "one", "two", "three", "four")
    caption = caption.replace("<code>a*</code>", "ay star").replace("<code>a</code>", "ay")
    caption = re.sub(r"<[^>]+>", "", caption)
    caption = re.sub(r"\b([qr])([0-4])\b", lambda match: f"{match[1].upper()} {numbers[int(match[2])]}", caption)
    return (caption.replace("ε-closure", "epsilon closure").replace("ε", "epsilon")
            .replace("10", "one zero").replace("01", "zero one"))


def main():
    folder = Path(__file__).resolve().parent
    builder = run_path(str(folder.parent / "00-foundations" / "generate-narration.py"))
    steps_json = run([
        "node", "-e",
        "const w = { automataModels: {} }; "
        "require('vm').runInNewContext(require('fs').readFileSync(process.argv[1], 'utf8'), {window: w}); "
        "process.stdout.write(JSON.stringify(w.automataSteps));",
        str(folder / "walkthrough-steps.js"),
    ], capture_output=True, text=True, check=True).stdout
    steps = json.loads(steps_json)
    model = Path.home() / ".local/share/compiler-study-tts"
    options = onnxruntime.SessionOptions()
    options.intra_op_num_threads = 2
    options.inter_op_num_threads = 1
    session = onnxruntime.InferenceSession(
        str(model / "kokoro-v1.0.int8.onnx"), sess_options=options, providers=["CPUExecutionProvider"],
    )
    voice = Kokoro.from_session(session, str(model / "voices-v1.0.bin"))
    output = folder / "audio"
    output.mkdir(exist_ok=True)
    with TemporaryDirectory() as scratch:
        wav = Path(scratch) / "move.wav"
        for number, step in enumerate(steps, 1):
            for move, cue in enumerate(step["moves"], 1):
                builder["render"](voice, spoken(cue["say"]), "af_heart", wav, output / f"{number}-{move}.mp3")


if __name__ == "__main__":
    main()
