# The 8-Stage Dollhouse Design Authoring Cycle

The `/dollhouse-design` engine implements an 8-stage operational sequence to prevent premature formal closure and template clichés.

---

## 1. Commission (Ingress)
A commission enters as an intellectual seed $s$, accompanied by an optional medium $m$ and the six Human Coordinates:
$$\mathcal{H}_q = (\mathrm{WHAT}, \mathrm{WHO}, \mathrm{WHERE}, \mathrm{HOW}, \mathrm{WHEN}, \mathrm{WHY})$$

These coordinates are evaluated as three fundamental couplings:
- **$\mathrm{WHAT} \leftrightarrow \mathrm{WHO}$:** The object created vs. the human observer/actor whose encounter gives it consequence.
- **$\mathrm{WHERE} \leftrightarrow \mathrm{HOW}$:** The material medium/viewport vs. the operational arrangement enabling legibility.
- **$\mathrm{WHEN} \leftrightarrow \mathrm{WHY}$:** The temporal cadence/sequence of transformation vs. the teleological purpose.

---

## 2. Select Instruments
The Conductor evaluates which formal tradition best serves the inquiry:
- For multi-trajectory or transmedia translation: **`PHASONIC_COUNTERPOINT`**
- For bureaucratic, spatial, or institutional friction: **`CARO_INSTITUTIONAL_RECONSTRUCTION`**
- For iterative convention, subversion, or normative drift: **`BUTLER_PERFORMATIVE_ITERATION`**
- For textural vulnerability, care, and anti-paranoid survival: **`SEDGWICK_REPARATIVE_TEXTURE`**
- For unresolvable philosophical or structural disputes: **`DIALECTICAL_TENSION`**

Instruments may be paired, with one acting as scaffold and the second as counterlayer.

---

## 3. Generate Alternatives (Propagation)
Before drafting or coding, the seed may be studied through structurally non-equivalent internal formal propositions. These are design studies, not file deliverables. 
- *Candidate A* might prioritize temporal suspense and retrospective revelation.
- *Candidate B* might prioritize immediate consequence and procedural friction.

---

## 4. Compose
The Conductor applies the remaining generative verbs:
- **Compression:** Stripping away decorative ornament while strictly retaining declared relational invariants ($R(s) \subseteq R(c)$).
- **Coupling:** Ensuring that changes in one dimension (e.g. typography) alter another (e.g. motion pacing or argumentative gravity).
- **Transition:** Projecting the relational seed into the material constraints of the target medium ($\Pi_m(s)$).
- **Stabilization:** Allowing the work to settle into a definite, inspectable boundary.

---

## 5. Materialize
The engine produces the operator-requested number of finished working artifacts (default: exactly one): complete standalone HTML5 code, a fully articulated scholarly essay, a rigorous theoretical proof, or another commissioned medium. Outlines and promissory descriptions are rejected. A receipt is not itself a finished artifact.

---

## 6. Refract
The engine mutates exactly one governing formal parameter:
- Inverting the chronological sequence.
- Replacing the primary typeface with an antithetical family.
- Removing an interactive affordance to test if the meaning survives.
- Exaggerating an interference peak.

This produces an **internal counterfactual design study**, not an additional deliverable. It may strengthen the one finished artifact; external materialization requires an explicit operator request.

---

## 7. Compare
The engine analyzes the primary approach and internal counterfactual:
- What survived the refraction?
- What was destroyed by the change?
- Which formal choice was truly consequential versus merely decorative?

---

## 8. Return (Human Rest)
The engine returns **exactly the artifacts explicitly commissioned**, one by default. Neither the counterfactual study nor the comparison requires a second file, variant, or visual mode. Experimental A/B paired-output requirements apply only inside an explicitly commissioned controlled comparison; they never override ordinary commissions. The system rests; human selection and closure remain required.

---

## 9. The Five Epistemic Registers of Authorship

To preserve scientific and artistic integrity, the system distinguishes five operational registers:
1. **Deterministic Commission Analysis:** Heuristic keyword and cluster matching (`analyzeSeedSemantics`) identifying semantic tensions in the input seed.
2. **Structural Composition Receipt:** Conductor output (`runDollhouseDesignCycle`) declaring formal propositions, human coordinate pairings, and explicit causal contracts.
3. **Creative Agent Materialization:** The downstream implementation of executable code (HTML, CSS, JS) or prose that embodies the structural receipt.
4. **Executed Causal Mechanisms:** Operative mathematical parameters that measurably alter layout, geometry, typography, or grammar, falsifiable by perturbation probes (distinguished from decorative telemetry).
5. **Experimental Observations & Human Artistic Judgments:** Empirical inspection of browser execution and sovereign human choice (Palate remains unborn).

The instrument route records explicit input, a single relation match, a lexical match, fixed-order tie resolution or default. A typed refusal excludes a grammar from candidates. Cataloguing a thinker, examining a source, issuing a directive and observing a realized consequence each require their own evidence. The optional research register adds no default writer sources or products.

### Situated accounts

Thinker translations in the Bin are proposals by a situated interpreter. Patricia Hill Collins examined how Black women intellectuals worked from the distinctive social position of the outsider within. Her account concerns power, access and knowledge production. TD613's SITUATE_ACCOUNT operation takes one narrow compositional question from this work. What becomes sayable together when you reorganize the same testimony by the observer's position? A role label alone supplies neither a social standpoint nor leave to speak for another person. Source inspection here reached the published abstract. See [Collins, 1986](https://doi.org/10.2307/800672).

For JSON input to the ordinary Design CLI, supply a prose seed or an array such as `[{"role":"WORK","text":"Stage the incompatible claims."},{"role":"ADMIN","text":"Desk tags"}]`. Candidate terms and routing use the work sections. The raw scoped input has a separate digest. Plain-text recognition covers full, clearly labelled administrative lines in multiline briefs. A literal quotation can always use the WORK role. The relation matcher recognizes five narrow affirmative instructions, including shifting a burden from one person to another and placing accounts beside each other without ranking them. Competing relation matches fall back to the existing lexical vote. Explicit instrument selection and refusals retain precedence. The performer can supply an interpretation when a paraphrase outruns the matcher.

Use this minimal optional field on a commission with a seed.

```json
{"operation_study":{"operation":"SITUATE_ACCOUNT","rows":[
  {"id":"x","subject":"door","position":"fitter","reading":"I rubbed wax on the hinge."},
  {"id":"y","subject":"door","position":"night porter","reading":"For the first time I missed the sound."}
]}}
```

The example defaults to INSPECT. Its receipt returns the source IDs of accounts sharing a declared subject across distinct positions. The ordinary candidates and refraction stay available. An empty list means that relation has no instance in the submitted rows. Even a nonempty list leaves the existence of a shared event, cause or question open. Check what the source or work gives you reason to bring together. Similar details can rhyme while their histories stay separate. Freely invent a connection when the work calls for invention and its claim remains legible as such.

With explicit EXERCISE, the two internal candidates contain the actual fragments grouped by subject and by position. The receipt tests whether membership changed after stripping group names and ignoring sequence. Renaming headings can still matter aesthetically. This instrument reports rendering and membership separately. Source order governs the first appearance of each heading and the sequence within it. Candidate overrides keep their own propositions. Explicit refractive parameters govern the requested directive, with the computed fragment study reported at its own scope.

EXERCISE uses the supplied axes even if INSPECT would show an empty list. You can omit the whole study. An explicit initial DECLINE can also omit the rows. A reason is optional in every mode. MODIFY or EXCEED with a `grouping` object mapping each row ID to a heading can realize a different partition. The receipt measures whether that partition falls outside both default partitions on these rows. A renamed group can yield a negative result even when the performer requested EXCEED. A retained operation on future, unprompted material requires new evidence. A useful refusal can preserve the distinction between two objects whose accounts have no common origin in evidence.

During composition, resubmit the same source rows with `phase: "DURING_COMPOSITION"`, the previous `baseline_digest`, and the revised decision. Optionally record the observation that prompted the turn in `reason`. The digest binds the proposed intervention to the source and baseline rendering. It supplies no independent testimony about time or who initiated the turn. Put a surprising reading in `open_question`. Save the two readings, the supporting material and a case on which they would separate for a fresh reader. That reader may propose a different question altogether. Keep the internal studies backstage unless commissioned. Artistic merit and the number of works returned remain in human custody.

A second operation, REDISTRIBUTE_INTERPRETIVE_WORK, draws on David Graeber’s account of unequal obligations to interpret the powerful. Put the requesting party in `subject`, the current worker in `position` and each distinct interpretive duty in `reading`. INSPECT lists duties whose existing worker and requesting party differ. With EXERCISE the first rendering gives each duty to its existing worker. The second gives it to the requesting party. A performer can propose a third arrangement. Follow how the revision changes dialogue, access or sequence. The receipt counts assigned duties per party. A difficult translation and an easy explanation count once each, so the table supplies a structural comparison only. Cost, social power and lived burden need separate evidence. See [Graeber, 2012](https://doi.org/10.14318/hau2.2.007).
