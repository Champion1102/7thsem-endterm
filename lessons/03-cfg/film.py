"""Render the two Contest 1 examples with ManimGL and Kokoro Heart.

From the project root with FFmpeg on PATH:
    mkdir -p /tmp/cd-cfg-film
    CD_CFG_TIMELINE=/tmp/cd-cfg-film/timeline.json PYTHONDONTWRITEBYTECODE=1 \
      /tmp/cd-manim-env/bin/manimgl lessons/03-cfg/film.py CfgFilm \
      -w -q --hd --fps 24 --video_dir /tmp/cd-cfg-film --file_name cfg-raw
"""

import json
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from textwrap import fill
import wave

import numpy as np
from manimlib import Circle, CubicBezier, FadeIn, FadeOut, Line, Polygon, RoundedRectangle, Scene, Text, VGroup


BG = "#111A29"
PANEL = "#172537"
BOX = "#1D3043"
LINE = "#3E5870"
INK = "#F4F7FA"
MUTED = "#B7C9DB"
TEAL = "#A7EEDB"
GOLD = "#FFD38D"
ROSE = "#FFB5AB"

CHAPTERS = (
    ("Read a grammar rule", 1),
    ("Choose which symbol to replace", 3),
    ("Read a parse tree", 5),
    ("Prove ambiguity", 7),
    ("Build a stack machine", 9),
    ("Write the PDA transitions", 11),
    ("Trace (())() one move at a time", 13),
    ("Check a near miss and the empty input", 16),
)

# Each cue pairs Heart's spoken explanation with a short, symbol-accurate caption.
SCRIPT = {
    "start": ("Read this word out loud. A, A, B. Can a small set of rules build it? We will start with one symbol and replace it until the word appears.",
              "Can these rules build aab? Start at S and replace one symbol at a time."),
    "xy": ("Start with capital S. The arrow says replace S with capital X, then capital Y, in that order. X and Y are places where we still have work to do.",
           "S → XY replaces S with two placeholders, X and Y, in that order."),
    "bar": ("The bar means or. One X can become two X's, or it can become a lowercase A. One Y can become two Y's, or it can become a lowercase B.",
            "X → XX | a gives two choices for one X. Y → YY | b gives two choices for one Y."),
    "terms": ("A placeholder is called a nonterminal. The lowercase letters are finished symbols, called terminals. We have a context-free grammar: every rule replaces one nonterminal, wherever it appears.",
              "Nonterminals S, X, Y can be replaced. Terminals a, b are finished. A CFG rule has one nonterminal on its left."),
    "lm": ("To make two A's, we need two X's. We'll use the leftmost method. At each line, find the first symbol that can still be replaced. Start by expanding X to X X.",
           "For a leftmost derivation, replace the first nonterminal each time. Here, the X in XY becomes XX."),
    "lm_mid": ("Three placeholders are waiting. Turn the first X into A. Now the first position is finished. Scan past it to the next X and turn that into A too.",
               "XXY ⇒ aXY ⇒ aaY. Scan past finished letters to find the next nonterminal."),
    "lm_end": ("Y is the only placeholder left. Replace it with B. The single arrow in the grammar gives us a rule. The double arrow in our working shows one use of a rule.",
               "aaY ⇒ aab. Use → for a rule and ⇒ for one derivation step."),
    "rm": ("Now build the same word rightmost first. This time Y becomes B before we touch X. Then X becomes two X's. Keep choosing the furthest unfinished symbol to the right.",
           "Rightmost derivation starts S ⇒ XY ⇒ Xb ⇒ XXb. Replace the last nonterminal on every line."),
    "rm_end": ("Turn the right X into A, then the left X into A. Both orders built the same word. To see whether they built the same structure, draw a tree.",
               "XXb ⇒ Xab ⇒ aab. Compare the structure by drawing a tree."),
    "root": ("Put S at the top. The top of a tree is called its root. The rule S goes to X Y gives it two children, X on the left and Y on the right.",
             "Root S uses S → XY. Draw children X and Y in exactly that order."),
    "children": ("Under X, draw two X's. Each then gives one A. Under Y, draw one B. Each branching point shows which rule was used there.",
                 "Draw both X children under X. X → a and Y → b put finished letters at the ends."),
    "yield": ("Read the ends, called leaves, from left to right. A, A, B. This is the tree's yield. Both earlier derivations have these same branches. They only chose a different order within the tree.",
              "Read the leaves left to right to get the yield aab. Both earlier derivations build this tree."),
    "witness": ("Here is Contest One, question one. Prove that this grammar is ambiguous. That means find one word with two different trees. Try adding one more A, while keeping just one B.",
                "Contest 1 Q1 asks for an ambiguity proof. Try aaab. One word with two valid trees is enough."),
    "predict": ("After X becomes two X's, only one of those needs to split again. Which one could it be? Take a moment and sketch each possibility.",
                "Pause and predict. After X → XX, which X can split to give three a leaves?"),
    "left_tree": ("For the first tree, split the left child. Two A's come from the left branch, and one comes from the right. Y still makes B.",
                  "Tree 1 splits the left X. The X subtree groups its leaves as (aa)a."),
    "right_tree": ("Now split the right child instead. This time one A comes from the left branch, and two come from the right. Both trees still read A, A, A, B.",
                   "Tree 2 splits the right X. Its grouping is a(aa). Both full trees yield aaab."),
    "proof": ("On paper, show both trees with their leaves. Then say they use different branches for the same word, so the grammar is ambiguous. One leftmost and one rightmost derivation of the same tree would only show a change of order.",
              "Write the witness aaab, draw both trees, and point to the changed branch. Finish with the ambiguity conclusion."),
    "brackets": ("Question three gives us a different grammar. Look at the short choice: open bracket, close bracket. This is an actual pair of input symbols. Every finished word from S must contain at least that pair.",
                 "Contest 1 Q3 has S → (S)S | (). Its short choice produces two brackets."),
    "nest": ("The long choice puts one unfinished S inside brackets and one after them. Use the short choice at both. You get a pair inside a pair, followed by another pair.",
             "S ⇒ (S)S ⇒ (())S ⇒ (())(). The two S symbols are separate jobs."),
    "pile": ("A stack is a pile. You can add to the top, called pushing, or remove from the top, called popping. Here the stack stores the grammar symbols we still expect.",
             "Push adds to the top. Pop removes the top. The stack holds symbols still to be handled."),
    "order": ("We'll draw the top at the left of the row. To replace S with open bracket, S, close bracket, S, push in reverse order. The opening bracket goes on last and becomes the next thing we see.",
              "TOP is on the left. Push S, ), S, ( in that order so ( is on top."),
    "machine": ("A pushdown automaton is a state machine with a stack. For this construction, one state is enough. Begin in Q with S on the stack. The machine will keep returning to Q.",
                "Start in q with stack S. The only state q loops for every move."),
    "expand": ("Add one loop for each production. The first slot is epsilon, which means read nothing. The second slot says pop S. After the slash, write the replacement the same way it appears in the production, with its first symbol at the new top.",
               "For a rule, write ε, S / right-hand side. Read no input, pop S, put the replacement's first symbol on top."),
    "match": ("Add one loop for each terminal that reads and pops the same symbol. Here we need one for opening brackets and one for closing brackets. The epsilon after the slash means push nothing.",
              "For a terminal t, write t, t / ε. Read t, pop t, push nothing."),
    "accept": ("To accept, we need both: no unread input and a completely empty stack. Write that acceptance condition with the diagram. A branch that guesses the wrong rule can get stuck. The machine accepts if at least one branch succeeds.",
               "Accept by empty stack with all input read. One successful branch is enough."),
    "trace_start": ("Let's check the machine on the longer word. The whole word is unread, and S is on the stack. Choose the longer production. Watch how the stack changes while the input stays put.",
                    "Start at (q, (())(), S). Expand S → (S)S without reading input."),
    "trace_first": ("The top and the next input are both opening brackets. Use the matching loop. It takes one bracket off the stack and uses one input bracket.",
                    "Match (. Pop it and advance the input by one position."),
    "trace_inner": ("Now the top S is the one inside the brackets. Pick the short production for it. No input moves. Then match its opening bracket, followed by its closing bracket.",
                    "Expand the inner S to (). Match its ( and ) one at a time."),
    "trace_outer": ("The next closing bracket was left by the first expansion. Match it. The stack now holds the trailing S, and the remaining input is one pair.",
                    "Match the outer ). The trailing S is now on top, with () still unread."),
    "trace_tail": ("Use the short production once more, then match both brackets. The last match empties the stack and finishes the input at the same time.",
                   "Expand the last S to (). Match ( and ). Both rows are empty, so accept."),
    "paper": ("On paper, write each snapshot in this order: state, unread input, stack. Here epsilon can show an empty field. Since Q never changes, you can keep it in a single table column.",
              "Use (state, unread input, stack with top at left). In a trace, ε can mark an empty input or stack."),
    "miss": ("Try open close, open close. The short choice matches the first pair but leaves another pair unread. If you pick the long choice, the first two symbols must both be opening brackets. The second symbol is closing, so that branch gets stuck too.",
             "()() fails both first choices. The short rule leaves input. The long rule needs a second ( before it can close."),
    "empty": ("What about no input at all? We start with S on the stack. Both choices require an opening bracket. There is nothing to match. The empty string cannot pass.",
              "ε is rejected. Every branch starts with S and must eventually match an opening bracket."),
    "recap": ("Try writing both contest answers with the screen covered. Draw two trees for one word. Then write two expansion loops, two matching loops, the starting stack, and the condition for acceptance.",
              "From memory, write the two trees and the four PDA loops. Include the initial stack and the acceptance rule."),
}

SYNTHESIZE = """
import json
import sys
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
        wording, voice="af_heart", speed=0.90, sentence_pause=0.35, clause_pause=0.11,
    )
    soundfile.write(out / f"{key}.wav", samples, rate)
"""


def pt(x, y):
    return np.array([x, y, 0.0])


def label(value, x, y, size=30, color=INK, *, mono=False, left=False, limit=None):
    item = Text(
        value, font="Menlo" if mono else "Avenir Next", font_size=size,
        fill_color=color, weight="MEDIUM",
    )
    if limit and item.get_width() > limit:
        item.set_width(limit)
    return item.move_to(pt(x + (item.get_width() / 2 if left else 0), y))


def panel(width, height, x, y, fill=BOX, border=LINE):
    return RoundedRectangle(
        width=width, height=height, corner_radius=0.11,
        stroke_color=border, stroke_width=1.55, fill_color=fill, fill_opacity=1,
    ).move_to(pt(x, y))


def tiles(word, x, y, focus=-1, width=0.57):
    symbols = word or "ε"
    pieces = VGroup()
    for i, symbol in enumerate(symbols):
        center = x + (i - (len(symbols) - 1) / 2) * (width + 0.09)
        color = GOLD if i == focus else TEAL if symbol.islower() and word else INK
        pieces.add(VGroup(
            panel(width, 0.61, center, y, "#2F3946" if i == focus else BOX,
                  GOLD if i == focus else LINE),
            label(symbol, center, y, 29, color, mono=True),
        ))
    return pieces


def tree_layers(tree, center, y, spacing, height, split=None):
    layers = {}
    next_leaf = 0

    def place(node, depth):
        nonlocal next_leaf
        name, *children = node
        level = layers.setdefault(depth, VGroup())
        row_y = y - depth * height
        if children:
            positions = [place(child, depth + 1) for child in children]
            x = (positions[0] + positions[-1]) / 2
            color = GOLD if len(children) == 2 and name == "X" and depth == split else TEAL
            for child_x in positions:
                layers[depth + 1].add_to_back(Line(
                    pt(x, row_y - 0.19), pt(child_x, row_y - height + 0.19),
                    stroke_color=color if color == GOLD else LINE, stroke_width=2.5,
                ))
        else:
            x = center + next_leaf * spacing
            next_leaf += 1
            color = GOLD
        level.add(label(name, x, row_y, 26, color, mono=True))
        return x

    place(tree, 0)
    return [layers[i] for i in sorted(layers)]


ONE_TREE = ("S", ("X", ("X", ("a",)), ("X", ("a",))), ("Y", ("b",)))
TREE_A = ("S", ("X", ("X", ("X", ("a",)), ("X", ("a",))), ("X", ("a",))), ("Y", ("b",)))
TREE_B = ("S", ("X", ("X", ("a",)), ("X", ("X", ("a",)), ("X", ("a",)))), ("Y", ("b",)))


def pda_state():
    return VGroup(
        Line(pt(3.23, 0.20), pt(3.75, 0.20), stroke_color=TEAL, stroke_width=2.6),
        Polygon(pt(3.84, 0.20), pt(3.68, 0.27), pt(3.68, 0.13),
                fill_color=TEAL, fill_opacity=1, stroke_width=0),
        Circle(radius=0.43, stroke_color=TEAL, stroke_width=2.7).move_to(pt(4.28, 0.20)),
        label("q", 4.28, 0.20, 31, TEAL, mono=True),
    )


def pda_loop():
    return VGroup(
        CubicBezier(pt(4.02, 0.55), pt(3.24, 1.5), pt(5.36, 1.5), pt(4.55, 0.55),
                    stroke_color=GOLD, stroke_width=2.5),
        Polygon(pt(4.55, 0.55), pt(4.61, 0.78), pt(4.75, 0.66),
                fill_color=GOLD, fill_opacity=1, stroke_width=0),
    )


class CfgFilm(Scene):
    default_camera_config = {"background_color": BG}

    def construct(self):
        self.items = {}
        self.heading = None
        self.marks = []
        self.add(
            label("COMPILER DESIGN  /  CFG, AMBIGUITY & PDA", -6.32, 3.55, 22, TEAL, left=True),
            panel(12.65, 4.76, 0, 0.01, PANEL),
            panel(12.65, 1.11, 0, -3.12, BOX),
        )
        with TemporaryDirectory(prefix="cfg-voice-") as scratch:
            self.voice_dir = Path(scratch)
            model = Path(os.environ.get("CD_TTS_DIR", Path.home() / ".local/share/compiler-study-tts"))
            subprocess.run(
                [str(model / "venv/bin/python"), "-c", SYNTHESIZE, str(model), scratch],
                input=json.dumps({key: cue[0] for key, cue in SCRIPT.items()}),
                text=True, check=True,
            )
            self.rules()
            self.orders()
            self.tree()
            self.ambiguity()
            self.stack()
            self.transitions()
            self.trace()
            self.edge_cases()
        if timeline := os.environ.get("CD_CFG_TIMELINE"):
            Path(timeline).write_text(json.dumps({
                "chapters": self.marks, "duration": round(self.get_time(), 3),
            }, indent=2) + "\n", encoding="utf-8")

    def chapter(self, index):
        title, step = CHAPTERS[index]
        self.marks.append({"title": title, "time": round(self.get_time(), 3), "step": step})
        print(f"{self.get_time():.2f} | {title}", flush=True)
        previous = list(self.items.values())
        if self.heading is not None:
            previous.append(self.heading)
        self.items.clear()
        self.heading = label(title, -6.32, 2.93, 44, left=True, limit=12.64)
        self.play(FadeIn(self.heading), *(FadeOut(item) for item in previous), run_time=0.36)

    def field(self, key, item):
        motions = [FadeIn(item, shift=pt(0, -0.1))]
        if key in self.items:
            motions.append(FadeOut(self.items[key]))
        self.play(*motions, run_time=0.29)
        self.items[key] = item

    def cue(self, key, motion=None, *, pause=0.68):
        path = self.voice_dir / f"{key}.wav"
        with wave.open(str(path)) as clip:
            duration = clip.getnframes() / clip.getframerate()
        caption = label(fill(SCRIPT[key][1], 85), -5.97, -3.12, 28, left=True, limit=11.94)
        self.add(caption)
        start = self.get_time()
        self.add_sound(str(path), time_offset=0.12)
        if motion:
            self.wait(0.95)
            motion()
        self.wait(max(0.2, start + duration + 0.12 + pause - self.get_time()))
        self.remove(caption)

    def note(self, wording, *, color=TEAL):
        self.field("note", label(wording, 0, -1.87, 27, color, limit=11.8))

    def grammar(self):
        return label("S → XY     X → XX | a     Y → YY | b", 0, 1.85, 28, TEAL, mono=True)

    def rules(self):
        self.chapter(0)
        self.field("grammar", self.grammar())
        self.field("goal", label("Build aab", 3.65, 0.86, 28, GOLD))
        self.field("target", tiles("aab", 3.65, 0.09))
        self.field("work", tiles("S", -2.5, 0.09, 0))
        self.cue("start")
        self.cue("xy", lambda: self.field("work", tiles("XY", -2.5, 0.09, 0)))
        self.cue("bar", lambda: self.field("choices", label("X → XX   or   X → a", -2.5, -0.83, 26, mono=True)))
        self.cue("terms", lambda: self.note("Nonterminals can change. Terminals are already finished."))

    def row(self, key, value, y, color=INK):
        self.field(key, label(value, -5.55, y, 31, color, mono=True, left=True, limit=11.0))

    def orders(self):
        self.chapter(1)
        self.field("grammar", self.grammar())
        self.row("lmd", "Leftmost    S ⇒ XY", 0.86)
        self.field("pointer", tiles("XY", 0, -1.14, 0))

        def first_left():
            self.field("pointer", tiles("XXY", 0, -1.14, 0))
            self.row("lmd", "Leftmost    S ⇒ XY ⇒ XXY", 0.86)

        self.cue("lm", first_left)

        def finish_left():
            self.field("pointer", tiles("aXY", 0, -1.14, 1))
            self.row("lmd", "Leftmost    S ⇒ XY ⇒ XXY ⇒ aXY", 0.86)
            self.wait(1.9)
            self.field("pointer", tiles("aaY", 0, -1.14, 2))
            self.row("lmd", "Leftmost    S ⇒ XY ⇒ XXY ⇒ aXY ⇒ aaY", 0.86)

        self.cue("lm_mid", finish_left)

        def left_yield():
            self.field("pointer", tiles("aab", 0, -1.14))
            self.row("lmd", "Leftmost    S ⇒ XY ⇒ XXY ⇒ aXY ⇒ aaY ⇒ aab", 0.86, TEAL)

        self.cue("lm_end", left_yield)
        self.field("pointer", tiles("XY", 0, -1.14, 1))
        self.row("rmd", "Rightmost   S ⇒ XY", -0.18)

        def first_right():
            self.field("pointer", tiles("Xb", 0, -1.14, 0))
            self.row("rmd", "Rightmost   S ⇒ XY ⇒ Xb", -0.18)
            self.wait(1.9)
            self.field("pointer", tiles("XXb", 0, -1.14, 1))
            self.row("rmd", "Rightmost   S ⇒ XY ⇒ Xb ⇒ XXb", -0.18)

        def right_yield():
            self.field("pointer", tiles("Xab", 0, -1.14, 0))
            self.row("rmd", "Rightmost   S ⇒ XY ⇒ Xb ⇒ XXb ⇒ Xab", -0.18)
            self.wait(1.9)
            self.field("pointer", tiles("aab", 0, -1.14))
            self.row("rmd", "Rightmost   S ⇒ XY ⇒ Xb ⇒ XXb ⇒ Xab ⇒ aab", -0.18, TEAL)

        self.cue("rm", first_right)
        self.cue("rm_end", right_yield)
        self.note("In each row, choose a nonterminal before choosing a rule.", color=GOLD)

    def tree(self):
        self.chapter(2)
        self.field("grammar", self.grammar())
        layers = tree_layers(ONE_TREE, -1.6, 1.05, 1.6, 0.68)
        self.field("root", layers[0])

        def lower_branches():
            self.field("layer2", layers[2])
            self.wait(0.92)
            self.field("layer3", layers[3])

        self.cue("root", lambda: self.field("layer1", layers[1]))
        self.cue("children", lower_branches)
        self.cue("yield", lambda: self.note("Leaves from left to right: aab"))

    def ambiguity(self):
        self.chapter(3)
        self.field("grammar", self.grammar())
        self.field("word", tiles("aaab", 0, 0.55))
        self.cue("witness")
        self.note("X → XX     Which child should split again?", color=GOLD)
        self.cue("predict", pause=7.0)
        self.field("word", label("Witness: aaab", 0, 1.37, 25, GOLD))
        self.note("A different branch must split to make the third a.")

        def reveal(key, tree, start):
            for index, layer in enumerate(tree_layers(tree, start, 0.87, 1.04, 0.50, split=2)):
                self.field(f"{key}{index}", layer)

        self.cue("left_tree", lambda: reveal("left", TREE_A, -4.9))
        self.cue("right_tree", lambda: reveal("right", TREE_B, 1.78))
        self.cue("proof", lambda: self.note("Same leaves aaab. Different branches. The grammar is ambiguous."))

    def stack(self):
        self.chapter(4)
        self.field("grammar", label("S → (S)S  |  ()", 0, 1.83, 37, TEAL, mono=True))
        self.cue("brackets", lambda: self.field("short", tiles("()", 3.45, 0.37)))
        self.cue("nest", lambda: self.row("nest", "S ⇒ (S)S ⇒ (())S ⇒ (())()", -0.45))
        self.field("short", label("TOP", -5.0, 0.40, 23, GOLD))
        self.cue("pile", lambda: self.field("stack", tiles("S", -3.83, 0.40, 0)))

        def reverse_push():
            for word in ("S", ")S", "S)S", "(S)S"):
                self.field("stack", tiles(word, -2.87, 0.40, 0))
                self.wait(0.66)

        self.cue("order", reverse_push)
        self.note("Stack top at left. The last thing pushed becomes the next thing used.")

    def transitions(self):
        self.chapter(5)
        self.field("grammar", label("Contest 1 Q3    S → (S)S | ()", 0, 1.87, 31, TEAL, mono=True))

        def show_state():
            self.field("state", pda_state())
            self.row("start", "Start in q with stack S", 1.07)

        def show_expands():
            self.field("loop", pda_loop())
            self.row("expand", "Expand      ε, S / (S)S    ε, S / ()", 0.38, GOLD)

        self.cue("machine", show_state)
        self.cue("expand", show_expands)
        self.cue("match", lambda: self.row("match", "Match       (, ( / ε      ), ) / ε", -0.32, TEAL))
        self.cue("accept", lambda: self.note("All four arrows loop at q. Accept with empty input and empty stack."))

    def snapshot(self, unread, stack, reason, *, done=False):
        self.field("snapshot", VGroup(
            label("Unread input", -5.83, 0.76, 29, MUTED, left=True),
            tiles(unread, -0.45, 0.76, 0 if unread else -1),
            label("Stack  →", -5.83, -0.23, 29, MUTED, left=True),
            label("TOP FIRST", -3.3, -0.23, 19, GOLD),
            tiles(stack, -0.45, -0.23, 0 if stack else -1),
            label(reason, 0, -1.50, 27, TEAL if done else INK, limit=11.7),
        ))

    def trace(self):
        self.chapter(6)
        self.field("grammar", label("q   ·   Trace (())()   ·   S → (S)S | ()", 0, 1.86, 29, TEAL, mono=True))
        self.snapshot("(())()", "S", "Start")
        self.cue("trace_start", lambda: self.snapshot("(())()", "(S)S", "Expand S → (S)S. Read nothing."))
        self.cue("trace_first", lambda: self.snapshot("())()", "S)S", "Match the opening bracket."))

        def inner_pair():
            self.snapshot("())()", "())S", "Expand the inner S → ().")
            self.wait(2.0)
            self.snapshot("))()", "))S", "Match the inner (.")
            self.wait(2.0)
            self.snapshot(")()", ")S", "Match the inner ).")

        self.cue("trace_inner", inner_pair)
        self.cue("trace_outer", lambda: self.snapshot("()", "S", "Match the outer )."))

        def final_pair():
            self.snapshot("()", "()", "Expand the trailing S → ().")
            self.wait(2.0)
            self.snapshot(")", ")", "Match (.")
            self.wait(1.65)
            self.snapshot("", "", "Accept. All input read and stack empty.", done=True)

        self.cue("trace_tail", final_pair)
        self.cue("paper", lambda: self.field("id", label("(state, unread input, top-first stack)", 0, -1.99, 24, MUTED, mono=True)))

    def edge_cases(self):
        self.chapter(7)
        self.field("grammar", label("S → (S)S  |  ()", 0, 1.85, 34, TEAL, mono=True))

        def branches():
            self.row("short", "()()   Short rule: unread (), empty stack", 0.88, ROSE)
            self.wait(3.25)
            self.row("long", "()()   Long rule: second symbol must be (", 0.08, ROSE)

        self.cue("miss", branches)
        self.cue("empty", lambda: self.row("empty", " ε     Both rules need an opening bracket", -0.72, ROSE))
        self.cue("recap", lambda: self.note("Q1: two trees, one word.   Q3: start, loops, acceptance."))
