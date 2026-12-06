"""Render the tutor-led Foundations regex film with ManimGL and local Kokoro."""

import json
import os
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from textwrap import fill
import wave

import numpy as np
from manimlib import FadeIn, FadeOut, Line, RoundedRectangle, Scene, Text, TransformFromCopy, VGroup


BG = "#0F1C29"
PANEL = "#152739"
LINE = "#355069"
INK = "#F3F7FC"
MUTED = "#B2C6D8"
TEAL = "#A5F0D6"
GOLD = "#FFD199"
RED = "#FFB6B9"

CHAPTERS = (
    ("Start with the last digit", 11),
    ("Choose one digit", 12),
    ("Put pieces in order", 13),
    ("What the star repeats", 14),
    ("Choose again at every position", 15),
    ("Write the full pattern", 16),
    ("Check why it works", 16),
)

SPEECH = {
    "rows": "Let's start with two rows of digits. We call a row like this a string. Binary just means the digits we use are zero and one.",
    "look": "I want to keep every row that ends in one. Where would you look? Go right to the last place.",
    "lasts": "This row ends in one, so it fits. This other row ends in zero. It has a one earlier, but the earlier digit can't decide the ending.",
    "rule": "Our job is to write one rule for all the rows that fit. A regular expression, or regex, is a way to write that rule.",
    "literal": "Start with the smallest pattern, just one. Can it match the row with one digit? Yes. Its one instruction uses the whole row.",
    "leftover": "Now try the longer row. The first digit fits the instruction. But we still have a zero left, and we've run out of pattern.",
    "whole": "In this lesson, a match must account for the whole string. Matching the first digit is only part of the job.",
    "one_choice": "Think about the digits before the required last one. If I need just one digit there, either zero or one is allowed.",
    "bar": "I put a bar between the two choices. Read it as or. On this run, I'll take zero from the left.",
    "other": "On a fresh run, I can take one instead. Each run uses one side of the bar. The exam name for combining these choices is union.",
    "one_side": "Could the same pattern make zero, then one? No. I would need a place for each digit. A single choice uses just one place.",
    "first_place": "Here's how to ask for those two places. Write the zero first. That tells me what belongs in the first place.",
    "second_place": "Write one beside it. Now I have a second instruction, so the one goes in the next place.",
    "order": "Putting patterns side by side means use both, in that order. That's called concatenation. Swap the digits, and you've made a different string.",
    "need_repeat": "For our ending rule, we don't know in advance how many digits come before the last one. We need a way to say how often a piece can repeat.",
    "example_star": "Let's use the letter A for a moment. I'll put a star after it. The star says take zero or more copies of the piece just before it.",
    "zero_copies": "Start by taking no copies. The row stays empty. We call that empty string epsilon. It has zero positions.",
    "one_copy": "Take one copy, and one letter goes in the row.",
    "two_copies": "Take two copies, and you get two letters. The star lets you stop at any count. You get to stop before taking even one.",
    "epsilon": "Notice the difference between the empty row and the digit zero. Zero is something you can put in one place. Epsilon means there is no digit there at all.",
    "wrap": "Back to our binary digits. I want each repetition to offer both choices, so I put parentheses around the whole choice.",
    "scope": "Now the star follows that group. It asks you to make the whole choice again. Each time, both digits are available.",
    "choose_one": "Watch the first repeat. I'll choose one and put it in the first place.",
    "choose_zero": "For the second repeat, both options are open again. I'll choose zero. Those two repeats give me one, then zero.",
    "prefix": "This group can make that beginning, or any other row of binary digits. If I do zero repeats, it can give me an empty beginning too.",
    "split": "Come back to the string we started with. Cover its last digit for a moment. You're left with one, then zero. That's the part before the end.",
    "reserve": "Start writing our rule by reserving the last place. It must be one, so write a plain one for that job.",
    "assemble": "What goes before it? The repeated choice we just built. Put that group first, then put the required one after it. Now we have the whole pattern.",
    "build_prefix": "Let's make our example using the pattern. The group supplies the first two digits. Choose one first, then choose zero.",
    "build_suffix": "Now stop repeating. The one outside the group supplies the last digit. That's how the pattern builds this entire row.",
    "try_ten": "What happens with the other row from the start? Its last digit is zero. There's no way to give that digit to the plain one at the end, so this row fails.",
    "predict": "Now try the string with just one digit, a single one. Can it fit the pattern? Think about what the repeated part would have to make.",
    "reveal_one": "It fits. Set the number of repeats to zero. The group leaves an empty beginning, and the required one still fills the last place.",
    "empty_fails": "Could the entire row be empty? The group can be empty, but the last one still needs a place. So the empty string fails.",
    "both_ways": "Here's the reasoning you can write in an exam. Every row the pattern makes ends with that plain one. And take any binary row ending in one.",
    "split_any": "Separate its final one. The group can make every digit before it, in order. The final one matches what's left. That's why this pattern covers exactly the rows we wanted.",
    "finish": "When you try a new rule, ask yourself what must be there, and what can vary. In the walkthrough you can replay any move, then try writing a new pattern yourself.",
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


def text(value, size, color=INK, *, mono=False, bold=False):
    return Text(value, font="Menlo" if mono else "Avenir Next", font_size=size,
                fill_color=color, weight="BOLD" if bold else "NORMAL")


def left(item, x, y):
    return item.move_to(point(x + item.get_width() / 2, y))


def box(width, height, x, y, *, fill_color=PANEL, border=LINE):
    return RoundedRectangle(
        width=width, height=height, corner_radius=0.13,
        stroke_color=border, stroke_width=1.8, fill_color=fill_color, fill_opacity=1,
    ).move_to(point(x, y))


def tile(value, x, y, color=INK):
    fill_color = {TEAL: "#214C48", GOLD: "#423827", RED: "#4A303B"}.get(color, PANEL)
    border = LINE if color == INK else color
    return VGroup(box(0.92, 0.97, x, y, fill_color=fill_color, border=border),
                  text(value, 51, color, mono=True, bold=True).move_to(point(x, y)))


def tag(value, x, y, color=MUTED, size=28):
    return text(value, size, color, bold=True).move_to(point(x, y))


def row(word, x, y, *, last=INK):
    return VGroup(*[
        tile(digit, x + i * 1.02, y, last if i == len(word) - 1 else INK)
        for i, digit in enumerate(word)
    ])


class RegexFilm(Scene):
    default_camera_config = {"background_color": BG}

    def construct(self):
        self.content = VGroup()
        self.chapter_marks = []
        self.add(
            left(text("FOUNDATIONS  /  WRITING PATTERNS", 22, TEAL, bold=True), -6.30, 3.55),
            Line(point(-6.3, 2.45), point(6.3, 2.45), stroke_color=LINE, stroke_width=2),
            box(12.6, 4.72, 0, -0.06, fill_color="#112131"),
            box(12.6, 1.16, 0, -3.03, fill_color="#162B3C"),
        )
        model_dir = Path(os.environ.get("CD_TTS_DIR", Path.home() / ".local/share/compiler-study-tts"))
        with TemporaryDirectory(prefix="regex-film-voice-") as scratch:
            self.voice_dir = Path(scratch)
            run([str(model_dir / "venv/bin/python"), "-c", SYNTHESIZE, str(model_dir), scratch],
                input=json.dumps(SPEECH), text=True, check=True)
            self.whole_row()
            self.choice()
            self.joining()
            self.star()
            self.grouping()
            self.ending()
            self.verify_pattern()
        if timeline := os.environ.get("CD_REGEX_TIMELINE"):
            timing = {"chapters": self.chapter_marks, "duration": round(self.get_time(), 3)}
            Path(timeline).write_text(json.dumps(timing, indent=2) + "\n", encoding="utf-8")

    def chapter(self, index, *items):
        title, step = CHAPTERS[index]
        self.chapter_marks.append({"title": title, "step": step, "time": round(self.get_time(), 3)})
        print(f"{self.get_time():.2f} | {title}", flush=True)
        if len(self.content):
            self.play(FadeOut(self.content), run_time=0.20)
        heading = left(text(title, 47, bold=True), -6.30, 2.99)
        marks = VGroup(*[
            Line(point(3.77 + 0.36 * i, 3.56), point(4.04 + 0.36 * i, 3.56),
                 stroke_color=TEAL if i <= index else LINE, stroke_width=4)
            for i in range(len(CHAPTERS))
        ])
        self.content = VGroup(heading, marks, *items)
        self.play(FadeIn(self.content), run_time=0.30)

    def cue(self, key, motion=None, *, at=0.32, hold=0.70):
        path = self.voice_dir / f"{key}.wav"
        with wave.open(str(path)) as clip:
            duration = clip.getnframes() / clip.getframerate()
        caption = text(fill(SPEECH[key], width=86), 27)
        if caption.get_height() > 0.92:
            caption.set_height(0.92)
        if caption.get_width() > 11.95:
            caption.set_width(11.95)
        self.add(left(caption, -5.99, -3.03))
        start = self.get_time()
        self.add_sound(str(path), time_offset=0.12)
        if motion:
            self.wait(0.12 + duration * at)
            motion()
        self.wait(max(0.12, start + duration + 0.12 + hold - self.get_time()))
        self.remove(caption)

    def reveal(self, *items):
        self.play(*(FadeIn(item) for item in items), run_time=0.38)
        self.content.add(*items)

    def copy(self, source, target):
        self.play(TransformFromCopy(source, target, path_arc=-0.16), run_time=0.68)
        self.content.add(target)

    def clear(self, *items):
        self.play(*(FadeOut(item) for item in items), run_time=0.24)
        self.content.remove(*items)

    def whole_row(self):
        left_row, right_row = row("101", -4.24, 0.78), row("10", 2.61, 0.78)
        self.chapter(0, left_row, right_row)
        self.cue("rows")
        focus_a = tile("1", -2.20, 0.78, TEAL)
        focus_b = tile("0", 3.63, 0.78, RED)
        self.cue("look", lambda: self.reveal(focus_a, focus_b), at=0.65)
        self.cue("lasts", lambda: self.reveal(tag("Ends in 1", -3.22, -0.21, TEAL),
                                              tag("Ends in 0", 3.12, -0.21, RED)))
        goal = tag("Write a rule for all binary strings ending in 1", 0, -1.46, GOLD, 29)
        self.cue("rule", lambda: self.reveal(goal))
        self.clear(*list(self.content)[2:])
        pattern = tile("1", 0, 1.21, GOLD)
        longer = row("10", 2.6, -0.37)
        self.reveal(pattern, tag("Pattern", 0, 1.93))
        self.cue("literal", lambda: self.copy(pattern, tile("1", -3.2, -0.37, TEAL)), at=0.60)
        self.reveal(tag("Whole row fits", -3.2, -1.24, TEAL))
        self.reveal(longer)
        self.cue("leftover", lambda: self.reveal(tile("0", 3.62, -0.37, RED),
                                                 tag("Extra digit", 3.10, -1.24, RED)), at=0.69)
        self.cue("whole", lambda: self.reveal(tag("Use the whole string", 0, -1.98, GOLD)))

    def choice(self):
        zero, one = tile("0", -1.24, 1.03), tile("1", 1.24, 1.03)
        self.chapter(1, zero, one, tag("One place to fill", 0, 1.88),
                     tag("First run", -2.38, -0.03), tag("Fresh run", 2.38, -0.03))
        self.cue("one_choice")
        bar = tag("|", 0, 1.03, GOLD, 44)

        def choose_left():
            self.reveal(bar)
            self.copy(zero, tile("0", -2.38, -0.96, TEAL))

        self.cue("bar", choose_left)
        self.cue("other", lambda: self.copy(one, tile("1", 2.38, -0.96, TEAL)), at=0.25)
        self.cue("one_side", lambda: self.reveal(tag("One run fills just one place", 0, -1.94, GOLD)))

    def joining(self):
        zero, one = tile("0", -0.52, 1.03, GOLD), tile("1", 0.52, 1.03, GOLD)
        self.chapter(2, tag("Pattern", 0, 1.88),
                     tag("First place", -1.20, -0.03), tag("Next place", 1.20, -0.03))
        self.cue("first_place", lambda: self.reveal(zero))
        self.copy(zero, tile("0", -1.20, -0.96, TEAL))
        self.cue("second_place", lambda: self.reveal(one))
        self.copy(one, tile("1", 1.20, -0.96, TEAL))
        self.cue("order", lambda: self.reveal(tag("Concatenation · use both in order", 0, -1.92, GOLD)))

    def star(self):
        letter, star = tile("a", -0.52, 1.03), tile("*", 0.52, 1.03, GOLD)
        self.chapter(3, tag("Before the final 1", 0, 1.28),
                     box(3.12, 0.92, -0.59, -0.05), tile("1", 1.64, -0.05, GOLD))
        self.cue("need_repeat")
        self.clear(*list(self.content)[2:])
        self.reveal(letter)
        self.cue("example_star", lambda: self.reveal(star), at=0.31)
        self.cue("zero_copies", lambda: self.reveal(tag("0 copies", -3.65, -0.04),
                                                    tag("Empty row · ε", -3.65, -0.97, TEAL)), at=0.53)
        self.cue("one_copy", lambda: self.reveal(tag("1 copy", 0, -0.04)))
        self.copy(letter, tile("a", 0, -0.97, TEAL))

        def twice():
            self.reveal(tag("2 copies", 3.55, -0.04))
            self.copy(letter, tile("a", 3.04, -0.97, TEAL))
            self.copy(letter, tile("a", 4.06, -0.97, TEAL))

        self.cue("two_copies", twice, at=0.15)
        self.cue("epsilon", lambda: self.reveal(tag("ε has no digits. 0 is one digit.", 0, -1.96, GOLD)))

    def group(self, x):
        frame = box(3.82, 1.2, x, 1.04, border=TEAL)
        zero, one = tile("0", x - 0.74, 1.04), tile("1", x + 0.74, 1.04)
        symbols = VGroup(*[
            text(symbol, 38, TEAL, mono=True).move_to(point(x + offset, 1.04))
            for symbol, offset in [("(", -1.57), ("|", 0), (")", 1.57)]
        ])
        return VGroup(frame, zero, one, symbols), zero, one

    def grouping(self):
        group, zero, one = self.group(-0.52)
        plain_choice = VGroup(tile("0", -1.26, 1.04),
                              tag("|", -0.52, 1.04, TEAL, 38), tile("1", 0.22, 1.04))
        self.chapter(4, plain_choice, tag("One choice", -0.52, 1.86))

        def wrap():
            self.clear(plain_choice)
            self.reveal(group)

        self.cue("wrap", wrap, at=0.64)
        self.cue("scope", lambda: self.reveal(tile("*", 1.94, 1.04, GOLD)), at=0.18)
        self.reveal(tag("Repeat 1", -0.61, -0.15, size=23), tag("Repeat 2", 0.59, -0.15, size=23))
        self.cue("choose_one", lambda: self.copy(one, tile("1", -0.52, -1.12, TEAL)), at=0.60)
        self.cue("choose_zero", lambda: self.copy(zero, tile("0", 0.50, -1.12, TEAL)), at=0.54)
        self.cue("prefix", lambda: self.reveal(tag("Both options stay available", 0, -1.97, GOLD)))

    def ending(self):
        example = row("101", -1.02, -0.99, last=GOLD)
        group, zero, one = self.group(-2.68)
        suffix = tile("1", 1.02, 1.04, GOLD)
        setup = tag("The row we started with", 0, 1.43)
        self.chapter(5, example, setup)
        self.cue("split", lambda: self.reveal(tag("Before the last digit", -0.51, -0.18, TEAL, 24),
                                              tag("Last", 1.02, -0.18, GOLD, 24)), at=0.65)
        self.clear(setup)
        self.cue("reserve", lambda: self.reveal(suffix, tag("Required final 1", 1.02, 1.87, GOLD)))
        self.cue("assemble", lambda: self.reveal(group, tile("*", -0.22, 1.04, TEAL),
                                                 tag("Any binary beginning", -2.40, 1.87, TEAL)))
        self.clear(example)
        self.reveal(*(box(0.94, 0.99, x, -0.99, border=GOLD if x == 1.02 else LINE)
                      for x in (-1.02, 0, 1.02)))

        def copy_start():
            self.copy(one, tile("1", -1.02, -0.99, TEAL))
            self.wait(0.60)
            self.copy(zero, tile("0", 0, -0.99, TEAL))

        self.cue("build_prefix", copy_start, at=0.64)
        self.cue("build_suffix", lambda: self.copy(suffix, tile("1", 1.02, -0.99, GOLD)), at=0.52)
        self.reveal(tag("101 matches", 0, -1.88, TEAL))
        self.wait(1.05)

    def verify_pattern(self):
        group, _, _ = self.group(-2.68)
        suffix = tile("1", 1.02, 1.04, GOLD)
        reject = row("10", 0, -0.99)
        pattern_board = (group, tile("*", -0.22, 1.04, TEAL), suffix,
                         tag("Any binary beginning", -2.40, 1.87, TEAL),
                         tag("Required final 1", 1.02, 1.87, GOLD))
        self.chapter(6, *pattern_board, reject)
        mismatch = tile("0", 1.02, -0.99, RED)
        wrong = tag("Last digit 0 ≠ required 1", 0, -1.89, RED)
        self.cue("try_ten", lambda: self.reveal(mismatch, wrong), at=0.36)
        self.clear(reject, mismatch, wrong)
        prompt = tag("Does the string 1 match?", 0, -1.88, GOLD, 30)
        candidate = tile("1", 1.02, -0.99)
        self.reveal(candidate, prompt)
        self.cue("predict", hold=4.6)
        self.clear(prompt)
        empty = tag("0 repeats · ε", -1.55, -0.99, TEAL, 27)

        def explain_one():
            self.reveal(empty)
            self.copy(suffix, tile("1", 1.02, -0.99, GOLD))
            self.reveal(tag("1 matches", 0, -1.88, TEAL))

        self.cue("reveal_one", explain_one, at=0.20)
        self.clear(*list(self.content)[2 + len(pattern_board):])
        self.reveal(box(1.01, 1.04, 1.02, -0.99, border=GOLD), empty)
        self.cue("empty_fails", lambda: self.reveal(tag("ε cannot fill the last place", 0, -1.88, RED)), at=0.56)
        self.clear(*list(self.content)[2 + len(pattern_board):])
        prefix = VGroup(box(3.1, 0.94, -1.22, -0.78, border=TEAL),
                        tag("Any binary beginning", -1.22, -0.78, TEAL, 24))

        def show_built():
            self.reveal(prefix)
            self.copy(suffix, tile("1", 1.02, -0.78, GOLD))
            self.reveal(tag("Every match ends in 1", -3.65, -1.77, TEAL, 27))

        self.cue("both_ways", show_built, at=0.26)
        self.cue("split_any", lambda: self.reveal(tag("Every binary string ending in 1 fits", 2.19, -1.77, TEAL, 27)))
        self.cue("finish", hold=1.35)
