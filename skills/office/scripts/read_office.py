#!/usr/bin/env python3
"""Read a bounded, selected layer of an OOXML document without modifying it."""

from argparse import SUPPRESS
import json
from pathlib import Path
import sys

# Isolated Python (-I) does not add the script directory to sys.path.
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
from office_worker.cli import (
    Failure,
    LIMITS,
    assert_unchanged,
    bounded_integer,
    common_parser,
    configure_utf8_output,
    file_io_phase,
    prepare,
    result,
    run_cli,
    write_json_exclusive,
)

configure_utf8_output()
from office_worker.readers import read_docx, read_pptx, read_xlsx

LAYERS = {
    "docx": ("body paragraphs and tables", ["headers, footers, footnotes, endnotes, comments", "revisions, text boxes and some embedded objects", "text in images"]),
    "pptx": ("slide shapes, tables and speaker notes", ["inherited layout/master content", "chart and diagram content", "text in images"]),
    "xlsx": ("worksheet cells, formulas and stored cached values", ["charts, drawings and calculated values not stored in the input"]),
}


def main():
    parser = common_parser("Read DOCX, PPTX or XLSX as structured JSON. No OCR, conversion or recalculation is performed.")
    parser.add_argument("--output", help="Write JSON to a new file instead of stdout; never overwrite")
    parser.add_argument("--host-snapshot", action="store_true", help=SUPPRESS)
    parser.add_argument("--max-units", type=bounded_integer(LIMITS["maxUnits"]), default=LIMITS["maxUnits"])
    parser.add_argument("--max-text-chars", type=bounded_integer(LIMITS["maxTextChars"]), default=LIMITS["maxTextChars"])
    parser.add_argument("--max-cells", type=bounded_integer(LIMITS["maxCells"]), default=LIMITS["maxCells"])
    args = parser.parse_args()
    output_path = Path(args.output) if args.output else None
    snapshot_path = Path(args.input) if args.host_snapshot else None
    if snapshot_path is not None and (
        not snapshot_path.is_absolute() or output_path is None or not output_path.is_absolute()
    ):
        raise Failure("INVALID_ARGUMENT", "Host snapshot input and output require absolute paths.")
    limits = {**LIMITS, "maxUnits": args.max_units, "maxTextChars": args.max_text_chars, "maxCells": args.max_cells}
    # The Host created and canonicalized these paths. Resolving them again inside
    # a Windows sandbox can require access beyond the snapshot's read scope.
    source, state = prepare(args, "read", limits, snapshot_path=snapshot_path)
    with file_io_phase("document_parse"):
        {"docx": read_docx, "pptx": read_pptx, "xlsx": read_xlsx}[state.request["format"]](state)
    assert_unchanged(source)
    layer, exclusions = LAYERS[state.request["format"]]
    output = result(state, source, "units", state.units, layer, exclusions)
    output["limits"] = {"maxUnits": args.max_units, "maxTextChars": args.max_text_chars, "maxCells": args.max_cells}
    if output_path is not None:
        with file_io_phase("output_write"):
            write_json_exclusive(args.output, output)
        with file_io_phase("output_resolve"):
            file = str(output_path if snapshot_path is not None else output_path.resolve())
        print(json.dumps({"ok": True, "file": file, "partial": output["partial"]}, ensure_ascii=False))
    else:
        print(json.dumps(output, ensure_ascii=False))


if __name__ == "__main__":
    run_cli(main, "read")
