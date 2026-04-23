# VectorLens

VectorLens is a tiny browser-only semantic search lab for learning retrieval and vector database internals:

- embedding model tradeoffs
- similarity metrics
- chunking theory
- retrieval evaluation
- ANN indexing with exact, HNSW-style, and IVF-style strategies
- metadata filtering
- hybrid vector plus lexical search
- latency versus recall tradeoffs

Open `index.html` in a browser. The main learning functions are `createSemanticSearchEngine()` and `benchmarkRetrieval()` in `app.js`.

The app uses deterministic local hash embeddings and simulated ANN behavior so it runs without API keys or dependencies. The models and indexes are simplified teaching stand-ins, not production implementations.
