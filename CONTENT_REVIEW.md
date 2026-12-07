# Question quality and review policy

Revision 2.0 replaces the earlier 325 questions. The new material consists of 65 authored decision families with five constraint cases each. Cases share context and plausible alternatives but change the requirements that determine the best answer. These are **related learning exercises**, not five statistically independent measures of exam readiness.

The scenarios and explanations are original, AI-assisted practice material. They are not AWS exam questions, recalled questions, AWS-endorsed content, or a bank independently validated by an AWS subject-matter reviewer. Automated tests verify structure and application behavior; they cannot establish technical correctness, ambiguity, difficulty, or predictive validity. Link checks establish that a reference resolves, not that it proves every claim.

## Editorial requirements

1. State the required interface, consistency, failure boundary, recovery target, or operating constraint. Distinguish a hard requirement from a preference.
2. Supply four credible designs for single response, or five independently meaningful changes for multiple response. Each alternative should have a legitimate use case.
3. Name why the selected approach best fits this particular case. State its limitations; do not imply that a service is universally superior.
4. Explain each alternative's strengths and limitations in the comparison and option review. Avoid absurd distractors, permanent root credentials, irrelevant office details, and clues based only on option length.
5. Change the winning choice across cases when the constraints change. Do not produce variants by changing only names or quantities.
6. Cite AWS documentation for the service behavior. Add supporting references for important competing mechanisms. Avoid exact prices, automatic recovery guarantees, or assumptions of current regional support unless verified.
7. Review ambiguous answers against the stated constraints. If two options meet them equally well, revise the constraints or options rather than defending an arbitrary answer.

## Review evidence

On 2026-12-07, all 76 distinct primary and supporting AWS documentation targets were checked for a successful, substantive response. Moved documentation links were corrected, including the storage, container, and compute decision guides and DynamoDB backup guidance. Relevant current guidance was consulted for private CloudFront VPC origins, IAM database authentication, storage interfaces, messaging, and recovery strategy trade-offs.

The automated suite checks 325 distinct stems and IDs, response formats, domain allocation, option explanations, comparison data, and changing decisions across the five cases in each family. It does not replace an independent technical review. Current stems contain 62–96 words (median 75), before answer options; length is not used as a proxy for difficulty.

Question IDs are shown during practice and review. Use the repository's question-correction issue template to report an incorrect key, a credible competing answer, a weak distractor, or a service change. Include the question ID, the decisive requirement, and a supporting AWS documentation section.

## Content changes and saved attempts

Treat published question IDs and revisions as identifiers. When the technical meaning or correct answer changes, create a new revision and ID rather than applying old mastery to new content. Completed attempts preserve a full snapshot of their questions, option order, chosen answers, flags, and explanations. A later content edit must not rewrite an earlier result.
