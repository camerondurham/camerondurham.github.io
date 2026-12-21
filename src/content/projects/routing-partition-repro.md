---
title: "Shard routing during OpenSearch migrations"
description: "I reproduced a migration that sent writes to too few shards. The fix preserves number_of_routing_shards and includes a regression test."
weight: 0
status: "selected"
link: "https://github.com/opensearch-project/opensearch-migrations/issues/1465"
links:
  - label: "Merged upstream fix"
    url: "https://github.com/opensearch-project/opensearch-migrations/pull/2354"
  - label: "Related core reproduction"
    url: "https://github.com/camerondurham/bug-repro-opensearch-routing"
---
