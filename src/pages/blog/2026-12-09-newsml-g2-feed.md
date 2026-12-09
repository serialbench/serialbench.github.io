---
layout: ../../layouts/BlogPostLayout.astro
title: Serialbench now publishes a NewsML-G2 news feed
date: "2026-12-09"
description: Serialbench has added a dated blog section and emits a static NewsML-G2 feed at /news-data/newsml.xml for ingestion by the Ribose network hub.
authors:
  - Serialbench
---

Serialbench now includes a dated blog section under `/blog/` to publish updates alongside its serialization benchmark results.

As part of this change, the site build emits a static NewsML-G2 feed at `/news-data/newsml.xml`, together with per-article packages under `/news-data/articles/`. The feed is generated from these dated Markdown posts using the `newsmlg2` package.

The Ribose network hub (`www.ribose.com`) ingests `/news-data/newsml.xml` at build time, allowing articles published here to be syndicated with attribution and canonical links pointing back to `https://serialbench.github.io`.
