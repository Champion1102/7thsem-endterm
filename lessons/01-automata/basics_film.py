"""Render the first-look film with ManimGL and local Kokoro Heart.

From the project root, with FFmpeg on PATH:
    mkdir -p /tmp/basics-film
    CD_BASICS_TIMELINE=/tmp/basics-film/timeline.json PYTHONDONTWRITEBYTECODE=1 \
      PYTHONPATH=lessons/01-automata \
      /tmp/cd-manim-env/bin/manimgl lessons/01-automata/basics_film.py BasicsFilm \
      -w -q --hd --fps 30 --video_dir /tmp/basics-film --file_name basics-raw
"""

import json
import os
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from textwrap import fill
import wave

from manimlib import (
    Circle, CubicBezier, DashedVMobject, Dot, FadeIn, FadeOut, Line,
    MoveAlongPath, Polygon, Scene, ShowCreation, VGroup, linear,
)

from dfa_film import (
    ACTIVE, BG, BORDER, CANVAS, EDGE, GOLD, INK, MUTED, RED, SYNTHESIZE,
    TEAL, arrowhead, box, label, left, point,
)


# Each choice appears on the diagram when Heart explains it. The captions keep
# the printed symbols, while the spoken lines use Kokoro-friendly pronunciation.
SCRIPT = {
    "begin": (
        "Let's read one, then zero. Our question is, is the last digit we read a one? "
        "Before we read anything, the answer is no.",
        "Read 10 one digit at a time. Is the last digit we read a 1? At the beginning, the answer is No.",
    ),
    "predict": (
        "Look at the first digit. What will the answer be after we read just that digit?",
        "Read only the first digit. Will the answer be No or Yes?",
    ),
    "one": (
        "We read a one, so the answer becomes yes. The zero is still waiting. We keep reading.",
        "After 1 the answer is Yes. The 0 is still waiting, so we keep reading.",
    ),
    "zero": (
        "Now read the zero. The last digit is zero, so the answer becomes no. "
        "We're out of digits. The whole string fails the check. We say we reject it.",
        "After 0 the answer is No. All digits have been read, so we reject 10.",
    ),
    "names": (
        "These circles are called states. They show what we remember. "
        "Name the no circle Q zero and the yes circle Q one.",
        "A state shows what we remember. Name No q0 and Yes q1.",
    ),
    "start": (
        "Draw a little arrow from outside into Q zero. It tells us where to begin.",
        "The outside arrow tells us to start at q0.",
    ),
    "ring": (
        "Give Q one a second ring. This marks where a finished string can pass. "
        "If any digits are waiting, keep reading.",
        "The double ring marks where a finished string passes. Check it after reading all digits.",
    ),
    "trace": (
        "Write these places in order. Start at Q zero. After one we're at Q one. "
        "After zero we're back at Q zero. We keep one place at a time in this machine, a D F A.",
        "Write the places in order. A DFA keeps one current state as it reads.",
    ),
    "branch": (
        "Here's a different machine. Start at Q zero again. This time the first one "
        "gives us two moves. One stays at Q zero. The other goes to Q one.",
        "Start at q0. The first 1 gives two moves. Stay at q0 or go to q1.",
    ),
    "same": (
        "Keep both places. Each path has read the same first one. "
        "The zero is still waiting. Which path can read it?",
        "Both paths read the same 1. The 0 is still waiting. Which path can read it?",
    ),
    "stopped": (
        "Look at Q one. It has no zero arrow to follow, so that path stops with the zero unread.",
        "q1 has no 0 arrow. That path stops with the 0 unread.",
    ),
    "survives": (
        "Q zero can read the zero on an arrow back to itself. Only that path is left. "
        "This kind of machine is an N F A. We keep every path the digits allow.",
        "The 0 loop lets q0 finish. An NFA can have more than one possible path.",
    ),
    "free_intro": (
        "Start at P in a new machine. One is waiting. The arrow to R says epsilon. "
        "It's a free move. Watch the input marker as we follow it.",
        "Start at p with 1 waiting. ε, called epsilon, means you can move for free.",
    ),
    "free_move": (
        "We can take the free arrow to R or stay at P. Keep both places. "
        "The input marker is still at one because we haven't read it.",
        "Keep p and add r. The marker stays at 1 because no digit was read.",
    ),
    "set": (
        "We write both places inside braces. This is a set, just a list of the possible places. "
        "We can give this whole set one name, capital A.",
        "The braces collect our possible places. Give the whole set {p, r} the name A.",
    ),
    "read": (
        "Now it's time to read the one. Check both places for a one arrow. Only R has one. "
        "It takes us to P. Move the input marker forward because we used the digit.",
        "From {p, r}, only r has a 1 arrow. Read 1 and land at {p}.",
    ),
    "reopen": (
        "From P we can still take the free arrow. Add R again. "
        "The input marker stays at the end. We're back at the same pair.",
        "From {p}, take the free move again. We have {p, r} with no digits left.",
    ),
    "row": (
        "We started with A, read one, and ended with A. Write that as one row. "
        "The D F A uses the name A for the whole pair.",
        "Write one DFA row. From A, on 1, go to A.",
    ),
}


class BasicsFilm(Scene):
    default_camera_config = {"background_color": BG}

    def construct(self):
        self.chapters = []
        self.heading = None
        self.note = None
        self.board = VGroup(
            left(label("COMPILER DESIGN  /  FIRST LOOK", 22, TEAL, bold=True), -6.30, 3.54),
            box(12.60, 4.65, 0, -0.04, background=CANVAS),
            box(12.60, 1.16, 0, -3.04),
        )
        self.add(self.board)
        model = Path(os.environ.get("CD_TTS_DIR", Path.home() / ".local/share/compiler-study-tts"))
        with TemporaryDirectory(prefix="basics-film-voice-") as scratch:
            self.voice_dir = Path(scratch)
            run([str(model / "venv/bin/python"), "-c", SYNTHESIZE, str(model), scratch],
                input=json.dumps({key: spoken for key, (spoken, _) in SCRIPT.items()}),
                text=True, check=True)
            self.memory()
            self.paths()
            self.free_moves()
        if timeline := os.environ.get("CD_BASICS_TIMELINE"):
            timing = {"chapters": self.chapters, "duration": round(self.get_time(), 3)}
            Path(timeline).write_text(json.dumps(timing, indent=2) + "\n", encoding="utf-8")

    def chapter(self, title, step, *, reset=True):
        start = round(self.get_time(), 3)
        self.chapters.append({"title": title, "time": start, "step": step})
        print(f"{start:.2f} | {title}", flush=True)
        heading = left(label(title, 47, bold=True), -6.30, 2.96)
        outgoing = [mob for mob in self.mobjects if mob not in (self.frame, self.board)] if reset else [self.heading]
        self.play(*(FadeOut(mob) for mob in outgoing), FadeIn(heading), run_time=0.35)
        self.heading = heading
        if reset:
            self.note = None

    def say(self, key, motion=None, *, at=0.22, hold=0.54):
        path = self.voice_dir / f"{key}.wav"
        with wave.open(str(path)) as clip:
            duration = clip.getnframes() / clip.getframerate()
        caption = label(fill(SCRIPT[key][1], width=91), 28)
        self.add(left(caption, -5.98, -3.04))
        start = self.get_time()
        self.add_sound(str(path), time_offset=0.12)
        if motion:
            self.wait(0.12 + duration * at)
            motion()
        self.wait(max(0.14, start + duration + 0.12 + hold - self.get_time()))
        self.remove(caption)

    def show(self, *items):
        self.play(*(FadeIn(item) for item in items), run_time=0.30)

    def write_note(self, words, *, color=INK):
        note = label(words, 36, color, bold=True).move_to(point(0, -1.83))
        outgoing = [FadeOut(self.note)] if self.note is not None else []
        self.play(*outgoing, FadeIn(note), run_time=0.24)
        self.note = note

    def input_strip(self, digits, prompt):
        columns = (-0.50, 0.52) if len(digits) == 2 else (0.0,)
        self.tiles = [
            VGroup(box(0.72, 0.70, x, 1.78, background=BG),
                   label(digit, 43, mono=True, bold=True).move_to(point(x, 1.78)))
            for x, digit in zip(columns, digits, strict=True)
        ]
        self.input_status = label("Both waiting" if len(digits) == 2 else "1 waiting",
                                  28, MUTED).move_to(point(4.70, 1.78))
        x = columns[0]
        self.cursor = Polygon(
            point(x, 1.35), point(x - 0.095, 1.20), point(x + 0.095, 1.20),
            fill_color=GOLD, fill_opacity=1, stroke_width=0,
        )
        self.show(
            box(11.98, 0.95, 0, 1.78, background=BG),
            left(label(prompt, 29, bold=True), -5.67, 1.78),
            *self.tiles, self.input_status, self.cursor,
        )

    def consume(self, index, *changes):
        tile, digit = self.tiles[index]
        finished = index + 1 == len(self.tiles)
        destination = self.tiles[index + 1].get_x() if not finished else tile.get_x() + 0.70
        status = label("All read" if finished else "0 waiting", 28, TEAL if finished else MUTED)
        status.move_to(self.input_status)
        self.play(
            tile.animate.set_fill(ACTIVE).set_stroke(TEAL, width=1.8),
            digit.animate.set_fill(TEAL),
            self.cursor.animate.set_x(destination).set_fill(TEAL if finished else GOLD),
            self.input_status.animate.become(status),
            *changes,
            run_time=0.32,
        )

    def circle(self, x, words, *, active=False, ring=False):
        center = point(x, -0.24)
        outline = Circle(radius=0.67, stroke_color=EDGE, stroke_width=3,
                         fill_color=ACTIVE if active else CANVAS, fill_opacity=1).move_to(center)
        name = label(words, 44, TEAL if active else INK, bold=True).move_to(center)
        double = Circle(radius=0.53, stroke_color=TEAL, stroke_width=2.5).move_to(center)
        if ring:
            self.show(outline, double, name)
        else:
            self.show(outline, name)
        return outline, name, double

    def edge(self, start, end, tag=None, *, tag_at=None, handles=None, dashed=False):
        start, end = point(*start), point(*end)
        path = (
            CubicBezier(start, point(*handles[0]), point(*handles[1]), end,
                        stroke_color=EDGE, stroke_width=3.3)
            if handles else Line(start, end, stroke_color=EDGE, stroke_width=3.3)
        )
        tangent = end - point(*handles[1]) if handles else end - start
        head = arrowhead(end, tangent)
        mark = VGroup(DashedVMobject(path, num_dashes=13) if dashed else path, head)
        if tag is not None:
            mark.add(label(tag, 38, INK, bold=True).move_to(point(*tag_at)))
        self.show(mark)
        return path

    def travel(self, *paths):
        pulses = [Dot(path.get_start(), radius=0.10, color=GOLD) for path in paths]
        self.add(*pulses)
        self.play(*(MoveAlongPath(pulse, path, rate_func=linear) for pulse, path in zip(pulses, paths)),
                  run_time=0.94)
        self.remove(*pulses)

    def memory(self):
        self.chapter("Remember the last digit", 1)
        self.input_strip("10", "Is the last digit a 1?")
        no, no_name, _ = self.circle(-2.05, "No", active=True)
        yes, yes_name, ring = self.circle(2.05, "Yes")
        self.write_note("No digits read yet")
        self.say("begin")
        self.say("predict", hold=2.8)

        def first_digit():
            self.consume(0, no.animate.set_fill(CANVAS), no_name.animate.set_fill(INK),
                         yes.animate.set_fill(ACTIVE), yes_name.animate.set_fill(TEAL))
            self.write_note("Yes so far. Keep reading.", color=TEAL)

        self.say("one", first_digit, at=0.30)

        def last_digit():
            self.consume(1, yes.animate.set_fill(CANVAS), yes_name.animate.set_fill(INK),
                         no.animate.set_fill(ACTIVE), no_name.animate.set_fill(TEAL))
            self.write_note("No. All digits read.")
            self.wait(1.05)
            self.write_note("Reject 10", color=RED)

        self.say("zero", last_digit, at=0.26)

        def rename():
            no_q = label("q0", 44, TEAL, mono=True, bold=True).move_to(no)
            yes_q = label("q1", 44, INK, mono=True, bold=True).move_to(yes)
            self.play(no_name.animate.become(no_q), yes_name.animate.become(yes_q), run_time=0.4)
            self.show(
                label("No", 28, MUTED).move_to(point(-2.05, -1.12)),
                label("Yes", 28, MUTED).move_to(point(2.05, -1.12)),
            )
            self.write_note("Each circle is a state")

        self.say("names", rename, at=0.49)
        self.say("start", lambda: self.edge((-4.04, -0.24), (-2.75, -0.24)), at=0.37)

        def show_ring():
            self.play(ShowCreation(ring), run_time=0.46)
            self.write_note("Double ring = pass when finished", color=TEAL)

        self.say("ring", show_ring, at=0.24)

        def write_trace():
            self.write_note("q0")
            self.wait(0.67)
            self.write_note("q0   →   q1")
            self.wait(1.01)
            self.write_note("q0   →   q1   →   q0", color=TEAL)

        self.say("trace", write_trace, at=0.20)

    def paths(self):
        self.chapter("Keep both possible paths", 2)
        self.input_strip("10", "Read 1, then 0")
        q0, _, _ = self.circle(-2.05, "q0", active=True)
        self.edge((-4.00, -0.24), (-2.75, -0.24))
        self.write_note("Start at q0")

        def split():
            loop = self.edge((-2.48, 0.28), (-1.62, 0.28), "1", tag_at=(-2.05, 1.02),
                             handles=((-3.00, 1.12), (-1.10, 1.12)))
            cross = self.edge((-1.35, -0.24), (1.34, -0.24), "1", tag_at=(0, 0.19))
            self.q1, name, _ = self.circle(2.05, "q1", ring=True)
            self.travel(loop, cross)
            self.consume(0, self.q1.animate.set_fill(ACTIVE), name.animate.set_fill(TEAL))
            self.write_note("Possible places  q0 and q1", color=TEAL)

        self.say("branch", split, at=0.48)
        self.say("same", hold=2.5)

        def stop():
            self.play(self.q1.animate.set_fill(CANVAS).set_stroke(RED, width=3), run_time=0.34)
            self.show(label("Stops with 0 unread", 27, RED, bold=True).move_to(point(2.05, -1.13)))
            self.write_note("q1 has no 0 arrow", color=RED)

        self.say("stopped", stop, at=0.58)

        def survive():
            loop = self.edge((-1.66, -0.79), (-2.44, -0.79), "0", tag_at=(-2.05, -1.49),
                             handles=((-1.14, -1.57), (-2.96, -1.57)))
            self.travel(loop)
            self.consume(1)
            self.write_note("After 10, only q0 is left", color=TEAL)

        self.say("survives", survive, at=0.20)

    def free_moves(self):
        self.chapter("Move for free on ε", 3)
        self.input_strip("1", "Read one digit")
        p, _, _ = self.circle(-2.05, "p", active=True)
        r, r_name, _ = self.circle(2.05, "r")
        self.edge((-4.00, -0.24), (-2.75, -0.24))
        free = self.edge((-1.40, 0.04), (1.40, 0.04), "ε", tag_at=(0, 0.53), dashed=True)
        self.write_note("Start at p. The 1 is waiting.")
        self.say("free_intro")

        def free_move():
            self.travel(free)
            self.play(r.animate.set_fill(ACTIVE), r_name.animate.set_fill(TEAL), run_time=0.30)
            self.write_note("Keep p. Add r. The 1 stays waiting.", color=TEAL)

        self.say("free_move", free_move, at=0.33)
        self.chapter("Write one DFA row", 4, reset=False)
        self.say("set", lambda: self.write_note("A = {p, r}", color=TEAL), at=0.49)
        name = label("A = {p, r}", 31, TEAL, bold=True).move_to(point(-4.56, -0.95))
        self.show(name)

        def read():
            arrow = self.edge((1.40, -0.56), (-1.40, -0.56), "1", tag_at=(0, -0.98))
            self.travel(arrow)
            self.consume(0, r.animate.set_fill(CANVAS), r_name.animate.set_fill(INK),
                         p.animate.set_fill(ACTIVE))
            self.write_note("After reading 1, we have {p}", color=TEAL)

        self.say("read", read, at=0.38)

        def reopen():
            self.travel(free)
            self.play(r.animate.set_fill(ACTIVE), r_name.animate.set_fill(TEAL), run_time=0.30)
            self.write_note("Take the free move. Back to {p, r}.", color=TEAL)

        self.say("reopen", reopen, at=0.26)

        def row():
            result = VGroup(box(7.80, 0.86, 0, -1.83, background=BG))
            for x, title, value in ((-2.60, "FROM", "A"), (0, "ON", "1"), (2.60, "GO TO", "A")):
                result.add(
                    label(title, 20, MUTED, bold=True).move_to(point(x, -1.60)),
                    label(value, 34, TEAL, mono=True, bold=True).move_to(point(x, -1.97)),
                )
            for x in (-1.30, 1.30):
                result.add(Line(point(x, -1.48), point(x, -2.18), stroke_color=BORDER, stroke_width=2))
            self.play(FadeOut(self.note), FadeIn(result), run_time=0.34)

        self.say("row", row, at=0.36, hold=2.4)
