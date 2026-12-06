"""A ManimGL study of one table lookup from the predictive parsing film."""

import json
import os
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
import wave

from manimlib import (
    DOWN, UP, CubicBezier, FadeIn, FadeOut, Line, Rectangle, Scene,
    ShowPassingFlash, Transform, TransformFromCopy, VGroup,
)

from predictive_film import (
    BG, GOLD, INK, MUTED, PANEL, SYNTHESIZE, TEAL, at, box, centered,
    grid_cell, left, tile,
)


SPEECH = (
    "We've read a, then two b's. Capital B is on top of the stack. The closing a is still unread.",
    "The stack top picks row B.",
    "The unread a picks column a. The row and column meet at B goes to epsilon.",
    "Epsilon means the middle is finished. Remove B from the stack. The closing a is still waiting.",
    "Now match the two a's. Remove the a from the stack and advance the input. Both sides reach the end marker.",
)


def band(width, height, x, y, color):
    return Rectangle(
        width=width, height=height, stroke_width=0, fill_color=color, fill_opacity=0.12,
    ).move_to(at(x, y)).set_z_index(1)


class LookaheadStudy(Scene):
    default_camera_config = {"background_color": BG}

    def construct(self):
        model = Path(os.environ.get("CD_TTS_DIR", Path.home() / ".local/share/compiler-study-tts"))
        with TemporaryDirectory(prefix="lookahead-study-") as scratch:
            run(
                [str(model / "venv/bin/python"), "-c", SYNTHESIZE, str(model), scratch],
                input=json.dumps(SPEECH), text=True, check=True,
            )
            self.voice = Path(scratch)
            self.show_lookup()

    def cue(self, index, caption, *, motion=None, hold=0.55):
        voice = self.voice / f"{index}.wav"
        with wave.open(str(voice)) as wav:
            duration = wav.getnframes() / wav.getframerate()
        next_caption = left(caption, -5.73, -3.06, 30, INK, width=11.45)
        self.remove(self.caption)
        self.caption = next_caption
        self.add(self.caption)
        end = self.get_time() + duration + hold + 0.12
        self.add_sound(str(voice), time_offset=0.12)
        if motion:
            motion()
        self.wait(max(0.13, end - self.get_time()))

    def show_lookup(self):
        self.caption = VGroup()
        self.add(
            left("Which rule finishes the middle?", -6, 3.40, 57, bold=True),
            left("Input a b b a   ·   S → a B a     B → b B | ε", -6, 2.88, 28, MUTED, mono=True),
            left("STACK · TOP ON RIGHT", -5.9, 2.16, 23, TEAL, bold=True),
            left("UNREAD INPUT · FROM LEFT", 1.43, 2.16, 23, GOLD, bold=True),
            box(11.95, 1.46, 0, -1.68, fill_color=PANEL),
            box(11.95, 0.80, 0, -3.06, fill_color=PANEL),
            left("STACK", -5.73, -1.16, 21, MUTED, bold=True),
            left("UNREAD INPUT", -3.35, -1.16, 21, MUTED, bold=True),
            left("ACTION ON PAPER", -0.81, -1.16, 21, MUTED, bold=True),
        )
        stack_end = tile("$", -5.48, 1.52)
        stack_a = tile("a", -4.50, 1.52)
        stack_b = tile("B", -3.52, 1.52, TEAL)
        input_a = tile("a", 1.86, 1.52, GOLD)
        input_end = tile("$", 2.84, 1.52)
        cursor = Line(at(1.46, 1.04), at(2.26, 1.04), stroke_color=GOLD, stroke_width=4)
        self.add(stack_end, stack_a, stack_b, input_a, input_end, cursor)

        row_x, col_a, col_b, col_end = -4.65, -2.52, 0.48, 3.48
        header_y, row_s_y, row_b_y = 0.68, 0.07, -0.56
        heading_a = grid_cell("a", col_a, header_y, 2.96, 0.53, MUTED)
        row_b = grid_cell("B", row_x, row_b_y, 1.21, 0.63, MUTED)
        decision = grid_cell("B → ε", col_a, row_b_y, 2.96, 0.63)
        self.add(
            heading_a, row_b, decision,
            grid_cell("b", col_b, header_y, 2.96, 0.53, MUTED),
            grid_cell("$", col_end, header_y, 2.96, 0.53, MUTED),
            grid_cell("S", row_x, row_s_y, 1.21, 0.63, MUTED),
            grid_cell("S → a B a", col_a, row_s_y, 2.96, 0.63),
            grid_cell("·", col_b, row_s_y, 2.96, 0.63, MUTED),
            grid_cell("·", col_end, row_s_y, 2.96, 0.63, MUTED),
            grid_cell("B → b B", col_b, row_b_y, 2.96, 0.63),
            grid_cell("·", col_end, row_b_y, 2.96, 0.63, MUTED),
        )
        self.cue(0, "Capital B is on top. The closing a is still unread.")

        row_band = band(10.15, 0.55, -0.12, row_b_y, TEAL)
        col_band = band(2.88, 1.78, col_a, 0.04, GOLD)
        selection = box(2.92, 0.58, col_a, row_b_y, border=GOLD)
        selection.set_fill(opacity=0).set_stroke(width=3.5).set_z_index(2)
        row_key = centered("B", row_x, row_b_y, 29, TEAL, mono=True)
        column_key = centered("a", col_a, header_y, 29, GOLD, mono=True)

        def pick_row():
            self.wait(0.61)
            self.play(FadeOut(row_b[1]), TransformFromCopy(stack_b[1], row_key), run_time=0.62)
            self.play(FadeIn(row_band, shift=0.18 * DOWN), run_time=0.35)

        self.cue(1, "Stack top B picks the row.", motion=pick_row)

        def pick_column():
            self.wait(0.65)
            self.play(FadeOut(heading_a[1]), TransformFromCopy(input_a[1], column_key), run_time=0.58)
            self.play(FadeIn(col_band, shift=0.18 * DOWN), run_time=0.38)
            self.wait(0.84)
            self.play(FadeIn(selection), run_time=0.32)

        self.cue(2, "Unread a picks the column. Their cell says B → ε.", motion=pick_column)

        trace_expand = VGroup(
            left("$ a B", -5.73, -1.58, 27, INK, mono=True),
            left("a $", -3.35, -1.58, 27, INK, mono=True),
        )
        rule_copy = left("B → ε", -0.81, -1.58, 27, GOLD, mono=True)
        trace_match = VGroup(
            left("$ a", -5.73, -2.00, 27, INK, mono=True),
            left("a $", -3.35, -2.00, 27, INK, mono=True),
            left("Match a", -0.81, -2.00, 27, INK, mono=True),
        )

        def expand():
            self.wait(0.52)
            self.play(FadeIn(trace_expand), TransformFromCopy(decision[1], rule_copy), run_time=0.67)
            self.wait(1.10)
            self.play(FadeOut(stack_b, shift=0.28 * UP),
                      Transform(stack_a, tile("a", -4.50, 1.52, TEAL)), run_time=0.55)

        self.cue(3, "Apply B → ε. Remove B and leave the input cursor on a.", motion=expand)

        def match():
            self.wait(0.68)
            self.play(
                FadeIn(trace_match), FadeOut(row_band), FadeOut(col_band), FadeOut(selection),
                Transform(row_key, row_b[1].copy()), Transform(column_key, heading_a[1].copy()),
                run_time=0.45,
            )
            link = CubicBezier(at(-4.06, 1.57), at(-2.78, 1.98), at(0.13, 1.98), at(1.42, 1.57),
                               stroke_color=GOLD, stroke_width=3.5)
            self.play(ShowPassingFlash(link, time_width=0.48), run_time=0.78)
            self.play(FadeOut(stack_a, shift=0.24 * UP), FadeOut(input_a),
                      Transform(stack_end, tile("$", -5.48, 1.52, TEAL)),
                      Transform(input_end, tile("$", 2.84, 1.52, GOLD)),
                      cursor.animate.shift(at(0.98, 0)), run_time=0.64)
            end = left("$  /  $    Accept", 2.25, -2.00, 27, TEAL, mono=True)
            self.play(FadeIn(end), run_time=0.32)

        self.cue(4, "Match a. Only now does the input advance to $.", motion=match, hold=1.35)
