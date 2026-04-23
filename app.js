const documents = [
  {
    id: "model-tradeoffs",
    title: "Embedding model tradeoffs",
    topic: "retrieval",
    text: "Small embedding models are fast, cheap, and easy to run frequently, but they may miss subtle meaning. Larger embedding models usually capture more semantic nuance and multilingual behavior, but they cost more and add latency. Domain-tuned embeddings can outperform general models when the corpus uses specialized vocabulary, yet they may generalize less well outside that domain."
  },
  {
    id: "similarity-metrics",
    title: "Similarity metrics",
    topic: "retrieval",
    text: "Cosine similarity compares vector direction, so it is useful when vector length should not dominate ranking. Dot product rewards direction and magnitude, which can be useful when embedding norm carries confidence or popularity. Euclidean distance ranks nearby vectors in raw space, but it is sensitive to scale and often needs normalized embeddings."
  },
  {
    id: "chunking-theory",
    title: "Chunking theory",
    topic: "retrieval",
    text: "Chunking controls what evidence the retriever can return. Tiny chunks improve precision but can lose context. Huge chunks preserve context but can dilute the signal with unrelated text. Overlap helps keep ideas that cross a boundary, but too much overlap increases index size and can create duplicate results."
  },
  {
    id: "retrieval-evaluation",
    title: "Retrieval evaluation",
    topic: "evaluation",
    text: "Retrieval evaluation asks whether the right evidence appears near the top of the ranked list. Recall at k checks whether a relevant chunk appears anywhere in the first k results. Mean reciprocal rank rewards putting the first relevant result early. nDCG rewards ranking multiple relevant results in useful order."
  },
  {
    id: "retrieval-intuition",
    title: "Retrieval system intuition",
    topic: "operations",
    text: "A retrieval system is a chain of tradeoffs. The query is embedded with the same model as the documents, similarity scoring ranks candidate chunks, and evaluation compares ranked results against expected relevant sources. Better retrieval usually comes from improving data boundaries, model choice, metric fit, and measurement together."
  },
  {
    id: "hnsw-indexing",
    title: "HNSW graph indexing",
    topic: "indexing",
    text: "HNSW builds a layered neighbor graph for approximate nearest neighbor search. Queries start from long-range upper layers and descend toward dense local neighborhoods. Increasing efSearch explores more neighbors and improves recall, but it also increases latency and memory pressure."
  },
  {
    id: "ivf-indexing",
    title: "IVF cluster indexing",
    topic: "indexing",
    text: "IVF partitions vectors into coarse clusters and searches only the closest partitions at query time. More probed lists raise recall because more clusters are inspected. Fewer probes reduce latency, but relevant vectors can be skipped when they live outside the selected clusters."
  },
  {
    id: "metadata-filtering",
    title: "Metadata filtering",
    topic: "operations",
    text: "Metadata filters restrict search to documents with matching attributes such as topic, tenant, language, date, or access control. Pre-filtering reduces candidate volume and latency, but strict filters can remove relevant context before vector ranking has a chance to score it."
  },
  {
    id: "hybrid-search",
    title: "Hybrid search",
    topic: "indexing",
    text: "Hybrid search blends dense vector similarity with lexical signals such as keyword overlap or BM25. It helps when exact terms, acronyms, product names, or error messages matter. The blend weight controls whether the engine behaves more like semantic retrieval or keyword search."
  },
  {
    id: "latency-recall",
    title: "Latency versus recall",
    topic: "operations",
    text: "Vector database tuning is often a latency versus recall negotiation. Exact search gives the strongest baseline but scans every vector. ANN indexes save time by searching fewer candidates. Production systems compare ANN results against an exact baseline to quantify recall loss."
  }
];

const embeddingModels = {
  mini: {
    label: "Mini hash encoder",
    dimensions: 48,
    costPer1k: 0.00002,
    latencyBase: 9,
    synonyms: false,
    description: "Fast and cheap. Good for rough lexical matches, weaker for semantic paraphrases."
  },
  balanced: {
    label: "Balanced semantic encoder",
    dimensions: 96,
    costPer1k: 0.00012,
    latencyBase: 24,
    synonyms: true,
    description: "A middle path. Captures shared concepts while staying quick enough for experiments."
  },
  domain: {
    label: "Domain-tuned retrieval encoder",
    dimensions: 128,
    costPer1k: 0.0002,
    latencyBase: 38,
    synonyms: true,
    domainBoost: true,
    description: "Best for retrieval vocabulary. Slightly slower and pricier, stronger on evaluation language."
  }
};

const annProfiles = {
  exact: {
    label: "Exact scan",
    description: "Scores every filtered vector. It is the recall baseline and the slowest strategy as the index grows.",
    latencyMultiplier: 1,
    quality: 1
  },
  hnsw: {
    label: "HNSW graph",
    description: "Walks a neighbor graph. Higher candidate budget acts like efSearch: better recall, more latency.",
    latencyMultiplier: 0.46,
    quality: 0.86
  },
  ivf: {
    label: "IVF clusters",
    description: "Searches a subset of coarse clusters. Higher budget acts like probing more lists.",
    latencyMultiplier: 0.32,
    quality: 0.74
  }
};

const conceptMap = {
  ann: "indexing",
  approximate: "indexing",
  hnsw: "indexing",
  graph: "indexing",
  ivf: "indexing",
  cluster: "indexing",
  clusters: "indexing",
  metadata: "filter",
  filtering: "filter",
  filter: "filter",
  hybrid: "hybrid",
  keyword: "lexical",
  lexical: "lexical",
  evaluate: "evaluation",
  evaluating: "evaluation",
  measurement: "evaluation",
  measure: "evaluation",
  useful: "relevant",
  right: "relevant",
  evidence: "context",
  source: "context",
  sources: "context",
  returning: "retrieval",
  returned: "retrieval",
  search: "retrieval",
  ranking: "rank",
  ranked: "rank",
  top: "rank",
  latency: "speed",
  fast: "speed",
  cheap: "cost",
  price: "cost",
  overlap: "chunk",
  boundary: "chunk",
  boundaries: "chunk",
  cosine: "metric",
  euclidean: "metric",
  dot: "metric"
};

const relevantDocsByQuery = {
  evaluation: new Set(["retrieval-evaluation", "retrieval-intuition", "latency-recall"]),
  chunk: new Set(["chunking-theory", "retrieval-intuition"]),
  model: new Set(["model-tradeoffs", "retrieval-intuition"]),
  metric: new Set(["similarity-metrics", "retrieval-intuition"]),
  retrieval: new Set(["retrieval-evaluation", "retrieval-intuition", "chunking-theory"]),
  indexing: new Set(["hnsw-indexing", "ivf-indexing", "latency-recall"]),
  filter: new Set(["metadata-filtering", "latency-recall"]),
  hybrid: new Set(["hybrid-search", "similarity-metrics"]),
  lexical: new Set(["hybrid-search"]),
  speed: new Set(["latency-recall", "hnsw-indexing", "ivf-indexing"])
};

const els = {
  queryInput: document.querySelector("#queryInput"),
  modelSelect: document.querySelector("#modelSelect"),
  metricSelect: document.querySelector("#metricSelect"),
  annSelect: document.querySelector("#annSelect"),
  filterSelect: document.querySelector("#filterSelect"),
  hybridWeight: document.querySelector("#hybridWeight"),
  candidateBudget: document.querySelector("#candidateBudget"),
  hybridValue: document.querySelector("#hybridValue"),
  candidateBudgetValue: document.querySelector("#candidateBudgetValue"),
  chunkSize: document.querySelector("#chunkSize"),
  overlap: document.querySelector("#overlap"),
  chunkSizeValue: document.querySelector("#chunkSizeValue"),
  overlapValue: document.querySelector("#overlapValue"),
  topK: document.querySelector("#topK"),
  runButton: document.querySelector("#runButton"),
  retrievalList: document.querySelector("#retrievalList"),
  notes: document.querySelector("#notes"),
  chunkCount: document.querySelector("#chunkCount"),
  candidateCount: document.querySelector("#candidateCount"),
  latency: document.querySelector("#latency"),
  recallMetric: document.querySelector("#recallMetric"),
  mrrMetric: document.querySelector("#mrrMetric"),
  ndcgMetric: document.querySelector("#ndcgMetric"),
  annRecallMetric: document.querySelector("#annRecallMetric"),
  metricHint: document.querySelector("#metricHint"),
  engineHint: document.querySelector("#engineHint"),
  tradeoffChart: document.querySelector("#tradeoffChart")
};

Object.entries(embeddingModels).forEach(([key, model]) => {
  const option = document.createElement("option");
  option.value = key;
  option.textContent = `${model.label} (${model.dimensions}d)`;
  els.modelSelect.append(option);
});
els.modelSelect.value = "balanced";

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function normalizeToken(token, model) {
  if (!model.synonyms) return token;
  return conceptMap[token] || token;
}

function hashToken(token, dimensions) {
  let hash = 2166136261;
  for (let i = 0; i < token.length; i += 1) {
    hash ^= token.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash) % dimensions;
}

function embedText(text, modelKey) {
  const model = embeddingModels[modelKey];
  const vector = Array.from({ length: model.dimensions }, () => 0);
  const tokens = tokenize(text).map((token) => normalizeToken(token, model));

  tokens.forEach((token, position) => {
    const index = hashToken(token, model.dimensions);
    const weight = 1 + Math.log1p(token.length) / 4;
    vector[index] += weight;

    if (model.domainBoost && ["evaluation", "retrieval", "rank", "chunk", "metric", "context", "indexing", "filter", "hybrid"].includes(token)) {
      vector[index] += 0.8;
    }

    if (model.synonyms && position > 0) {
      const bigram = `${tokens[position - 1]}_${token}`;
      vector[hashToken(bigram, model.dimensions)] += 0.35;
    }
  });

  return vector;
}

function chunkDocuments(sourceDocs, chunkSize, overlap) {
  const step = Math.max(1, chunkSize - overlap);
  return sourceDocs.flatMap((doc) => {
    const words = doc.text.split(/\s+/);
    const chunks = [];
    for (let start = 0; start < words.length; start += step) {
      const chunkWords = words.slice(start, start + chunkSize);
      if (chunkWords.length < Math.min(14, chunkSize / 2)) break;
      chunks.push({
        id: `${doc.id}:${start}`,
        docId: doc.id,
        title: doc.title,
        topic: doc.topic,
        start,
        text: chunkWords.join(" ")
      });
    }
    return chunks;
  });
}

function dotProduct(a, b) {
  return a.reduce((sum, value, index) => sum + value * b[index], 0);
}

function magnitude(vector) {
  return Math.sqrt(dotProduct(vector, vector)) || 1;
}

function scoreVector(a, b, metric) {
  if (metric === "dot") return dotProduct(a, b);
  if (metric === "euclidean") {
    const distance = Math.sqrt(a.reduce((sum, value, index) => sum + (value - b[index]) ** 2, 0));
    return 1 / (1 + distance);
  }
  return dotProduct(a, b) / (magnitude(a) * magnitude(b));
}

function lexicalScore(queryTokens, text) {
  const textTokens = new Set(tokenize(text).map((token) => conceptMap[token] || token));
  const hits = queryTokens.filter((token) => textTokens.has(token)).length;
  return queryTokens.length ? hits / queryTokens.length : 0;
}

function normalizeScores(items, key) {
  const values = items.map((item) => item[key]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  return items.map((item) => ({
    ...item,
    [`${key}Norm`]: (item[key] - min) / span
  }));
}

function inferRelevantDocs(query) {
  const tokens = tokenize(query).map((token) => conceptMap[token] || token);
  const inferred = new Set();

  tokens.forEach((token) => {
    const docs = relevantDocsByQuery[token];
    if (docs) docs.forEach((docId) => inferred.add(docId));
  });

  if (inferred.size === 0) {
    inferred.add("retrieval-intuition");
  }

  return inferred;
}

function evaluateRanking(results, relevantDocs, topK) {
  const topResults = results.slice(0, topK);
  const hits = topResults.filter((result) => relevantDocs.has(result.docId));
  const firstHitIndex = topResults.findIndex((result) => relevantDocs.has(result.docId));
  const dcg = topResults.reduce((sum, result, index) => {
    const relevance = relevantDocs.has(result.docId) ? 1 : 0;
    return sum + relevance / Math.log2(index + 2);
  }, 0);
  const idealHits = Math.min(relevantDocs.size, topK);
  const idcg = Array.from({ length: idealHits }).reduce((sum, _, index) => sum + 1 / Math.log2(index + 2), 0) || 1;

  return {
    recallAtK: hits.length / relevantDocs.size,
    mrr: firstHitIndex === -1 ? 0 : 1 / (firstHitIndex + 1),
    ndcg: dcg / idcg
  };
}

function topIds(results, topK) {
  return new Set(results.slice(0, topK).map((result) => result.id));
}

function overlapRatio(a, b) {
  if (a.size === 0) return 1;
  let hits = 0;
  a.forEach((id) => {
    if (b.has(id)) hits += 1;
  });
  return hits / a.size;
}

function buildVectorIndex(chunks, modelKey) {
  return chunks.map((chunk) => ({
    ...chunk,
    vector: embedText(chunk.text, modelKey),
    centroidKey: hashToken(`${chunk.topic}-${chunk.docId}`, 4)
  }));
}

function chooseCandidates(index, annStrategy, candidateBudget, queryVector, metric) {
  if (annStrategy === "exact") return index;

  const profile = annProfiles[annStrategy];
  const budgetSize = Math.max(1, Math.ceil(index.length * (candidateBudget / 100) * profile.quality));
  const quickRanked = index
    .map((item) => ({
      ...item,
      routingScore: scoreVector(queryVector, item.vector, metric)
    }))
    .sort((a, b) => b.routingScore - a.routingScore);

  if (annStrategy === "hnsw") {
    return quickRanked.filter((_, indexPosition) => indexPosition % 5 !== 4).slice(0, budgetSize);
  }

  const selectedCentroids = new Set(quickRanked.slice(0, Math.max(1, Math.ceil(candidateBudget / 28))).map((item) => item.centroidKey));
  const clusterCandidates = quickRanked.filter((item) => selectedCentroids.has(item.centroidKey));
  return clusterCandidates.slice(0, budgetSize);
}

function createSemanticSearchEngine({ modelKey, metric, chunkSize, overlap }) {
  const chunks = chunkDocuments(documents, chunkSize, overlap);
  const index = buildVectorIndex(chunks, modelKey);

  function rankCandidates(candidates, query, hybridWeight) {
    const queryVector = embedText(query, modelKey);
    const queryTokens = tokenize(query).map((token) => conceptMap[token] || token);
    const vectorScored = candidates.map((item) => ({
      ...item,
      vectorScore: scoreVector(queryVector, item.vector, metric),
      lexicalScore: lexicalScore(queryTokens, item.text)
    }));
    const normalized = normalizeScores(normalizeScores(vectorScored, "vectorScore"), "lexicalScore");
    const lexicalWeight = hybridWeight / 100;

    return normalized
      .map((item) => ({
        ...item,
        score: item.vectorScoreNorm * (1 - lexicalWeight) + item.lexicalScoreNorm * lexicalWeight
      }))
      .sort((a, b) => b.score - a.score);
  }

  function search({ query, annStrategy, metadataFilter, hybridWeight, candidateBudget, topK }) {
    const started = performance.now();
    const model = embeddingModels[modelKey];
    const filtered = metadataFilter === "all"
      ? index
      : index.filter((item) => item.topic === metadataFilter);
    const queryVector = embedText(query, modelKey);
    const exactRanked = rankCandidates(filtered, query, hybridWeight);
    const candidates = chooseCandidates(filtered, annStrategy, candidateBudget, queryVector, metric);
    const ranked = rankCandidates(candidates, query, hybridWeight);
    const relevantDocs = inferRelevantDocs(query);
    const evaluation = evaluateRanking(ranked, relevantDocs, topK);
    const exactTop = topIds(exactRanked, topK);
    const annTop = topIds(ranked, topK);
    const annRecall = annStrategy === "exact" ? 1 : overlapRatio(exactTop, annTop);
    const profile = annProfiles[annStrategy];
    const filteredRatio = filtered.length / Math.max(1, index.length);
    const elapsed = performance.now() - started
      + model.latencyBase
      + candidates.length * (model.dimensions / 230) * profile.latencyMultiplier
      + filtered.length * 0.18
      + hybridWeight * 0.08;

    return {
      chunks,
      filtered,
      candidates,
      ranked,
      exactRanked,
      relevantDocs,
      evaluation,
      annRecall,
      filteredRatio,
      latencyMs: elapsed
    };
  }

  return { search, chunks, index };
}

function estimateCost(query, chunks, modelKey) {
  const model = embeddingModels[modelKey];
  const tokenCount = tokenize(query).length + chunks.reduce((sum, chunk) => sum + tokenize(chunk.text).length, 0);
  return (tokenCount / 1000) * model.costPer1k;
}

function benchmarkRetrieval(options) {
  const engine = createSemanticSearchEngine(options);
  return {
    ...engine.search(options),
    estimatedCost: estimateCost(options.query, engine.chunks, options.modelKey)
  };
}

function formatScore(score) {
  return Number.isFinite(score) ? score.toFixed(3) : "0.000";
}

function renderTradeoffChart(options, currentResult) {
  const strategies = ["exact", "hnsw", "ivf"];
  const rows = strategies.map((strategy) => {
    const result = benchmarkRetrieval({ ...options, annStrategy: strategy });
    return {
      strategy,
      label: annProfiles[strategy].label,
      latency: Math.round(result.latencyMs),
      recall: result.annRecall,
      active: strategy === options.annStrategy
    };
  });
  const maxLatency = Math.max(...rows.map((row) => row.latency), Math.round(currentResult.latencyMs), 1);

  els.tradeoffChart.innerHTML = rows.map((row) => `
    <article class="bar-row ${row.active ? "active" : ""}">
      <div>
        <strong>${row.label}</strong>
        <span>${row.latency} ms / ${(row.recall * 100).toFixed(0)}% ANN recall</span>
      </div>
      <div class="bar-track">
        <span class="bar latency-bar" style="width: ${(row.latency / maxLatency) * 100}%"></span>
        <span class="bar recall-bar" style="width: ${row.recall * 100}%"></span>
      </div>
    </article>
  `).join("");
}

function renderNotes(options, result) {
  const model = embeddingModels[options.modelKey];
  const ann = annProfiles[options.annStrategy];
  const filterText = options.metadataFilter === "all"
    ? "No metadata filter is active, so the engine can consider every topic before ranking."
    : `The ${options.metadataFilter} filter trims the searchable set to ${(result.filteredRatio * 100).toFixed(0)}% of the index before scoring.`;
  const hybridText = options.hybridWeight === 0
    ? "Hybrid search is off, so ranking is purely vector-based."
    : `Hybrid search gives ${options.hybridWeight}% of the final score to lexical overlap, which helps exact infrastructure terms surface.`;
  const budgetText = options.annStrategy === "exact"
    ? "Exact scan ignores candidate budget because it evaluates every filtered vector."
    : `The candidate budget limits how much of the index the ANN simulation explores before final ranking.`;

  els.notes.innerHTML = [
    ["Embedding model", `${model.description} This run used ${model.dimensions} dimensions.`],
    ["ANN indexing", `${ann.description} ${budgetText}`],
    ["Metadata filtering", filterText],
    ["Hybrid search", hybridText],
    ["Latency vs recall", `ANN recall compares this engine's top results against an exact filtered baseline. Production vector databases use the same idea when tuning HNSW efSearch or IVF probe counts.`]
  ].map(([title, body]) => `<article><h3>${title}</h3><p>${body}</p></article>`).join("");
}

function render() {
  const chunkSize = Number(els.chunkSize.value);
  const overlap = Math.min(Number(els.overlap.value), chunkSize - 1);
  const topK = Math.max(1, Number(els.topK.value));
  const options = {
    query: els.queryInput.value,
    modelKey: els.modelSelect.value,
    metric: els.metricSelect.value,
    annStrategy: els.annSelect.value,
    metadataFilter: els.filterSelect.value,
    hybridWeight: Number(els.hybridWeight.value),
    candidateBudget: Number(els.candidateBudget.value),
    chunkSize,
    overlap,
    topK
  };

  els.overlap.value = overlap;
  els.chunkSizeValue.textContent = chunkSize;
  els.overlapValue.textContent = overlap;
  els.hybridValue.textContent = options.hybridWeight;
  els.candidateBudgetValue.textContent = options.candidateBudget;

  const result = benchmarkRetrieval(options);

  els.chunkCount.textContent = `${result.chunks.length} chunks`;
  els.candidateCount.textContent = `${result.candidates.length} candidates`;
  els.latency.textContent = `${Math.round(result.latencyMs)} ms`;
  els.recallMetric.textContent = result.evaluation.recallAtK.toFixed(2);
  els.mrrMetric.textContent = result.evaluation.mrr.toFixed(2);
  els.ndcgMetric.textContent = result.evaluation.ndcg.toFixed(2);
  els.annRecallMetric.textContent = result.annRecall.toFixed(2);
  els.metricHint.textContent = `ranked by ${els.metricSelect.options[els.metricSelect.selectedIndex].text.toLowerCase()} + hybrid score`;
  els.engineHint.textContent = `${annProfiles[options.annStrategy].label}, ${result.candidates.length}/${result.filtered.length} filtered candidates`;

  els.retrievalList.innerHTML = result.ranked.slice(0, topK).map((chunk, index) => {
    const isRelevant = result.relevantDocs.has(chunk.docId);
    return `
      <article class="chunk">
        <header>
          <h3>${index + 1}. ${chunk.title}</h3>
          <span class="score">${formatScore(chunk.score)}</span>
        </header>
        <div class="tags">
          <span class="tag ${isRelevant ? "" : "miss"}">${isRelevant ? "relevant" : "not expected"}</span>
          <span class="tag topic">${chunk.topic}</span>
          <span class="tag topic">vector ${formatScore(chunk.vectorScoreNorm)}</span>
          <span class="tag topic">lexical ${formatScore(chunk.lexicalScoreNorm)}</span>
        </div>
        <p>${chunk.text}</p>
      </article>
    `;
  }).join("");

  renderTradeoffChart(options, result);
  renderNotes(options, result);
}

[
  els.queryInput,
  els.modelSelect,
  els.metricSelect,
  els.annSelect,
  els.filterSelect,
  els.hybridWeight,
  els.candidateBudget,
  els.chunkSize,
  els.overlap,
  els.topK
].forEach((element) => {
  element.addEventListener("input", render);
  element.addEventListener("change", render);
});

els.runButton.addEventListener("click", render);
render();
