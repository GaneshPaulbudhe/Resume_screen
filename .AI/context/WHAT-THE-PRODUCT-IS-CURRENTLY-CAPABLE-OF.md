# Current capabilities

| Capability | Status | What it does |
| --- | --- | --- |
| Résumé and job comparison | Implemented | Accepts text or a PDF, highlights source evidence, and reports recognized skill coverage with qualification context. |
| Local reviewer feedback | Implemented | Gemma adds contextual review when the local model is available. Baseline evidence remains available without Ollama. |
| Reviewable edits and export | Implemented | Proposes edits, checks protected facts, lets the user accept changes individually, reanalyzes edited content, and exports PDF or text. |
| Semantic passage retrieval | Partial | MiniLM retrieves exact résumé passages when local assets are available. Quality across occupations and languages needs independent evaluation. |
| Career exploration | Partial | Uses demonstrated skills and sourced occupation profiles when the local index is available. GraphSAGE is a separate historical experiment. |
| India salary comparison | Partial | Normalizes INR amounts and compares compatible offers with dated role or industry ranges or an imported benchmark. Source coverage varies. |
| Research controls and review queue | Partial | Optional GAT, T5, BERT, Snorkel and GraphSAGE paths support experiments. The review queue contains fictional examples with recorded AI review. |

These statuses describe the checked-in implementation. For runtime availability see [codebase and runtime](codebase-and-runtime.md), for empirical limits see [gaps](gaps-and-next-steps.md), and for recorded results see [reports](../reports/README.md).
