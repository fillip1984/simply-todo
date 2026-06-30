# Simple Todo Kanban - Implementation Tasklist Specification

Use this file as the implementation tracker. Mark items complete as work is delivered.

## 1. Project Constraints

- [ ] Build a simple todo application with a Kanban board interface.
- [ ] Use TanStack Start for app architecture.
- [ ] Implement all reads and mutations with TanStack server functions.
- [ ] Use shadcn base UI components for core UI primitives.
- [ ] Use PostgreSQL as the only database engine.
- [ ] Use Drizzle ORM for PostgreSQL schema, queries, and migrations.
- [ ] Use pnpm for dependency and script management.

## 2. Version Policy Tasks

- [ ] TanStack Start packages are pinned to the latest available beta or release-candidate track at implementation time.
- [ ] Drizzle Kit is pinned to the latest available beta or release-candidate track at implementation time.
- [ ] Drizzle ORM is set to latest stable unless explicitly changed by project decision.
- [ ] PostgreSQL driver and connection setup target PostgreSQL only.
- [ ] Resolved versions are locked in lockfile for deterministic installs.
- [ ] README includes a Version Policy section documenting chosen versions and tracks.

## 3. Product Goals

- [ ] Deliver a minimal but production-structured Kanban todo app.
- [ ] Support task creation, editing, status transitions, and deletion.
- [ ] Support drag-and-drop between columns with persisted ordering.
- [ ] Preserve clear server boundary using server functions.
- [ ] Preserve strong typing in data access via Drizzle ORM.

## 4. Non-Goals (Keep Out of Scope)

- [ ] No multi-tenant organizations or advanced permission systems in v1.
- [ ] No real-time collaboration in v1.
- [ ] No notifications, recurring tasks, or calendar sync in v1.

## 5. UX and UI Tasks

### 5.1 Core User Workflow

- [ ] User can create a task from a quick-add input.
- [ ] User can open task details and edit title/description.
- [ ] User can move tasks across statuses via drag-and-drop.
- [ ] User can reorder tasks within a status column.
- [ ] User can delete a task.

### 5.2 Board Columns

- [ ] Backlog column implemented.
- [ ] In Progress column implemented.
- [ ] Done column implemented.

### 5.3 UI Quality

- [ ] Use shadcn base UI components: button, input, textarea, card, dialog, dropdown menu, badge, form controls.
- [ ] Dialog and form interactions are keyboard accessible and focus-safe.
- [ ] Responsive desktop layout shows side-by-side columns.
- [ ] Responsive mobile layout supports horizontal board scrolling.

## 6. Functional Tasks

### 6.1 Task CRUD

- [ ] Create task with required title and default status backlog.
- [ ] Update task fields: title, description, status.
- [ ] Delete task.
- [ ] Read tasks grouped by status and sorted by position.

### 6.2 Ordering and Movement

- [ ] Task model includes position for in-column ordering.
- [ ] Drag-and-drop within same column updates positions.
- [ ] Drag-and-drop across columns updates status and position in both source and destination.
- [ ] Reindex positions after any move to preserve stable ordering.

### 6.3 Validation

- [ ] Title required and max length 140.
- [ ] Description max length 4000.
- [ ] Status validation only allows backlog, in_progress, done.
- [ ] Server functions reject invalid payloads with typed errors.

## 7. Database and Drizzle Tasks

### 7.1 Database Engine

- [ ] PostgreSQL configured for local development.
- [ ] Environment variables documented for PostgreSQL connection.

### 7.2 Tasks Table

- [ ] tasks.id primary key (text or uuid).
- [ ] tasks.title text not null.
- [ ] tasks.description nullable text.
- [ ] tasks.status constrained to backlog, in_progress, done.
- [ ] tasks.position integer not null.
- [ ] tasks.created_at timestamp default now, not null.
- [ ] tasks.updated_at timestamp default now, not null, updated on change.

### 7.3 Indexes and Constraints

- [ ] Index on tasks.status.
- [ ] Unique composite index on tasks.status + tasks.position.

### 7.4 Query Rules

- [ ] Board query returns tasks ordered by status, then position, then created_at.
- [ ] Cross-column move operations run in transactions.

## 8. TanStack Server Function Tasks

- [ ] Implement getBoardTasks and return grouped tasks by status.
- [ ] Implement createTask input and output contract.
- [ ] Implement updateTask input and output contract.
- [ ] Implement deleteTask input and output contract.
- [ ] Implement moveTask with taskId, toStatus, toIndex, and optional fromStatus/fromIndex.
- [ ] Use typed error payloads for validation and not-found cases.
- [ ] UI shows inline validation errors and non-blocking failure feedback.

## 9. Frontend Architecture Tasks

### 9.1 Routing

- [ ] Main route renders the Kanban board.
- [ ] Optional route-based task dialog pattern added if needed.

### 9.2 State Strategy

- [ ] Server state is driven by TanStack Start patterns and server-function invalidation/refresh.
- [ ] Local transient state is limited to dialog state, form drafts, and drag interactions.

### 9.3 Component Boundaries

- [ ] BoardPage component.
- [ ] KanbanBoard component.
- [ ] KanbanColumn component.
- [ ] TaskCard component.
- [ ] TaskDialog component for create/edit.

## 10. Drag-and-Drop Tasks

- [ ] Pointer drag-and-drop support implemented.
- [ ] Keyboard-accessible drag-and-drop behavior implemented.
- [ ] Active drag and drop target visual feedback implemented.
- [ ] Optimistic UI update on drop action.
- [ ] Server confirmation path implemented.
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
- [ ] All mutations are implemented via TanStack server functions.
- [ ] Drizzle schema and migrations are executable.
- [ ] TanStack Start and Drizzle Kit are on latest beta/RC tracks.
- [ ] Core server and UI tests pass.

## 13. Post-v1 Backlog

- [ ] Labels and filtering.
- [ ] Due dates.
- [ ] Per-user ownership/auth.
- [ ] Real-time synchronization.
