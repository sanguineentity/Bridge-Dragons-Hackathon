# DSM Dragon — Agent/Product Handoff

**Status:** Concept defined; ready for product specification and prototype design  
**Prepared:** December 3, 2026  
**Working name:** DSM Dragon  
**Primary focus:** Applying Design Structure Matrix (DSM) methods to work dependencies and team organization for large projects

## 1. Purpose of this handoff

This document gives a new agent enough context to continue developing **DSM Dragon** without access to the originating conversation. It captures the product thesis, intended users, methodology, workflow, analytical architecture, minimum viable product, design principles, open decisions, and recommended next steps.

The next agent should treat this as a concept-development brief, not as a finished technical specification. It should preserve the core idea while testing terminology, methods, and implementation choices with the user.

## 2. Originating idea

The user asked whether Design Structure Matrix methods could be applied to organizing project teams, then proposed creating a **“DSM Dragon”**: an agent that helps people apply DSM to work dependencies and team organization for large projects.

The underlying insight is:

> **Project-team structure should reflect the architecture of the work, not merely the functional hierarchy or reporting structure.**

Large projects frequently organize people by discipline, employer, contract, geography, or legacy reporting relationships. The actual work, however, may require intensive iteration and information exchange across those boundaries. DSM Dragon should expose that mismatch and help leaders design practical coordination mechanisms around the real dependencies.

## 3. Product thesis

DSM Dragon should be more than a chatbot that explains DSM. It should be a guided diagnostic and design system that:

1. Establishes the project boundary and unit of analysis.
2. Converts documents, interviews, and structured inputs into an explicit dependency model.
3. Applies deterministic DSM and network-analysis methods.
4. Helps participants validate the model.
5. Compares the architecture of the work with the architecture of the organization.
6. Recommends project teams, interfaces, integrator roles, decision forums, and meeting structures.
7. Explains the evidence and assumptions behind every recommendation.

The agent's value is not simply drawing a matrix. Its value lies in making hidden dependencies discussable and translating them into actionable organizational design.

## 4. Intended users and use cases

### Primary users

- Program and project executives
- Project directors and project-management-office leaders
- Systems engineers and design managers
- Construction and engineering leaders
- Organizational-design and strategy consultants
- Product-development leaders
- Owners managing multi-company project ecosystems

### Suitable project environments

- Major construction and infrastructure projects
- Complex engineering and capital projects
- New-product development
- Aerospace, energy, manufacturing, and industrial programs
- Enterprise transformations
- Multi-party projects with critical suppliers and contractors
- Homebuilding production-system design and improvement

### Initial demonstration case

A promising demonstration would be a homebuilder production-system pilot. DSM Dragon could map dependencies among:

- Land and development
- Entitlements and permitting
- Product and architectural design
- Purchasing and estimating
- Construction operations
- Scheduling
- Sales and customer commitments
- Finance and capital deployment
- Material suppliers
- Foundation, framing, roofing, mechanical/electrical/plumbing, drywall, and other trade partners

The analysis could distinguish ordinary vendor handoffs from relationships that require integrated planning, schedule visibility, joint problem-solving, or continuing production coordination.

## 5. DSM concepts the agent must support

### 5.1 Activity-based DSM

Maps dependencies among activities or work packages. It is useful for:

- Sequencing work
- Identifying iteration and feedback loops
- Finding coupled activities
- Exposing rework risk
- Testing whether the schedule reflects technical reality

### 5.2 Organization-based DSM

Maps dependencies among people, roles, teams, disciplines, companies, or organizational units. It is useful for:

- Designing project teams
- Evaluating coordination burdens
- Finding overloaded integrators
- Locating organizational interfaces
- Designing meetings and communication structures

### 5.3 Component- or deliverable-based DSM

Maps relationships among systems, components, documents, or deliverables. It is useful for:

- Interface management
- Modularization
- Configuration management
- Understanding change propagation

### 5.4 Domain Mapping Matrix

Connects two different domains rather than placing the same elements on both axes. Examples include:

- Activity to responsible team
- Activity to required deliverable
- Decision to affected activity
- Deliverable to approving authority
- System interface to accountable organization

Linked matrices could eventually trace a chain such as:

> activity → required deliverable → responsible organization → governing decision

This would allow the system to find conditions such as a critical activity depending on an unowned deliverable or a high-consequence decision without a clear decision authority.

## 6. Critical methodological convention

DSM direction conventions vary. Before building any matrix, DSM Dragon must explicitly establish and display what a marked cell means. A recommended convention is:

> **The row element receives or requires an input from the column element.**

The system must never silently change conventions. Every matrix, export, visualization, and report should repeat or visibly encode the chosen convention.

The agent should also distinguish:

- A dependency from simple similarity or association
- Required input from optional communication
- Technical coupling from organizational habit
- Current-state dependency from desired-state dependency
- Direct dependency from indirect influence

## 7. Recommended user workflow

### Phase 1 — Frame the analysis

Establish:

- Project objective
- Project boundary
- Phase or lifecycle stage
- Decision the analysis is intended to support
- Unit of analysis: activity, deliverable, role, team, company, or system
- Appropriate level of detail
- Current-state versus future-state focus
- DSM dependency direction convention

The agent should prevent false precision by resisting a matrix that mixes elements at radically different levels, such as an entire engineering discipline alongside one narrowly defined task.

### Phase 2 — Collect source material

Potential inputs include:

- Work-breakdown structures
- Integrated master schedules
- Process maps
- RACI charts
- Organization charts
- Contract scopes
- Interface registers
- Risk registers
- Decision logs
- Meeting calendars and attendee lists
- Change-order and rework records
- Interview notes
- Spreadsheets or CSV files

Documents can suggest a preliminary model, but the agent should present extracted dependencies as hypotheses requiring validation.

### Phase 3 — Conduct a dependency interview

For each element, ask structured questions such as:

- What information or output must this element receive?
- Who produces that input?
- Can this work begin without the input, or is it a hard prerequisite?
- Which decisions can force this work to be revised?
- Which activities must be performed jointly?
- Where is work routinely returned for clarification, correction, or redesign?
- Which dependencies are stable and predictable?
- Which dependencies are uncertain or emergent?
- What is the consequence if the interface fails?
- Who currently coordinates the interface?

The agent should seek corroboration from both sides of a significant dependency. One team may believe it provides a complete input while the receiving team experiences frequent ambiguity or rework.

### Phase 4 — Characterize dependencies

An `X` can record a basic dependency, but richer analysis should allow additional attributes:

| Dimension | Illustrative values |
|---|---|
| Dependency type | Information, decision, resource, technical, contractual |
| Strength | Low, medium, high |
| Frequency | Occasional, milestone-based, recurring, continuous |
| Uncertainty | Stable, variable, emergent |
| Timing | Sequential, concurrent, iterative |
| Consequence | Delay, rework, cost, safety, quality, customer impact |
| Evidence | Documented, observed, interview-reported, inferred |
| Confidence | Low, medium, high |
| State | Current, desired, both |

Avoid collapsing all attributes into one opaque score too early. A weighted index may be useful later, but the underlying attributes should remain visible.

### Phase 5 — Validate the matrix

DSM Dragon should facilitate human review before recommending organizational changes. Validation could include:

- Reviewing every high-strength or high-consequence dependency
- Resolving contradictory accounts
- Identifying missing elements
- Confirming the direction of each relationship
- Distinguishing required coordination from legacy behavior
- Recording dissent and uncertainty

The product should communicate that the matrix is a model of the project, not objective reality.

### Phase 6 — Analyze the work architecture

The deterministic analysis engine could calculate or identify:

- Dependency density
- In-degree and out-degree
- Centrality and betweenness
- Coordination load
- Strongly connected components
- Feedback loops and iterative cycles
- Reachability and change-propagation paths
- Coupled clusters
- Weakly connected modules
- Cross-cluster interfaces
- Single points of coordination failure
- Dependencies inconsistent with the planned sequence

Reordering, partitioning, sequencing, and clustering should help identify:

- Work that can be arranged sequentially
- Activities that must iterate
- Groups that should be managed as integrated workstreams
- Interfaces that require explicit governance
- Opportunities for modularization

### Phase 7 — Compare work and organization

Create or ingest an organization DSM and compare it with the activity or deliverable DSM. Ask:

- Are highly dependent activities owned by people who communicate frequently?
- Are coupled activities separated by department, contract, company, or geography?
- Does one role carry an excessive number of critical interfaces?
- Are formal meetings aligned with dependency clusters?
- Where does the project rely on informal personal relationships?
- Are suppliers or trade partners treated as outsiders even though the work requires continuous integration?
- Are decision rights located where the dependency information is available?

### Phase 8 — Design the coordination structure

Possible recommendations include:

- Cross-functional workstream teams
- Integrated supplier or contractor participation
- Named interface owners
- Technical or program integrators
- Joint decision forums
- Revised meeting purposes, membership, and cadence
- Shared information environments
- Co-location or structured virtual collaboration
- Clarified escalation paths and decision rights
- Schedule changes that acknowledge necessary iteration
- Modularization that reduces coordination load

Every recommendation should connect to a specific pattern in the validated model. Example:

> Mechanical design, structural coordination, equipment procurement, and field layout form a tightly coupled cluster. Sequential handoffs are likely to produce repeated revisions. Establish an integrated equipment-interface team through design release, with a named integrator and weekly decision forum.

### Phase 9 — Test and refine

The system should support scenario testing:

- What happens if a team is reorganized?
- What happens if a supplier is integrated earlier?
- Which interfaces disappear if a component is standardized?
- How does coordination load change if two work packages are combined?
- What new risk appears if work is outsourced?
- Which meetings become redundant under the proposed structure?

The future-state model should remain a hypothesis that can be revised as the project evolves.

## 8. Product architecture

DSM Dragon should separate conversational reasoning from mathematical analysis.

```mermaid
flowchart TD
    A[Conversational guide] --> B[Structured dependency model]
    B --> C[Deterministic DSM engine]
    C --> D[Team-design recommendations]
    D --> E[Human review and revision]
    E --> B
```

### Conversational layer

Responsibilities:

- Frame the analysis
- Interview participants
- Extract candidate elements and dependencies from documents
- Explain DSM concepts in plain language
- Identify contradictions and missing information
- Draft findings and recommendations

### Structured data layer

Should preserve:

- Element IDs and names
- Element types and hierarchy
- Dependency direction
- Dependency attributes
- Sources and evidence
- Confidence level
- Validation status
- Current-state and future-state models
- Version history and participant comments

### Deterministic analysis engine

Responsibilities:

- Matrix construction and reordering
- Sequencing and partitioning
- Cycle detection
- Clustering
- Network metrics
- Scenario comparisons
- Reproducible calculations

The language model should not be the sole source of these calculations.

### Reporting and visualization layer

Potential outputs:

- Interactive matrix
- Clustered heat map
- Dependency network view
- Work-versus-organization alignment map
- Interface register
- Recommended team structure
- Executive summary
- Detailed analytical appendix
- Excel/CSV export

For large matrices, the product should not rely only on network diagrams; those quickly become unreadable. The matrix should remain the primary analytical representation, with filtered network views used selectively.

## 9. Minimum viable product

The recommended MVP is narrowly defined:

> **Diagnose the work dependencies of a large project and recommend its workstream and coordination structure.**

### MVP inputs

- Project description
- List of activities or work packages
- List of teams or roles
- Dependency interview or structured questionnaire
- Optional WBS, schedule, RACI, and organization chart

### MVP outputs

1. Project-boundary and purpose statement
2. Element register
3. Validated activity DSM
4. Clustered matrix
5. Feedback-loop and critical-interface analysis
6. Organization DSM or responsibility mapping
7. Work-versus-organization alignment assessment
8. Recommended workstream and interface structure
9. Assumptions, disagreements, and validation needs
10. Exportable matrix and executive report

### Explicit MVP exclusions

- Fully automated organization redesign
- Unsupervised extraction treated as validated fact
- Replacing the project schedule
- Real-time enterprise-system integration
- Optimization based on an unexplained composite score
- Broad portfolio-management functionality

## 10. Suggested interaction model

DSM Dragon should work in stages rather than asking users to populate a large blank matrix.

### Stage A: Setup

The agent asks a small number of high-leverage framing questions and produces an analysis charter for confirmation.

### Stage B: Element discovery

The agent proposes an initial element list, groups elements by level, and flags scope inconsistencies.

### Stage C: Dependency elicitation

The agent guides users through dependencies in manageable batches, prioritizing critical elements and likely interfaces.

### Stage D: Validation workshop

The agent provides a review sequence, records agreement and disagreement, and updates confidence levels.

### Stage E: Analysis

The engine produces reproducible metrics, reordered matrices, clusters, and candidate organizational implications.

### Stage F: Organizational design

The agent presents alternative coordination designs with tradeoffs instead of claiming a single mathematically optimal organization.

### Stage G: Implementation

The agent creates a practical transition plan covering team charters, interface ownership, decision forums, meeting changes, and measures of effectiveness.

## 11. Design principles and guardrails

1. **Human validation before reorganization.** Document extraction and interviews generate hypotheses, not facts.
2. **Work architecture first.** Do not begin with the existing org chart and merely rationalize it.
3. **Explain every recommendation.** Users must be able to trace advice to dependencies and assumptions.
4. **Preserve disagreement.** Do not average away materially different views of an interface.
5. **Respect granularity.** Avoid mixing enterprise-level functions with individual tasks in one DSM.
6. **Avoid false precision.** Weak evidence should not produce highly confident organizational prescriptions.
7. **Separate current and desired states.** Otherwise the model can confuse actual coordination with aspirational process.
8. **Do not equate communication volume with value.** More meetings are not automatically better coordination.
9. **Recognize contractual reality.** A theoretically ideal team may be constrained by commercial terms, liability, governance, labor arrangements, or data access.
10. **Protect sensitive project information.** Dependency models can reveal organizational weaknesses, critical personnel, proprietary design information, and supply-chain vulnerabilities.

## 12. Success measures

Potential measures of product and project impact include:

- Reduction in late interface discoveries
- Reduction in rework attributable to missing or changing inputs
- Faster resolution of cross-team decisions
- Lower concentration of coordination burden
- Fewer unnecessary meetings
- Better attendance of required decision makers
- Reduced schedule variance at critical interfaces
- Improved participant agreement about responsibilities and dependencies
- Improved change-impact prediction
- User confidence that the recommended team structure reflects the work

The MVP should also measure how often users accept, modify, or reject inferred dependencies and organizational recommendations.

## 13. Major open decisions

The next agent should help the user decide:

1. **Product form:** custom agent, standalone web application, spreadsheet-assisted service, or hybrid.
2. **Initial vertical:** general large projects versus a focused construction, homebuilding, or capital-project application.
3. **Primary buyer:** project executive, PMO, design manager, owner, or consultant.
4. **Primary unit of analysis:** activities, deliverables, organizations, or a linked multi-domain model.
5. **MVP facilitation model:** self-service, consultant-led, or agent-assisted workshop.
6. **Data-entry method:** interviews, forms, spreadsheet import, document extraction, or a combination.
7. **Analysis methods:** which sequencing, clustering, and network algorithms are defensible and interpretable for the initial release.
8. **Recommendation boundaries:** whether the product proposes teams only or also meetings, governance, decision rights, and schedule changes.
9. **Brand positioning:** serious professional product with a memorable name versus a more playful dragon-themed interface.
10. **Validation partner:** which live or historical project can provide a credible first test.

## 14. Recommended next steps

### Step 1 — Write the product requirements document

Define the target user, job to be done, exact inputs and outputs, workflow, non-functional requirements, and MVP acceptance criteria.

### Step 2 — Select one representative project case

Use a bounded case with enough complexity to reveal dependency patterns but not so many elements that validation becomes unmanageable. A first DSM of roughly 20–50 elements is likely more useful than attempting several hundred immediately.

### Step 3 — Define the data schema

Specify elements, relationships, attributes, evidence, confidence, validation status, hierarchy, versions, and current/future states.

### Step 4 — Define the analysis library

Select transparent, reproducible techniques for sequencing, strongly connected components, clustering, centrality, interface identification, and scenario comparison. Document limitations.

### Step 5 — Prototype the guided interview

Test whether the agent can elicit reliable dependencies without requiring participants to understand DSM terminology.

### Step 6 — Build a low-code analytical prototype

An effective first prototype could combine:

- Conversational intake
- Structured JSON or relational data
- Python-based matrix and network analysis
- Excel/CSV import and export
- A simple interactive matrix or heat map
- A generated executive report

### Step 7 — Run a facilitated validation workshop

Observe where participants disagree, become fatigued, misunderstand directionality, or struggle with granularity. These behavioral findings will shape the product as much as the algorithms.

### Step 8 — Compare recommendations with experienced judgment

Ask project leaders whether the tool identifies known pain points, reveals previously hidden interfaces, and suggests implementable changes. Capture false positives and missed dependencies.

## 15. Recommended task for the next agent

The next agent should begin by asking the user whether the immediate objective is to:

1. Develop the **product requirements and technical specification**;
2. Create a **working prototype**;
3. Design a **facilitated DSM Dragon consulting method**;
4. Apply the approach to a **specific real project**; or
5. Develop the **brand, positioning, and commercial model**.

If the user wants to build immediately, the best first deliverable is a product requirements document plus a small end-to-end prototype using a 20–30-element sample case. The prototype should demonstrate intake, dependency validation, deterministic analysis, clustered-matrix output, and evidence-linked team-design recommendations.

## 16. Concise product description

> **DSM Dragon is an AI-assisted project-organization design system. It maps how work, information, decisions, and organizations depend on one another; identifies coupled work and critical interfaces; and helps leaders build project teams and coordination structures that match the actual architecture of the work.**

## 17. Working tagline options

- **Organize the team around the work.**
- **Reveal the dependencies. Design the project.**
- **See how the work connects. Build the team that can deliver it.**
- **Turn hidden dependencies into deliberate coordination.**

