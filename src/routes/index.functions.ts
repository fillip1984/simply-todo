import { and, asc, eq, ne } from "drizzle-orm"
import { createServerFn } from "@tanstack/react-start"

import { db } from "@/db/client"
import { tasks } from "@/db/schema"
import {
  createTaskInputSchema,
  deleteTaskInputSchema,
  moveTaskInputSchema,
  type TaskStatus,
  updateTaskInputSchema,
} from "@/lib/task-schemas"

export const statusOrder: ReadonlyArray<TaskStatus> = ["backlog", "in_progress", "done"]

export type BoardTasks = Record<TaskStatus, Array<typeof tasks.$inferSelect>>

function emptyBoard(): BoardTasks {
  return {
    backlog: [],
    in_progress: [],
    done: [],
  }
}

function toBoard(rows: Array<typeof tasks.$inferSelect>): BoardTasks {
  const grouped = emptyBoard()

  const sorted = [...rows].sort((a, b) => {
    const aOrder = statusOrder.indexOf(a.status)
    const bOrder = statusOrder.indexOf(b.status)
    if (aOrder !== bOrder) {
      return aOrder - bOrder
    }
    if (a.position !== b.position) {
      return a.position - b.position
    }
    return a.createdAt.getTime() - b.createdAt.getTime()
  })

  for (const row of sorted) {
    grouped[row.status].push(row)
  }

  return grouped
}

async function getAllTasks() {
  return db.select().from(tasks)
}

async function getOrderedTaskIdsByStatus(status: TaskStatus, excludeTaskId?: string) {
  const rows = await db
    .select({ id: tasks.id })
    .from(tasks)
    .where(excludeTaskId ? and(eq(tasks.status, status), ne(tasks.id, excludeTaskId)) : eq(tasks.status, status))
    .orderBy(asc(tasks.position), asc(tasks.createdAt))

  return rows.map((row) => row.id)
}

async function assignPositions(status: TaskStatus, orderedIds: ReadonlyArray<string>) {
  for (const [index, id] of orderedIds.entries()) {
    await db
      .update(tasks)
      .set({
        position: index + 1000,
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, id))
  }

  for (const [index, id] of orderedIds.entries()) {
    await db
      .update(tasks)
      .set({
        status,
        position: index,
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, id))
  }
}

export const getBoardTasks = createServerFn().handler(async () => {
  const rows = await getAllTasks()
  return toBoard(rows)
})

export const createTask = createServerFn({ method: "POST" })
  .validator(createTaskInputSchema)
  .handler(async ({ data }) => {
    const backlogTaskIds = await getOrderedTaskIdsByStatus("backlog")
    const newTask = {
      id: crypto.randomUUID(),
      title: data.title,
      description: data.description?.trim() || null,
      status: "backlog" as const,
      position: backlogTaskIds.length,
      updatedAt: new Date(),
    }

    const [inserted] = await db.insert(tasks).values(newTask).returning()
    return inserted
  })

export const updateTask = createServerFn({ method: "POST" })
  .validator(updateTaskInputSchema)
  .handler(async ({ data }) => {
    const [existing] = await db.select().from(tasks).where(eq(tasks.id, data.id)).limit(1)

    if (!existing) {
      throw new Error("Task not found")
    }

    const nextStatus = data.status ?? existing.status
    const statusChanged = nextStatus !== existing.status

    if (statusChanged) {
      const sourceIds = await getOrderedTaskIdsByStatus(existing.status, existing.id)
      const targetIds = await getOrderedTaskIdsByStatus(nextStatus)
      targetIds.push(existing.id)

      await db
        .update(tasks)
        .set({
          status: nextStatus,
          updatedAt: new Date(),
        })
        .where(eq(tasks.id, existing.id))

      await assignPositions(existing.status, sourceIds)
      await assignPositions(nextStatus, targetIds)
    }

    const [updated] = await db
      .update(tasks)
      .set({
        title: data.title ?? existing.title,
        description: data.description === undefined ? existing.description : data.description,
        status: nextStatus,
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, existing.id))
      .returning()

    return updated
  })

export const deleteTask = createServerFn({ method: "POST" })
  .validator(deleteTaskInputSchema)
  .handler(async ({ data }) => {
    const [existing] = await db.select().from(tasks).where(eq(tasks.id, data.id)).limit(1)

    if (!existing) {
      return { ok: true }
    }

    await db.delete(tasks).where(eq(tasks.id, data.id))
    const remaining = await getOrderedTaskIdsByStatus(existing.status, data.id)
    await assignPositions(existing.status, remaining)

    return { ok: true }
  })

export const moveTask = createServerFn({ method: "POST" })
  .validator(moveTaskInputSchema)
  .handler(async ({ data }) => {
    const [existing] = await db.select().from(tasks).where(eq(tasks.id, data.taskId)).limit(1)

    if (!existing) {
      throw new Error("Task not found")
    }

    const sourceStatus = existing.status
    const targetStatus = data.toStatus

    if (sourceStatus === targetStatus) {
      const sameStatusIds = await getOrderedTaskIdsByStatus(sourceStatus, existing.id)
      const targetIndex = Math.max(0, Math.min(data.toIndex, sameStatusIds.length))
      sameStatusIds.splice(targetIndex, 0, existing.id)
      await assignPositions(sourceStatus, sameStatusIds)
      return { ok: true }
    }

    const sourceIds = await getOrderedTaskIdsByStatus(sourceStatus, existing.id)
    const targetIds = await getOrderedTaskIdsByStatus(targetStatus)
    const targetIndex = Math.max(0, Math.min(data.toIndex, targetIds.length))
    targetIds.splice(targetIndex, 0, existing.id)

    await db
      .update(tasks)
      .set({
        status: targetStatus,
        updatedAt: new Date(),
      })
      .where(eq(tasks.id, existing.id))

    await assignPositions(sourceStatus, sourceIds)
    await assignPositions(targetStatus, targetIds)

    return { ok: true }
  })
