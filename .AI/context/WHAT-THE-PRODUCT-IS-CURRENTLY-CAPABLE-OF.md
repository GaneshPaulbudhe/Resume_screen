# Current capabilities

| Capability | Status | What it does |
| --- | --- | --- |
| Restored complete interface | Implemented | Analyze, Results, Graphs and Resume tabs remain the main UI with all original tools. Typed claim checks, undo, validated export, session cleanup and separate AI review are integrated. `/local` aliases it; the simplified view is preserved at `/guest`. |
| Guest résumé workspace | Implemented | Accepts text or readable PDF extraction, shows evidence, checks typed edits, reanalyzes accepted changes, supports undo and section ordering, and validates the exported PDF on the server. Verified locally; external HTTPS pending. |
| General claim auditor | Implemented | Reports changed quantities/dates, units, recognized skills, qualifiers and supporting responsibility. Approves only supported transformations; unfamiliar wording needs review. Independent accuracy evaluation pending. |
| Guest privacy controls | Partial | Stateless API, tab memory, clear/reload behavior, stale response rejection, bounded parser, route restrictions, shared rate bounds and no API access logs verified locally. Host-level cleanup, platform logs and external deployment remain open. |
| Generic Gemini tips | Partial | Disabled-by-default fixed-topic path, private key, bounded calls, no visitor text, and explicit failures implemented and mocked. Actual provider eligibility, free account/model and live call unverified. |
| Résumé and job comparison | Implemented | Accepts text or a PDF, prompts for review before scoring likely assignments or job postings, and shows recognized skill coverage alongside applied evidence, skill mentions, and grouped alternatives. |
| Local reviewer feedback | Implemented | Gemma adds contextual review when explicitly requested from Results and the server model is available. The Analyze-screen opt-in is removed; baseline analysis does not trigger Gemma automatically. Baseline evidence remains available without Ollama. |
| Reviewable edits and export | Implemented | Proposes edits, checks protected facts, lets the user accept changes individually, reanalyzes edited content, and exports PDF or text. The fictional SQL example shows a supported edit and a rejected ownership and metric change. |
| Semantic passage retrieval | Partial | MiniLM retrieves exact résumé passages when local assets are available. Quality across occupations and languages needs independent evaluation. |
| Career exploration | Partial | Ranks sourced ESCO occupations using local text retrieval and activity evidence; separates applied activities, mentions and learning-only statements. Works with profiles alone on CPU; MiniLM adds hybrid retrieval when installed. Includes target comparison, quoted evidence, gap explanations and unverified tenure excerpts. Locally evaluated on fictional development cases; independent relevance/credentials validation remains pending. GraphSAGE stays available as a separate historical experiment. |
| India salary comparison | Partial | Normalizes INR amounts and compares compatible offers with dated role or industry ranges or an imported benchmark. Source coverage varies. |
| Research controls and review queue | Partial | Optional GAT, T5, BERT, Snorkel and GraphSAGE paths support experiments. The review queue contains fictional examples with recorded AI review. |

These statuses describe the checked-in implementation. For runtime availability see [codebase and runtime](codebase-and-runtime.md), for empirical limits see [gaps](gaps-and-next-steps.md), and for recorded results see [reports](../reports/README.md).
