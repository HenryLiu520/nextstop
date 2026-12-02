# NextStop

[简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) · [Try the earlier public prototype](https://henryliu520.github.io/nextstop/) · [Project overview PDF](product/NextStop.pdf)

NextStop is the HKU COMP1110 Group 08 classroom finder and daily study-planning prototype. It brings the student's schedule and classroom availability into the same interface so the student can decide where to work between commitments and when to leave.

![NextStop Day, a timing adjustment and Plan](product/triptych.png)

## Run the complete local demo

Use Docker with Compose v2.17 or later:

```bash
docker compose up -d --build
```

| Address | What opens |
|---|---|
| [localhost:5174/demo/](http://localhost:5174/demo/) | The four-tab NextStop prototype with the embedded Find client |
| [localhost:5174](http://localhost:5174/) | The standalone mobile-friendly room finder |
| [localhost:5173](http://localhost:5173/) | The desktop room finder and management interface |
| [localhost:8080/api/buildings](http://localhost:8080/api/buildings) | The Spring Boot API |

The stack includes PostgreSQL and synthetic timetable data. To exercise the optional mock school service and enable scheduled imports, run `SCHOOL_FEED_ENABLED=true docker compose --profile mock up -d --build`. Use `docker compose --profile mock down` to stop services and keep their data. If ports are already in use, set alternatives in [the environment file](.env.example).

For an interface-only preview with the sample day, run `./scripts/serve-demo.sh` and open [localhost:5175](http://localhost:5175/). The connected Find view opens only from the complete local stack. [Local setup and test commands](docs/DEPLOY.md)

## What the prototype does

- **Day** shows the current or next study stop and the remaining sample day. **Plan** shows a sample week and lets you add, change, cancel or skip stops on the editable day. The basic late-arrival example adjusts one study boundary.
- **Find** embeds the mobile room finder. It queries shared room data and availability, filters for rooms free for the entire selected window and calculates a personal score in the browser.
- **Me** displays the prototype's settings. Personal familiarity uses local building visits, and a room swap applies an undoable, decaying rejection discount. The shared service stores room details and reviews. The generated plan, visits and rejections stay in the browser.
- The sentence box and buttons use the same four edits. Invalid edits leave the day unchanged. Scheduled classes can be explicitly skipped. Study intervals accept exactly 15 minutes.

## How this matches the final report

Sections 5.1–5.4 describe the three clients, the Spring Boot service, the mock timetable feed and the database. The database retains two retired history tables for compatibility. The active room states are school occupied, administratively occupied and free, in that order of precedence. A release affects administrative occupancy only.

Sections 5.5–5.6 describe the planning method, study intervals after both walks and buffers, score fusion and the synthetic worked example. The repository runs an editable sample day, a limited timing-adjustment example and browser-side personal scoring. Full room-by-room day construction from live inputs, automatic recurring-preference learning, a complete minimum-change solver and general model integration are design work. The report records 31 passing backend tests on synthetic data.

The submitted PDF calls the daily planner implemented. In this GitHub checkout, the editable sample-day flow and connected Find work. An automatic end-to-end run that reads a student's calendar and selects live rooms for each gap could not be verified. Routine learning and full minimum-change repair are designs in the report.

## Documentation

| Topic | Guide |
|---|---|
| Architecture and components | [Architecture](docs/architecture.md) |
| Study windows and the planning method | [Day planning](docs/day.md) · [Room scoring](docs/room-scoring.md) |
| Minimum-change repair | [Repair algorithm](docs/algorithm.md) |
| Screens and actions | [Features](docs/features.md) · [Interaction rules](docs/screens.md) |
| Database and setup | [Schema](docs/ERD.md) · [Deployment and tests](docs/DEPLOY.md) |
| Full index | [Documentation](docs/README.md) |
