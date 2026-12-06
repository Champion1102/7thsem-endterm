"""Render LexerFilm in ManimGL with local Kokoro Heart narration.

From the project root:
mkdir -p /tmp/cd-lexer-render
CD_LEXER_TIMELINE=/tmp/cd-lexer-render/timeline.json PYTHONDONTWRITEBYTECODE=1 \
  /tmp/cd-manim-env/bin/manimgl lessons/02-lexer/film.py LexerFilm \
  -w -q --hd --fps 30 --video_dir /tmp/cd-lexer-render --file_name lexer-raw

After rendering, update the chapter times in lesson.js from timeline.json.
The render also writes a chapters.ffmeta file beside timeline.json.
ffmpeg -i /tmp/cd-lexer-render/lexer-raw.mp4 -i /tmp/cd-lexer-render/chapters.ffmeta \
  -map 0:v:0 -map 0:a:0 -map_metadata 1 -map_chapters 1 -c:v copy \
  -af loudnorm=I=-16:TP=-1.5:LRA=11 -c:a aac -b:a 128k -ar 48000 \
  -movflags +faststart lessons/02-lexer/video/lesson.mp4
ffmpeg -ss 40 -i lessons/02-lexer/video/lesson.mp4 -frames:v 1 \
  -vf scale=1280:-2 -q:v 3 lessons/02-lexer/video/lesson.jpg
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
    FadeIn, FadeOut, Indicate, Line, RoundedRectangle, Scene, Text, TransformFromCopy, VGroup,
)


BG = "#0F1C29"
BOARD = "#112131"
PANEL = "#162B3C"
BORDER = "#355069"
INK = "#F3F7FC"
MUTED = "#B2C6D8"
TEAL = "#A5F0D6"
ACTIVE = "#214C48"
GOLD = "#FFD199"
RED = "#FFB6B9"

CHAPTERS = (
    "Read the input as pieces",
    "Use rule order on a tie",
    "Take the longest match",
    "Read a three-section Lex file",
    "Follow the action",
    "Trace the exam counters",
    "Return a number to the parser",
    "Build the scanner",
)

SPEECH = {
    "input": "Read this as you would on paper. If, iffy, two equals signs together, then forty-two. You already see several pieces. The computer starts with one row of characters. Its first job is to find where each piece ends.",
    "names": "The letters I F F Y make one piece here. The exact text is called the lexeme. I D is the usual short name for identifier, a name in a program. I D is this piece's token kind.",
    "rules": "A pattern tells the scanner what text can have that kind. Square brackets, A through Z in lowercase, let one lowercase letter through. The plus sign lets the pattern take one or more of those letters.",
    "tie": "Start at the first unread character. The rule for the word if can take the two letters. The rule for an identifier can take the same two letters. The space on the right fits neither pattern.",
    "order": "Both matches have length two. To break a tie, use the rule written first in the file. Our if rule is first, so write I F for this piece. The space stays for the whitespace rule to consume.",
    "predict": "Now start at the second I. Predict what happens to iffy. How much text can each rule match from here? Write the winning rule and a reason. Take a few seconds.",
    "longest": "The if rule can take the first two letters. The identifier rule can take four. Four beats two even though the identifier rule is lower on the page. Taking the longest matching piece is called maximal munch.",
    "equals": "Move to the first equals sign. A single equals matches, and both equals signs together also match. Keep the longer match. It consumes two signs and leaves the first digit ready for the next rule.",
    "remaining": "The digit rule takes two digits together. It reads forty-two as one piece. The paper result is the pieces in the order you found them. Show the candidate lengths where a choice mattered.",
    "sections": "Here is the file behind those choices. Each line with two percent signs is a divider. Before the first divider, we say what C code and options we need. The definition named digit gives us a reusable pattern.",
    "middle": "Between the dividers come the rules. The left side matches text. The right side tells the scanner what to do with it. Curly braces around the name digit pull in the pattern above. Plus lets us take several digits.",
    "bottom": "After the second divider is ordinary C code. This main function starts the scanner by calling why why lex. Flex generates that scanner function from the rules. The no why why wrap option tells it to finish at end of input.",
    "text": "Look at the moment when forty-two wins. Why why text is the exact piece just matched. It holds the characters four and two. Why why leng is the length, which is two.",
    "actions": "This number action prints the text and the scanner carries on. An empty action consumes the matched spaces and prints nothing. A final dot rule can report one unexpected character, such as an at sign. The dot does not match a newline.",
    "b_input": "Now use the same idea on a written exam question. The re-mid semester paper calls any continuous run without a space, tab or newline a word. In this question, even a run of exclamation marks can be a word.",
    "b_hi": "At H, the word rule matches the two letters H I. Count one word. Add two characters, using why why leng. Two is bigger than our old longest length of zero, so save the text and the new length.",
    "b_all": "The space counts as one character by the dot rule. Next, All has three characters. Add them, count another word, and replace the saved word because three beats two.",
    "b_final": "The second space adds one character. The five exclamation marks then match a single word. Count one word and five characters. Five beats three, so save all five marks. The final print asks for the saved text and its length.",
    "b_newline": "A newline has its own rule. If one arrives, add one line and one character. The exam asks only for the last printed line. Its longest word result stays the same whether or not a newline follows.",
    "b_blanks": "Here are the written blanks. Add one character on a newline. For a word, add one word and the length. Test for strictly greater so the first longest word survives a tie. Copy from the matched text into long word. The final print uses the saved word and length.",
    "a_number": "The other exam paper asks what should count as a number. Start with one or more digits, so twelve works. For twelve point five, add a literal dot and at least one digit. Backslash makes that dot mean the actual dot character.",
    "a_boundary": "The question mark makes the whole decimal part optional. Look at twelve followed by a dot. There is no digit after that dot, so our number rule can only take twelve. The separate dot rule can then take the leftover character.",
    "a_value": "When twelve point five matches, why why text holds the spelling. A to F converts it into a number. Put the value in why why L val, then return the token code NUM. The parser gets the kind and its numeric value.",
    "build_alone": "To build the standalone file, run Flex on scan dot L. It writes Lex dot why why dot C. The C compiler turns that generated file into a program called scan. Run the program to read the input and see the printed tokens.",
    "build_both": "For Set A, also run yacc with dash D. It writes why dot tab dot C and the header why dot tab dot H. The header lets the lexer and parser agree on the token code for NUM.",
    "build_written": "The paper gives the two generation commands and asks for the final compile command. Include both C files, name the output result, and link the math library for pow. On paper, show where the match starts, what wins and what its action does.",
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
        wording, voice="af_heart", speed=0.88, sentence_pause=0.40, clause_pause=0.14,
    )
    soundfile.write(out / f"{key}.wav", samples, rate)
"""


def point(x, y):
    return np.array([x, y, 0.0])


def left(value, x, y, size=29, color=INK, *, mono=False, bold=False, limit=11.9):
    item = Text(value, font="Menlo" if mono else "Avenir Next", font_size=size,
                fill_color=color, weight="BOLD" if bold else "NORMAL")
    if item.get_width() > limit:
        item.set_width(limit)
    return item.move_to(point(x + item.get_width() / 2, y))


def panel(width, height, x, y, color=PANEL, border=BORDER):
    return RoundedRectangle(
        width=width, height=height, corner_radius=0.12, stroke_color=border,
        stroke_width=1.7, fill_color=color, fill_opacity=1,
    ).move_to(point(x, y))


class LexerFilm(Scene):
    default_camera_config = {"background_color": BG}

    def construct(self):
        self.heading = None
        self.content = []
        self.chapters = []
        self.add(
            left("COMPILER DESIGN   /   LEXICAL ANALYSIS & LEX/FLEX", -6.30, 3.53, 22, TEAL, bold=True),
            Line(point(-6.30, 2.45), point(6.30, 2.45), stroke_color=BORDER, stroke_width=2),
            panel(12.60, 4.67, 0, -0.05, BOARD),
            panel(12.60, 1.16, 0, -3.03),
        )
        model = Path(os.environ.get("CD_TTS_DIR", Path.home() / ".local/share/compiler-study-tts"))
        with TemporaryDirectory(prefix="lexer-film-voice-") as scratch:
            self.voice_dir = Path(scratch)
            run([str(model / "venv/bin/python"), "-c", SYNTHESIZE, str(model), scratch],
                input=json.dumps(SPEECH), text=True, check=True)
            for chapter, section in enumerate((
                self.pieces, self.tie, self.longest, self.sections,
                self.action, self.counters, self.number, self.build,
            )):
                self.chapter(chapter)
                section()
        if timeline := os.environ.get("CD_LEXER_TIMELINE"):
            self.write_timeline(Path(timeline))

    def write_timeline(self, path):
        duration = round(self.get_time(), 3)
        path.write_text(json.dumps({"chapters": self.chapters, "duration": duration}, indent=2) + "\n",
                        encoding="utf-8")
        end_times = [chapter["time"] for chapter in self.chapters[1:]] + [duration]
        with path.with_name("chapters.ffmeta").open("w", encoding="utf-8") as metadata:
            print(";FFMETADATA1\ntitle=Lexical analysis and Lex/Flex", file=metadata)
            for chapter, end in zip(self.chapters, end_times):
                print(f'\n[CHAPTER]\nTIMEBASE=1/1000\nSTART={round(chapter["time"] * 1000)}'
                      f'\nEND={round(end * 1000)}\ntitle={chapter["title"]}', file=metadata)

    def chapter(self, index):
        title = CHAPTERS[index]
        start = round(self.get_time(), 3)
        self.chapters.append({"title": title, "time": start, "step": index + 1})
        print(f"{start:.2f} | {title}", flush=True)
        marks = VGroup(*[
            Line(point(3.45 + 0.35 * i, 3.53), point(3.72 + 0.35 * i, 3.53),
                 stroke_color=TEAL if i <= index else BORDER, stroke_width=4)
            for i in range(len(CHAPTERS))
        ])
        heading = VGroup(left(title, -6.30, 2.98, 45, bold=True), marks)
        animations = [FadeIn(heading), *(FadeOut(item) for item in self.content)]
        if self.heading is not None:
            animations.append(FadeOut(self.heading))
        self.play(*animations, run_time=0.36)
        self.heading = heading
        self.content.clear()

    def show(self, *items):
        self.play(*(FadeIn(item) for item in items), run_time=0.35)
        self.content.extend(items)

    def replace(self, old, new):
        self.play(FadeOut(old), FadeIn(new), run_time=0.30)
        self.content.remove(old)
        self.content.append(new)

    def clear(self, *items):
        self.play(*(FadeOut(item) for item in items), run_time=0.30)
        for item in items:
            self.content.remove(item)

    def pulse(self, item, color=GOLD):
        self.play(Indicate(item, color=color, scale_factor=1.035), run_time=0.66)

    def copy(self, original, target):
        self.play(TransformFromCopy(original, target), run_time=0.50)
        self.content.append(target)

    def cue(self, key, caption, motion=None, *, pause=0.75):
        path = self.voice_dir / f"{key}.wav"
        with wave.open(str(path)) as clip:
            duration = clip.getnframes() / clip.getframerate()
        sub = left(fill(caption, width=87), -5.98, -3.03, 29)
        if sub.get_height() > 0.91:
            sub.set_height(0.91)
            sub.move_to(point(-5.98 + sub.get_width() / 2, -3.03))
        start = self.get_time()
        self.add(sub)
        self.add_sound(str(path), time_offset=0.16)
        if motion:
            self.wait(0.16 + duration * 0.29)
            motion()
        self.wait(max(0.12, start + duration + 0.16 + pause - self.get_time()))
        self.remove(sub)

    def tape(self, value, start=-5.94, y=1.08, matches=()):
        tiles = []
        for index, char in enumerate(value):
            x = start + 0.57 * index
            active = index in matches
            tiles.append(VGroup(
                panel(0.52, 0.63, x + 0.26, y, ACTIVE if active else PANEL, TEAL if active else BORDER),
                left("·" if char == " " else char, x, y, 31, TEAL if active else MUTED if char == " " else INK,
                     mono=True, bold=True).move_to(point(x + 0.26, y)),
            ))
        return VGroup(*tiles)

    def card(self, title, detail, x, y, *, tone=TEAL, width=5.62):
        return VGroup(panel(width, 0.92, x + width / 2, y),
                      left(title, x + 0.22, y + 0.17, 25, tone, bold=True, limit=width - 0.44),
                      left(detail, x + 0.22, y - 0.19, 26, mono=True, limit=width - 0.44))

    def line(self, wording, y, *, x=-5.94, size=30, color=INK, mono=False):
        return left(wording, x, y, size, color, mono=mono)

    def op_table(self, one, two, result):
        return VGroup(
            self.card(one[0], one[1], -5.94, 0.14, tone=MUTED),
            self.card(two[0], two[1], 0.24, 0.14),
            self.line(result, -1.06, size=33, color=GOLD),
        )

    def pieces(self):
        self.show(self.line("Source characters   ·   left to right", 1.78, size=25, color=MUTED))
        row = self.tape("if iffy==42")
        matched = self.tape("if iffy==42", matches=range(3, 7))
        self.show(row)
        self.cue("input", "A scanner finds pieces in a row of characters. Begin at the left.")
        self.cue("names", "Lexeme = exact text. Token kind = the category we give it.",
                 lambda: (self.replace(row, matched),
                          self.show(self.card("Exact text · lexeme", "iffy", -5.94, -0.05),
                                    self.card("Category · token kind", "ID", 0.24, -0.05))))
        self.cue("rules", "Pattern = the rule for what can match. Here [a-z]+ means one or more lowercase letters.",
                 lambda: self.show(self.card("Pattern · regular expression", "[a-z]+", -5.94, -1.40, tone=GOLD)))

    def tie(self):
        self.show(self.line("Start at the first unread character.", 1.78, color=MUTED))
        row = self.tape("if iffy==42", matches=range(2))
        self.show(row)
        keyword = self.card('Rule 1   "if"', "if   ·   length 2", -5.94, 0.10)
        name = self.card("Rule 2   [a-z]+", "if   ·   length 2", 0.24, 0.10, tone=MUTED)
        self.cue("tie", "Both patterns match if. The space stays unread during this comparison.",
                 lambda: self.show(keyword, name))
        result = self.line("2 = 2   →   earlier rule   →   <IF>", -1.11, size=34, color=GOLD, mono=True)
        self.cue("order", "Use the earlier rule only when the longest lengths tie.", lambda: (
            self.pulse(keyword), self.copy(keyword[1], result), self.pulse(row[2], TEAL),
        ))

    def longest(self):
        self.show(self.line("Start again after the space.", 1.78, color=MUTED))
        row = self.tape("iffy==42")
        prompt = self.line('Predict: "if" vs [a-z]+', -0.28, size=37, color=GOLD, mono=True)
        self.show(row, prompt)
        self.cue("predict", "Pause and predict. How many characters can each rule take from this position?", pause=5.0)
        letters = self.tape("iffy==42", matches=range(4))
        matches = self.op_table(('Rule 1   "if"', "if   ·   length 2"), ("Rule 2   [a-z]+", "iffy   ·   length 4"),
                                "4 > 2   →   use the identifier rule   →   <ID:iffy>")
        self.cue("longest", "The longest match wins. Rule order matters only after comparing lengths.",
                 lambda: (self.replace(row, letters), self.replace(prompt, matches)))
        equals = self.tape("iffy==42", matches=range(4, 6))
        operators = self.op_table(("One character", "=   ·   length 1"), ("Two characters", "==   ·   length 2"),
                                  "2 > 1   →   take both signs   →   <OP:==>")
        self.cue("equals", "Take == in one match. Leave 4 unread for the next match.",
                 lambda: (self.replace(letters, equals), self.replace(matches, operators)))
        digits = self.tape("iffy==42", matches=range(6, 8))
        output = self.line("<IF><ID:iffy><OP:==><NUM:42>", -1.72, size=31, color=TEAL, mono=True)
        self.cue("remaining", "Take 42 as one number. Write the outputs in input order.",
                 lambda: (self.replace(equals, digits), self.show(output)))

    def sections(self):
        code = (
            ("%{  C header and declarations  %}", "%option noyywrap", "DIGIT [0-9]"),
            ("[ \\t]+  ;", '"if"    { printf("<IF>"); }', '[a-z]+  { printf("<ID:%s>", yytext); }',
             '"="|"=="    { printf("<OP:%s>", yytext); }', '{DIGIT}+    { printf("<NUM:%s>", yytext); }'),
            ("int main(void) { yylex(); return 0; }",),
        )
        # The board is a section diagram; lesson.js gives the full compilable file.
        sections = []
        for index, (tag, lines, y, height) in enumerate(zip(
            ("Definitions", "Rules", "User code"), code, (1.48, -0.18, -1.78), (0.95, 1.74, 0.52),
        )):
            lines = VGroup(*[
                self.line(line, y + (len(lines) - 1) * 0.14 - line_index * 0.28,
                          x=-5.64, size=22, mono=True)
                for line_index, line in enumerate(lines)
            ])
            sections.append(VGroup(panel(11.75, height, -0.06, y),
                                   left(tag, 3.96, y, 26, TEAL, bold=True), lines))
        divider1 = self.line("%%", 0.84, size=22, color=GOLD, mono=True)
        divider2 = self.line("%%", -1.27, size=22, color=GOLD, mono=True)
        self.cue("sections", "Before the first %% go C declarations, options and named patterns.",
                 lambda: self.show(sections[0], divider1))
        self.cue("middle", "Between the two %% lines go pattern–action pairs. {DIGIT} uses the definition above.",
                 lambda: self.show(sections[1], divider2))
        self.cue("bottom", "After the second %% go C functions. Here main calls yylex() to start scanning.",
                 lambda: self.show(sections[2]))

    def action(self):
        pattern = self.line('{DIGIT}+  { printf("<NUM:%s>", yytext); }', 1.62, size=35, color=GOLD, mono=True)
        self.show(pattern)
        source = self.tape("42", y=0.77, matches=range(2))
        self.show(source)
        text = self.card("Text of this match", 'yytext = "42"', -5.94, -0.18)
        length = self.card("Length of this match", "yyleng = 2", 0.24, -0.18)
        self.cue("text", "Flex makes both the matched text and its length available inside the action.",
                 lambda: (self.copy(source, text), self.show(length)))
        self.cue("actions", "A print action emits text. An empty action skips a match. A final . rule can catch a bad character.",
                 lambda: self.show(self.line("[ \\t]+  ;      → skip     .  {...} → report one character",
                                             -1.46, size=30, mono=True)))

    def counters(self):
        heading = self.line("Re-Mid Set B · Q2   /   word = a run of non-whitespace", 1.78, size=25, color=MUTED)
        row = self.tape("Hi All !!!!!")
        rule = self.line(r"[^ \t\n]+    →    one or more characters outside space, tab, newline",
                         0.36, size=26, mono=True)
        self.show(heading, row, rule)
        self.cue("b_input", "In this question, any run without spaces, tabs or newlines counts as a word.")
        state = self.card("After Hi", "chars 2   words 1   lines 0", -5.94, -0.67)
        best = self.card("Best so far", 'Hi  ·  2', 0.24, -0.67)
        self.cue("b_hi", "Hi adds one word and yyleng = 2 characters. Save the new longest word.",
                 lambda: (self.pulse(VGroup(row[0], row[1])), self.show(state, best)))
        next_state = self.card("After space, then All", "chars 6   words 2   lines 0", -5.94, -0.67)
        next_best = self.card("Best so far", "All  ·  3", 0.24, -0.67)
        self.cue("b_all", "Count the space by itself. Then All adds three characters and one word. 3 > 2, so save All.",
                 lambda: (self.pulse(row[2]), self.pulse(VGroup(*row[3:6])),
                          self.replace(state, next_state), self.replace(best, next_best)))
        final_state = self.card("After space, then !!!!!", "chars 12   words 3   lines 0", -5.94, -0.67)
        final_best = self.card("Best so far", "!!!!!  ·  5", 0.24, -0.67)
        printed = self.line("Longest word is: !!!!! (Length: 5)", -1.68, size=30, color=GOLD, mono=True)
        self.cue("b_final", "Count the second space, then the run of five. Save !!!!! because 5 > 3.",
                 lambda: (self.pulse(row[6]), self.pulse(VGroup(*row[7:])),
                          self.replace(next_state, final_state), self.replace(next_best, final_best), self.show(printed)))
        self.cue("b_newline", "The board counts the visible characters. A trailing newline would add one character and one line.")
        answers = VGroup(*[
            self.line(text, y, size=27, mono=True)
            for text, y in (
                (r"Item 1    \n adds nchar++;", 0.91),
                ("Item 2    nword++; nchar += yyleng;", 0.38),
                ("Item 3    yyleng > longest; copy from yytext into longWord", -0.15),
                ("Item 4    longWord, longest", -0.68),
            )
        ])
        self.cue("b_blanks", "Fill the actions using the match length and text. The strict > keeps the first longest run.",
                 lambda: (self.clear(row, final_state, final_best),
                          self.replace(rule, answers)))

    def number(self):
        self.show(self.line("Mid-Sem Set A · Q2 Part 1", 1.79, size=25, color=MUTED))
        integer = self.card("First: one or more digits", "num   [0-9]+", -5.94, 0.98)
        self.show(integer)
        decimal = self.card("Then: optional dot and digits", r"(\.[0-9]+)?", 0.24, 0.98, tone=GOLD)
        self.cue("a_number", "The decimal part starts with a literal dot and needs at least one following digit.",
                 lambda: self.show(decimal))
        cases = self.line('12.5  →  takes "12.5"      12.  →  takes "12", leaves "."',
                          -0.05, size=29, mono=True)
        self.cue("a_boundary", "The ? makes the whole decimal part optional. At 12. the number rule takes 12 only.",
                 lambda: self.show(cases))
        action = self.line("{num}  { yylval = atof(yytext); return NUM; }", -1.14, size=32, color=TEAL, mono=True)
        self.cue("a_value", "Set yylval to the converted number before returning NUM, the token kind.",
                 lambda: (self.show(action), self.show(self.line('yytext = "12.5"   →   yylval = 12.5   →   NUM',
                                                                -1.81, size=26, mono=True))))

    def build(self):
        heading = self.line("Standalone scanner", 1.73, color=TEAL)
        scanner = self.line("flex scan.l    →    lex.yy.c", 1.16, size=32, mono=True)
        compiler = self.line("gcc lex.yy.c -o scan    →    ./scan", 0.63, size=32, mono=True)
        self.show(heading)
        self.cue("build_alone", "Generate C, compile it, then run the executable.",
                 lambda: (self.show(scanner), self.show(compiler)))
        joint = self.line("Set A scanner + parser", -0.06, color=TEAL)
        parser = self.line("yacc -d Expr.y    →    y.tab.c + y.tab.h", -0.60, size=31, mono=True)
        self.cue("build_both", "Flex makes lex.yy.c. Yacc makes the parser and the token-code header.",
                 lambda: (self.show(joint), self.show(parser)))
        exam = self.line("gcc lex.yy.c y.tab.c -o result -lm", -1.50, size=34, color=GOLD, mono=True)
        self.cue("build_written", "On paper, include both generated C files and name the executable result.",
                 lambda: self.show(exam), pause=1.5)
