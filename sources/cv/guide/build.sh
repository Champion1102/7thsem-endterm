#!/bin/zsh
# Builds the three CV PDFs from the part files (same pipeline as the SESD guide).
setopt nullglob
cd "$(dirname "$0")"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
build() { # $1 = output name, $2 = title, rest = parts
  local out=$1 title=$2; shift 2
  { echo "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>$title</title><link rel=\"stylesheet\" href=\"style.css\"><link rel=\"stylesheet\" href=\"airy.css\"></head><body>"
    cat "$@"; echo '</body></html>'; } > "$out.html"
  "$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --user-data-dir=/private/tmp/claude-501/s/444489376874/scratchpad/chrome-prof --no-first-run --print-to-pdf="$PWD/$out.pdf" "file://$PWD/$out.html" 2>/dev/null
  echo "$out.pdf: $(pdfinfo "$out.pdf" | grep Pages)"
}
build CV_Syllabus_Exam_Guide "CV End-Sem Syllabus & Exam Guide" cover_short.html g1_short.html g2_short.html g3_short.html g4_last_hour.html
build CV_Numericals_by_Pattern "CV End-Sem Numericals by Pattern" n_cover.html n_patterns.html
build CV_Exam_Guide_FULL_reference "CV Exam Guide (full reference)" cover_theory.html g1_classical.html g2_deep.html g3_modern.html g4_last_hour.html
build CV_Coding_Guide "CV End-Sem Coding Guide" cs_cover.html cs_syntax.html cs_programs.html cs_snippets.html
build CV_Coding_Guide_FULL_reference "CV Coding Guide (full reference)" cover_coding.html c1_teacher_codes.html c2_course_snippets.html
build CV_Practice_Bank "CV End-Sem Practice Bank" cover_practice_short.html pr_mcq_a_short.html pr_mcq_b_short.html pr_written_short.html
build CV_Practice_Bank_FULL_reference "CV Practice Bank (full reference)" cover_practice.html pr_mcq_a.html pr_mcq_b.html pr_written.html
for f in CV_*.pdf; do cp "$f" ../../../web/public/pdf/; done
