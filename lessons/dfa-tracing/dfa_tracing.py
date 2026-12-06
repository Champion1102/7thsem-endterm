"""A narrated introduction to tracing a DFA, rendered with 3b1b/manim."""

from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from textwrap import fill
import wave

import numpy as np
from manimlib import (
    Circle, CubicBezier, Dot, FadeIn, FadeOut, Line, MoveAlongPath, Polygon,
    ReplacementTransform, RoundedRectangle, Scene, ShowCreation, Text, VGroup,
    linear,
)


BACKGROUND = "#0B1422"
PANEL = "#111F32"
INK = "#F3F6FC"
MUTED = "#B1C1D6"
EDGE = "#71849E"
BORDER = "#324660"
TEAL = "#6EE6CE"
ACTIVE = "#21534F"
GOLD = "#FFCD84"
CORAL = "#FFA4AA"
SANS = "Avenir Next"
MONO = "Menlo"
STATE_X = (-2.15, 2.15)
STATE_Y = -0.20
STEP = {
    (0, "0"): 0, (0, "1"): 1,
    (1, "0"): 0, (1, "1"): 1,
}
CHAPTERS = ("Tracing a DFA", "The machine", "Work an example", "Watch the trap",
            "Your turn", "Exam recap")


def p(x, y):
    return np.array([x, y, 0.0])


def label(text, size=32, color=INK, *, mono=False, bold=False):
    return Text(text, font=MONO if mono else SANS, font_size=size,
                weight="BOLD" if bold else "NORMAL", fill_color=color)


def left(mob, x, y):
    return mob.move_to(p(x + mob.get_width() / 2, y))


def card(width, height, *, fill_color=PANEL, stroke=BORDER):
    return RoundedRectangle(width=width, height=height, corner_radius=0.16,
                            stroke_color=stroke, stroke_width=1.6,
                            fill_color=fill_color, fill_opacity=1)


def arrowhead(end, tangent, color):
    unit = tangent / np.linalg.norm(tangent)
    perpendicular = np.array([-unit[1], unit[0], 0])
    return Polygon(end, end - 0.21 * unit + 0.093 * perpendicular,
                   end - 0.21 * unit - 0.093 * perpendicular,
                   fill_color=color, fill_opacity=1, stroke_width=0)


class DFATracing(Scene):
    default_camera_config = {"background_color": BACKGROUND}

    def construct(self):
        with TemporaryDirectory(prefix="dfa-narration-") as voice_dir:
            self.voice_dir = Path(voice_dir)
            self.voice_index = 0
            self.title = None
            self.note = None
            self.add(
                left(label("THEORY OF AUTOMATA  /  COMPILER DESIGN", 20, TEAL, bold=True), -6.4, 3.55),
                Line(p(-6.4, 2.58), p(6.4, 2.58), stroke_color=BORDER, stroke_width=1.5),
                Line(p(-6.4, -2.93), p(6.4, -2.93), stroke_color=BORDER, stroke_width=1.5),
            )
            self.introduction()
            self.build_machine()
            self.worked_examples()
            self.practice()
            self.recap()

    def chapter(self, index):
        print(f"Chapter {index + 1} | {self.get_time():.2f}s | {CHAPTERS[index]}", flush=True)
        name = left(label(CHAPTERS[index], 46, bold=True), -6.4, 2.99)
        marks = VGroup(*[
            Line(p(4.08 + 0.40 * i, 3.53), p(4.37 + 0.40 * i, 3.53),
                 stroke_color=TEAL if i <= index else BORDER, stroke_width=4)
            for i in range(len(CHAPTERS))
        ])
        title = VGroup(name, marks)
        previous, self.title = self.title, title
        animations = [FadeIn(title)]
        if previous is not None:
            animations.append(FadeOut(previous))
        self.play(*animations, run_time=0.32)

    def say(self, script, motion=None, *, caption=None, hold=0.3):
        # Narration and captions share a cue. Hold the diagram through the last word.
        self.voice_index += 1
        path = self.voice_dir / f"cue-{self.voice_index:02}.wav"
        run(["say", "-v", "Tara", "-r", "145", "--file-format=WAVE",
             "--data-format=LEI16@22050", "-o", str(path), script], check=True)
        with wave.open(str(path)) as audio:
            duration = audio.getnframes() / audio.getframerate()
        caption_text = (caption or script).replace("Q zero", "q0").replace("Q one", "q1")
        caption_mob = label(fill(caption_text, width=76), 29, INK).move_to(p(0, -3.47))
        self.add(caption_mob)
        begins = self.get_time()
        self.add_sound(str(path), time_offset=0.10)
        if motion is not None:
            motion()
        remaining = begins + duration + 0.10 + hold - self.get_time()
        self.wait(max(0.10, remaining))
        self.remove(caption_mob)

    def set_note(self, text, color=MUTED):
        note = label(text, 28, color, bold=True).move_to(p(0, -2.58))
        previous, self.note = self.note, note
        animations = [FadeIn(note)]
        if previous is not None:
            animations.append(FadeOut(previous))
        self.play(*animations, run_time=0.25)

    def clear_note(self):
        if self.note is not None:
            self.play(FadeOut(self.note), run_time=0.24)
            self.note = None

    def introduction(self):
        self.chapter(0)
        question = label("Which string ends in 1?", 50, bold=True).move_to(p(0, 1.40))
        strings = []
        for x, digits in [(-2.52, "10"), (2.52, "01")]:
            box = card(4.20, 1.88).move_to(p(x, -0.34))
            first = label(digits[0], 66, mono=True).move_to(p(x - 0.42, -0.34))
            last = label(digits[1], 66, mono=True).move_to(p(x + 0.42, -0.34))
            strings.append(VGroup(box, first, last))
        self.add(question)
        self.say("A string is a row of symbols. Today we only use zeros and ones.",
                 lambda: self.play(*(FadeIn(group) for group in strings), run_time=0.75))
        self.say("Look at the last digit of each string. Which one ends in one?", hold=1.25)
        results = VGroup()
        underlines = VGroup()
        for group, text, color in zip(strings, ["NO", "YES"], [CORAL, TEAL]):
            x = group.get_center()[0]
            last = group[2]
            underline = Line(last.get_bottom() + p(-0.28, -0.15),
                             last.get_bottom() + p(0.28, -0.15), stroke_color=color, stroke_width=4)
            underlines.add(underline)
            results.add(label(text, 32, color, bold=True).move_to(p(x, -1.72)))
        self.say("One zero ends in zero. Zero one ends in one. Let's build a tiny machine that can tell them apart.",
                 lambda: self.play(ShowCreation(underlines), FadeIn(results), run_time=0.70),
                 caption="10 ends in 0. 01 ends in 1. Let's build a tiny machine that can tell them apart.")
        self.play(*(FadeOut(mob) for mob in [question, *strings, results, underlines]), run_time=0.45)

    def make_edge(self, start, control1, control2, end, digit, tag):
        path = CubicBezier(p(*start), p(*control1), p(*control2), p(*end),
                           stroke_color=EDGE, stroke_width=3.1)
        head = arrowhead(p(*end), p(*end) - p(*control2), EDGE)
        text = label(digit, 30, GOLD, mono=True, bold=True).move_to(p(*tag))
        return VGroup(path, head, text)

    def build_machine(self):
        self.chapter(1)
        states = VGroup()
        descriptions = VGroup()
        for i, (x, description) in enumerate(zip(STATE_X, ("No digits yet or last digit is 0",
                                                          "Last digit is 1"))):
            node = Circle(radius=0.55, stroke_color=MUTED, stroke_width=3.0,
                          fill_color=PANEL, fill_opacity=1).move_to(p(x, STATE_Y))
            name = label(f"q{i}", 33, mono=True, bold=True).move_to(node)
            states.add(VGroup(node, name))
            descriptions.add(label(description, 30, MUTED).move_to(p(x, -1.72)))
        self.states = states
        self.current = 0
        self.say("Each circle is a state. Think of it as a place where the machine can be.",
                 lambda: self.play(FadeIn(states), FadeIn(descriptions), run_time=0.75))
        start_line = Line(p(-2.15, 1.25), p(-2.15, 0.35), stroke_color=MUTED, stroke_width=2.9)
        start_head = arrowhead(p(-2.15, 0.35), p(0, -1), MUTED)
        start = VGroup(start_line, start_head,
                       label("START", 22, MUTED, bold=True).move_to(p(-2.91, 1.10)))
        self.say("The arrow from outside points to Q zero. That's where we start, before reading any digits.",
                 lambda: self.play(FadeIn(start), self.state_style(0, active=True), run_time=0.68))
        self.say("The filled circle is our current state. It shows where we are on the map.")
        ring = Circle(radius=0.66, stroke_color=MUTED, stroke_width=2.6).move_to(states[1])
        self.say("The double circle marks Q one as an accepting state. We'll use that mark when the input is finished.",
                 lambda: self.play(ShowCreation(ring), run_time=0.72))
        self.edges = {
            (0, "0"): self.make_edge((-2.65, 0.10), (-4.13, 1.15), (-4.13, -1.55),
                                     (-2.65, -0.50), "0", (-4.00, -0.20)),
            (1, "1"): self.make_edge((2.76, 0.10), (4.19, 1.15), (4.19, -1.55),
                                     (2.76, -0.50), "1", (3.98, -0.20)),
            (0, "1"): self.make_edge((-1.67, 0.08), (-0.65, 0.99), (0.65, 0.99),
                                     (1.59, 0.13), "1", (0, 0.91)),
            (1, "0"): self.make_edge((1.59, -0.54), (0.65, -1.40), (-0.65, -1.40),
                                     (-1.67, -0.48), "0", (0, -1.32)),
        }
        self.say("Every arrow with a digit is a transition. Read zero and follow the zero arrow from your current state.",
                 lambda: self.reveal_edges("0"))
        self.say("Read one and follow the one arrow. A loop brings you back to the same state after reading a digit.",
                 lambda: self.reveal_edges("1"))
        self.set_note("DFA  =  Deterministic Finite Automaton", TEAL)
        self.say("This diagram is a D F A. Finite means it has a limited number of states.",
                 caption="This diagram is a DFA. Finite means it has a limited number of states.")
        self.say("Deterministic means there's exactly one arrow to follow from each state for each possible digit.")
        self.clear_note()

    def reveal_edges(self, digit):
        first, second = self.edges[(0, digit)], self.edges[(1, digit)]
        self.play(ShowCreation(first[0]), ShowCreation(second[0]), run_time=0.64)
        self.play(FadeIn(first[1:]), FadeIn(second[1:]), run_time=0.25)

    def state_style(self, index, *, active):
        return self.states[index][0].animate.set_fill(ACTIVE if active else PANEL).set_stroke(
            TEAL if active else MUTED
        )

    def input_strip(self, digits):
        self.history = [0]
        title = left(label("INPUT", 23, MUTED, bold=True), -6.00, 1.93)
        panel = card(12.8, 1.05).move_to(p(0, 1.93))
        self.tiles = []
        for index, digit in enumerate(digits):
            center = p((index - (len(digits) - 1) / 2) * 0.98, 1.93)
            box = card(0.78, 0.78, fill_color=BACKGROUND).move_to(center)
            number = label(digit, 42, mono=True, bold=True).move_to(center)
            self.tiles.append(VGroup(box, number))
        self.progress = label(f"0 / {len(digits)} read", 22, MUTED, mono=True)
        self.progress.move_to(p(6.00 - self.progress.get_width() / 2, 1.93))
        self.strip = VGroup(panel, title, *self.tiles)
        if not digits:
            self.strip.add(label("empty string  ε", 32, MUTED).move_to(p(0, 1.93)))
        animations = [FadeIn(self.strip), FadeIn(self.progress)]
        if self.current != 0:
            animations.extend([self.state_style(self.current, active=False),
                               self.state_style(0, active=True)])
        self.play(*animations, run_time=0.42)
        self.current = 0
        self.digits = digits

    def hide_input(self):
        self.play(FadeOut(self.strip), FadeOut(self.progress), run_time=0.28)
        self.clear_note()

    def trace_step(self, index, script, *, caption=None):
        digit = self.digits[index]
        source = self.current
        target = STEP[source, digit]
        path, head, edge_label = self.edges[source, digit]
        self.say(script, lambda: self.read_digit(index, path, head, edge_label, target),
                 caption=caption)
        self.play(path.animate.set_stroke(EDGE, width=3.1), head.animate.set_fill(EDGE),
                  edge_label.animate.scale(1 / 1.12), run_time=0.23)

    def read_digit(self, index, path, head, edge_label, target):
        tile = self.tiles[index]
        cursor = RoundedRectangle(width=0.79, height=0.79, corner_radius=0.16,
                                 stroke_color=GOLD, stroke_width=3.8).move_to(tile)
        self.play(FadeIn(cursor), run_time=0.27)
        self.wait(0.55)
        self.play(path.animate.set_stroke(GOLD, width=5.0),
                  head.animate.set_fill(GOLD), edge_label.animate.scale(1.12), run_time=0.27)
        pulse = Dot(path.get_start(), radius=0.095, color=GOLD).set_z_index(2)
        self.play(MoveAlongPath(pulse, path, rate_func=linear), run_time=0.94)
        counter = label(f"{index + 1} / {len(self.digits)} read", 22, MUTED, mono=True)
        counter.move_to(self.progress)
        arrivals = [tile[1].animate.set_fill("#8195AE"), FadeOut(cursor), FadeOut(pulse),
                    ReplacementTransform(self.progress, counter)]
        if self.current != target:
            arrivals.extend([self.state_style(self.current, active=False),
                             self.state_style(target, active=True)])
        self.play(*arrivals, run_time=0.27)
        self.current = target
        self.history.append(target)
        self.progress = counter

    def verdict(self):
        assert len(self.history) == len(self.digits) + 1
        accept = self.current == 1
        result = "ACCEPT  ·  q1 is double-circled" if accept else "REJECT  ·  q0 is single-circled"
        self.set_note(result, TEAL if accept else CORAL)

    def worked_examples(self):
        self.chapter(2)
        self.input_strip("1101")
        self.set_note("Start at q0  →  Read left to right", TEAL)
        self.say("Let's trace one, one, zero, one. Begin at Q zero. Pehle digit padho, phir arrow follow karo.",
                 caption="Trace 1101 from q0. Pehle digit padho, phir arrow follow karo.")
        self.trace_step(0, "Read one. Follow the one arrow from Q zero to Q one.",
                        caption="Read 1. Follow the 1 arrow from q0 to q1.")
        self.trace_step(1, "Read one again. This arrow loops back to Q one. The second digit is now read.",
                        caption="Read 1 again. The loop brings you back to q1 and uses up the second digit.")
        self.trace_step(2, "Read zero. The zero arrow takes us from Q one back to Q zero.",
                        caption="Read 0. The 0 arrow takes us from q1 back to q0.")
        self.trace_step(3, "Read the last one. That takes us to Q one again.",
                        caption="Read the last 1. That takes us to q1 again.")
        self.say("All four digits are read. We finished at the double circle, so we accept.",
                 self.verdict)
        path = "q0  →  q1  →  q1  →  q0  →  q1"
        self.say("The state path is what you can write down when an exam asks you to trace.",
                 lambda: self.set_note(path, TEAL))
        self.hide_input()

        self.chapter(3)
        self.input_strip("10")
        self.say("Now try one zero. Start over at Q zero for the new string.",
                 caption="Now try 10. Start over at q0 for the new string.")
        self.trace_step(0, "Read one and follow its arrow to Q one.",
                        caption="Read 1 and follow its arrow to q1.")
        self.say("We're at the double circle, but there's still a zero left. Keep going.",
                 lambda: self.set_note("One digit remains. Keep going.", GOLD))
        self.trace_step(1, "Read zero and follow its arrow back to Q zero.",
                        caption="Read 0 and follow its arrow back to q0.")
        self.say("Now the input is finished at Q zero. We reject this string.", self.verdict)
        self.hide_input()

    def practice(self):
        self.chapter(4)
        self.input_strip("001")
        self.set_note("Where do you finish?   Accept or reject?", GOLD)
        self.say("Your turn. Trace zero, zero, one. Where do you finish, and do you accept or reject?",
                 caption="Your turn. Trace 001. Where do you finish, and do you accept or reject?",
                 hold=0.48)
        self.wait(6)
        self.trace_step(0, "Read the first zero. Its arrow loops back to Q zero.",
                        caption="Read the first 0. Its arrow loops back to q0.")
        self.trace_step(1, "Read the second zero. Same loop, one more digit read.",
                        caption="Read the second 0. Same loop, one more digit read.")
        self.trace_step(2, "Read the final one. It takes us to Q one.",
                        caption="Read the final 1. It takes us to q1.")
        self.say("All three digits are read. We accept.", self.verdict)
        self.hide_input()

    def recap(self):
        self.chapter(5)
        self.input_strip("")
        self.say("What about the empty string, written epsilon? There are no digits to read, so we stay at Q zero.")
        self.say("Q zero has a single circle, so this machine rejects the empty string.", self.verdict)
        self.hide_input()
        self.set_note("Start  →  Follow one arrow per digit  →  Check the final state", TEAL)
        self.say("In an exam, start at the entry arrow, follow one arrow per digit, and check the circle where you finish.")
        self.say("A compiler's lexer uses this same idea to recognize patterns, such as the pattern for a number.", hold=1.5)
        self.wait(1.5)
