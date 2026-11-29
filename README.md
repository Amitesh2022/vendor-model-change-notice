# Vendor Model Change Notice

Track supplier changes to automated services and confirm every affected team has reviewed the impact.

## Live demo

[Watch the walkthrough](docs/demo.webm). To try the app yourself, start the two services below. No hosted service is provided.

## Screenshots

![Notices queue](docs/screenshot.png)
![Change notice editor](docs/editor.png)

## Main features

- Find records by title, coordinator, category, reference or notes; filter by change type and sort by date, title or count.
- Create and edit records with a unique reference and a clear completion check.
- Review completed records and export their evidence as CSV.

## Technology used

Lit/Web Components, TypeScript, Java 21, Spring Boot, JDBC and H2.

## Installation instructions

Install Node.js 24, Java 21 and Maven. In `backend/`, run `mvn spring-boot:run`. In the project folder, run `npm ci` and `npm run dev`. Open the address printed by the frontend.

## Commercial licensing/contact

Contact [Amitesh2022](https://github.com/Amitesh2022) for commercial licensing.

## Business problem and users

Procurement and service owners need a way to follow up on a vendor model change before it affects a live workflow. [Official background](https://commission.europa.eu/topics/business-and-industry/contract-rules/digital-contracts/innovative-technologies-and-data-contracts_en).

## Key workflows

Open the queue, create a change notice, review it and record who checked it. Accept the change only when every affected team has acknowledged it. Record the agreed decision and rollout condition. Open Accepted changes to view or export the completed evidence.

## Framework highlights

Lit uses a reactive custom element, Shadow DOM styles and keyed repeat templates.

## Java backend highlights

Spring Boot separates the web API, domain validation and JDBC storage. `GET /api/records` lists and searches records; `POST /api/records` creates them; `PUT /api/records/{id}` updates them. The service rejects duplicate references and invalid completion attempts. `GET /api/health` reports health.

## Architecture and state flow

The queue, editor, guide and evidence use separate hash routes. The frontend calls Spring Boot through the development proxy. Accepted writes update the page from the response and survive refresh in H2.

## Accessibility and responsive behaviour

Forms have labels, visible focus and announced save and error messages. The queue stacks on smaller screens and supports keyboard control.

## Verification commands

- `npm test`; `npm run lint --if-present`; `npm run build`.
- `cd backend && mvn verify`.

## Structure

- `src/`: pages, state and frontend tests.
- `backend/`: Java API, validation, storage and integration tests.
- `docs/`: screenshots and walkthrough.

## Tradeoffs

The records and reference numbers are fictional. The single-workspace sample has no login or external integration and is not a compliance tool.

## Roadmap

Add named reviewer acknowledgements and versioned decision history.
