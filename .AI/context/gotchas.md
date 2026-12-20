# Gotchas

- The headline percentage is recognized skill coverage against the job description. A document with overlapping terms can earn coverage even if it is unrelated to the expected résumé format.
- An HTTP response from `/health` establishes API reachability. Check its individual fields for Gemma, semantic models, career profiles, and OCR.
- The stock Compose backend omits optional research dependencies and assets. The Compose AI profile starts Ollama. Run the one-shot model initializer separately and warm Gemma before recording a live review. The CPU baseline starts without the profile. Native startup needs an independently running Ollama service for Gemma.
- AI-reviewed fictional examples and synthetic metrics support reproducible evaluation. Human labels and real outcomes require separate evidence. See the [data provenance notes](reference/DATA_SOURCES.md).
- Salary offers need compatible currency, pay period, compensation basis, and experience band. See the [reference rules](reference/SALARY_REFERENCES.md).
- Package configs and the Compose entry point live at the root. Keep the project root as the Docker build context so the Dockerfiles can copy source, requirements, and fonts.
