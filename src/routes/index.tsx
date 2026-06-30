import { useMemo, useState } from "react"
import type { FormEvent } from "react"
import { createFileRoute } from "@tanstack/react-router"

import { Button } from "@/components/ui/button"
import { type TaskStatus } from "@/lib/task-schemas"
import {
  createTask,
  deleteTask,
  getBoardTasks,
  moveTask,
  statusOrder,
  type BoardTasks,
  updateTask,
} from "./index.functions"

export const Route = createFileRoute("/")({
  loader: async () => getBoardTasks(),
  component: App,
})

function App() {
  const initialBoard = Route.useLoaderData()
  const [board, setBoard] = useState<BoardTasks>(initialBoard)
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const totals = useMemo(
    () => statusOrder.reduce((count, status) => count + board[status].length, 0),
    [board],
  )

  const refreshBoard = async () => {
    const nextBoard = await getBoardTasks()
    setBoard(nextBoard)
  }

  const submitTask = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!title.trim()) {
      setErrorMessage("Task title is required")
      return
    }

    setIsSaving(true)
    setErrorMessage(null)

    try {
      await createTask({
        data: {
          title,
          description,
        },
      })
      setTitle("")
      setDescription("")
      await refreshBoard()
    } catch {
      setErrorMessage("Failed to create task")
    } finally {
      setIsSaving(false)
    }
  }

  const removeTask = async (taskId: string) => {
    setErrorMessage(null)

    try {
      await deleteTask({ data: { id: taskId } })
      await refreshBoard()
    } catch {
      setErrorMessage("Failed to delete task")
    }
  }

  const updateStatus = async (taskId: string, nextStatus: TaskStatus, toIndex: number) => {
    setErrorMessage(null)

    try {
      await moveTask({
        data: {
          taskId,
          toStatus: nextStatus,
          toIndex,
        },
      })
      await refreshBoard()
    } catch {
      setErrorMessage("Failed to move task")
    }
  }

  const updateTitle = async (taskId: string, nextTitle: string) => {
    const trimmed = nextTitle.trim()
    if (!trimmed) {
      setErrorMessage("Title cannot be empty")
      return
    }

    setErrorMessage(null)
    try {
      await updateTask({
        data: {
          id: taskId,
          title: trimmed,
        },
      })
      await refreshBoard()
    } catch {
      setErrorMessage("Failed to rename task")
    }
  }

  const handleCardDrop = async (
    event: React.DragEvent<HTMLElement>,
    destinationStatus: TaskStatus,
    destinationIndex: number,
  ) => {
    event.preventDefault()
    const taskId = event.dataTransfer.getData("taskId")

    if (!taskId) {
      return
    }

    await updateStatus(taskId, destinationStatus, destinationIndex)
  }

  const getTitleForStatus = (status: TaskStatus) => {
    if (status === "in_progress") {
      return "In Progress"
    }
    if (status === "backlog") {
      return "Backlog"
    }
    return "Done"
  }

  return (
    <main className="min-h-svh bg-linear-to-br from-background via-muted/20 to-background p-4 md:p-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="rounded-xl border bg-card p-4 md:p-6">
          <h1 className="font-heading text-2xl font-semibold tracking-tight md:text-3xl">Simple Todo Kanban</h1>
          <p className="mt-1 text-sm text-muted-foreground">{totals} tasks across backlog, in progress, and done.</p>
        </header>

        <section className="rounded-xl border bg-card p-4 md:p-6">
          <form className="grid gap-3 md:grid-cols-[1fr,2fr,auto]" onSubmit={submitTask}>
            <input
              className="h-10 rounded-md border bg-background px-3 text-sm"
              placeholder="Task title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={140}
            />
            <input
              className="h-10 rounded-md border bg-background px-3 text-sm"
              placeholder="Description (optional)"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={4000}
            />
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : "Add Task"}
            </Button>
          </form>
          {errorMessage ? <p className="mt-2 text-sm text-destructive">{errorMessage}</p> : null}
        </section>

        <section className="overflow-x-auto pb-2">
          <div className="grid min-w-230 grid-cols-3 gap-4">
            {statusOrder.map((status) => {
              const items = board[status]

              return (
                <article
                  key={status}
                  className="flex min-h-105 flex-col gap-3 rounded-xl border bg-card p-3"
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => void handleCardDrop(event, status, items.length)}
                >
                  <div className="flex items-center justify-between px-1">
                    <h2 className="font-heading text-lg font-medium">{getTitleForStatus(status)}</h2>
                    <span className="rounded-full bg-muted px-2 py-1 text-xs text-muted-foreground">{items.length}</span>
                  </div>

                  <div className="flex flex-1 flex-col gap-3">
                    {items.map((task, index) => (
                      <section
                        key={task.id}
                        className="rounded-lg border bg-background p-3"
                        draggable
                        onDragStart={(event) => {
                          event.dataTransfer.setData("taskId", task.id)
                        }}
                        onDragOver={(event) => event.preventDefault()}
                        onDrop={(event) => void handleCardDrop(event, status, index)}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <input
                            defaultValue={task.title}
                            className="w-full border-0 bg-transparent p-0 text-sm font-medium focus:outline-none"
                            onBlur={(event) => {
                              if (event.target.value !== task.title) {
                                void updateTitle(task.id, event.target.value)
                              }
                            }}
                          />
                          <button
                            type="button"
                            className="text-xs text-muted-foreground hover:text-destructive"
                            onClick={() => void removeTask(task.id)}
                          >
                            Delete
                          </button>
                        </div>
                        {task.description ? (
                          <p className="mt-1 line-clamp-4 text-xs leading-relaxed text-muted-foreground">{task.description}</p>
                        ) : null}

                        <div className="mt-3 flex gap-2">
                          {statusOrder
                            .filter((nextStatus) => nextStatus !== status)
                            .map((nextStatus) => (
                              <button
                                key={nextStatus}
                                type="button"
                                className="rounded-md border px-2 py-1 text-xs"
                                onClick={() => void updateStatus(task.id, nextStatus, board[nextStatus].length)}
                              >
                                Move to {getTitleForStatus(nextStatus)}
                              </button>
                            ))}
                        </div>
                      </section>
                    ))}
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      </div>
    </main>
  )
}
