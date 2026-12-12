#!/bin/zsh
# Builds the two PDFs from the part files.
setopt nullglob
cd "$(dirname "$0")"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
build() { # $1 = output name, $2 = title, rest = parts
  local out=$1 title=$2; shift 2
  { echo "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>$title</title><link rel=\"stylesheet\" href=\"style.css\"><link rel=\"stylesheet\" href=\"airy.css\"></head><body>"
    cat "$@"; echo '</body></html>'; } > "$out.html"
  "$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --user-data-dir=/private/tmp/claude-501/s/254863767716/scratchpad/chrome-prof --no-first-run --print-to-pdf="$PWD/$out.pdf" "file://$PWD/$out.html" 2>/dev/null
  echo "$out.pdf: $(pdfinfo "$out.pdf" | grep Pages)"
}
build SESD_Syllabus_Exam_Guide "SESD End-Sem Syllabus & Exam Guide" cover_theory.html p1_oop.html p2_uml.html p3_solid_patterns.html p5_hld1_4.html p6_hld5_7.html p7_hld8_10.html p8_hld11_written.html p9_traps_checklist.html
build SESD_Coding_Guide "SESD End-Sem Coding Guide" cover_coding.html p4_coding.html
build SESD_Practice_Bank "SESD End-Sem Practice Bank" cover_practice.html pr_mcq_lld.html pr_mcq_hld.html pr_written.html
