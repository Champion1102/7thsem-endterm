"""Render the Contest 1 NFA tutor film with ManimGL and local Kokoro Heart.

From the project root (with FFmpeg on PATH):
    CD_NFA_TIMELINE=/tmp/nfa-film/timeline.json PYTHONDONTWRITEBYTECODE=1 \
      /tmp/cd-manim-env/bin/manimgl lessons/01-automata/nfa_film.py NfaFilm \
      -w -q --hd --fps 30 --video_dir /tmp/nfa-film --file_name nfa-raw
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
    Circle, CubicBezier, DashedVMobject, Dot, FadeIn, FadeOut, Line,
    MoveAlongPath, Polygon, RoundedRectangle, Scene, Text, VGroup, linear,
)


BG = "#0E1A28"
BOARD = "#122234"
PANEL = "#182C3F"
LINE = "#3D5772"
EDGE = "#8BA0B6"
INK = "#F3F7FC"
MUTED = "#B8CDDF"
TEAL = "#A0F0D7"
ACTIVE = "#21544E"
GOLD = "#FFD095"
RED = "#FFB9BD"

CHAPTERS = (
    ("One digit can open two paths", 4),
    ("Move without reading a letter", 5),
    ("Read one a, then follow ε", 6),
    ("Build the loop on B", 7),
    ("Decide what accepts", 8),
    ("Write the exam answer", 9),
)

# Heart reads ordinary speech; the captions preserve the printed notation.
# Each cue contains the spoken line followed by its on-screen caption.
SCRIPT = {
    "digits": ("Here are two digits, one followed by zero. A row like this is a string. We'll read it from left to right.",
               "Start with 10. A row of digits is a string. Read it from left to right."),
    "states": ("Start at the circle called cue zero. A circle is a state, a place where the machine can be. Remember the double ring at cue one. We'll use it to check the result.",
               "Start at q0. A circle is a state, a place where the machine can be. The double ring at q1 is where a finished string can pass."),
    "two": ("Point at the first digit, one. At cue zero, two arrows match it. One comes back to cue zero. The other goes to cue one. Let's keep track of both paths.",
            "For the first 1, two arrows match. One loops back to q0. The other goes to q1. Keep both paths."),
    "once": ("Each path used the same first digit. We have used one digit, with one still waiting. Look at cue one. Can that path read the zero?",
             "Both paths consumed the same first 1. The 0 is still unread. Can the path at q1 read it?"),
    "stuck": ("Cue one has no outgoing arrow. That path gets stuck with the zero unread, so it can't pass. The double ring only counts when the whole string is finished.",
              "q1 has no outgoing arrow. Its path gets stuck with 0 unread. A double ring only counts after the whole string is read."),
    "reject": ("The path at cue zero can use the zero by taking the loop. It's the only path left. The input is finished, and cue zero has a single ring, so one then zero is rejected.",
               "q0 can read 0 on its loop. After 10, only q0 is left. Its single ring means 10 is rejected."),
    "swap": ("Try zero, then one. Start over at cue zero. Which arrow can use the first digit? Where will that leave us?",
             "Try 01 from q0. Which arrow can use the first digit? Where will it leave us?"),
    "zero": ("Only the loop reads zero. We're still at cue zero, with one still to read.",
             "Only the loop reads 0. We are back at q0, with 1 still to read."),
    "accept": ("For the final one, both arrows are possible again. Now one of the paths finishes at the double ring. One finished path there is enough, so zero then one is accepted.",
               "The last 1 opens both paths. One of them finishes at the double ring. That is enough to accept 01."),
    "nfa": ("We call this a nondeterministic finite automaton, or N F A. Here, nondeterministic means the same state and input digit can offer several moves. We track the possible places and see if any can finish at a double ring.",
            "Nondeterministic finite automaton (NFA). Here, one state and input digit can offer several moves. Any finished path at a double ring is enough."),
    "contest": ("Now let's work through Contest One, Question Two. This machine reads only the letter A. Start at cue one. Cue four has the double ring.",
                "Contest 1 Q2. The input alphabet is {a}. Start at q1. The accepting state is q4."),
    "free": ("The dashed arrow has the label epsilon. It means you may move without reading a letter. Watch the letter A. It stays right where it is as we go from cue one to cue two.",
             "A dashed ε arrow lets you move without using input. Watch the a stay unread as q1 reaches q2."),
    "keep": ("Keep cue one too. Following zero dashed arrows is allowed. Taking a free move gives us another possible place. We keep all the places we could be.",
             "Keep q1. Taking zero dashed arrows is allowed. Each dashed move adds another possible place."),
    "other": ("There's another dashed arrow from cue one. Follow it to cue three. We've found three states, and the first letter is still waiting.",
              "Follow the other dashed arrow, from q1 to q3. We have three possible states and the a is still unread."),
    "chain_question": ("Can a state we just added lead somewhere else for free? Trace the dashed arrows from the states we've collected. Which state is still missing?",
                       "Can a state we just added lead somewhere else for free? Trace the dashed arrows. Which state is missing?"),
    "duplicate": ("Cue three leads to cue two, which we already have. In a set, a collection of distinct items, we list each state once.",
                  "q3 leads to q2. In a set, a collection of distinct items, each state appears only once."),
    "chain": ("Cue two has another dashed arrow to cue four. Keep following dashed arrows until they add no new states. The full result is called the epsilon closure.",
              "q2 also reaches q4 on ε. Follow dashed arrows until no new states are added. The full set is the ε-closure."),
    "start_a": ("We have all four states in the collection before reading anything. In a D F A, one state holds that whole collection. Call it state capital A. It is the start state.",
                "Before reading input, we have all four states. The whole collection becomes one DFA state. Call it A, the start."),
    "separate": ("Now read exactly one letter A. Start with the whole collection, and check only arrows marked with the letter A. We'll gather where that one letter can take us.",
                 "Read exactly one a. From each member of A, look for an a arrow. Collect every destination."),
    "from_q2": ("From cue two, the letter A takes us to cue three. Cue three is our first destination.",
                "From q2, a leads to q3. Add q3 to the destinations."),
    "from_q3": ("From cue three, that same letter takes us to cue four. Think of starting separately from each state. We only read one letter total along each path.",
                "From q3, the same a leads to q4. Start separately from each state. Each path reads just one a."),
    "none": ("Neither cue one nor cue four has an arrow marked A. They add no destination for this letter. So the full set of immediate destinations is cue three and cue four.",
             "q1 and q4 have no a arrows. The immediate destinations are {q3, q4}."),
    "close_again": ("The letter has been read, but we can still move for free. Start at both destinations and keep them. From cue three, a dashed arrow adds cue two.",
                    "We have read a. Keep both destinations and follow ε. From q3, a dashed arrow adds q2."),
    "b": ("From cue two, the dashed arrow goes to cue four, which we already have. The collection is now complete. Name it capital B. We have found the arrow from A to B on one letter A.",
          "q2 reaches q4 on ε, which adds nothing new. Name {q2, q3, q4} B. The DFA moves from A to B on a."),
    "predict_loop": ("Our next letter starts from B. Which states can read it? Write down only the immediate destinations first. Then see what the dashed arrows add.",
                     "Start from B. Write the immediate destinations on a, then see what ε adds."),
    "loop_move": ("Cue two reads A and reaches cue three. Cue three reads A and reaches cue four. Cue four has no A arrow. That's the same pair of destinations as last time.",
                  "On a, q2 reaches q3 and q3 reaches q4. q4 has no a arrow. We reach {q3, q4} again."),
    "loop_close": ("Follow epsilon from cue three and cue two. This restores cue two. We land in the same collection B. Returning to the same D F A state gives us a loop.",
                   "Follow ε from q3 to q2 and from q2 to q4. We get B again. Draw a loop on B labelled a."),
    "done_rows": ("Start at A. It takes us to B on A. From B, any further A keeps us at B. We've filled in the only input column for both reachable states.",
                  "From A, a leads to B. From B, another a keeps us at B. Both reachable states have an entry for a."),
    "accept_rule": ("If a collection contains cue four, one possible path finishes at the N F A's double ring. That's why we give the whole D F A state a double ring.",
                    "If a collection contains q4, one NFA path can finish at its double ring. Give the whole DFA state a double ring."),
    "accept_both": ("Both A and B contain cue four. So both accept when the input is finished. In particular, A is already accepting before we read any letters.",
                    "A and B both contain q4. Both accept. A accepts even before we read a letter."),
    "dead_setup": ("Here's a fresh, tiny example. It uses two letters, A and B. State S only has an A loop. What could happen when the next letter is B?",
                   "Fresh example with alphabet {a, b}. State s has only an a loop. What happens on input b?"),
    "dead": ("There is nowhere to go on B. No possible state remains, so we write the empty set. The D F A still needs a destination for B, so we give that collection its own state.",
             "On b, no state is reachable. Write ∅, the empty set. It becomes the destination for b in the DFA."),
    "dead_meaning": ("From no states, no new letter can lead anywhere. That makes the empty set a dead state. It loops on every letter and can never accept.",
                     "∅ is a dead state. With no possible states, every next letter still leads to ∅. It never accepts."),
    "three": ("Epsilon means no input symbols. The empty set means no possible states. And the set containing cue one has one possible state. Keep those three ideas separate.",
              "ε means no input symbols. ∅ means no possible states. {q1} means one possible state."),
    "original": ("Back in Contest One, the entire alphabet is just A. Both rows lead to B on A, so we never reach the empty set in this D F A.",
                 "Contest 1 uses only {a}. A and B both lead to B on a, so the empty set is never reached."),
    "write_start": ("On paper, start by writing the epsilon closure of cue one as A. Then show one A move from A, and the closure that gives you B. These lines tell the examiner where the new states came from.",
                    "Write ε-closure({q1}) = A. Then show the destinations from A on a and the closure that gives B."),
    "write_loop": ("Repeat the same work from B to justify the loop. Then write the complete table. Mark A as the start and check which sets contain cue four.",
                   "Show the a move and ε-closure from B too. Mark A as start, and both A and B accepting."),
    "draw": ("If you draw the D F A, use one circle for A and one for B. Give both double rings. Show the arrow from A to B, and the loop at B, both labelled A.",
             "Draw two double rings. Show the start arrow into A, the a arrow from A to B, and B's a loop."),
    "empty_word": ("For the language, start with zero letters. The word is epsilon. We stay at A in the D F A. A accepts, so the empty string is in the language.",
                   "With no letters, stay at A. A accepts, so ε is in the language."),
    "positive": ("With one A, go to B. Every further A repeats the loop at B. Whatever the length, we finish at an accepting state.",
                 "One a takes us to B. Every further a takes B back to B. B accepts at any positive length."),
    "language": ("The alphabet permits only the letter A. We can use it zero or more times. So the language is all strings of A's, including the empty string. The regular expression is A star.",
                 "The language is zero or more a's, including ε. The regular expression is a*."),
    "equivalent": ("We call the machines equivalent because they accept the same strings. After each letter, the D F A circle holds every place the original machine could be. The double rings give the same answer.",
                   "Equivalent means accepting the same strings. Each DFA state records every possible NFA state after reading the same input."),
    "finish": ("Try writing the answer from memory. Start with the dashed arrows, then go one letter and follow the dashed arrows again. Can you explain why both of your circles accept?",
               "Try the full answer from memory. Start with ε, then read one a and follow ε again. Why do both circles accept?"),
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


def at(value, size, x, y, color=INK, *, mono=False, bold=False):
    return text(value, size, color, mono=mono, bold=bold).move_to(point(x, y))


def left(value, size, x, y, color=INK, *, mono=False, bold=False):
    item = text(value, size, color, mono=mono, bold=bold)
    return item.move_to(point(x + item.get_width() / 2, y))


def box(width, height, x, y, *, fill_color=PANEL, border=LINE):
    return RoundedRectangle(
        width=width, height=height, corner_radius=0.13,
        stroke_color=border, stroke_width=1.6, fill_color=fill_color, fill_opacity=1,
    ).move_to(point(x, y))


def arrowhead(end, tangent, color):
    unit = tangent / np.linalg.norm(tangent)
    normal = np.array([-unit[1], unit[0], 0])
    return Polygon(end, end - 0.18 * unit + 0.086 * normal,
                   end - 0.18 * unit - 0.086 * normal,
                   fill_color=color, fill_opacity=1, stroke_width=0)


class Graph:
    def __init__(self):
        self.states = {}
        self.paths = {}
        self.heads = {}
        self.labels = {}
        self.edges = VGroup()
        self.nodes = VGroup()
        self.mobject = VGroup(self.edges, self.nodes)

    def state(self, name, xy, *, accept=False, radius=0.42):
        center = point(*xy)
        ring = Circle(radius=radius, stroke_color=EDGE, stroke_width=3.0,
                      fill_color=BOARD, fill_opacity=1).move_to(center)
        self.states[name] = ring
        state = VGroup(ring)
        if accept:
            state.add(Circle(radius=radius - 0.072, stroke_color=TEAL,
                             stroke_width=2).move_to(center))
        self.nodes.add(state.add(at(name, 30, *xy, mono=True, bold=True)))

    def edge(self, key, start, end, label="", label_at=None, *, controls=None):
        start, end = point(*start), point(*end)
        color = TEAL if label == "ε" else EDGE
        if controls:
            c1, c2 = (point(*control) for control in controls)
            path = CubicBezier(start, c1, c2, end, stroke_color=color, stroke_width=2.8)
            tangent = end - c2
        else:
            path = Line(start, end, stroke_color=color, stroke_width=2.8)
            tangent = end - start
        head = arrowhead(end, tangent, color)
        self.paths[key] = path
        self.heads[key] = head
        visible = DashedVMobject(path, num_dashes=10) if label == "ε" else path
        self.edges.add(visible, head)
        if label:
            tag = at(label, 27, *label_at, TEAL if label == "ε" else GOLD,
                     mono=True, bold=True)
            self.labels[key] = tag
            self.edges.add(box(tag.get_width() + 0.16, 0.31, *label_at,
                               fill_color=BOARD, border=BOARD), tag)


def binary_graph():
    graph = Graph()
    graph.state("q0", (-4.37, -0.34))
    graph.state("q1", (-0.98, -0.34), accept=True)
    graph.edge("entry", (-5.85, -0.34), (-4.80, -0.34))
    graph.edge("loop", (-4.62, 0), (-4.14, 0), "0, 1", (-4.36, 1.01),
               controls=((-5.68, 1.10), (-3.12, 1.10)))
    graph.edge("one", (-3.94, -0.34), (-1.41, -0.34), "1", (-2.66, -0.03))
    return graph


def contest_graph():
    graph = Graph()
    for name, x, y in (("q1", -4.82, -0.20), ("q2", -3.02, 0.87),
                       ("q3", -3.02, -1.23), ("q4", -0.70, -0.20)):
        graph.state(name, (x, y), accept=name == "q4", radius=0.39)
    graph.edge("entry", (-5.97, -0.20), (-5.22, -0.20))
    graph.edge("12", (-4.48, 0.00), (-3.36, 0.67), "ε", (-4.07, 0.59))
    graph.edge("13", (-4.47, -0.40), (-3.37, -1.03), "ε", (-4.09, -0.91))
    graph.edge("23", (-3.21, 0.52), (-3.21, -0.88), "a", (-3.56, -0.19))
    graph.edge("32", (-2.84, -0.88), (-2.84, 0.51), "ε", (-2.49, -0.19))
    graph.edge("24", (-2.66, 0.70), (-1.06, -0.03), "ε", (-1.68, 0.60))
    graph.edge("34", (-2.66, -1.07), (-1.06, -0.36), "a", (-1.68, -1.01))
    return graph


def dfa_graph():
    graph = Graph()
    graph.state("A", (-4.38, -0.25), accept=True)
    graph.state("B", (-1.43, -0.25), accept=True)
    graph.edge("entry", (-5.85, -0.25), (-4.81, -0.25))
    graph.edge("ab", (-3.94, -0.25), (-1.87, -0.25), "a", (-2.90, 0.07))
    graph.edge("bb", (-1.68, 0.09), (-1.18, 0.09), "a", (-1.43, 1.15),
               controls=((-2.73, 1.25), (-0.13, 1.25)))
    return graph


class NfaFilm(Scene):
    default_camera_config = {"background_color": BG}

    def construct(self):
        self.board = []
        self.header = None
        self.chapter_marks = []
        self.add(
            left("AUTOMATA  /  DFA & NFA", 23, -6.30, 3.57, TEAL, bold=True),
            Line(point(-6.3, 2.47), point(6.3, 2.47), stroke_color=LINE, stroke_width=2),
            box(12.6, 4.73, 0, -0.035, fill_color=BOARD),
            box(12.6, 1.22, 0, -3.04),
        )
        with TemporaryDirectory(prefix="nfa-film-voice-") as scratch:
            self.voice_dir = Path(scratch)
            model = Path(os.environ.get("CD_TTS_DIR", Path.home() / ".local/share/compiler-study-tts"))
            run([str(model / "venv/bin/python"), "-c", SYNTHESIZE, str(model), scratch],
                input=json.dumps({key: line[0] for key, line in SCRIPT.items()}), text=True, check=True)
            self.branches()
            self.start_closure()
            self.one_letter()
            self.loop()
            self.accept_and_dead()
            self.exam_answer()
        if timeline := os.environ.get("CD_NFA_TIMELINE"):
            timing = {"chapters": self.chapter_marks, "duration": round(self.get_time(), 3)}
            Path(timeline).write_text(json.dumps(timing, indent=2) + "\n", encoding="utf-8")

    def chapter(self, index, *, reset=True):
        title, step = CHAPTERS[index]
        self.chapter_marks.append({"title": title, "time": round(self.get_time(), 3), "step": step})
        print(f"{self.get_time():.2f} | {title}", flush=True)
        if reset:
            self.clear(*self.board)
        marks = VGroup(*[
            Line(point(3.99 + 0.38 * i, 3.58), point(4.25 + 0.38 * i, 3.58),
                 stroke_color=TEAL if i <= index else LINE, stroke_width=4)
            for i in range(len(CHAPTERS))
        ])
        heading = VGroup(left(title, 48, -6.30, 2.99, bold=True), marks)
        motion = [FadeIn(heading)]
        if self.header is not None:
            motion.append(FadeOut(self.header))
        self.play(*motion, run_time=0.30)
        self.header = heading

    def cue(self, key, motion=None, *, when=0.25, hold=0.57):
        path = self.voice_dir / f"{key}.wav"
        with wave.open(str(path)) as clip:
            duration = clip.getnframes() / clip.getframerate()
        caption = text(fill(SCRIPT[key][1], width=87), 28)
        if caption.get_height() > 0.96:
            caption.set_height(0.96)
        if caption.get_width() > 11.96:
            caption.set_width(11.96)
        caption.move_to(point(-5.97 + caption.get_width() / 2, -3.04))
        self.add(caption)
        start = self.get_time()
        self.add_sound(str(path), time_offset=0.12)
        if motion:
            self.wait(0.12 + duration * when)
            motion()
        self.wait(max(0.12, start + duration + 0.12 + hold - self.get_time()))
        self.remove(caption)

    def show(self, *items):
        self.play(*(FadeIn(item) for item in items), run_time=0.32)
        self.board.extend(items)

    def clear(self, *items):
        if items:
            self.play(*(FadeOut(item) for item in items), run_time=0.23)
            for item in items:
                self.board.remove(item)

    def field(self, name, item):
        previous = getattr(self, name, None)
        motion = [FadeIn(item)]
        if previous in self.board:
            motion.append(FadeOut(previous))
            self.board.remove(previous)
        self.play(*motion, run_time=0.25)
        self.board.append(item)
        setattr(self, name, item)

    def note(self, value, color=TEAL):
        self.field("note_item", at(value, 27, 0, -1.99, color, bold=True))

    def active(self, graph, *states):
        self.play(*(
            ring.animate.set_fill(ACTIVE if name in states else BOARD)
                .set_stroke(TEAL if name in states else EDGE)
            for name, ring in graph.states.items()
        ), run_time=0.32)

    def trace(self, graph, *keys):
        # Follow the same geometry as the arrow while retaining the dashed ε line.
        highlights = []
        travel = []
        for key in keys:
            path = graph.paths[key]
            dot = Dot(path.get_start(), radius=0.102, color=GOLD)
            head = graph.heads[key].copy().set_fill(GOLD)
            self.add(dot, head)
            highlights.extend((dot, head))
            travel.append(MoveAlongPath(dot, path, rate_func=linear))
        self.play(*travel, run_time=0.83)
        self.play(*(FadeOut(item) for item in highlights), run_time=0.17)

    def digits(self, value, consumed=0):
        label = at("INPUT · READ LEFT TO RIGHT", 20, -3.15, 1.91, MUTED, bold=True)
        tiles = VGroup(label)
        for i, symbol in enumerate(value):
            color = TEAL if i < consumed else GOLD if i == consumed else MUTED
            x = -3.15 + (i - (len(value) - 1) / 2) * 0.75
            tiles.add(box(0.62, 0.58, x, 1.34, border=color),
                      at(symbol, 37, x, 1.34, color, mono=True, bold=True))
        summary = f"{consumed} / {len(value)} read"
        tiles.add(left(summary, 23, -1.64, 1.34, MUTED, mono=True))
        return tiles

    def live(self, first, second="", *, first_color=TEAL, second_color=TEAL):
        return VGroup(
            left("POSSIBLE PATHS", 21, 0.48, 0.96, MUTED, bold=True),
            left(first, 29, 0.48, 0.23, first_color, bold=True),
            left(second, 29, 0.48, -0.52, second_color, bold=True) if second else VGroup(),
        )

    def branches(self):
        self.chapter(0)
        graph = binary_graph()
        self.field("input_item", self.digits("10"))
        self.cue("digits")

        def start():
            self.show(graph.mobject)
            self.field("branch_paths", self.live("q0  ·  start"))

        self.cue("states", start, when=0.10)
        self.active(graph, "q0")

        def split(word, consumed, paths):
            self.trace(graph, "loop", "one")
            self.active(graph, "q0", "q1")
            self.field("input_item", self.digits(word, consumed))
            self.field("branch_paths", paths)

        self.cue("two", lambda: split("10", 1, self.live("q0  ·  took the loop",
                                                        "q1  ·  took the other 1 arrow")), when=0.55)
        self.cue("once", lambda: self.note("One digit used on each path", GOLD), hold=3.2)

        def end_early():
            self.active(graph, "q0")
            self.field("branch_paths", self.live("q0  ·  can read 0", "q1  ·  stuck with 0 unread", second_color=RED))
            self.note("Check the double ring only after all input is read", GOLD)

        self.cue("stuck", end_early, when=0.36)

        def reject():
            self.trace(graph, "loop")
            self.field("input_item", self.digits("10", 2))
            self.field("branch_paths", self.live("q0  ·  all input read", "q1  ·  path ended early",
                                               first_color=MUTED, second_color=RED))
            self.note("10 is rejected", RED)

        self.cue("reject", reject)
        self.clear(self.note_item)
        self.field("input_item", self.digits("01"))
        self.field("branch_paths", self.live("q0  ·  start"))
        self.cue("swap", lambda: self.note("Which arrow can read 0?", GOLD), when=0.56, hold=3.6)

        def read_zero():
            self.trace(graph, "loop")
            self.field("input_item", self.digits("01", 1))
            self.field("branch_paths", self.live("q0  ·  took the 0 loop"))
            self.clear(self.note_item)

        self.cue("zero", read_zero)

        def accept():
            split("01", 2, self.live("q0  ·  finishes at a single ring",
                                     "q1  ·  finishes at a double ring", first_color=MUTED))
            self.note("01 is accepted", TEAL)

        self.cue("accept", accept, when=0.31)
        self.cue("nfa", lambda: self.note("NFA · nondeterministic finite automaton", TEAL), when=0.32)

    def contest_board(self):
        self.graph = contest_graph()
        self.show(self.graph.mobject,
                  left("CONTEST 1  /  QUESTION 2", 20, -5.97, 1.94, MUTED, bold=True),
                  Line(point(0, 1.10), point(0, -1.52), stroke_color=LINE, stroke_width=1.6))

    def tape(self, letters, read):
        tape = VGroup(left("INPUT", 19, 0.43, 1.79, MUTED, bold=True))
        for i, letter in enumerate(letters):
            x = 1.48 + 0.62 * i
            color = TEAL if i < read else GOLD
            tape.add(box(0.48, 0.49, x, 1.80, border=color),
                     at(letter, 30, x, 1.80, color, mono=True, bold=True))
        tape.add(left(f"{read} / {len(letters)} read", 22, 2.95, 1.80, MUTED, mono=True))
        self.field("tape_item", tape)

    def set_panel(self, title, states, *, name="", hint=""):
        panel = VGroup(
            left(title, 24, 0.43, 0.88, MUTED, bold=True),
            left(name, 31, 0.43, 0.16, GOLD, mono=True, bold=True) if name else VGroup(),
        )
        for i, state in enumerate(states):
            x = (1.55 if name else 0.82) + 0.87 * i
            panel.add(box(0.70, 0.64, x, 0.16, border=TEAL),
                      at(state, 29, x, 0.16, TEAL, mono=True, bold=True))
        if hint:
            panel.add(left(hint, 24, 0.43, -0.70, INK, bold=True))
        self.field("set_item", panel)

    def collect(self, title, states, *, edges=(), name="", hint=""):
        if edges:
            self.trace(self.graph, *edges)
        self.active(self.graph, *states)
        self.set_panel(title, states, name=name, hint=hint)

    def start_closure(self):
        self.chapter(1)
        self.contest_board()
        self.tape("a", 0)
        self.collect("START WITH", ("q1",), hint="Start state only")
        self.cue("contest")

        def first_free():
            self.collect("POSSIBLE WITHOUT INPUT", ("q1", "q2"), edges=("12",),
                         hint="q1 stays and q2 joins")
            self.note("Dashed ε arrow · move without using input", TEAL)

        self.cue("free", first_free, when=0.62)
        self.cue("keep")
        self.cue("other", lambda: self.collect("POSSIBLE WITHOUT INPUT", ("q1", "q2", "q3"),
                                              edges=("13",), hint="q3 joins"), when=0.45)
        self.cue("chain_question", lambda: self.note("What can we still reach on ε?", GOLD),
                 when=0.58, hold=4.2)
        self.cue("duplicate", lambda: self.collect("POSSIBLE WITHOUT INPUT", ("q1", "q2", "q3"),
                                                  edges=("32",), hint="q2 is already in the set"))

        def closure():
            self.collect("POSSIBLE WITHOUT INPUT", ("q1", "q2", "q3", "q4"),
                         edges=("24",), hint="q4 joins")
            self.note("ε-closure · all states reachable by zero or more ε moves")

        self.cue("chain", closure, when=0.38)
        self.cue("start_a", lambda: self.set_panel("ε-CLOSURE OF {q1}", ("q1", "q2", "q3", "q4"),
                                                   name="A =", hint="One collection becomes one DFA state"))

    def one_letter(self):
        self.chapter(2, reset=False)
        self.clear(self.note_item)
        self.cue("separate", lambda: self.note("First collect the destinations on a", GOLD))

        def read_from_q2():
            self.collect("IMMEDIATE DESTINATIONS", ("q3",), edges=("23",), hint="From q2 on a")
            self.tape("a", 1)

        self.cue("from_q2", read_from_q2, when=0.47)
        self.cue("from_q3", lambda: self.collect("IMMEDIATE DESTINATIONS", ("q3", "q4"),
                                                 edges=("34",), hint="From q2 or q3 on that same a"),
                 when=0.38)
        self.cue("none", lambda: self.set_panel("IMMEDIATE DESTINATIONS", ("q3", "q4"),
                                                 hint="q1 and q4 have no a arrows"))

        def close():
            self.collect("AFTER ε MOVES", ("q2", "q3", "q4"), edges=("32",), hint="q2 joins for free")
            self.note("Then take ε-closure. The input count stays at 1.")

        self.cue("close_again", close, when=0.46)

        def name_b():
            self.collect("ε-CLOSURE OF {q3, q4}", ("q2", "q3", "q4"), edges=("24",), name="B =",
                         hint="q4 was already in the set")
            self.note("A  →  B   on a")

        self.cue("b", name_b, when=0.47)

    def loop(self):
        self.chapter(3, reset=False)
        self.tape("aa", 1)
        self.note("From B on the next a, where do the paths land?", GOLD)
        self.cue("predict_loop", hold=5.0)

        def consume_second():
            self.collect("IMMEDIATE DESTINATIONS", ("q3", "q4"), edges=("23", "34"),
                         hint="Two paths read the same next a")
            self.tape("aa", 2)

        self.cue("loop_move", consume_second, when=0.38)

        def close_again():
            self.collect("AFTER ε MOVES", ("q2", "q3", "q4"), edges=("32",), name="B =",
                         hint="q2 joins. We are back in B.")
            self.trace(self.graph, "24")
            self.note("B  →  B   on a")

        self.cue("loop_close", close_again, when=0.29)
        self.cue("done_rows", lambda: self.note("A  →  B   on a     •     B  →  B   on a"))

    def answer_table(self, *, mark_accept=False):
        x = (-5.55, -3.05, 0.94, 2.70)
        items = VGroup(box(11.85, 2.06, 0, 0.48))
        for label, column in zip(("DFA state", "NFA states it contains", "On a", "Accepts?"), x):
            items.add(left(label, 24, column, 1.17, MUTED, bold=True))
        for y in (0.88, 0.17):
            items.add(Line(point(-5.86, y), point(5.86, y), stroke_color=LINE, stroke_width=1.5))
        for y, row in ((0.52, ("→ A", "{q1, q2, q3, q4}", "B")), (-0.22, ("B", "{q2, q3, q4}", "B"))):
            items.add(left(row[0], 31, x[0], y, GOLD, mono=True, bold=True),
                      left(row[1], 28, x[1], y, INK, mono=True),
                      left(row[2], 31, x[2], y, INK, mono=True, bold=True))
            if mark_accept:
                items.add(left("Yes · contains q4", 27, x[3], y, TEAL, bold=True))
        return items

    def accept_and_dead(self):
        self.chapter(4)
        self.field("accept_table", self.answer_table())
        self.cue("accept_rule", lambda: self.note("A set accepts if it contains the NFA’s accepting state"))
        self.cue("accept_both", lambda: self.field("accept_table", self.answer_table(mark_accept=True)))
        self.clear(self.accept_table, self.note_item)

        graph = Graph()
        graph.state("s", (-3.33, -0.18))
        graph.edge("entry", (-5.38, -0.18), (-3.78, -0.18))
        graph.edge("aa", (-3.58, 0.16), (-3.08, 0.16), "a", (-3.33, 1.18),
                   controls=((-4.63, 1.20), (-2.03, 1.20)))
        fresh = left("FRESH EXAMPLE · ALPHABET {a, b}", 21, -5.92, 1.83, MUTED, bold=True)
        question = left("INPUT  b", 33, 0.40, 0.83, GOLD, mono=True, bold=True)
        self.show(fresh, graph.mobject, question)
        self.active(graph, "s")
        self.cue("dead_setup", hold=3.9)

        def no_moves():
            self.active(graph)
            self.show(left("∅", 59, 0.40, -0.03, TEAL, mono=True, bold=True),
                      left("No reachable states", 28, 1.24, -0.03, TEAL, bold=True))
            self.note("In the DFA, {s} goes to ∅ on b", GOLD)

        self.cue("dead", no_moves, when=0.39)
        self.cue("dead_meaning", lambda: self.note("From ∅, both a and b lead back to ∅"))
        self.clear(*self.board)
        distinctions = VGroup()
        for x, symbol, wording in ((-3.91, "ε", "No input symbols"),
                                   (0, "∅", "No possible states"),
                                   (3.91, "{q1}", "One possible state")):
            distinctions.add(box(3.53, 1.77, x, 0.27),
                             at(symbol, 55, x, 0.59, TEAL, mono=True, bold=True),
                             at(wording, 28, x, -0.21, INK, bold=True))
        self.show(distinctions)
        self.cue("three")
        self.clear(distinctions)
        self.show(self.answer_table(mark_accept=True))
        self.cue("original", lambda: self.note("Only A and B are reachable in Contest 1", TEAL))

    def working(self, name, y, move, closure):
        return VGroup(left(name, 20, -5.77, y + 0.27, MUTED, bold=True),
                      left(move, 27, -5.77, y - 0.14, GOLD, mono=True),
                      left(closure, 25, 0.26, y - 0.14, TEAL, mono=True))

    def exam_answer(self):
        self.chapter(5)
        start = VGroup(left("START", 20, -5.77, 1.67, MUTED, bold=True),
                       left("ε-closure({q1}) = {q1, q2, q3, q4} = A",
                            29, -5.77, 1.24, TEAL, mono=True))
        a_row = self.working("FROM A", 0.28, "On a: {q3, q4}", "ε-closure: {q2, q3, q4} = B")
        b_row = self.working("FROM B", -0.71, "On a: {q3, q4}", "ε-closure: {q2, q3, q4} = B")
        self.cue("write_start", lambda: self.show(start, a_row), when=0.11)
        self.cue("write_loop", lambda: self.show(b_row), when=0.25)
        self.clear(start, a_row, b_row)
        self.show(self.answer_table(mark_accept=True), self.table_legend())
        self.wait(4.1)
        self.clear(*self.board)
        graph = dfa_graph()
        self.cue("draw", lambda: self.show(graph.mobject, left("EQUIVALENT DFA", 22, -5.85, 1.78, MUTED, bold=True)),
                 when=0.13)

        def empty_word():
            self.active(graph, "A")
            self.show(left("ε", 34, 0.50, 1.23, GOLD, mono=True, bold=True),
                      left("stay at A", 27, 1.65, 1.23, TEAL, bold=True))

        self.cue("empty_word", empty_word)

        def positive():
            self.trace(graph, "ab")
            self.active(graph, "B")
            self.show(left("a", 34, 0.50, 0.54, GOLD, mono=True, bold=True),
                      left("A → B", 27, 1.65, 0.54, TEAL, mono=True, bold=True))
            self.trace(graph, "bb")
            self.show(left("aa", 34, 0.50, -0.12, GOLD, mono=True, bold=True),
                      left("A → B → B", 27, 1.65, -0.12, TEAL, mono=True, bold=True))

        self.cue("positive", positive, when=0.20)
        self.cue("language", lambda: self.show(
            left("LANGUAGE", 19, 0.50, -0.80, MUTED, bold=True),
            left("Zero or more a’s, including ε", 27, 0.50, -1.16, TEAL, bold=True),
            left("REGEX", 19, -5.85, -1.27, MUTED, bold=True),
            left("a*", 46, -5.85, -1.85, GOLD, mono=True, bold=True)), when=0.26)
        self.cue("equivalent", lambda: self.note("Same accepted strings", TEAL))
        self.cue("finish", hold=2.2)

    def table_legend(self):
        return at("→ marks the start state. A state accepts when its set contains q4.",
                  25, 0, -1.19, TEAL, bold=True)
