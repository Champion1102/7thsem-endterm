"""A short, narrated motion study for reading one DFA input digit."""

import json
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
import wave

import numpy as np
from manimlib import (
    Circle, CubicBezier, Dot, Line, MoveAlongPath, Polygon,
    RoundedRectangle, Scene, ShowCreation, Text, Transform, TransformFromCopy, VGroup, linear,
)


BG = "#101923"
PANEL = "#172633"
LINE = "#344c5c"
INK = "#edf5fa"
MUTED = "#9fb5c3"
TEAL = "#9ae7ce"
ACTIVE = "#184e46"
GOLD = "#ffd18e"

SPEECH = (
    "The next unread digit is one.",
    "Follow the one arrow from Q zero.",
    "Now we're at Q one. The zero is still waiting.",
)

SYNTHESIZE = """
import json, sys
from pathlib import Path
import onnxruntime
import soundfile
from kokoro_onnx import Kokoro

model, output = map(Path, sys.argv[1:])
options = onnxruntime.SessionOptions()
options.intra_op_num_threads = 2
session = onnxruntime.InferenceSession(
    str(model / "kokoro-v1.0.int8.onnx"), sess_options=options,
    providers=["CPUExecutionProvider"],
)
voice = Kokoro.from_session(session, str(model / "voices-v1.0.bin"))
for index, line in enumerate(json.load(sys.stdin)):
    samples, rate = voice.create(line, voice="af_heart", speed=0.91)
    soundfile.write(output / f"{index}.wav", samples, rate)
"""


def point(x, y):
    return np.array([x, y, 0.0])


def text(content, size, color=INK, *, bold=False, mono=False):
    return Text(content, font="Menlo" if mono else "Avenir Next", font_size=size,
                weight="BOLD" if bold else "NORMAL", fill_color=color)


def left(item, x, y):
    return item.move_to(point(x + item.get_width() / 2, y))


def card(width, height, x, y, *, fill=PANEL, border=LINE, radius=0.15):
    return RoundedRectangle(width=width, height=height, corner_radius=radius,
                            stroke_color=border, stroke_width=1.8,
                            fill_color=fill, fill_opacity=1).move_to(point(x, y))


def arrow_tip(end, tangent, color):
    unit = tangent / np.linalg.norm(tangent)
    normal = np.array([-unit[1], unit[0], 0.0])
    return Polygon(end, end - .19 * unit + .09 * normal, end - .19 * unit - .09 * normal,
                   stroke_width=0, fill_color=color, fill_opacity=1)


def digit(value, x, title, *, active=False):
    box = card(.88, .84, x, 1.75, fill="#473626" if active else BG,
               border=GOLD if active else LINE)
    number = text(value, 46, GOLD if active else INK, mono=True).move_to(point(x, 1.75))
    note = text(title, 19, MUTED).move_to(point(x, 1.10))
    return VGroup(box, number, note)


def state(value, x, *, active=False, accepting=False):
    body = Circle(radius=.64, stroke_color=TEAL if active else LINE, stroke_width=3,
                  fill_color=ACTIVE if active else PANEL, fill_opacity=1).move_to(point(x, -.44))
    name = text(value, 48, TEAL if active else INK, bold=True, mono=True).move_to(body)
    parts = VGroup(body, name)
    if accepting:
        parts.add(Circle(radius=.75, stroke_width=2, stroke_color=MUTED).move_to(body))
    return parts


class FirstDigit(Scene):
    default_camera_config = {"background_color": BG}

    def construct(self):
        model = Path.home() / ".local/share/compiler-study-tts"
        with TemporaryDirectory(prefix="dfa-motion-") as directory:
            self.voice = Path(directory)
            run([str(model / "venv/bin/python"), "-c", SYNTHESIZE, str(model), directory],
                input=json.dumps(SPEECH), text=True, check=True)
            self.teach_move()

    def speak(self, index, motion=None, *, hold=.32):
        file = self.voice / f"{index}.wav"
        with wave.open(str(file)) as clip:
            duration = clip.getnframes() / clip.getframerate()
        start = self.get_time()
        self.add_sound(str(file), time_offset=.12)
        if motion:
            motion()
        self.wait(max(.18, start + .12 + duration + hold - self.get_time()))

    def teach_move(self):
        points = VGroup(*[
            Dot(point(x / 3, y / 3), radius=.009, color=LINE)
            for x in range(-18, 19) for y in range(-6, 9)
        ])
        heading = left(text("Read one digit", 55, bold=True), -6.2, 3.05)
        rule = left(text("DFA · Strings ending in 1", 24, MUTED), -6.16, 2.52)
        count = text("0 / 2 read", 23, MUTED, mono=True).move_to(point(5.13, 1.72))
        first, waiting = digit("1", -.55, "Next", active=True), digit("0", .55, "Waiting")
        origin, target = state("q0", -3.0, active=True), state("q1", 3.0, accepting=True)
        origin_note = text("Current state", 22, TEAL, bold=True).move_to(point(-3.0, -1.50))
        target_note = text("Accepting state", 22, MUTED).move_to(point(3.0, -1.50))
        path = CubicBezier(point(-2.32, -.40), point(-.85, .68), point(.85, .68),
                           point(2.22, -.40), stroke_color=LINE, stroke_width=3.2)
        tip = arrow_tip(path.get_end(), point(1.37, -1.08), LINE)
        tag = text("1", 36, MUTED, mono=True).move_to(point(0, .71))
        caption = left(text("Look at the next unread digit.", 29), -5.83, -2.91)
        rail = Line(point(-4.90, -.44), point(-3.66, -.44), stroke_color=MUTED, stroke_width=2.3)
        start_mark = VGroup(rail, arrow_tip(rail.get_end(), point(1, 0), MUTED),
                           text("Start", 21, MUTED).move_to(point(-4.37, -.01)))
        self.add(card(12.45, 4.22, 0, .12, fill="#131f2a"), points, heading, rule,
                 card(11.83, .95, 0, -2.91, fill=PANEL), caption)
        self.add(left(text("INPUT", 22, MUTED, bold=True), -5.86, 1.72), count,
                 first, waiting, start_mark, origin, target, origin_note, target_note, path, tip, tag)
        self.speak(0)

        def travel():
            next_caption = left(text("Follow the arrow with the same label.", 29), -5.83, -2.91)
            bright_tag = text("1", 36, GOLD, mono=True).move_to(tag)
            self.play(Transform(caption, next_caption),
                      TransformFromCopy(first[1], bright_tag), run_time=.47)
            self.remove(tag)
            trace = path.copy().set_stroke(GOLD, width=5.2)
            glow = Dot(path.get_start(), radius=.17, color=GOLD).set_opacity(.20)
            marker = Dot(path.get_start(), radius=.075, color=GOLD)
            runner = VGroup(glow, marker)
            self.add(runner)
            self.play(ShowCreation(trace), MoveAlongPath(runner, path, rate_func=linear), run_time=1.0)
            self.remove(runner)
            self.add(arrow_tip(path.get_end(), point(1.37, -1.08), GOLD))
            self.play(Transform(origin, state("q0", -3.0)),
                      Transform(target, state("q1", 3.0, active=True, accepting=True)),
                      Transform(origin_note, text("Previous state", 22, MUTED).move_to(origin_note)),
                      Transform(target_note, text("Current state", 22, TEAL, bold=True).move_to(target_note)),
                      Transform(first, digit("1", -.55, "Read")),
                      Transform(waiting, digit("0", .55, "Next", active=True)),
                      Transform(count, text("1 / 2 read", 23, TEAL, mono=True).move_to(count)),
                      run_time=.33)
            strike = Line(point(-.76, 1.75), point(-.34, 1.75), stroke_color=TEAL, stroke_width=3)
            self.play(ShowCreation(strike), run_time=.20)

        self.speak(1, travel, hold=.15)
        final_caption = left(text("Now at q1. One digit remains before we decide.", 29), -5.83, -2.91)
        self.speak(2, lambda: self.play(Transform(caption, final_caption), run_time=.32), hold=1.12)
