"""Render the ends-in-1 DFA lesson with ManimGL and local Kokoro Heart.

Set CD_DFA_TIMELINE to a JSON output path for chapter and cue timings.
"""

import json
import os
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from textwrap import fill
import wave

import numpy as np
from manimlib import (
    Circle, CubicBezier, Dot, FadeIn, FadeOut, Line, MoveAlongPath, Polygon,
    RoundedRectangle, Scene, ShowCreation, Text, VGroup, linear,
)


BG = "#0F1C29"
CANVAS = "#112131"
PANEL = "#162B3C"
BORDER = "#355069"
EDGE = "#90A9C0"
INK = "#F3F7FC"
MUTED = "#B2C6D8"
TEAL = "#A5F0D6"
ACTIVE = "#214C48"
GOLD = "#FFD199"
RED = "#FFB6B9"
STATE_X = (-4.12, -0.54)
STATE_Y = -0.23
EDGES = {
    (0, "0"): ((-4.56, 0.09), (-6.00, 0.88), (-6.00, -1.26), (-4.56, -0.55), (-5.95, -0.23)),
    (0, "1"): ((-3.65, 0.04), (-2.89, 0.70), (-1.80, 0.70), (-1.09, 0.08), (-2.34, 0.71)),
    (1, "0"): ((-1.09, -0.54), (-1.80, -1.16), (-2.89, -1.16), (-3.65, -0.50), (-2.34, -1.18)),
    (1, "1"): ((0.00, 0.08), (1.52, 0.91), (1.52, -1.29), (0.00, -0.54), (1.41, -0.23)),
}
CHAPTERS = (
    ("Which digit decides?", 1),
    ("Build the two states", 1),
    ("Draw the digit arrows", 2),
    ("Trace 10", 2),
    ("Predict what 011 does", 3),
    ("Try the empty string", 3),
    ("Check the DFA rule", 3),
)
SPEECH = {
    "rows": "Here are two rows of digits. We call each row a string. This time our strings are binary, which means they use only zero and one.",
    "last_digit": "We want to keep the strings that end in one. Look at the last digit of each row. The earlier digits can be anything.",
    "stream": "Let's build a machine that reads left to right, one digit at a time. Imagine the digits come through a slot. Once a digit passes, you can't look back at it.",
    "question": "What do we need to remember? Just this question. Is the most recent digit a one? Every new digit gives us a fresh answer.",
    "no_memory": "If the newest digit is zero, the answer is no. Before any digits arrive, the answer is also no. We can use the same circle for both situations.",
    "yes_memory": "If the newest digit is one, the answer is yes. Draw a second circle for that answer. Each circle is called a state. A state tells us what the machine remembers right now.",
    "start": "I'll name the two states Q zero and Q one. Before reading anything, begin at Q zero. We draw an arrow from outside the diagram to show where to start.",
    "one_state": "The outside arrow is our starting instruction. It reads no digit. The filled circle shows the current state, the one place we're in right now.",
    "zero_arrows": "Suppose the next digit is zero. The newest digit is now zero, so we need the no circle. Draw a zero arrow from each state into Q zero.",
    "one_arrows": "If the next digit is one, the newest digit is now one. Draw a one arrow from each state into Q one. The label tells us which digit uses that arrow.",
    "transition": "Each labeled move is called a transition. Start by looking at the circle you're in. Read the next digit and follow the arrow with that label out of your circle.",
    "double_ring": "At the end, the yes circle should pass the check. Give Q one a double ring. A double ring marks an accepting state, where a finished string passes.",
    "trace_start": "Let's trace one zero. A trace is a record of the moves. Begin at Q zero with both digits still waiting.",
    "trace_one": "The first digit is one. Find the one arrow out of Q zero. Take it to Q one and cross off that digit. The zero is still waiting.",
    "wait_for_end": "We're at the double ring now. Should we stop? Keep reading. We use the double ring to decide only after the last digit has been read.",
    "trace_zero": "The next digit is zero. Follow the zero arrow out of Q one. That puts us back at Q zero. Now both digits have been read.",
    "reject": "Check the circle where we finished. Q zero has a single ring, so the string fails the check. We say the machine rejects one zero.",
    "predict": "Your turn. Start at Q zero and trace zero one one. Write one move for each digit. Which circle do you finish in, and what tells you whether to accept?",
    "loop_zero": "Look at the first zero. Its arrow from Q zero comes back to Q zero. An arrow back to its own circle is a loop. We still cross off that zero.",
    "accept_one": "Now read the middle one. From Q zero, the one arrow takes you to Q one. You have one digit left.",
    "loop_one": "Read the last one from Q one. Its loop uses up that digit and leaves you in Q one.",
    "accept": "The whole string is read. You're at the double ring, so the machine accepts zero one one. We took three moves, even though two moves stayed in place.",
    "epsilon": "What if the input has no digits at all? That's the empty string, written epsilon. The digit zero fills one place. Epsilon has zero places.",
    "empty_result": "Begin at Q zero as usual. There are no digits waiting, so take no labeled arrows. We finish where we started. Q zero has a single ring, so this machine rejects epsilon.",
    "exact": "To check the diagram, pick one state and one possible next digit. You should find exactly one matching arrow leaving that state. A missing arrow or two with the same label would break this rule.",
    "audit": "Check Q zero. There is one arrow for zero and one for one. Check Q one the same way. Each time the current state and digit tell you exactly where to go.",
    "name": "That's what deterministic means. Finite means the machine has a fixed, limited number of states. Together we call this a deterministic finite automaton, or D F A.",
    "recap": "On paper, write the start state first. Show a move for every digit, even for a loop. When the input is finished, check whether your last state has a double ring.",
}

SYNTHESIZE = """
import json, sys
from pathlib import Path
import onnxruntime
import soundfile
from kokoro_onnx import Kokoro

model, out = map(Path, sys.argv[1:])
options = onnxruntime.SessionOptions()
options.intra_op_num_threads = 2
options.inter_op_num_threads = 1
session = onnxruntime.InferenceSession(
    str(model / "kokoro-v1.0.int8.onnx"), sess_options=options,
    providers=["CPUExecutionProvider"],
)
voice = Kokoro.from_session(session, str(model / "voices-v1.0.bin"))
for key, wording in json.load(sys.stdin).items():
    samples, rate = voice.create(
        wording, voice="af_heart", speed=0.91, sentence_pause=0.34, clause_pause=0.12,
    )
    soundfile.write(out / f"{key}.wav", samples, rate)
"""


def point(x, y):
    return np.array([x, y, 0.0])


def label(value, size, color=INK, *, mono=False, bold=False):
    return Text(value, font="Menlo" if mono else "Avenir Next", font_size=size,
                fill_color=color, weight="BOLD" if bold else "NORMAL")


def left(item, x, y):
    return item.move_to(point(x + item.get_width() / 2, y))


def box(width, height, x, y, *, background=PANEL, border=BORDER):
    return RoundedRectangle(
        width=width, height=height, corner_radius=0.13, stroke_color=border,
        stroke_width=1.8, fill_color=background, fill_opacity=1,
    ).move_to(point(x, y))


def tile(digit, x, y, *, size=0.70):
    return VGroup(box(size, size, x, y, background=BG),
                  label(digit, 35 if size == 0.70 else 53, mono=True, bold=True).move_to(point(x, y)))


def arrowhead(end, tangent):
    unit = tangent / np.linalg.norm(tangent)
    normal = point(-unit[1], unit[0])
    return Polygon(end, end - 0.22 * unit + 0.10 * normal, end - 0.22 * unit - 0.10 * normal,
                   fill_color=EDGE, fill_opacity=1, stroke_width=0)


def edge(digit, coordinates):
    start, first, second, end, position = map(lambda xy: point(*xy), coordinates)
    path = CubicBezier(start, first, second, end, stroke_color=EDGE, stroke_width=3.2)
    digit_label = label(digit, 32, INK, mono=True, bold=True).move_to(position)
    return VGroup(path, arrowhead(end, end - second), digit_label)


class DfaFilm(Scene):
    default_camera_config = {"background_color": BG}

    def construct(self):
        self.heading = None
        self.note = None
        self.strip = None
        self.current = 0
        self.chapter_marks = []
        self.cue_marks = []
        self.add(
            left(label("COMPILER DESIGN  /  DFA", 22, TEAL, bold=True), -6.30, 3.55),
            Line(point(-6.30, 2.44), point(6.30, 2.44), stroke_color=BORDER, stroke_width=2),
            box(12.60, 4.72, 0, -0.06, background=CANVAS),
            box(12.60, 1.17, 0, -3.03),
        )
        model = Path(os.environ.get("CD_TTS_DIR", Path.home() / ".local/share/compiler-study-tts"))
        with TemporaryDirectory(prefix="dfa-film-voice-") as scratch:
            self.voice_dir = Path(scratch)
            run([str(model / "venv/bin/python"), "-c", SYNTHESIZE, str(model), scratch],
                input=json.dumps(SPEECH), text=True, check=True)
            self.last_digit()
            self.build_states()
            self.draw_edges()
            self.trace_ten()
            self.predict()
            self.try_empty()
            self.check_rule()
        if timeline := os.environ.get("CD_DFA_TIMELINE"):
            timing = {"chapters": self.chapter_marks, "cues": self.cue_marks,
                      "duration": round(self.get_time(), 3)}
            Path(timeline).write_text(json.dumps(timing, indent=2) + "\n", encoding="utf-8")

    def chapter(self, index):
        title, step = CHAPTERS[index]
        start = round(self.get_time(), 3)
        self.chapter_marks.append({"title": title, "time": start, "step": step})
        print(f"{start:.2f} | {title}", flush=True)
        marks = VGroup(*[
            Line(point(3.77 + 0.36 * mark, 3.55), point(4.04 + 0.36 * mark, 3.55),
                 stroke_color=TEAL if mark <= index else BORDER, stroke_width=4)
            for mark in range(len(CHAPTERS))
        ])
        heading = VGroup(left(label(title, 47, bold=True), -6.30, 2.99), marks)
        self.swap(self.heading, heading)
        self.heading = heading

    def swap(self, previous, new):
        animations = [FadeIn(new)]
        if previous is not None:
            animations.append(FadeOut(previous))
        self.play(*animations, run_time=0.32)

    def cue(self, key, motion=None, *, at=0.34, hold=0.65, caption=None):
        path = self.voice_dir / f"{key}.wav"
        with wave.open(str(path)) as clip:
            duration = clip.getnframes() / clip.getframerate()
        wording = caption or SPEECH[key].replace("Q zero", "q0").replace("Q one", "q1")
        sub = label(fill(wording, width=94), 27)
        if sub.get_height() > 0.94:
            sub.set_height(0.94)
        if sub.get_width() > 11.96:
            sub.set_width(11.96)
        start = self.get_time()
        self.cue_marks.append({"key": key, "start": round(start + 0.12, 3),
                               "end": round(start + 0.12 + duration, 3)})
        self.add(left(sub, -5.98, -3.03))
        self.add_sound(str(path), time_offset=0.12)
        if motion:
            self.wait(0.12 + duration * at)
            motion()
        self.wait(max(0.12, start + duration + 0.12 + hold - self.get_time()))
        self.remove(sub)

    def show(self, *items):
        self.play(*(FadeIn(item) for item in items), run_time=0.36)

    def set_note(self, heading, *lines, color=TEAL):
        note = VGroup(left(label(heading, 32, color, bold=True), 2.06, 0.61), *[
            left(label(line, 27, INK), 2.06, 0.01 - index * 0.45)
            for index, line in enumerate(lines)
        ])
        if self.note is not None:
            self.play(FadeOut(self.note), run_time=0.12)
        self.play(FadeIn(note), run_time=0.20)
        self.note = note

    def last_digit(self):
        self.chapter(0)
        left_row = [tile(digit, -4.38 + 1.03 * i, 0.37, size=0.93) for i, digit in enumerate("110")]
        right_row = [tile(digit, 2.32 + 1.03 * i, 0.37, size=0.93) for i, digit in enumerate("001")]
        aim = label("Keep every string that ends in 1", 43, bold=True).move_to(point(0, 1.61))
        rule = label("One digit decides", 32, GOLD, bold=True).move_to(point(0, -1.72))
        results = VGroup(
            label("Ends in 0", 31, RED, bold=True).move_to(point(-3.35, -0.71)),
            label("Ends in 1", 31, TEAL, bold=True).move_to(point(3.35, -0.71)),
        )
        self.cue("rows", lambda: self.show(aim, *left_row, *right_row), at=0.05)

        def mark_last():
            for row, color in ((left_row, RED), (right_row, TEAL)):
                row[-1][0].set_stroke(color, width=4)
                row[-1][1].set_fill(color)
            self.show(results, rule)

        self.cue("last_digit", mark_last, at=0.46)
        direction = label("Read from left to right", 32, GOLD, bold=True).move_to(rule)

        def show_reading_order():
            self.swap(rule, direction)
            cursor = Dot(point(-4.38, 1.02), radius=0.09, color=GOLD)
            self.show(cursor)
            for digit_tile in left_row[1:]:
                self.wait(0.36)
                self.play(cursor.animate.set_x(digit_tile.get_x()), run_time=0.38)
            self.play(FadeOut(cursor), run_time=0.20)

        self.cue("stream", show_reading_order, at=0.18)
        self.play(*(FadeOut(item) for item in [aim, *left_row, *right_row, results, direction]), run_time=0.33)

    def build_states(self):
        self.chapter(1)
        question = label("Is the most recent digit a 1?", 40, GOLD, bold=True).move_to(point(-2.32, 1.77))
        side = box(4.41, 3.40, 3.79, -0.56)
        self.show(question, side)
        self.cue("question", lambda: self.set_note("Remember one thing", "Every new digit gives", "a fresh answer."))
        self.nodes = [
            Circle(radius=0.55, stroke_color=MUTED, stroke_width=3, fill_color=CANVAS,
                   fill_opacity=1).move_to(point(x, STATE_Y)) for x in STATE_X
        ]
        answers = [
            label("No", 35, bold=True).move_to(self.nodes[0]),
            label("Yes", 35, bold=True).move_to(self.nodes[1]),
        ]
        descriptions = [
            VGroup(label("Last digit is 0", 26, MUTED).move_to(point(STATE_X[0], -1.57)),
                   label("or nothing read yet", 23, MUTED).move_to(point(STATE_X[0], -1.96))),
            label("Last digit is 1", 26, MUTED).move_to(point(STATE_X[1], -1.57)),
        ]
        self.cue("no_memory", lambda: self.show(self.nodes[0], answers[0], descriptions[0]), at=0.52)
        self.cue("yes_memory", lambda: self.show(self.nodes[1], answers[1], descriptions[1]), at=0.33)
        self.start_arrow = self.make_start_arrow()

        def show_start():
            names = [label(f"q{i}", 37, mono=True, bold=True).move_to(node)
                     for i, node in enumerate(self.nodes)]
            self.play(*(FadeIn(item) for item in [self.start_arrow, *names]),
                      *(FadeOut(item) for item in answers), run_time=0.40)
            self.nodes[0].set_fill(ACTIVE)

        self.cue("start", show_start, at=0.37)
        self.cue("one_state", lambda: self.set_note("Current state", "Fill shows where we are.", "The start arrow reads", "no digit."), at=0.42)
        self.play(FadeOut(question), run_time=0.25)

    def make_start_arrow(self):
        start = point(STATE_X[0], 1.20)
        end = point(STATE_X[0], STATE_Y + 0.55)
        path = Line(start, end, stroke_color=EDGE, stroke_width=3.2)
        return VGroup(path, arrowhead(end, end - start),
                      label("Start", 24, MUTED, bold=True).move_to(point(-4.68, 1.00)))

    def draw_edges(self):
        self.chapter(2)
        rule = label("The new digit decides where you go", 36, GOLD, bold=True).move_to(point(-2.32, 1.78))
        self.show(rule)
        self.edges = {key: edge(key[1], coordinates) for key, coordinates in EDGES.items()}

        def draw(digit, destination):
            self.set_note(f"Read {digit}", f"The last digit is now {digit}.", f"Both {digit} arrows point", f"to {destination}.", color=GOLD)
            shapes = [self.edges[state, digit] for state in range(2)]
            self.play(*(ShowCreation(shape[0]) for shape in shapes), run_time=0.58)
            self.show(*(item for shape in shapes for item in shape[1:]))

        self.cue("zero_arrows", lambda: draw("0", "q0"), at=0.44)
        self.cue("one_arrows", lambda: draw("1", "q1"), at=0.35)
        self.cue("transition", lambda: self.set_note("Transition", "Find the next digit.", "Follow its arrow from", "your current state."))
        ring = Circle(radius=0.63, stroke_color=MUTED, stroke_width=2.8).move_to(self.nodes[1])

        def show_ring():
            self.play(ShowCreation(ring), run_time=0.54)
            self.set_note("Accepting state", "A double ring marks", "where a finished", "string passes.")

        self.cue("double_ring", show_ring, at=0.40)
        self.play(FadeOut(rule), run_time=0.25)

    def input_strip(self, digits):
        self.nodes[self.current].set_fill(CANVAS)
        self.current = 0
        self.nodes[0].set_fill(ACTIVE)
        self.digits = digits
        self.trail = ["q0"]
        self.tiles = [tile(digit, -2.30 + (i - (len(digits) - 1) / 2) * 0.86, 1.79)
                      for i, digit in enumerate(digits)]
        self.read_count = self.counter(0)
        word = self.tiles or [label("ε", 42, mono=True).move_to(point(-2.30, 1.79))]
        strip = VGroup(box(12.08, 0.89, 0, 1.79),
                       left(label("Input", 27, MUTED, bold=True), -5.72, 1.79), *word, self.read_count)
        self.swap(self.strip, strip)
        self.strip = strip

    def counter(self, count):
        mob = label(f"{count} / {len(self.digits)} read", 23, MUTED, mono=True)
        return mob.move_to(point(5.69 - mob.get_width() / 2, 1.79))

    def mark_edge(self, key, active):
        path, head, tag = self.edges[key]
        color = GOLD if active else EDGE
        path.set_stroke(color, width=5.0 if active else 3.2)
        head.set_fill(color)
        tag.set_fill(GOLD if active else INK)

    def read(self, index):
        digit = self.digits[index]
        key = self.current, digit
        target = int(digit)
        heading = "Loop" if target == self.current else f"Move to q{target}"
        digit_tile = self.tiles[index]
        self.set_note(f"Read {digit}", f"Find the {digit} arrow", f"leaving q{self.current}.", color=GOLD)
        digit_tile[0].set_stroke(GOLD, width=4.1)
        self.wait(0.40)
        self.mark_edge(key, True)
        path = self.edges[key][0]
        pulse = Dot(path.get_start(), radius=0.085, color=GOLD)
        self.add(pulse)
        self.play(MoveAlongPath(pulse, path, rate_func=linear), run_time=0.88)
        self.remove(pulse)
        self.nodes[self.current].set_fill(CANVAS)
        self.nodes[target].set_fill(ACTIVE)
        self.current = target
        self.trail.append(f"q{target}")
        digit_tile[0].set_fill(ACTIVE).set_stroke(TEAL, width=1.8)
        digit_tile[1].set_fill(TEAL)
        bar = Line(digit_tile[1].get_left() + point(-0.09, 0),
                   digit_tile[1].get_right() + point(0.09, 0), stroke_color=TEAL, stroke_width=3.5)
        self.add(bar)
        self.strip.add(bar)
        # The counter and the current state change on the same frame.
        self.read_count.become(self.counter(index + 1))
        remaining = len(self.digits) - index - 1
        progress = f"1 digit used. {remaining} left." if remaining else "All digits read."
        self.set_note(heading, " → ".join(self.trail), progress, color=GOLD)
        self.wait(0.30)
        self.mark_edge(key, False)

    def trace_ten(self):
        self.chapter(3)
        self.input_strip("10")
        self.set_note("Start at q0", "Both digits are waiting.")
        self.cue("trace_start", caption="Let's trace 10. A trace is a record of the moves. Begin at q0 with both digits still waiting.")
        self.cue("trace_one", lambda: self.read(0), at=0.29)
        self.cue("wait_for_end", lambda: self.set_note("Keep reading", "q0 → q1", "One digit left.", color=GOLD), at=0.35)
        self.cue("trace_zero", lambda: self.read(1), at=0.23)
        self.cue("reject", lambda: self.set_note("Reject 10", "q0 → q1 → q0", "All digits read.", "q0 has a single ring.", color=RED), at=0.32,
                 caption="Check the circle where we finished. q0 has a single ring, so the string fails the check. We say the machine rejects 10.")

    def predict(self):
        self.chapter(4)
        self.input_strip("011")
        self.set_note("Your turn", "Start at q0.", "Write all three moves.", "Accept or reject?", color=GOLD)
        self.cue("predict", hold=8.0,
                 caption="Your turn. Start at q0 and trace 011. Write one move for each digit. Where do you finish, and what tells you whether to accept?")

        self.cue("loop_zero", lambda: self.read(0), at=0.22)
        self.cue("accept_one", lambda: self.read(1), at=0.26)
        self.cue("loop_one", lambda: self.read(2), at=0.26)
        self.cue("accept", lambda: self.set_note("Accept 011", "q0 → q0 → q1 → q1", "All digits read.", "q1 has a double ring."), at=0.25,
                 caption="The whole string is read. You're at the double ring, so the machine accepts 011. We took three moves, even though two moves stayed in place.")

    def try_empty(self):
        self.chapter(5)
        self.input_strip("")
        self.set_note("No digits waiting", "Start at q0 as usual.")
        self.cue("epsilon", lambda: self.set_note("Empty string", "ε  has no digits.", "0  is one digit."), at=0.37)
        self.cue("empty_result", lambda: self.set_note("Reject ε", "Start and finish at q0.", "There are no moves.", "q0 has a single ring.", color=RED), at=0.58)

    def check_rule(self):
        self.chapter(6)
        self.play(FadeOut(self.strip), run_time=0.28)
        self.set_note("Exactly one", "Pick a state.", "Pick the next digit.", "Find one arrow.", color=GOLD)
        rule = label("One arrow per state and digit", 36, GOLD, bold=True).move_to(point(-2.32, 1.78))
        self.show(rule)
        self.cue("exact")

        def audit():
            for state in range(2):
                self.nodes[self.current].set_fill(CANVAS)
                self.nodes[state].set_fill(ACTIVE)
                self.current = state
                self.set_note(f"From q{state}", "One arrow for 0.", "One arrow for 1.", color=GOLD)
                for digit in "01":
                    self.mark_edge((state, digit), True)
                    self.wait(1.28)
                    self.mark_edge((state, digit), False)

        self.cue("audit", audit, at=0.10)
        expansion = label("Deterministic finite automaton", 33, TEAL, bold=True).move_to(rule)
        self.cue("name", lambda: self.swap(rule, expansion), at=0.63,
                 caption="That's what deterministic means. Finite means there are a fixed, limited number of states. This is a deterministic finite automaton, or DFA.")

        def recap():
            self.nodes[1].set_fill(CANVAS)
            self.nodes[0].set_fill(ACTIVE)
            self.current = 0
            self.set_note("Trace on paper", "1. Write the start state.", "2. Move for each digit.", "3. Check the final ring.")

        self.cue("recap", recap, at=0.12, hold=2.00)
