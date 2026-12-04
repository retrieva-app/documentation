---
sidebar_position: 2
---

# RAG Pipeline

The RAG (Retrieval-Augmented Generation) pipeline — the **DORA Copilot** — answers user questions by gathering context from three grounding sources: the organisation's vendor documents, the DORA compliance knowledge base (`compliance_kb`), and a **live snapshot of the organisation's own Register of Information** (arrangement counts, overdue reassessments, evidence freshness, coverage, concentration risk).

The copilot is **org-wide by default**: it answers across every vendor the user is authorised for (entity-isolated — see [Multi-tenancy](./multi-tenancy.md)), not a single pinned workspace. It can be **explicitly narrowed to one vendor** — from a vendor page's "Ask AI about this vendor" button (`/chat?workspaceId=…`) or an `@vendor` mention in the composer — shown as a dismissible `Scoped to <vendor>` chip. Clearing the chip returns to org-wide.

## Pipeline Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           RAG Pipeline                                   │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────┐    ┌──────────┐    ┌─────────────────────────────────┐   │
│  │  Query   │───▶│  Query   │───▶│        Agentic Retrieval        │   │
│  │  Input   │    │ Rephrase │    │   (LangGraph ReAct Agent)       │   │
│  └──────────┘    └──────────┘    └──────────────┬──────────────────┘   │
│                                                  │                       │
│                                       ┌──────────▼──────────┐           │
│                                       │  RRF Reranking       │           │
│                                       └──────────┬──────────┘           │
│                                                  │                       │
│  ┌──────────┐    ┌──────────┐    ┌──────────────▼──────────────────┐   │
│  │ Response │◀───│  Answer  │◀───│  Context Compression + LLM Gen  │   │
│  │          │    │Validation│    │                                  │   │
│  └──────────┘    └──────────┘    └─────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

## Stage 1: Query Processing

### Query Rephrasing

For conversational context, queries are rephrased to be standalone:

```javascript
// services/rag.js
const historyAwarePrompt = ChatPromptTemplate.fromMessages([
  new MessagesPlaceholder('chat_history'),
  ['user', '{input}'],
  ['user', 'Generate a search query to find relevant information'],
]);

const rephrased = await rephraseChain.invoke({
  input: question,
  chat_history: history,
});
```

**Example:**

| Original | With History | Rephrased |
|----------|-------------|-----------|
| "What about Article 30 exit rights?" | "We were reviewing vendor contracts" | "What are the Article 30 exit strategy requirements for ICT vendor contracts under DORA?" |

## Stage 2: Intent Classification

The system classifies queries into 10 intent types using a 3-tier approach (regex → keywords → LLM). Classification informs the LLM answer prompt style but does **not** gate retrieval — the agent always retrieves, then the prompt is tuned to the intent.

### Intent Types

| Intent | Description |
|--------|-------------|
| `factual` | Direct fact lookup |
| `comparison` | Compare items/concepts |
| `explanation` | Deep understanding |
| `aggregation` | Summarize/list all |
| `procedural` | How-to instructions |
| `clarification` | Needs more context |
| `chitchat` | Social conversation |
| `out_of_scope` | Unrelated to docs |
| `opinion` | Subjective question |
| `temporal` | Time-based query |

## Stage 3: Agentic Retrieval

Retrieval is handled by a **LangGraph ReAct agent** (`services/ragAgent.js`) that autonomously decides what to search and how many times. The agent has four tools:

### Agent Tools

| Tool | Description | Collection |
|------|-------------|------------|
| `search_knowledge_base` | Semantic search over workspace documents (policies, contracts, uploaded files) | `langchain-rag` (tenant-filtered) |
| `search_dora_articles` | Search DORA regulatory articles; optional domain filter | `compliance_kb` |
| `lookup_vendor_assessment` | Retrieve a completed gap analysis for a named ICT vendor | PostgreSQL |
| `done_searching` | Signal retrieval complete; triggers synthesis | — |

### Agent Retrieval Strategy

```
User question + last 4 conversation turns
        │
        ▼
 ┌──────────────────────────────────────┐
 │         RAG Agent (ReAct loop)        │
 │                                       │
 │  1. search_knowledge_base (2-3×)      │
 │  2. search_dora_articles (if needed)  │
 │  3. lookup_vendor_assessment (optional)│
 │  4. done_searching                    │
 │                                       │
 │  max 30 graph steps                   │
 └──────────────────────────────────────┘
        │
        ▼
 Collected docs (deduped by content prefix)
```

### Scope & isolation (org-wide by default)

Every vendor-document search is wrapped with a tenant-isolation filter. The **scope** is resolved per chat turn:

- **Org-wide (the default)** — a conversation with no pinned vendor searches across the caller's
  authorised workspace set, pre-narrowed to their entity scope. The Qdrant filter is a nested `should`
  OR across that set, so retrieval can never cross into another entity's documents.
- **Vendor-scoped** — a conversation pinned to one vendor (via the route / `@vendor` mention) searches
  only that workspace (the legacy single-`workspaceId` filter).

```javascript
// Org-wide scope → OR across the entity-narrowed workspace set
// qdrantFilter = { must: [{ should: workspaceIds.map((id) => ({
//   key: 'metadata.workspaceId', match: { value: id } })) }] }
//
// Vendor-scoped → single-workspace filter
// qdrantFilter = { must: [{ key: 'metadata.workspaceId', match: { value: workspaceId } }] }
const docs = await vectorStore.similaritySearch(query, k, qdrantFilter);
```

If the caller's entity scope resolves to **zero** workspaces, vendor search is skipped (default-deny) —
the DORA knowledge base and the live register still answer.

### Live Register of Information grounding

So the copilot can answer about the organisation's **own** state (e.g. *"how many ICT third-party
arrangements do we have?"*, *"what's overdue?"*, *"which providers are concentration risks?"*), a
compact, entity-scoped snapshot of the register is assembled from the audit-readiness dashboard +
concentration read-models and injected as a **synthetic numbered source** (`Organisation register of
information (live data)`, prepended as `[Source 1]`). Because it flows through the normal source
pipeline, the model cites it like any other source and the judge/citation/confidence guards treat it
uniformly. It is best-effort: on no-org / no-arrangements / any error it is simply omitted (the copilot
degrades to regulation + document grounding — it never breaks a turn).

### DORA Domain Filtering

`search_dora_articles` supports optional domain filtering:

```javascript
// Agent may call with a specific domain
{ query: "subcontracting notification requirements", domain: "Third-Party Risk" }

// Or search all domains
{ query: "TLPT threat-led penetration testing requirements" }
```

Available domains: `General Provisions`, `ICT Risk Management`, `Incident Reporting`, `Resilience Testing`, `Third-Party Risk`, `ICT Third-Party Oversight`, `Information Sharing`.

## Stage 4: Reranking

After the agent finishes, all collected documents are passed through `rerankDocuments()` (Reciprocal Rank Fusion + BM25):

```javascript
const rerankedDocs = rerankDocuments(agentResult.documents, searchQuery, 15);
```

This caps the context at the top-15 most relevant chunks regardless of how many the agent collected across multiple tool calls.

> **Source "Relevance" in the UI** is a **rank-normalised 0–100** derived from this ordering — *not* the
> raw RRF fusion score (which is tiny by construction, ~`1/(60+rank)`, and read as a misleading "3%").

## Stage 5: Context Compression

Large contexts are compressed to fit LLM context windows:

```javascript
const compressedDocs = await compressDocuments(documents, query, {
  maxTokens: 4000,
  preserveCitations: true,
});
```

## Stage 6: Answer Generation

### Prompt Structure

```javascript
const ragPrompt = ChatPromptTemplate.fromMessages([
  ['system', `
    You are an expert DORA compliance AI assistant. You have access to the organisation's
    uploaded vendor ICT documentation, DORA regulatory articles, and completed gap assessments.

    CRITICAL INSTRUCTIONS:
    1. Use ONLY information from provided context
    2. ALWAYS cite sources using [Source N] format
    3. If information not found, say so explicitly
    4. NEVER invent or hallucinate information

    CONTEXT:
    {context}
  `],
  new MessagesPlaceholder('chat_history'),
  ['human', '<user_question>{input}</user_question>'],
]);
```

### Streaming Response

Responses are streamed via SSE for real-time display:

```javascript
const stream = await chain.stream({
  context: formattedContext,
  input: question,
  chat_history: history,
});

for await (const chunk of stream) {
  emit('chunk', { text: chunk });
}
```

## Stage 7: Answer Validation

### LLM Judge

A separate LLM evaluates the answer **against the numbered sources' CONTENT** (not just their titles),
so specific or numeric claims — e.g. a figure from the live register — can be verified rather than being
flagged as ungrounded:

```javascript
const evaluation = await evaluateAnswer(question, answer, sources, context);

// Returns:
{
  isGrounded: boolean,      // Supported by sources?
  hasHallucinations: boolean, // Contains invented info?
  isRelevant: boolean,      // Addresses the question?
  confidence: number,       // 0-1 score
  citedSourceNumbers: number[],
}
```

### Hallucination Blocking

```javascript
if (validation.hasHallucinations) {
  // Replace with fallback message
  return "I wasn't able to find reliable information about this topic.";
}
```

### Citation Validation

```javascript
const citationResult = processCitations(answer, sources, {
  removeInvalid: true,  // Remove [Source 99] if only 5 sources
});
```

## Stage 8: Response Processing

### Output Sanitization

```javascript
const sanitized = sanitizeLLMOutput(answer, {
  encodeHtml: true,
  removeDangerous: true,
  preserveMarkdown: true,
});
```

### PII Detection

```javascript
const piiScan = scanOutputForSensitiveInfo(answer, {
  maskSensitive: true,
});
```

### Caching

Repeated questions are served from a Redis response cache (1h TTL) — including on the **org-wide
copilot** (it previously required a `workspaceId` and never cached). The key is the tenant plus the
question: the workspace (pinned) or `org:<org>:<entityScopeHash>` (org-wide — so a different entity
scope never shares an entry). First-turn questions key **cross-conversation** (a null conversation
slot), so the same question asked in a fresh chat hits.

```javascript
// tenantKey = workspaceId (pinned) | org:<org>:<entityScopeHash> (org-wide)
await cache.set(question, result, tenantKey, convSlot);
```

Two guards keep it correct: answers that **cited the live register are not cached** (volatile figures
mustn't go stale), and a **cache hit still persists the turn** so a repeated question in a fresh
conversation isn't left empty on reload.

### Source persistence

The assistant turn is saved **with its `sources`**, so the citations a user sees survive a refetch or
page reload — not just the live stream:

```javascript
await messageRepo.addMessagePair(conversationId, question, response, { assistantTraceId, sources });
```

### Conversation memory (rolling summary)

The copilot's "memory" is conversational continuity only — grounding always comes from retrieval (docs
+ DORA KB + live register), never from a memory of past facts (those would go stale). Each turn keeps
the **most-recent turns verbatim** (a token-budgeted window) and folds **older turns into a running
summary** stored on the conversation (`summary` + `summary_message_count`, **encrypted at rest**):

```javascript
const recent = budgetRecentWindow(await messageRepo.getRecentMessages(conversationId, RECENT_MSG_LIMIT));
const summaryContext = await updateConversationSummary({ conversation, recentCount: recent.length, … });
// context = [rolling summary] + [recent turns] + [retrieved sources + live register]
```

- The summary is **continuity context, not a citable source** — it's fed as *"[Earlier in this
  conversation — context, not a source]"*, low-temperature, and the judge still grounds the answer on
  real sources.
- **Incremental + best-effort**: only the turns that have *newly* fallen out of the window are
  summarised (one cheap LLM call, and only then); any failure degrades to the prior summary.
- **Isolation is free** (the summary lives on the conversation row → same org/user/entity scope); the
  **full message log stays intact for audit** — this only trims what's fed to the model.

## Performance Metrics

| Stage | Typical Latency | Notes |
|-------|----------------|-------|
| Intent Classification | 50-200ms | Regex/keywords: &lt;10ms |
| Document Retrieval | 100-300ms | Depends on collection size |
| Reranking | 50-150ms | Cross-encoder is slowest |
| Context Compression | 200-500ms | LLM-based compression |
| Answer Generation | 1-5s | Streaming reduces perceived latency |
| Answer Validation | 300-800ms | LLM Judge evaluation |

## Configuration

Key environment variables:

```bash
# Retrieval (Qdrant)
QDRANT_URL=http://localhost:6333
QDRANT_COLLECTION_NAME=documents          # workspace knowledge base collection

# LLM — the AI gateway (LiteLLM, OpenAI-compatible); the gateway resolves the model
LITELLM_BASE_URL=http://localhost:4000
LITELLM_API_KEY=your-gateway-key
LLM_MODEL=tier-standard                   # gateway model name / intent alias
LLM_TEMPERATURE=0.3
LLM_MAX_TOKENS=2000

# Embeddings — self-hosted Ollama bge-m3 (1024 dims, Cosine; OpenAI fallback)
EMBEDDING_PROVIDER=ollama
EMBEDDING_OLLAMA_BASE_URL=http://localhost:11434
EMBEDDING_MODEL=bge-m3:latest
EMBEDDING_MAX_CONCURRENCY=10              # parallel embedding API calls (S0 tier: 5-10 safe)
EMBEDDING_BATCH_MAX_CHUNKS=50            # max chunks per batch request
EMBEDDING_BATCH_MAX_TOKENS=8192          # max tokens per batch request
EMBEDDING_CONTEXT_TOKENS=8192            # model context window (drives per-chunk truncation)

# Timeouts
LLM_INVOKE_TIMEOUT=60000
LLM_STREAM_INITIAL_TIMEOUT=30000
LLM_STREAM_CHUNK_TIMEOUT=10000

# Quality
GUARDRAIL_STRICT_HALLUCINATION_BLOCKING=true
```

## Error Handling

The pipeline handles errors gracefully:

```javascript
try {
  const result = await ragService.askWithConversation(question, options);
  return result;
} catch (error) {
  if (error instanceof LLMTimeoutError) {
    // Return partial response if available
  }
  if (error.isValidationError) {
    // Return 400 with validation message
  }
  // Log and return generic error
}
```
