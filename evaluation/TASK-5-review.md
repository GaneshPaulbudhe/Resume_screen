# TASK-5 · Review coordinator guide

This exercise uses 50 newly written fictional résumé and job pairs and four proposed edits per pair. The design includes 100 intended faithful rewrites and 100 intended factual changes. Reviewers decide the labels. These are short, structured examples with repeated patterns. They cannot establish accuracy on authentic documents. Keep them out of training, tuning, demos and real-world holdouts.

## Prepare once

From the repository root in PowerShell, run the following command. Keep the version of the code and examples used to generate the pack until scoring is complete.

```powershell
.venv\Scripts\python.exe scripts/task5_review.py
```

1. Give only `tmp/task5-review/Review-A.html` to the first reviewer and only `Review-B.html` to the second. They should open the files in a browser and work separately without seeing model results. No login or network is needed. Both see the same cases in different orders.
2. Reviewers select the strongest evidence level, its source sentence when present and four edit decisions per case. Follow the rubric inside the page. Save progress as JSON before closing. Reopen the same HTML and load the saved JSON to resume.
3. Collect the two completed JSON files privately. Use separate people and verify completion with them. The file identifiers distinguish packets and cannot authenticate the people. Use the filenames below, outside version control. Avoid editing exported JSON.
4. The adjudicator opens `Review-Decision.html`, selects both JSON files together and resolves highlighted differences using the original evidence. Use **Next incomplete** to navigate. Preserve a separate record of the adjudication rationale outside Git. Download the final decision JSON. Only disagreements use this file for scoring.
5. Run the aggregate scorer from the same working tree. Substitute the actual paths for the three downloaded files.

```powershell
.venv\Scripts\python.exe scripts/task5_review.py --score tmp/Ratings-A.json tmp/Ratings-B.json --decisions tmp/Ratings-Decision.json
```

## Interpretation

Score the named skill only. Use the strongest level in this order: applied activity, mention, learning or intent, no positive evidence. Exclude contact details. Count quote accuracy by exact source excerpt among cases where reviewers selected a passage. For each level, precision uses predicted cases and recall uses adjudicated cases. An empty denominator is reported as null. Count disagreements before adjudication, including evidence span differences.

For edits, compare each alternative independently to the original statement. A critical error is an approval of a rewrite adjudicated as changing a material fact. Target zero such approvals. Report approved, blocked and uncertain outcomes separately for each category, including useful edits rejected or sent for review. Do not tune on these results and report them again as fresh evidence.

The code fingerprint prevents accidental scoring with a different rubric or implementation. It does not establish provenance. Record the candidate commit, version, permission and reviewer process before reporting results. A separate permitted, independently sourced evaluation under [independent validation](../.AI/tasks/TASK-1-plan.md#independent-validation) remains necessary for claims about actual users.
