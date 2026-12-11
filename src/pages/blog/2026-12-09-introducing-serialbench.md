---
layout: ../../layouts/BlogPostLayout.astro
date: "2026-12-09"
authors:
  - Serialbench
title: "Serialbench: measured serialization performance for Ruby and beyond"
description: "A benchmark suite that measures serialization libraries across XML, HTML, JSON, YAML, and TOML under frozen fixtures and stated environments, with an append-only results record of 14,582 files across 36 runs and a weekly automated cadence."
---

Serialization libraries are commonly introduced with performance claims,
and the claims are rarely accompanied by the two things that make a
performance number meaningful: a fixture that stays frozen, and an
environment that is stated. A number quoted without those two anchors
cannot be checked, and a number that cannot be checked functions in a
technical decision as an opinion with a decimal point. The cost lands on
the chooser: a team selecting a YAML parser, a JSON writer, or an XML
stack for a pipeline has historically had vendor claims, folklore, and
the occasional one-off gist, with no way to hold any of them to a
measurement they can reproduce.

Serialbench exists so that the claim is
accompanied by measurement. It is a benchmark suite that evaluates
serialization libraries across XML, HTML, JSON, YAML, and TOML — with a
C harness at the native tier and Ruby, Python, Rust, and JavaScript
harnesses above it — and it publishes every result into an append-only
record: results are added and never rewritten, so that a published number
remains reproducible and comparable across suite versions, without
silent benchmark churn or retroactively improved baselines.

The project's methodology page states the standard it holds itself to in
one sentence: a benchmark you cannot reproduce is marketing. Everything
in the suite's design follows from making reproduction mechanical — the
fixtures are hash-frozen, the operations are enumerated, the iteration
discipline is fixed, the environments are named, and the results are the
unmodified output of the tool that produced them.

## Frozen fixtures

Measurement begins with inputs, and the suite's fifteen fixtures are
canonical documents frozen at specific sizes: small, medium, and large
documents in each of the five formats, from roughly two hundred bytes at
the small end to several megabytes at the large end, spanning the sizes
a real pipeline encounters. The size tiers exist because serialization
behavior is not scale-invariant: a parser's overhead dominates at two
hundred bytes and its allocation strategy dominates at four megabytes,
and a suite that measures only one size reports the behavior of that
size as if it were the library. The fixture set ships with a SHA-256 manifest,
and the fixtures' defining rule is stated in their repository: any byte
change resets cross-run comparability. A benchmark whose inputs drift
between runs is not a benchmark over time, and the freeze is what makes
the results repository's history a measurement record rather than a
collection of unrelated experiments.

The XML fixtures carry companions that the richer operations need: a
Relax NG schema for the validation operation and an XSL stylesheet for
the transformation ones, so the suite measures the operations document
pipelines perform — validating, transforming, querying — and not only
the parse-and-serialize pair that simpler benchmarks cover. The choice
of operations follows the same principle as the choice of sizes: a
pipeline does not only parse, and a ranking built from parsing alone
would rank the wrong things for the consumer who validates every
document against a schema on the way through.

## The operations and the iteration discipline

The suite measures a fixed catalogue of operations: parsing, generation,
streaming, memory, XPath, XQuery, XSLT and XSLT 3.0, validation,
planning, canonicalization, and diff. Throughput is reported in
iterations per second, and memory is reported as allocated and retained
bytes, because a parser that holds its document is a different
proposition from one that releases it, and the difference is invisible
to a stopwatch. The richer operations earn their place in the catalogue
individually: canonicalization and diff are the operations that
document-comparison pipelines live on, planning exposes how a query
engine will traverse a document before it does, and streaming separates
the parsers that can begin producing results from a document still
arriving from those that must hold it entire.

The iteration discipline is fixed and stated: three warmup iterations
before measurement, then ten measured iterations for small fixtures,
three for medium, and one for large, so the largest documents are
measured at the scale where they are actually used rather than
aggregated away. Warmup exists because first-run behavior — lazy
initialization, allocator growth, cache filling — is not the behavior a
pipeline experiences in steady state, and the warmup count is published
alongside everything else. The discipline is identical across the five harnesses,
which is what allows a Ruby number and a C number on the same fixture to
be read side by side with a stated caveat rather than silently compared.

## Environments and fairness

The suite runs on named GitHub-hosted environments — the Ubuntu, macOS,
and Windows runner families across their published versions and
architectures — and the current record spans 140 combinations of
platform and runtime: Ruby from 3.2 through 4.0, Python from 3.10
through 3.13, C under both gcc and clang, Rust, and JavaScript under
Node and WebAssembly. Naming the environments is what makes the numbers
someone else's to reproduce: a runner model is a published fact, its
availability is scheduled rather than improvised, and a reader who wants
the same number needs the same named environment rather than a
description of someone's laptop. The project states the comparison rule its own
numbers require: runners differ in CPU and memory, so results are
compared within an environment, and the scoreboard is organized to make
the within-environment reading the default rather than an afterthought.

Two fairness rules govern what enters the numbers. A library that
cannot perform an operation is skipped, never scored as zero, so an
absence of capability is recorded as absence rather than as a
manufactured loss — a TOML library has no XPath, and scoring it at zero
iterations per second would misrepresent absence as failure. And the suite's own results carry its epistemics:
microbenchmarks indicate, they do not decide — the numbers are evidence
for engineering decisions, not verdicts, and the site says so beside the
scoreboard. The distinction matters in practice: a benchmark can rank
libraries on a frozen fixture set, and the ranking is real, but the
fixture set is not a workload; a team with different documents, sizes,
or access patterns should treat the scoreboard as the beginning of its
own measurement, and the suite is designed to be exactly that — the
reusable instrument, with the record as its calibration.

One gate stands above the timing: correctness. The C harness parses
every fixture with every adapter and verifies that element counts agree
across adapters, failing the run when they do not, because a fast parser
that drops elements is not a measurement result but a bug, and the gate
refuses to publish one. The gate runs before the timers, on every run,
so no performance number in the record can descend from an incorrect
parse.

## The append-only record

Results are stored as data, in a repository that contains no code: one
dated directory per run, and within it one file per platform, runtime,
and format, named by what it measured. Each file is the exact output of
the suite's environment execution command, unedited, and the files are
append-only — never modified once committed. Partial runs are valid and
recorded as such, because a benchmark program that can only record
complete runs is a benchmark program that loses data on infrastructure
hiccups. Continuous integration pushes each format's results as it
completes, and this site derives its scoreboard from the record at build
time, so the site cannot disagree with the data: it is a rendering of
the data, not a second copy of it.

The append-only rule is what turns the repository into an archive with
temporal semantics. A reader comparing today's scoreboard with last
quarter's is comparing two states of the same frozen fixtures and
discipline, so the comparison measures the libraries — and not a change
in the ruler. When the suite itself evolves, the change is visible in
the record as a new naming generation rather than as a silent shift, and
the older numbers remain exactly where they were, reproducible from the
commit that produced them.

At the time of writing the record holds 36 dated runs comprising 14,582
result files, accumulated weekly by automation, and every one of them
reproduces from the same frozen fixtures and stated discipline. A reader
who doubts a number can check out the record, the fixtures, and the
harness, and re-run the measurement — which is the property the
methodology page demands.

## What the numbers currently say

The current scoreboard's large-document parse leaders show the expected
shape across tiers. At the native tier, the C harness records pugixml
leading XML parsing at 238 iterations per second on its best
environment, simdjson leading JSON at 1,131, rapidyaml leading YAML, and
teptris leading TOML at 1,894. In the Ruby tier, the large-document
parse medians tell a subtler story: Leptris and Moxml lead XML, the
standard library's json gem leads Ruby JSON parsing ahead of Oj, Yeptris
leads YAML ahead of Psych by more than a factor of four, and Teptris
leads TOML ahead of Tomlib by a similar margin. The suite also measures
the libraries a standards pipeline actually composes — Saxon-HE for XSLT,
the Lutaml Moxml adapter among the XML entrants — so the scoreboard's
rankings are rankings of the field a real project chooses from.

Reading the numbers well is part of the suite's contract with its
readers, and the scoreboard's presentation enforces the discipline the
environments section states: leaders are reported per environment,
medians are reported beside bests, and cross-environment champions are
not crowned. A result that appears only once, on one runner, is
labeled as what it is — a single observation — rather than averaged
into a standing. These rules cost nothing to follow and prevent the two
classic misreadings of benchmark tables: comparing numbers that came
from different machines, and promoting one environment's best case into
a library's general character.

The full standings, per environment and per operation, are published on
this site and update with each run. The numbers above are a snapshot of
one run; the record is the claim.

## Coverage

The harnesses divide the field by language, and each carries its
ecosystem's working set. The Ruby harness covers twenty-one libraries —
Ox, LibXML, Nokogiri, Oga, Leptris, REXML, and Saxon-HE for XML; Oj,
YAJL, and the standard library for JSON; Psych, Syck, and Yeptris for
YAML; the CBOR implementations; and Tomlib, TOML-RB, tomlrb, and Teptris
for TOML. The C harness adds the native tier — libxml2, jansson,
json-c, nlohmann-json, simdjson, libyaml, rapidyaml, tomlc17, libcbor,
and tinycbor. The Python harness covers lxml, orjson, msgspec, PyYAML,
ruamel.yaml, rtoml, and tomllib; the Rust harness covers serde-json,
quick-xml, roxmltree, and yaml-rust2; and the JavaScript harness carries
the Node and WebAssembly entrants. Coverage grows by adapter, and each
adapter enters through the same correctness gate and the same iteration
discipline as the ones before it.

Adding an adapter is deliberately the only way coverage grows, because
the adapter is where the library's real contract lives: which operations
it supports, how it reports errors, how it allocates. The suite's own
Ruby harness is built on the Lutaml ecosystem's Moxml unified XML API,
which is itself the pattern the suite measures for — a library chosen
through measured interfaces rather than assumed ones — and the Moxml
adapter appears in the results alongside the libraries it wraps, so the
cost of the abstraction is published next to its convenience.

## Availability

Serialbench is developed in the open under the serialbench organization.
The Ruby harness is published on RubyGems as `serialbench`, currently at
version 0.12.2 under the BSD 2-Clause license, and installs with `gem
install serialbench`; the Python, Rust, C, and JavaScript harnesses are
published through their ecosystems' channels from the organization's
repositories. The fixtures, the frozen manifests, and the append-only
results record are in the organization's repositories, and this site
publishes the running scoreboard, generated at build time from the
record, refreshed by automated weekly runs. A serialization choice is an
engineering decision, and the suite exists so that it can be made on
published, reproducible numbers — frozen inputs, named environments,
stated discipline, and a record that only ever grows.
