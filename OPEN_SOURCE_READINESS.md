# Claude for Open Source Readiness Assessment

**Assessment date:** 2026-12-26

**Official sources reviewed on that date:**

- Program page: https://claude.com/contact-sales/claude-for-oss
- Terms and Conditions: https://www.anthropic.com/claude-for-oss-terms
- Application form link named in the Terms: `https://claude.com/open-source-max`

This document records what the official pages say and compares it with the repository's current public state. Program pages and terms can change. Always re-read the official pages before applying. This is not legal advice.

## 1. What the program offers (official facts)

- Six months of a complimentary Claude Ultra subscription for eligible open-source maintainers and contributors.
- The program is limited to 10,000 approved recipients unless Anthropic raises the cap. Applications are reviewed on a rolling basis until the cap is reached or the application period closes.
- One active subscription per person. Duplicate or concurrent applications can be disregarded.
- Applications use your email address, a brief description of how you plan to use the subscription, and a brief explanation (no more than 500 words) of why you qualify. Anthropic verifies eligibility through your GitHub account and public package-registry data.
- Anthropic reviews applications in its sole discretion. Meeting a threshold does not guarantee acceptance. Decisions are final. Anthropic does not commit to a review timeline and does not notify applicants who are not approved.
- If approved, the subscription is personal and non-transferable. Anthropic may identify recipients publicly by name, GitHub username, and associated open-source projects. The benefit ends after six months and does not renew automatically.
- Anthropic may modify, suspend, or end the program at any time.

## 2. Eligibility requirements

The Terms require an applicant to meet **at least one** criterion from Section 2.1 or 2.2 **and all** general requirements in Section 2.3 at the time of application.

### 2.1 General account and activity requirements (Terms §2.3)

All applicants must:

1. Be a natural person, not a company or other entity.
2. Be at least 18 years old or the age of majority in their jurisdiction, whichever is greater.
3. Be a legal resident of a place where Anthropic offers Claude.ai access, and not be subject to U.S. export-control or sanctions restrictions.
4. Have an existing GitHub account in good standing that is **at least two years old**.
5. Have public open-source contribution activity (commits, pull requests, reviews, or releases) **within the 90 days** before applying.
6. Maintain or contribute to at least one project under an **OSI-approved open-source license** (for example MIT, Apache 2.0, BSD, or GPL).
7. Not be an employee, contractor, or agent of Anthropic or its affiliates, or an immediate family or household member of such a person.

### 2.2 Project-specific qualification criteria — Maintainer Track (Terms §2.1)

An applicant may qualify if, at the time of application, one or more of these describes them:

1. Projects they maintain have, in aggregate, **500 or more dependent repositories** or **100 or more dependent packages**, as reported by the GitHub dependency graph or a public package registry.
2. Packages they maintain have, in aggregate, **200,000 or more monthly downloads** across public package registries.
3. They are a listed committer or maintainer of a recognized foundation or language project (examples in the page and Terms include CPython, Rust team, Node.js TSC, Apache PMC, CNCF, Kubernetes, Linux kernel, Django, and Rails).
4. They authored **100 or more pull requests merged into public repositories they do not own** within the 12 months before applying.
5. A repository they maintain has had **20 or more unique external contributors with merged pull requests** within the 12 months before applying.
6. A repository they maintain has an **OpenSSF criticality score of 0.4 or higher**.

Anthropic evaluates the substance of the activity and may discount or disregard contributions it finds trivial, duplicative, automated, or contrary to the spirit of the program.

### 2.3 Exceptional discretionary consideration — Ecosystem Impact Track (Terms §2.2)

If an applicant does not meet the Maintainer Track criteria, they may still apply if they maintain or significantly contribute to a project that the open-source ecosystem meaningfully depends on. Examples include widely used infrastructure libraries, developer tooling, or foundational packages that serve as transitive dependencies for many downstream projects.

Applicants under this track should explain the project's ecosystem significance in the application. Anthropic says it evaluates factors such as the number of downstream dependents, the breadth of usage, the criticality of the project's function, and the applicant's role in maintaining it. The program page adds: "If you maintain something the ecosystem quietly depends on, apply anyway and tell us about it."

### 2.4 What is not an official criterion

- GitHub stars are **not** listed as a qualification criterion on the program page or in the Terms.
- Having a public repository, an MIT license, or a useful app is **not enough by itself**. Those facts help with general requirements, but the applicant still needs at least one Maintainer Track criterion, or a strong Ecosystem Impact case, plus all general requirements.
- Meeting a numeric threshold does not guarantee acceptance.

## 3. Where DevKit stands today

### Verified facts from the repository and public GitHub API (2026-12-26)

| Fact | Value |
| --- | --- |
| License | MIT (OSI-approved) |
| Repository | Public, default branch `main`, created 2026-12-26T21:03:36Z |
| Stars / forks / watchers | 0 / 0 / 0 |
| Releases / tags | 0 |
| Contributors returned by GitHub API (`/contributors`) | 1 (`fakten60-svg`) |
| Owner account created | 2026-09-19T13:21:28Z |
| Owner public repositories | 44 |
| Repository topics / homepage | none / none |
| Packaged distribution | Not published to npm or another package registry |
| Runtime backend or data collection | None; client-side Next.js app |
| Quality checks | Lint, strict typecheck, 148 Vitest tests, production build, 84 Playwright E2E tests in Chromium, Firefox, and WebKit (all 20 tools); CI passes on `main` (latest commit and run in `PROJECT_PROGRESS.md`) |
| Deployment | Not deployed; no public URL |

### 3.1 General requirements

| Requirement | Status | Notes |
| --- | --- | --- |
| Natural person | Cannot verify from repository | Only the owner can confirm. |
| Age 18+ or local majority | Cannot verify | Owner must confirm. |
| Legal residence where Claude.ai is offered; not sanctioned | Cannot verify | Owner must confirm. |
| GitHub account in good standing and at least 2 years old | **Does not satisfy (verified public data)** | The `fakten60-svg` account was created 2026-09-19. It reaches two years around 2028-09-19, assuming the date does not change. |
| Public open-source activity in the last 90 days | Likely satisfied by commits to this repository | The repository is new and has commits dated 2026-12-26. The owner's broader GitHub activity was not reviewed. |
| Maintain or contribute to an OSI-approved project | Satisfied | DevKit is MIT licensed. |
| Not an Anthropic employee, contractor, agent, or close family/household member | Cannot verify | Owner must confirm. |

### 3.2 Maintainer Track criteria

| Criterion | Status | Evidence and notes |
| --- | --- | --- |
| 500+ dependent repositories or 100+ dependent packages | **Not satisfied** | No dependents are published or measured. DevKit is an app, not an npm package or library. |
| 200,000+ combined monthly downloads | **Not satisfied** | No package is published to a public registry. |
| Listed committer or maintainer of a recognized foundation or language project | **No evidence** | Not shown in this repository. Only the owner can confirm any external roles. |
| 100+ pull requests merged into repos you do not own in the last 12 months | **Cannot verify; no evidence in this repo** | The owner can check with GitHub search (`is:pr author:fakten60-svg is:merged`). This repository alone does not show it. |
| Repository with 20+ unique external contributors with merged PRs in the last 12 months | **Not satisfied** | GitHub API returned 1 contributor. The repository is new. |
| OpenSSF criticality score of 0.4 or higher | **Not satisfied (very unlikely); no score verified** | No criticality score was found for the repository. With no dependents and a repository created on 2026-12-26, a score of 0.4 or higher is not credible. An official scorer run would be needed to record an exact number. |

### 3.3 Ecosystem Impact Track (discretionary)

DevKit is a useful end-user developer toolkit, but it is not currently a dependency that other projects build on. It is not an infrastructure library, a foundational package, or a transitive dependency. The honest assessment is that it does **not** currently show the kind of ecosystem reliance this track describes. It could be considered again only if real downstream adoption develops.

### 3.4 Current eligibility conclusion

**DevKit and its owner are not currently eligible to apply successfully.**

- The owner's GitHub account is about three months old, which fails the two-year general requirement. This alone blocks an application until roughly 2028-09-19.
- No Maintainer Track threshold is currently met based on public evidence.
- The Ecosystem Impact Track is discretionary and DevKit is not yet infrastructure the ecosystem depends on.

This conclusion uses public facts available on 2026-12-26. Account-level facts (age, residence, employment, merged PR history) can only be confirmed by the owner. Do not submit an application while the general requirements are unmet, and do not pad metrics to qualify. The Terms allow disqualification or revocation for artificial inflation of dependents, downloads, contributions, reviews, or contributor counts.

## 4. Strongest realistic qualification paths

### Path A — Personal activity (fastest if it applies)

If the owner already has 100 or more genuine, substantive pull requests merged into public repositories they do not own in the last 12 months, they may qualify under the Maintainer Track regardless of DevKit's size, once the GitHub account is at least two years old and the other general requirements are met. Verify with GitHub search and keep links to the merged PRs. Trivial typo or automated PRs can be discounted by Anthropic and should not be counted.

### Path B — Grow DevKit into a project with real contributors and reusable parts

This is the most realistic path for this project, but it is a long-term effort:

1. Release and deploy DevKit publicly, then invite real usage and feedback without spam or vote requests.
2. Build a contributor community until 20 or more unique external contributors have merged pull requests in a 12-month period. This requires real maintenance: issue triage, review, good documentation, and first-time contributor issues that describe genuine work.
3. Publish reusable, well-tested logic or components as npm packages if there is real external demand (for example, the pure modules in `src/lib/tool-logic/`). Downloads and dependents must come from real use, not from self-installs or artificial traffic.
4. Consider integrations that other projects would embed, such as a CLI or embeddable widget, only if they add genuine value.
5. Track verified metrics over time: registry downloads, dependent counts, unique external contributors, and an OpenSSF criticality score.

### Path C — Ecosystem Impact Track (only with genuine criticality)

If DevKit or a future library from this project becomes a dependency that many downstream projects rely on, the owner could apply under the Ecosystem Impact Track with a short, factual explanation of that reliance. Switching the project's purpose just to qualify is not recommended.

### Path D — Wait for the account-age requirement

The owner's GitHub account (created 2026-09-19) reaches two years around 2028-09-19. Re-check eligibility and the program terms at that time. The program may change or close before then.

## 5. Concrete next steps

1. **Owner: check personal eligibility.**
   - Confirm GitHub account age and good standing.
   - Search GitHub for merged PRs authored in other repositories in the last 12 months.
   - Confirm age, residence, and that no Anthropic employment or close-relation conflict exists.
2. **Finish project release readiness.**
   - Create a `v1.1.1` GitHub release with the notes from `CHANGELOG.md`. The latest code is on `main`, and CI passes lint, typecheck, unit tests, build, and the E2E suite (see `PROJECT_PROGRESS.md` for the latest commit and run).
   - Add GitHub topics for discoverability and a repository homepage URL after deployment. A repository description is already set.
   - Deploy publicly and record the verified URL in `README.md` and `docs/DEPLOYMENT.md`. Set `NEXT_PUBLIC_SITE_URL`.
   - Enable GitHub private vulnerability reporting if it is available for the repository.
3. **Build real adoption.**
   - Share the project in relevant communities using the drafts in `docs/launch-drafts.md`, following each community's rules and without asking for stars or votes.
   - Respond to issues and pull requests. Track real contributors and releases.
4. **Measure honestly.**
   - Keep a simple quarterly log of verified downloads, dependents, contributors, releases, and criticality score. Do not use stars as a substitute for eligibility criteria.
5. **Apply only when eligible or genuinely discretionary.**
   - Use the official application link. In the 500-word explanation, state the track, give direct evidence links (repository, releases, registry pages, contributor list, merged PR search, criticality score), and describe how you plan to use Claude. Do not exaggerate.

## 6. Evidence to collect before applying

- GitHub profile URL and account creation date (screenshot or API data).
- Repository URL, license file, latest release, and recent commit/PR/review activity.
- For Path A: a list or search link of 100+ substantive merged PRs in repositories the applicant does not own, all merged within the 12 months before applying.
- For Path B: package-registry pages with verified monthly download counts, dependent counts from the registry or GitHub dependency graph, and a list of unique external contributors with merged PRs.
- For Path C: downstream dependents, usage evidence, and a clear explanation of the project's critical role.
- OpenSSF criticality score output, if claiming the 0.4+ criterion.
- A short, honest description of the project and planned use of Claude Ultra.
- Confirmation that all general requirements are met on the application date.

## 7. Assumptions and limits

- Public GitHub API values were read on 2026-12-26 and will change as commits and releases are added.
- The owner's merged-PR history, account standing, age, residence, and possible conflicts were not checked and cannot be verified from this repository.
- No OpenSSF criticality score was retrieved. The statement that 0.4+ is very unlikely is an inference from zero dependents and a brand-new repository, not a computed score.
- The official pages are the only source used for criteria. If they conflict with anything here, follow the official pages.
