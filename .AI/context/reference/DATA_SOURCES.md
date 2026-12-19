# Public sourcing and measured experiments

Sources were searched online at the user's request. A stated license is recorded,
not treated as evidence of label accuracy or real hiring validity. Downloads are
explicit; candidate uploads are never used as training data automatically.

## Accepted: synthetic matching experiment

[Michael Ozon's candidate-matching-synthetic](https://huggingface.co/datasets/michaelozon/candidate-matching-synthetic)
declares MIT licensing: 10,000 synthetic resumes, 2,500 jobs and synthetic relevance
lists generated from skill rules. Source author: Michael Ozon. It is **not** reviewed
hiring outcome data. Source card is preserved with the downloaded files.

Pinned revision: `178ab864dcad9910c5670d43e4bdbbb901a11f18`.
`python -m data.acquire_public` records source URLs, byte sizes and SHA256s.

Encoder: [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2),
Apache-2.0, pinned revision `1110a243fdf4706b3f48f1d95db1a4f5529b4d41`.
The original text-chunk GAT benchmark is retained below for comparison. The active
entity-v1 model uses pinned pretrained spaCy en_core_web_sm 3.8.0 (MIT), canonical
career spans, source containment/adjacency relations, frozen MiniLM embeddings, and
a separately trained two-layer Siamese GAT. The NER is general English, not a
career-fine-tuned model; relationships are observed, not learned factual assertions.

Run: seed 42, CPU, 12 epochs, sampled 3,000 resumes and 300 jobs. Both resume and job
IDs are disjoint across 60/20/20 splits. Negatives are sampled non-listed synthetic
pairs, not real rejections. Test: 438 pairs, 60 job queries, small sampled candidate pools.
Both classification thresholds are selected using validation F1 only. Ranking ties
use label-independent SHA256 ordering, never insertion order or labels.

| Held-out metric | Learned GAT | Canonical skill baseline |
| --- | ---: | ---: |
| AUC | 0.9314 | 0.6643 |
| F1 | 0.7660 | 0.4906 |
| Accuracy | 0.8744 | 0.7534 |
| Recall@5 | 0.8003 | 0.7039 |
| MRR | 0.7111 | 0.5867 |
| Brier diagnostic | 0.1311 | 0.2202 |

Cosine is mapped to [0,1] only for the Brier diagnostic; neither method is calibrated
as hiring probability. Results do not generalize automatically to real candidates,
full ranking pools, unsupported occupations, or other languages. The source's 24
job-title families are recorded in the manifest; unsupported titles explicitly decline
semantic inference. Experiments are opt-in and never replace the baseline coverage.

Legacy text experiment: `ml/models/gat_experimental/manifest.json`, ignored `model.pt`, local
`Datasets/models/minilm`. Reproduce with the commands in README.md. Package versions,
checksum, source attribution and evaluation are preserved in the manifest.

## Accepted: career-transition research only

[JobHop](https://huggingface.co/datasets/aida-ugent/JobHop), CC BY 4.0.
Attribution: Iman Johary, Guillaume Bied, Alexandru C. Mara, Tijl De Bie, Ghent
University; source data provided by VDAB, the Flemish Public Employment Service.
JobHop v2 paper: [A Large-Scale Career Trajectory Dataset from Unstructured Resumes](https://arxiv.org/abs/2607.11715).

Pinned revision: `766921f12b66eb886841393ab0400321e0373cb4`. Downloaded only the
structured v2 train/validation/test parquet files and source card; acquisition records
checksums/attribution. No attempts at re-identification, linkage, or protected-attribute
inference were made. Quarter dates are used only to order non-overlapping transitions.

The authors describe pseudonymized VDAB careers, LLM extraction and imperfect ESCO
assignment, population/geographic limitations and historical structural bias. They
call for fairness evaluation before deployment, and warn against sole/decisive use
for high-stakes individual decisions. The public records lack candidate skill evidence.

Run: seed 42, CPU, 60 GraphSAGE epochs; deterministic person subsamples of 10,000
training and 2,000 each validation/test. Source splits are person-disjoint. Training
alone constructs role vocabulary, code-prefix features and graph edges. Recurrent
role links across people are allowed: this is not an unseen-edge benchmark. Unknown
or infrequent-role transitions are excluded and counted. Uniform negative sampling
does not establish that a career move is impossible.

Test: 4,281 retained positive transitions, 8,562 balanced classification pairs,
1,271 candidate occupation codes; 570 extracted transitions excluded for vocabulary
coverage. Validation alone selects the classifier threshold 0.39.

| Held-out metric | GraphSAGE | Transition-frequency baseline |
| --- | ---: | ---: |
| AUC | 0.8409 | 0.6976 |
| Recall@5 | 0.1196 | 0.1444 |
| MRR | 0.0791 | 0.1013 |

GraphSAGE F1 0.7602, average precision 0.8609, uncalibrated Brier 0.1606. Its ranking
is worse than the frequency baseline. Checkpoint and evaluation are real, but
`deployment_ready=false`: the app exposes an explicitly selected-role historical
research ranking, with its poor baseline comparison visible. It does not produce
individual suitability judgments, timelines or calibrated confidence. Evidence-linked
Gemma career ideas are a separate local foundation-model workflow. See `ml/models/career/manifest.json`.

## Not accepted as reviewed training data

- [JABD](https://github.com/marcelomendoza/jabd): human-annotated job-ad wording, but
  its [upstream OpenRAIL-D license](https://raw.githubusercontent.com/marcelomendoza/jabd/main/LICENSE)
  restricts consequential uses involving identified individuals. It was not downloaded
  or incorporated into this candidate-screening workflow. A downstream model card's
  simpler license declaration would not resolve upstream restrictions.
- [vsr9awc/resume-optimizer](https://huggingface.co/vsr9awc/resume-optimizer): synthetic
  teacher-generated rewriting and uncertain upstream training-source permissions do
  not supply the requested licensed human-reviewed factual T5 pairs. Not downloaded.
- Public Kaggle/resume scraping utilities without clear source permissions, consent
  and label review were not treated as training authorization.

No suitable reviewed rewriting/bias corpus was accepted in this search. This is not
a claim that none exists. Default training paths require checksum-bound human-review/source attestations.
The owner subsequently authorized AI review of project-authored fictional examples;
that explicit experimental path is documented below and does not create human labels. Salary mismatch additionally needs regional, occupation-specific compensation
evidence; technology count is not compensation evidence.

## Public job-description import

[Arbeitnow's supported API](https://www.arbeitnow.com/blog/job-board-api) is used
for user-triggered JD import, not training, scraping or job applications. It requires
no API key and primarily serves European listings. Source backlink/attribution is
preserved per its [terms](https://www.arbeitnow.com/terms). A fixed endpoint, 15-second
timeout, 4 MB fetch bound, HTTPS link allowlist, script/style removal and six-hour
cache bound the integration. No resume or candidate text is sent to the job board.

## India-first operational sources

The career matcher now uses 3,007 ESCO v1.1.2 profiles, including essential/optional
skill relations and descriptions, from the official public API. Public pages are
acquired with bounded requests, retry/resume caching and page hashes. English fields
are extracted and indexed locally with the already pinned MiniLM encoder. Attribution:
European Commission ESCO; EU-owned content follows the Commission's CC BY 4.0 reuse
notice. Extraction/reformatting/embedding are project transformations. No candidate
text is sent to this source or stored in the public index. This is occupation/skills
retrieval, not a trained forecast of Indian career outcomes.

India salary numeric references are attributed in the [salary references](SALARY_REFERENCES.md). The bundled
subset has 8 recruiter-reported role/experience CTC ranges and 20 industry/experience
references from 2025 reports. They retain source dates and coverage; industry
compensation basis remains unspecified. No present-day inflation, city adjustment,
representative survey claim or salary percentile is invented. These facts are not
used as model-training labels; complete reports are not redistributed.

Additional matching sources were checked during this pass. cnamuangtoun's source
has no dataset card/license recorded at revision 08978e21714984bb417547d2c0f9b477f5298163;
the downstream 0xnbk score set uses algorithmic, not human relevance scores.
jminc/resume-matching-dataset-v2 explicitly describes synthetic teacher-generated
Korean examples; resume-atlas is a classification source, not reviewed rewriting
pairs or relevance judgments. None was relabeled as independently human-reviewed
candidate/job evidence. Existing research artifacts retain their limitations.
