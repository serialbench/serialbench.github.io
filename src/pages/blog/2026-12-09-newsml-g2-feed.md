---
layout: ../../layouts/BlogPostLayout.astro
date: "2026-12-09"
authors:
  - Serialbench


title: "Serialbench: measured serialization performance for Ruby"
description: "A single benchmark suite evaluates Ruby serialization libraries across XML, JSON, YAML, and TOML, and publishes the results."
---

Serialization libraries are commonly introduced with performance claims.
Serialbench exists so that the claim is accompanied by measurement: a single
benchmark suite evaluates Ruby serialization libraries across XML, JSON, YAML,
and TOML, and publishes the results.

The published record is append-only.
Results are added and never rewritten, so that a published number remains
reproducible and comparable across suite versions, without silent benchmark
churn or retroactively improved baselines.

Serialbench is developed in the
open under the serialbench organization, and this site publishes the running
scoreboard.
