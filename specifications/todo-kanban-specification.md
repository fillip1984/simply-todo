# Simple Todo Kanban - Implementation Tasklist Specification

Use this file as the implementation tracker. Mark items complete as work is delivered.

## 1. Project Constraints

- [x] Build a simple todo application with a Kanban board interface.
- [x] Use TanStack Start for app architecture.
- [x] Implement all reads and mutations with TanStack server functions.
- [ ] Use shadcn base UI components for core UI primitives.
- [x] Use PostgreSQL as the only database engine.
- [x] Use Drizzle ORM for PostgreSQL schema and queries.
- [x] Use drizzle-kit push as the only schema sync workflow.
- [x] Use pnpm for dependency and script management.

## 2. Version Policy Tasks

- [ ] TanStack Start packages are pinned to the latest available beta or release-candidate track at implementation time.
- [x] Drizzle Kit is pinned to the latest available beta or release-candidate track at implementation time.
- [ ] Drizzle ORM is set to latest stable unless explicitly changed by project decision.
- [x] PostgreSQL driver and connection setup target PostgreSQL only.
- [x] Resolved versions are locked in lockfile for deterministic installs.
- [ ] README includes a Version Policy section documenting chosen versions and tracks.

## 3. Product Goals

- [x] Deliver a minimal but production-structured Kanban todo app.
- [x] Support task creation, editing, status transitions, and deletion.
- [x] Support drag-and-drop between columns with persisted ordering.
- [x] Preserve clear server boundary using server functions.
- [x] Preserve strong typing in data access via Drizzle ORM.

## 4. Non-Goals (Keep Out of Scope)

- [ ] No multi-tenant organizations or advanced permission systems in v1.
- [ ] No real-time collaboration in v1.
- [ ] No notifications, recurring tasks, or calendar sync in v1.

## 5. UX and UI Tasks

### 5.1 Core User Workflow

- [x] User can create a task from a quick-add input.
- [ ] User can open task details and edit title/description.
- [x] User can move tasks across statuses via drag-and-drop.
- [x] User can reorder tasks within a status column.
- [x] User can delete a task.

### 5.2 Board Columns

- [x] Backlog column implemented.
- [x] In Progress column implemented.
- [x] Done column implemented.

### 5.3 UI Quality

- [ ] Use shadcn base UI components: button, input, textarea, card, dialog, dropdown menu, badge, form controls.
- [ ] Dialog and form interactions are keyboard accessible and focus-safe.
- [x] Responsive desktop layout shows side-by-side columns.
- [x] Responsive mobile layout supports horizontal board scrolling.

## 6. Functional Tasks

### 6.1 Task CRUD

- [x] Create task with required title and default status backlog.
- [x] Update task fields: title, description, status.
- [x] Delete task.
- [x] Read tasks grouped by status and sorted by position.

### 6.2 Ordering and Movement

- [x] Task model includes position for in-column ordering.
- [x] Drag-and-drop within same column updates positions.
- [x] Drag-and-drop across columns updates status and position in both source and destination.
- [x] Reindex positions after any move to preserve stable ordering.

### 6.3 Validation

- [x] Title required and max length 140.
- [x] Description max length 4000.
- [x] Status validation only allows backlog, in_progress, done.
- [x] Server functions reject invalid payloads with typed errors.

## 7. Database and Drizzle Tasks

### 7.0 Drizzle Workflow Policy

- [x] Rely only on drizzle-kit push for schema changes.
- [x] Do not use drizzle-kit generate.
- [x] Do not use drizzle-kit migrate.

### 7.1 Database Engine

- [x] PostgreSQL configured for local development.
- [x] Environment variables documented for PostgreSQL connection.

### 7.2 Tasks Table

- [x] tasks.id primary key (text or uuid).
- [x] tasks.title text not null.
- [x] tasks.description nullable text.
- [x] tasks.status constrained to backlog, in_progress, done.
- [x] tasks.position integer not null.
- [x] tasks.created_at timestamp default now, not null.
- [x] tasks.updated_at timestamp default now, not null, updated on change.

### 7.3 Indexes and Constraints

- [x] Index on tasks.status.
- [x] Unique composite index on tasks.status + tasks.position.

### 7.4 Query Rules

- [x] Board query returns tasks ordered by status, then position, then created_at.
- [ ] Cross-column move operations run in transactions.

## 8. TanStack Server Function Tasks

- [x] Implement getBoardTasks and return grouped tasks by status.
- [x] Implement createTask input and output contract.
- [x] Implement updateTask input and output contract.
- [x] Implement deleteTask input and output contract.
- [x] Implement moveTask with taskId, toStatus, toIndex, and optional fromStatus/fromIndex.
- [ ] Use typed error payloads for validation and not-found cases.
- [x] UI shows inline validation errors and non-blocking failure feedback.

## 9. Frontend Architecture Tasks

### 9.1 Routing

- [x] Main route renders the Kanban board.
- [ ] Optional route-based task dialog pattern added if needed.

### 9.2 State Strategy

- [x] Server state is driven by TanStack Start patterns and server-function invalidation/refresh.
- [x] Local transient state is limited to dialog state, form drafts, and drag interactions.

### 9.3 Component Boundaries

- [ ] BoardPage component.
- [ ] KanbanBoard component.
- [ ] KanbanColumn component.
- [ ] TaskCard component.
- [ ] TaskDialog component for create/edit.

## 10. Drag-and-Drop Tasks

- [x] Pointer drag-and-drop support implemented.
- [ ] Keyboard-accessible drag-and-drop behavior implemented.
- [ ] Active drag and drop target visual feedback implemented.
- [ ] Optimistic UI update on drop action.
- [x] Server confirmation path implemented.
- [ ] Rollback behavior implemented for server failure.

## 11. Testing Tasks

### 11.1 Unit

- [ ] Validation logic tests.
- [ ] Position reindexing helper tests.

### 11.2 Integration

- [ ] Server function integration tests for create, update, delete, move.
- [ ] Transactional cross-column move test coverage.

### 11.3 UI

- [ ] Board grouping and rendering tests.
- [ ] Drag-and-drop status and order update tests.
- [ ] Create/edit/delete flow tests.

## 12. Definition of Done Checklist

- [ ] Full task lifecycle works on the Kanban board.
- [ ] Drag-and-drop persistence works correctly in PostgreSQL.
- [x] All mutations are implemented via TanStack server functions.
- [x] Drizzle schema sync is executable.
- [x] Drizzle schema sync uses drizzle-kit push only (no generate/migrate workflow).
- [ ] TanStack Start and Drizzle Kit are on latest beta/RC tracks.
- [ ] Core server and UI tests pass.

## 13. Post-v1 Backlog

- [ ] Labels and filtering.
- [ ] Due dates.
- [ ] Per-user ownership/auth.
- [ ] Real-time synchronization.
