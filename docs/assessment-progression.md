# HUGO KID 2.9.4 Assessment Progression Report

The placement assessment uses 194 locally bundled items across ten level pools. Early Childhood sessions draw six questions, one for each of Colors, Shapes, Counting, Letters, Sounds and Simple vocabulary. Primary sessions draw eight questions, alternating four mathematics and four reading questions. Each session uses distinct question IDs.

## How difficulty changes

- The saved age and class establish the starting band. Questions stay within one level of the starting band and, where applicable, within one level of the declared class. Early Childhood and primary pools have a hard boundary.
- One incorrect answer lowers the next question by one level where the lower pool is available. Two consecutive correct answers raise the next question one level where the higher pool is available. At a boundary, the level remains at the permitted floor or ceiling.
- The suggested level and confidence are saved on the learner profile. A suggested move up requires correct answers in both skill groups. The confidence percentage estimates the amount, coverage and accuracy of evidence at the suggested level. It is a heuristic for learning placement.

## Simulated difficulty distribution by age

Each cell shows question counts at one level below the starting band, at the starting band and one level above it, in that order. The final column shows confidence for the same three answer patterns. These are deterministic simulations of the shipped question selector using the typical age and class pair in each row. They represent item counts for a single run per pattern.

| Saved age | Typical class and starting band | Items in starting pool | All correct (below / current / above) | First answer missed, rest correct | All incorrect | Confidence (all correct / recovery / all incorrect) |
|---|---|---:|---|---|---|---|
| Below 3 | Baby Class | 18 | 0 / 2 / 4 | 0 / 3 / 3 | 0 / 6 / 0 | 100% / 33% / 0% |
| 3 | Baby Class | 18 | 0 / 2 / 4 | 0 / 3 / 3 | 0 / 6 / 0 | 100% / 33% / 0% |
| 4 | Middle Class | 18 | 0 / 2 / 4 | 2 / 3 / 1 | 5 / 1 / 0 | 100% / 33% / 0% |
| 5 | Pre-Unit | 18 | 0 / 6 / 0 | 2 / 4 / 0 | 5 / 1 / 0 | 100% / 33% / 0% |
| 6 | Standard 1 | 20 | 0 / 2 / 6 | 0 / 3 / 5 | 0 / 8 / 0 | 100% / 100% / 0% |
| 7 | Standard 2 | 20 | 0 / 2 / 6 | 2 / 3 / 3 | 7 / 1 / 0 | 100% / 100% / 0% |
| 8 | Standard 3 | 20 | 0 / 2 / 6 | 2 / 3 / 3 | 7 / 1 / 0 | 100% / 100% / 0% |
| 9 | Standard 4 | 20 | 0 / 2 / 6 | 2 / 3 / 3 | 7 / 1 / 0 | 100% / 100% / 0% |
| 10 | Standard 5 | 20 | 0 / 2 / 6 | 2 / 3 / 3 | 7 / 1 / 0 | 100% / 100% / 0% |
| 11 | Standard 6 | 20 | 0 / 2 / 6 | 2 / 3 / 3 | 7 / 1 / 0 | 100% / 100% / 0% |
| 12 | Standard 7 | 20 | 0 / 8 / 0 | 2 / 6 / 0 | 7 / 1 / 0 | 100% / 83% / 0% |
| 13+ | Standard 7 | 20 | 0 / 8 / 0 | 2 / 6 / 0 | 7 / 1 / 0 | 100% / 83% / 0% |

## Profile boundary checks

| Profile | Observed result |
|---|---|
| Age 8, Middle Class | Starts at Middle Class and stays entirely within Early Childhood. |
| Age 5, Standard I | Starts at Pre-Unit and stays entirely within Early Childhood. |
| Age 6, Standard V | Asks a parent to review the conflicting age and class before generating questions. |
| Age unavailable, saved class available | Uses the class and adjacent bands within its education stage. |
| Class unavailable, saved age available | Uses the age band and adjacent bands within its education stage. |
| Both age and class unavailable | Starts conservatively at Baby Class. |

## Verification

- All 16 Node test cases passed, including pool validation, boundary checks across ages and classes, no repeated question IDs, immediate reduction, and gradual promotion.
- A local Chromium browser opened the first item from a single touch event and completed both assessment types. The browser also confirmed loading feedback, duplicate-tap suppression, saved results, retry after an injected error, and cancellation when navigating away.
- The Android code uses the same web assets and routes tagged assessment errors to Logcat. An Android SDK, emulator and connected phone were unavailable in this environment. A signed APK and an Android WebView device run are pending.
- The mathematics and English pools are placement samples. In Standards I–II, English-language items check foundational reading skills. Standard VII is included for existing HUGO KID profiles and should be reviewed against the syllabus those learners use.

[Pre-primary syllabus](https://www.aris.ac.tz/resources/teachers/syllabi/kg_communication.pdf) · [Standards I–II syllabus](https://wazaelimu.com/wp-content/uploads/2025/01/Standard-I-II-Syllabus-For-Primary-Education.pdf) · [Standards III–VI mathematics syllabus](https://www.tie.go.tz/uploads/files/MATHEMATICS%20PRIMARY%20EDUCATION%20SYLLABUS.pdf) · [Standards III–VI English syllabus](https://tie.go.tz/uploads/documents/sw-1727168466-ENGLISH%20Syllabus%20III-VI%20FINAL.pdf)
