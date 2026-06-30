import { z } from "zod"

export const taskStatusSchema = z.enum(["backlog", "in_progress", "done"])

export type TaskStatus = z.infer<typeof taskStatusSchema>

export const createTaskInputSchema = z.object({
  title: z.string().trim().min(1).max(140),
  description: z.string().max(4000).optional(),
})

export const updateTaskInputSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(140).optional(),
  description: z.string().max(4000).nullable().optional(),
  status: taskStatusSchema.optional(),
})

export const deleteTaskInputSchema = z.object({
  id: z.string().min(1),
})

export const moveTaskInputSchema = z.object({
  taskId: z.string().min(1),
  toStatus: taskStatusSchema,
  toIndex: z.number().int().min(0),
})
