---
layout: ../../layouts/BlogPostLayout.astro
date: "2027-01-01"
authors:
  - Serialbench
title: "Serialbench in 2026: frozen fixtures, named environments, and a record that only grows"
description: "The Serialbench team wishes the community a happy New Year. In 2026 the project launched its public site and console, grew its append-only record to 46 dated runs and more than 19,100 result files across 164 named environments, and closed the year with six formats, eleven measured operations and a lead board that reads 48 leading cells of 60; the boundaries the methodology states remain in force."
---

As 2026 closes and 2027 begins, the Serialbench team thanks everyone who read
the methodology, ran a harness, reported a number that did not reproduce and
sent an adapter, and wishes the community a happy New Year. Serialbench
published its product post and its NewsML-G2 feed on 9 December and closed the
year with an append-only record of 46 dated runs — more than 19,100 result files across
164 named platform and runtime environments — measured by five language
harnesses over six formats and eleven operations, rendered by a site that
derives every number from the record at build time.

## The year in review

### The site and the standard it states

The site at [www.serialbench.org](https://www.serialbench.org) is the
benchmark console: it reads the record repository at build time, renders the
scoreboards and the availability matrix, and cannot disagree with the data
because it is a rendering of the data, not a second copy of it. The site
gained site search, an RSS feed, a sitemap, a custom 404 page and a Blog nav
link on 12 December, a baseline conformance check and CI gate on 14 December,
and the trailing-slash canonical fix on 28 December. The
[methodology page](/methodology/) states the standard the project holds
itself to in one sentence: a benchmark you cannot reproduce is marketing.

The [launch post](/blog/2026-12-09-introducing-serialbench/) of 9 December
describes the whole design: fixtures hash-frozen and never edited, operations
enumerated, iteration counts fixed (ten measured iterations for small
fixtures, three for medium and one for large), environments named, and the
results repository append-only. It also states the reading rules that 2027
will keep: runners differ in CPU and memory, so numbers are compared within an
environment; a library that cannot perform an operation is skipped, never
scored as zero; and a missing entry means no measurement exists, never zero.

### The record

The record began on 27 August and ended 2026 with 46 dated runs holding more
than 19,100 result files. At the time of the launch post it held 36 runs
comprising 14,582 files across 140 combinations of platform and runtime; the
year closed ten runs and more than 4,500 files later, at 164 environment keys.
The 31 December run was still arriving at the turn of the year, carrying
measurements from 98 environments when counted — which is also the honest
shape of the record: not every environment runs every week, partial runs are
valid and recorded as such, and any count quoted here is a count of what was
measured.

Each run is one dated directory under `runs/`, holding one YAML file per
platform, runtime and format — the unmodified output of
`serialbench environment execute`, named by what it measured. The fixture
repository holds eighteen frozen documents: small, medium and large in XML,
HTML, JSON, YAML, TOML and CBOR, with Relax NG, JSON Schema, Schematron and
XSD companions and XSLT and XSLT 3.0 stylesheets for the operations that need
them, behind a `SHA256SUMS` manifest. Any byte change to a fixture resets
cross-run comparability, which is why they are frozen once and regenerated
only with a note in the history.

The operations the record carries are parsing, generation, XPath, XQuery,
XSLT, XSLT 3.0, validation, C14N, diff, plan walk and streaming, with memory
reported as allocated and retained bytes beside throughput in iterations per
second. Coverage grew by adapter: the Ruby harness covers twenty-one libraries
— Ox, LibXML, Nokogiri, Oga, Leptris and REXML, and Saxon-HE for XML; Oj, YAJL
and the standard library for JSON; Psych, Syck and Yeptris for YAML; Tomlib,
TOML-RB, tomlrb and Teptris for TOML; the CBOR implementations; and the Moxml
adapter, priced beside the libraries it wraps. The C harness adds the native
tier — libxml2, jansson, json-c, nlohmann-json, simdjson, libyaml, rapidyaml,
tomlc17, libcbor and tinycbor — and the Python, Rust and JavaScript harnesses
carry lxml, orjson, msgspec, PyYAML, ruamel.yaml, rtoml and tomllib;
serde-json, quick-xml, roxmltree and yaml-rust2; and the Node and WebAssembly
entrants respectively.

### The harnesses in December

The last month of the year was spent pricing the remaining faces on every
harness and tightening the discipline. The Rust and JavaScript harnesses wired
XQuery, XSLT, XSLT 3.0, XML streaming over SAX, YAML streaming, HTML XPath,
schema validation, diff and plan walk into their runs; the JavaScript harness
scheduled the CBOR leg and priced the yeptris JSON, schema and CBOR faces; the
C harness moved to process CPU time, minimum-of-five passes and 1,000
iterations for small fixtures, and made every generation adapter materialize
its output; the Ruby harness
memoized `require_library` so adapters stop paying a loaded-require per
operation; and Ruby 4.1 joined every Unix benchmark leg on 26 December. The
`serialbench` gem published 22 versions in 2026, from 0.2.0 on 24 August to
0.12.7 on 29 December, under the BSD 2-Clause licence.

The correctness gate is what lets the timing numbers mean anything: the C
harness parses every fixture with every adapter and verifies that element
counts agree across adapters, failing the run when they do not. The gate runs
before the timers on every run, so no performance number in the record can
descend from an incorrect parse.

### The lead board

The site's lead board, added on 26 December, scores one cell per format,
operation and size: the best tris adapter — leptris, yeptris or teptris —
divided by the best rival, computed per environment and then medianed across
environments. The 31 December fold reads 48 leading cells of 60; the twelve
losing cells are all yeptris JSON and CBOR, tracked in
[leptris/yeptris#2013](https://github.com/leptris/yeptris/issues/2013).
Leaders are reported per environment and medians beside bests, so a number
from one runner is never promoted into a library's general character.

## The 2027 programme

The repositories carry no dated 2027 issue list, no open issues and no
milestones at the turn of the year. The work Serialbench has committed to is
the work its methodology and record already state; these are the items, with
the acceptance test each carries.

- **Keep the cadence and the append-only rule.** The benchmark workflows run
  on their Sunday schedule, each leg pushes its results as it completes, and
  the record is only ever added to. Acceptance: every published result
  reproduces from the frozen fixtures, the recorded harness and the commit that
  produced it, and no committed result is rewritten.
- **Grow coverage by adapter through the same gate.** The only route into the
  numbers is an adapter that passes the correctness gate and the same
  iteration discipline as the ones before it. Acceptance: no adapter appears in
  the record without the gate, and a library that lacks an operation is skipped
  rather than scored at zero.
- **Price the remaining faces on every harness.** The December wiring of
  XQuery, XSLT, XSLT 3.0, validation, C14N, diff, plan walk and streaming
  continues until a harness that can measure an operation reports it.
  Acceptance: a face appears in the board only when a harness measured it, and
  a missing entry stays missing.
- **Record a change to the ruler as a change.** The C harness's move to
  process CPU time, minimum-of-five passes and 1,000 small iterations —
  together with the 26 December Ruby 4.1 legs — is a methodology change, not a
  silent shift. Acceptance: any change to the measurement discipline is
  visible in the record as a new naming generation, and older numbers remain
  exactly where they were.
- **Close the losing cells.** The twelve losing cells of the 31 December fold
  are yeptris JSON and CBOR; the engine work is tracked in
  [leptris/yeptris#2013](https://github.com/leptris/yeptris/issues/2013), and
  the board will show the change when the engine lands it.

## What remains outside the current work

The boundaries are part of the method and are repeated here in full.

- **Microbenchmarks indicate, they do not decide.** The fixtures are canonical
  documents, not a workload; a team with different documents, sizes or access
  patterns should treat the scoreboard as the start of its own measurement.
- **Within an environment only.** Runners differ in CPU and memory, so no
  cross-environment champion is crowned and no speed ranking across machines
  is published. A result that appears only once, on one runner, is labelled a
  single observation.
- **Absence is absence.** A missing entry means no measurement exists for
  that environment, operation or library; it is never zero and never a
  failure to perform. Partial runs are valid data.
- **The record is uneven.** 164 environment keys exist across the whole
  record and 98 in the 31 December run so far; not every environment carries every
  format or every operation, and the record reports that as it is rather than
  filling gaps.
- **No named 2027 schedule.** There are no dated 2027 issues or milestones in
  the repositories today. The items above are the project's standing
  commitments, not a promised calendar.

## Thanks, and where to start

The Serialbench team is grateful to the maintainers of every library measured
here, to the harness contributors and reviewers, and to the readers who
checked a number against the raw YAML. The record only means something while
someone can re-run it.

- The console and methodology: [www.serialbench.org](https://www.serialbench.org), [Methodology](/methodology/), and the [launch post](/blog/2026-12-09-introducing-serialbench/)
- Harnesses: [serialbench-ruby](https://github.com/serialbench/serialbench-ruby) (`gem install serialbench`), [serialbench-py](https://github.com/serialbench/serialbench-py), [serialbench-rs](https://github.com/serialbench/serialbench-rs), [serialbench-js](https://github.com/serialbench/serialbench-js) and [serialbench-c](https://github.com/serialbench/serialbench-c)
- The data and the fixtures: [serialbench/data](https://github.com/serialbench/data) and [serialbench/fixtures](https://github.com/serialbench/fixtures)
- Re-run any leg: `bundle exec serialbench environment execute <env> <benchmark> <out>` — the raw YAML next to every chart is the exact output of that command
