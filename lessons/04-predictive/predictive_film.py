"""Render Predictive parsing with ManimGL and the local Kokoro Heart model.

At the project root, invoke the project's manimgl with:
    lessons/04-predictive/predictive_film.py PredictiveFilm -w -q --hd --fps 30
Set CD_PREDICTIVE_TIMELINE to a JSON output path for the chapter timings.
Set CD_TTS_DIR to override ~/.local/share/compiler-study-tts.
"""

import json
import os
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
from textwrap import fill
import wave

import numpy as np
from manimlib import FadeIn, FadeOut, Line, RoundedRectangle, Scene, Text, TransformFromCopy, VGroup


BG = "#0D1824"
PANEL = "#142637"
SURFACE = "#102030"
LINE = "#36516B"
INK = "#F2F6FA"
MUTED = "#B9CEE1"
TEAL = "#A4EED7"
GOLD = "#FFD194"
RED = "#FFB8BF"
GREEN_BOX = "#204740"
GOLD_BOX = "#473B2B"
RED_BOX = "#482E3C"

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
kokoro = Kokoro.from_session(session, str(model / "voices-v1.0.bin"))
for number, wording in enumerate(json.load(sys.stdin)):
    samples, rate = kokoro.create(
        wording, voice="af_heart", speed=0.93, sentence_pause=0.30, clause_pause=0.12,
    )
    soundfile.write(out / f"{number}.wav", samples, rate)
"""

SPEECH = {
    "open": "Will this rule allow a, b, b, a? Look at how the row is built. There is an a on each end. The middle can hold any number of b's, even zero.",
    "rules": "Capital S names the whole row. Capital B names the middle. An arrow tells us how to replace a name. A little a or b is a token that appears in the input.",
    "choices": "The bar means choose one side. B can make one b and leave B for the rest, or choose the empty string. This sign is epsilon. It contributes zero tokens.",
    "peek": "After we match the first a, two choices are open for B. The next unread token is b. We can peek at it to choose the b rule. This peek is called lookahead.",
    "predictive": "We want one peek to decide the rule without trying an alternative and coming back. That's predictive parsing. Two kinds of grammar rule can get in the way.",
    "loop": "Suppose the B rule put B first, before the little b. Try that choice twice. B comes right back to the left each time. A top down parser needs to handle that B before matching a token.",
    "recursion": "A rule that starts its right side with its own name has direct left recursion. To rewrite it, first identify the choice that lets B get out of the loop. Here that choice is epsilon.",
    "rest": "Put that ordinary choice first. Epsilon contributes nothing, so B goes straight to a fresh name, B prime. B prime makes each extra b before asking for another one. Epsilon lets it stop.",
    "same": "Both versions make zero or more b's. The little b now comes before the repeated name. We can drop the extra name here and call the middle B again, as in the lecture.",
    "prefix": "Here's a separate grammar problem. All three choices for Q begin with a. A single lookahead of a cannot tell us which one to choose. Let's do the shared part once.",
    "factor": "Move the a outside the choice. A new name, Q prime, holds what's left on each side. One side has b left. One has c left. The plain a has nothing left, so give it epsilon.",
    "delay": "This rewrite is called left factoring. The parser uses one shared rule for a and postpones the choice until after it matches a. We still need to check the new table for conflicts.",
    "first_b": "Back to our lecture grammar. Ask what can appear first when we expand B. One rule starts with b. The other can disappear entirely. Write b and epsilon in FIRST of B.",
    "first_ba": "Now ask what can start the sequence B followed by a. A b can start it because B can supply b. B can also disappear, so the a behind it can move into first place.",
    "first_stop": "Epsilon is absent from FIRST of B a, because the little a cannot disappear. S begins with a terminal as well, so FIRST of S contains just a.",
    "follow_a": "For FOLLOW, look for what can be right after a name as we expand from the start. In S goes to a B a, cover B and look right. The final a goes in FOLLOW of B.",
    "follow_dollar": "We write a dollar sign after the whole input to mark its end. S names the whole input, so FOLLOW of S gets dollar. Here the final a stands between B and that marker.",
    "follow_pass": "Another way to get a FOLLOW token is to inherit it. If B were last in S's rule, or everything after B could disappear, whatever followed S could also follow B. Our actual B is followed by a required a.",
    "follow_fix": "For any grammar, start with dollar for the start symbol. Then scan every right side. Take the FIRST tokens of what follows each name. If the rest can vanish, also copy FOLLOW from the left side. Repeat until no set grows.",
    "grid": "Make one row for each grammar name and one column for each token, plus the end marker. We'll use the first token each right side can make to place its production.",
    "first_cells": "S goes to a B a belongs under a. B goes to b B belongs under b. Those choices can each make the corresponding token first.",
    "which_cell": "Where would you put B goes to epsilon? Look at FOLLOW of B. Which column tells us it's safe to finish the middle?",
    "follow_cell": "Use the a column. That a is for the next part of the string. This production makes nothing and leaves a unread. There is no epsilon column. A blank cell means error.",
    "ll1": "Each cell has at most one production. That's our check that this grammar is L L one. Read left to right, expand the leftmost unfinished name, and use one unread token to choose each rule.",
    "stack": "Now trace the lecture input. A stack is a list of what we still expect, and we work from its top. The top is written on the right. The leftmost unread token is our lookahead.",
    "push": "Start with S on top and a as the lookahead. Look up row S, column a. Pop S. Push the right side backwards so its first a ends up on top. The input stays where it was.",
    "match_a": "Now the top a matches the lookahead a. Pop the a and move to the next token. Those two changes happen together when we match.",
    "first_repeat": "B is now on top, and the next token is b. Row B, column b tells us to replace B with b B. Push B first, then b. The b can now match.",
    "match_b1": "Match the first b. The middle still has B on top, and the input now points to the second b.",
    "second_repeat": "The same lookup gives the same production. We push B, then b, to put the second expected b on top.",
    "match_b2": "Match this b. Lookahead is now a. We are still deciding what B should do.",
    "exit_predict": "Which production will row B, column a give us? Will this move use up the a? Think it through before the trace moves.",
    "empty_pop": "Use B goes to epsilon. Pop B and push nothing. The a that's already on the stack takes over, and the unread a stays in place.",
    "last_a": "Now match the last a. Both the stack top and the input show dollar. That's when we accept.",
    "trace_paper": "On paper, write the stack and input before each action. The expansion rows give the leftmost derivation. Match rows show the token moves.",
    "boundary": "Could a a work? Yes. After matching the first a, B sees a right away. It takes epsilon and the final a matches. Zero b's are allowed.",
    "near_miss": "Now try a b b with the closing a missing. After both b's match, B sees dollar. Row B, column dollar is blank. Stop there with an error.",
    "conflict": "A blank cell reports a bad move for the current input. A conflict means two different rules claim the same cell. Try this tiny grammar. In row A, the rule A goes to a is placed under a by FIRST.",
    "conflict_follow": "FOLLOW of A also contains a because the start rule has a after A. So A goes to epsilon lands in the same cell. A single unread a cannot tell us whether this a belongs to A or to the next part.",
    "finish": "To show your work in an exam, write your rewrites, your sets, and your table. Name the conflicting cell if there is one. Otherwise, trace by moving input only on matches. Now try a fresh example on paper.",
}


def at(x, y):
    return np.array([x, y, 0.0])


def label(value, size, color=INK, *, width=None, mono=False, bold=False):
    item = Text(
        value, font="Menlo" if mono else "Avenir Next", font_size=size,
        fill_color=color, weight="BOLD" if bold else "NORMAL",
    )
    if width and item.get_width() > width:
        item.set_width(width)
    return item


def left(value, x, y, size, color=INK, **kwargs):
    item = label(value, size, color, **kwargs)
    return item.move_to(at(x + item.get_width() / 2, y))


def centered(value, x, y, size, color=INK, **kwargs):
    return label(value, size, color, **kwargs).move_to(at(x, y))


def box(w, h, x, y, *, fill_color=PANEL, border=LINE):
    return RoundedRectangle(
        width=w, height=h, corner_radius=0.12, stroke_color=border,
        stroke_width=1.6, fill_color=fill_color, fill_opacity=1,
    ).move_to(at(x, y))


def tile(value, x, y, color=INK, *, w=0.80, h=0.72):
    fills = {TEAL: GREEN_BOX, GOLD: GOLD_BOX, RED: RED_BOX}
    return VGroup(
        box(w, h, x, y, fill_color=fills.get(color, PANEL), border=LINE if color == INK else color),
        centered(value, x, y, 34, color, mono=True, bold=True),
    )


def row(name, value, x, y, *, w=4.80, color=INK):
    return VGroup(
        box(w, 0.97, x, y),
        left(name, x - w / 2 + 0.20, y + 0.26, 20, MUTED, bold=True, width=w - 0.40),
        left(value, x - w / 2 + 0.20, y - 0.14, 33, color, mono=True, width=w - 0.40),
    )


def rule(value, x, y, color=INK, *, w=4.80):
    return VGroup(box(w, 0.73, x, y), centered(value, x, y, 34, color, mono=True, width=w - 0.36))


def grid_cell(value, x, y, w, h, color=INK):
    fills = {TEAL: GREEN_BOX, GOLD: GOLD_BOX, RED: RED_BOX}
    return VGroup(
        box(w - 0.07, h - 0.07, x, y, fill_color=fills.get(color, PANEL),
            border=LINE if color == INK or color == MUTED else color),
        centered(value, x, y, 28, color, mono=True, width=w - 0.19),
    )


class PredictiveFilm(Scene):
    default_camera_config = {"background_color": BG}

    def construct(self):
        self.scene_items = []
        self.chapters = []
        self.add(
            left("COMPILER DESIGN  /  PREDICTIVE PARSING", -6.22, 3.54, 23, TEAL, bold=True),
            Line(at(-6.23, 2.50), at(6.23, 2.50), stroke_color=LINE, stroke_width=2),
            box(12.50, 4.70, 0, 0.02, fill_color=SURFACE),
            box(12.50, 1.16, 0, -3.02, fill_color=PANEL),
        )
        default_model = Path.home() / ".local/share/compiler-study-tts"
        model = Path(os.environ.get("CD_TTS_DIR", default_model))
        with TemporaryDirectory(prefix="predictive-voice-") as scratch:
            self.voice_dir = Path(scratch)
            run(
                [str(model / "venv/bin/python"), "-c", SYNTHESIZE, str(model), scratch],
                input=json.dumps(list(SPEECH.values())), text=True, check=True,
            )
            self.voice_paths = dict(zip(SPEECH, (self.voice_dir / f"{i}.wav" for i in range(len(SPEECH)))))
            self.preview_input()
            self.remove_recursion()
            self.factor()
            self.first_sets()
            self.follow_sets()
            self.build_table()
            self.trace()
            self.check_limits()
        if timeline := os.environ.get("CD_PREDICTIVE_TIMELINE"):
            timing = {"chapters": self.chapters, "duration": round(self.get_time(), 3)}
            Path(timeline).write_text(json.dumps(timing, indent=2) + "\n", encoding="utf-8")

    def chapter(self, title, step, *items):
        time = round(self.get_time(), 3)
        self.chapters.append({"title": title, "step": step, "time": time})
        print(f"{time:.2f} | {title}", flush=True)
        if self.scene_items:
            self.clear(*self.scene_items)
        heading = left(title, -6.22, 2.99, 45, bold=True, width=11.5)
        self.reveal(heading, *items)

    def reveal(self, *items):
        self.play(*(FadeIn(item) for item in items), run_time=0.30)
        self.scene_items.extend(items)

    def clear(self, *items):
        self.play(*(FadeOut(item) for item in items), run_time=0.22)
        for item in items:
            self.scene_items.remove(item)

    def copy(self, source, target):
        self.play(TransformFromCopy(source, target, path_arc=-0.13), run_time=0.55)
        self.scene_items.append(target)

    def cue(self, key, motion=None, *, at_fraction=0.28, hold=0.48):
        path = self.voice_paths[key]
        with wave.open(str(path)) as clip:
            duration = clip.getnframes() / clip.getframerate()
        caption = left(fill(SPEECH[key], width=96), -5.96, -3.02, 26, width=11.91)
        if caption.get_height() > 0.94:
            caption.set_height(0.94)
            caption.move_to(at(-5.96 + caption.get_width() / 2, -3.02))
        self.add(caption)
        start = self.get_time()
        self.add_sound(str(path), time_offset=0.12)
        if motion:
            self.wait(0.12 + duration * at_fraction)
            motion()
        self.wait(max(0.12, start + duration + 0.12 + hold - self.get_time()))
        self.remove(caption)

    def preview_input(self):
        token_tiles = [tile(value, 1.05 + i * 1.13, 0.48, TEAL if value == "a" else INK)
                       for i, value in enumerate("abba")]
        self.chapter(
            "Can the grammar make a b b a?", 1,
            left("INPUT TO CHECK", 0.65, 1.34, 21, TEAL, bold=True),
            left("Each box is one token.", 0.65, -0.25, 27, MUTED),
            *token_tiles,
        )
        self.cue("open", lambda: self.reveal(
            left("one a  ·  zero or more b's  ·  one a", 0.65, -1.26, 27, GOLD, width=5.3),
        ))
        self.cue("rules", lambda: self.reveal(row("The whole row", "S → a B a", -3.20, 0.90, color=TEAL)))
        self.cue("choices", lambda: self.reveal(row("The middle", "B → b B | ε", -3.20, -0.37, color=GOLD)))
        peek = tile("b", 2.18, 0.48, GOLD)
        self.cue("peek", lambda: self.reveal(peek, left("Lookahead", 1.62, -0.79, 23, GOLD, bold=True)))
        self.cue("predictive")

    def remove_recursion(self):
        original = rule("B → B b | ε", -3.25, 1.30, GOLD)
        self.chapter(
            "Remove direct left recursion", 3,
            left("B returns on the left", -5.65, 1.93, 24, MUTED, bold=True),
            original,
        )
        self.cue("loop", lambda: self.reveal(
            left("B  ⇒  B b  ⇒  B b b", -5.58, 0.24, 34, GOLD, mono=True, width=4.9),
        ))
        self.cue("recursion", lambda: self.reveal(
            row("β · the choice that starts the result", "β = ε", -3.25, -0.63, color=TEAL),
            row("α · what was after the first B", "α = b", -3.25, -1.72),
        ))
        self.cue("rest", lambda: self.reveal(
            row("Start with β  ·  B → β B′", "B → B′", 3.26, 1.30, color=TEAL),
            row("Repeat α or stop  ·  B′ → α B′ | ε", "B′ → b B′ | ε", 3.26, 0.08, color=GOLD),
        ))
        self.cue("same", lambda: self.reveal(
            row("Drop the spare name in this example", "B → b B | ε", 3.26, -1.18, color=TEAL),
        ))

    def factor(self):
        self.chapter(
            "Left-factor a shared beginning", 5,
            left("SEPARATE REWRITE EXAMPLE", -5.73, 1.88, 21, TEAL, bold=True),
            rule("Q → a b | a c | a", -3.16, 1.11, GOLD, w=5.10),
        )
        beginnings = [tile("a", -4.92 + i * 1.77, 0.08, GOLD) for i in range(3)]
        self.cue("prefix", lambda: self.reveal(*beginnings))
        self.cue("factor", lambda: self.reveal(
            row("Write the shared a once", "Q → a Q′", 3.18, 1.11, w=5.10, color=TEAL),
            row("Keep the three possible remainders", "Q′ → b | c | ε", 3.18, -0.15, w=5.10, color=GOLD),
        ))
        self.cue("delay", lambda: self.reveal(
            left("Match a, then decide what Q′ makes.", 0.63, -1.23, 28, TEAL, width=5.20),
            left("Test the rewritten grammar by building its table.", -5.70, -1.92, 25, MUTED),
        ))

    def first_sets(self):
        self.chapter("FIRST asks what can start here", 6,
                     rule("S → a B a", -3.20, 1.22), rule("B → b B | ε", 3.20, 1.22))
        self.cue("first_b", lambda: self.reveal(row("FIRST(B)", "{ b, ε }", -3.20, -0.03, color=TEAL)))
        b_tile = tile("B", 1.09, 0.05, TEAL)
        a_tile = tile("a", 2.07, 0.05, GOLD)
        self.reveal(b_tile, a_tile)
        self.cue("first_ba", lambda: self.reveal(
            left("B can vanish, so a can come first.", 2.78, 0.05, 23, GOLD, width=3.13),
            row("FIRST(B a)", "{ b, a }", 3.20, -1.16, color=GOLD),
        ), at_fraction=0.48)
        self.cue("first_stop", lambda: self.reveal(row("FIRST(S)", "{ a }", -3.20, -1.16, color=TEAL)))

    def follow_sets(self):
        start = tile("S", -3.12, 0.98, TEAL)
        inside = [tile(value, -0.72 + i * 0.98, 0.98, GOLD if value == "B" else INK)
                  for i, value in enumerate(("a", "B", "a", "$"))]
        self.chapter("FOLLOW asks what can come after", 8, start, *inside,
                     centered("⇒", -1.98, 0.98, 36, MUTED, mono=True))
        follow_b = row("FOLLOW(B)  ·  read just after B", "{ a }", 3.16, -0.35, color=GOLD)
        self.cue("follow_a", lambda: self.copy(inside[2], follow_b))
        self.cue("follow_dollar", lambda: self.copy(
            inside[3], row("FOLLOW(S)  ·  start symbol", "{ $ }", -3.18, -0.35, color=TEAL),
        ))
        self.cue("follow_pass", lambda: self.reveal(
            left("If B were last  ·  S → a B", -5.58, -1.33, 29, MUTED, mono=True),
            left("Then B would inherit $ from S.", 0.77, -1.33, 26, GOLD, width=5.20),
        ))
        self.cue("follow_fix", lambda: self.reveal(
            left("Take FIRST of the suffix without ε. If the suffix can vanish, also inherit FOLLOW.", -5.58,
                 -1.91, 24, TEAL, width=11.20),
        ))

    def build_table(self):
        self.chapter("Build the LL(1) table", 10)
        columns = (("a", -1.35), ("b", 1.60), ("$", 4.55))
        header = [grid_cell(value, x, 1.56, 2.90, 0.52, MUTED) for value, x in columns]
        names = [grid_cell(name, -4.18, y, 2.59, 0.80, MUTED) for name, y in (("S", 0.87), ("B", 0.02))]
        empty = {(name, value): grid_cell("·", x, y, 2.90, 0.80, MUTED)
                 for name, y in (("S", 0.87), ("B", 0.02)) for value, x in columns}
        self.cue("grid", lambda: self.reveal(*header, *names, *empty.values()))
        first_s = grid_cell("S → a B a", -1.35, 0.87, 2.90, 0.80, TEAL)
        first_b = grid_cell("B → b B", 1.60, 0.02, 2.90, 0.80, TEAL)

        def fill_first():
            self.clear(empty["S", "a"], empty["B", "b"])
            self.reveal(first_s, first_b, left("FIRST gives the starting-token cells.", -5.44, -0.85, 28, TEAL))

        self.cue("first_cells", fill_first)
        self.cue("which_cell", hold=4.3)
        epsilon = grid_cell("B → ε", -1.35, 0.02, 2.90, 0.80, GOLD)

        def fill_follow():
            self.clear(empty["B", "a"])
            self.reveal(epsilon, left("FOLLOW(B) gives the finishing-token cell.", -5.44, -1.36, 28, GOLD))

        self.cue("follow_cell", fill_follow, at_fraction=0.24)
        self.cue("ll1", lambda: self.reveal(
            left("At most one rule in each cell  →  LL(1)", -5.44, -1.92, 25, INK, bold=True),
        ))

    def trace(self):
        self.chapter("Trace a b b a one action at a time", 13)
        self.reveal(
            left("STACK  /  TOP ON RIGHT", -5.55, 1.75, 22, TEAL, bold=True),
            left("INPUT  /  READ FROM LEFT", 0.53, 1.75, 22, GOLD, bold=True),
            box(5.48, 1.13, -2.98, 0.77), box(5.48, 1.13, 3.07, 0.77),
            box(11.54, 1.12, 0.05, -0.81),
        )

        def stack_tiles(stack):
            return [tile(token, -5.14 + i * 0.91, 0.77, TEAL if i == len(stack) - 1 else INK)
                    for i, token in enumerate(stack)]

        def input_tiles(unread):
            return [tile(token, 0.91 + i * 0.91, 0.77, GOLD if i == 0 else INK)
                    for i, token in enumerate(unread)]

        stack_text = "$S"
        stack = stack_tiles(stack_text)
        unread = input_tiles("abba$")
        action = left("Start with the end marker and S.", -5.38, -0.81, 31, MUTED)
        self.cue("stack", lambda: self.reveal(*stack, *unread, action))
        trace = (
            ("push", "$aBa", "abba$", "M[S, a] = S → a B a", "Push a, B, a. The input stays put."),
            ("match_a", "$aB", "bba$", "Match a", "Pop a and move one token right."),
            ("first_repeat", "$aBb", "bba$", "M[B, b] = B → b B", "Push B, then b. The input stays put."),
            ("match_b1", "$aB", "ba$", "Match b", "Pop b and move one token right."),
            ("second_repeat", "$aBb", "ba$", "M[B, b] = B → b B", "Push B, then b. The input stays put."),
            ("match_b2", "$aB", "a$", "Match b", "Pop b and move one token right."),
            ("empty_pop", "$a", "a$", "M[B, a] = B → ε", "Pop B. Keep the input on a."),
            ("last_a", "$", "$", "Match a  →  accept at $ / $", "Pop a and move to the end marker."),
        )
        for key, next_stack, next_input, wording, note in trace:
            if key == "empty_pop":
                self.clear(action)
                action = left("Predict M[B, a]. Will the input move?", -5.38, -0.81, 31, GOLD)
                self.reveal(action)
                self.cue("exit_predict", hold=4.2)

            old_action = action
            action = VGroup(
                left(wording, -5.38, -0.63, 33, TEAL, mono=True),
                left(note, -5.38, -1.06, 23, MUTED),
            )
            new_stack = stack_tiles(next_stack)
            same_bottom = 0
            for index, (old, new) in enumerate(zip(stack_text, next_stack)):
                if old != new or (index == len(stack_text) - 1) != (index == len(next_stack) - 1):
                    break
                same_bottom += 1
            new_stack[:same_bottom] = stack[:same_bottom]
            input_changed = key.startswith("match") or key == "last_a"
            new_input = input_tiles(next_input) if input_changed else unread

            def advance():
                self.clear(old_action, *stack[same_bottom:], *(unread if input_changed else ()))
                self.reveal(action, *new_stack[same_bottom:], *(new_input if input_changed else ()))

            self.cue(key, advance, at_fraction=0.63 if key in {"push", "empty_pop"} else 0.40)
            stack, unread = new_stack, new_input
            stack_text = next_stack
        self.cue("trace_paper", lambda: self.reveal(
            left("S  ⇒  a B a  ⇒  a b B a  ⇒  a b b B a  ⇒  a b b a", -5.50, -1.83, 26, INK,
                 mono=True, width=11.1),
        ))

    def check_limits(self):
        self.chapter(
            "Test a boundary, a near miss and a conflict", 22,
            row("Zero b's  ·  a a", "M[B, a] = B → ε", -3.12, 1.02, w=5.23),
            row("Missing final a  ·  a b b", "M[B, $] is blank", 3.12, 1.02, w=5.23),
        )
        self.cue("boundary", lambda: self.reveal(left("Accept", -5.51, 0.20, 27, TEAL, bold=True)))
        self.cue("near_miss", lambda: self.reveal(left("Error", 0.72, 0.20, 27, RED, bold=True)))
        rules = row("A separate grammar", "S → A a   A → a | ε", -3.12, -0.85, w=5.23)
        candidate = row("M[A, a]  ·  FIRST puts A → a here", "A → a", 3.12, -0.85, w=5.23, color=TEAL)
        self.cue("conflict", lambda: self.reveal(rules, candidate))

        def clash():
            self.clear(candidate)
            self.reveal(
                row("M[A, a]  ·  FOLLOW puts A → ε here too", "A → a  /  A → ε", 3.12, -0.85,
                    w=5.23, color=RED),
                left("Two distinct rules in one cell. The grammar fails the LL(1) test.", -5.51, -1.88, 25,
                     RED, width=11.0),
            )

        self.cue("conflict_follow", clash, at_fraction=0.44)
        self.cue("finish", hold=1.9)
