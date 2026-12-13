import { Plugin } from "@opencode/plugin"
import { existsSync, readFileSync } from "node:fs"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"

const ENV_KEYS = ["CONFLUENCE_URL", "CONFLUENCE_EMAIL", "CONFLUENCE_API_TOKEN"] as const

// Файлы окружения в порядке приоритета: более локальные перекрывают общие.
const ENV_FILE_NAMES = [".env.local", ".env"]

// Как высоко подниматься от стартовых каталогов в поисках .env.
const MAX_LOOKUP_DEPTH = 6

const fileEnvCache = new Map<string, Record<string, string>>()

function isFilled(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0
}

function stripQuotes(value: string): string {
    const first = value[0]
    if ((first === '"' || first === "'") && value.length > 1 && value.endsWith(first)) {
        return value.slice(1, -1)
    }
    // Для неэкранированных значений отрезаем инлайновый комментарий.
    const comment = value.indexOf(" #")
    return comment >= 0 ? value.slice(0, comment).trim() : value
}

function parseEnvFile(contents: string): Record<string, string> {
    const parsed: Record<string, string> = {}

    for (const rawLine of contents.split(/\r?\n/)) {
        const line = rawLine.trim()
        if (!line || line.startsWith("#")) continue

        const assignment = line.startsWith("export ") ? line.slice("export ".length).trim() : line
        const separator = assignment.indexOf("=")
        if (separator <= 0) continue

        const key = assignment.slice(0, separator).trim()
        const value = stripQuotes(assignment.slice(separator + 1).trim())
        if (key) parsed[key] = value
    }

    return parsed
}

function readEnvFile(path: string): Record<string, string> {
    const cached = fileEnvCache.get(path)
    if (cached) return cached

    let parsed: Record<string, string> = {}
    try {
        parsed = parseEnvFile(readFileSync(path, "utf8"))
    } catch {
        parsed = {}
    }

    fileEnvCache.set(path, parsed)
    return parsed
}

// Каталоги, где ищем .env: каталог вызова инструмента, рабочий каталог процесса,
// корень проекта относительно самого плагина и их родительские каталоги до корня git.
function lookupDirectories(context: unknown): string[] {
    const sources = context as { directory?: unknown; worktree?: unknown } | undefined
    const starts: string[] = []

    for (const candidate of [sources?.directory, sources?.worktree, process.cwd()]) {
        if (isFilled(candidate)) {
            try {
                starts.push(resolve(candidate.trim()))
            } catch {
                // некорректный путь игнорируем
            }
        }
    }

    try {
        starts.push(resolve(dirname(fileURLToPath(import.meta.url)), "..", ".."))
    } catch {
        // import.meta недоступен — опираемся на остальные каталоги
    }

    const directories: string[] = []

    for (const start of starts) {
        let current = start
        for (let depth = 0; depth < MAX_LOOKUP_DEPTH; depth++) {
            directories.push(current)
            const atRepositoryRoot = existsSync(join(current, ".git"))
            const parent = dirname(current)
            if (atRepositoryRoot || parent === current) break
            current = parent
        }
    }

    return [...new Set(directories)]
}

function readRequiredEnv(key: string, directories: string[]): string | undefined {
    if (isFilled(process.env[key])) return process.env[key].trim()

    for (const directory of directories) {
        for (const name of ENV_FILE_NAMES) {
            const path = join(directory, name)
            if (!existsSync(path)) continue

            const value = readEnvFile(path)[key]
            if (isFilled(value)) return value.trim()
        }
    }

    return undefined
}

function confluenceEnv(context: unknown) {
    const directories = lookupDirectories(context)
    const values = ENV_KEYS.map((key) => readRequiredEnv(key, directories))
    const missing = ENV_KEYS.filter((_, index) => !values[index])

    if (missing.length > 0) {
        const checked = directories.slice(0, 4).map((dir) => join(dir, ENV_FILE_NAMES[ENV_FILE_NAMES.length - 1]))
        throw new Error(
            `Не заданы переменные окружения Confluence: ${missing.join(", ")}. ` +
                `Проверены переменные процесса и файлы окружения: ${checked.join(", ")}.`
        )
    }

    const [url, email, token] = values as [string, string, string]

    return {
        baseUrl: url.replace(/\/+$/, ""),
        auth: Buffer.from(`${email}:${token}`).toString("base64")
    }
}

export default Plugin.define({
    id: "confluence",

    async setup(ctx) {
        await ctx.tool.transform((editor) => {
            editor.add({
                name: "confluence_get_page",
                description: "Получить страницу Confluence по pageId",
                input: {
                    type: "object",
                    properties: {
                        pageId: { type: "string", minLength: 1 }
                    },
                    required: ["pageId"],
                    additionalProperties: false
                },
                options: { codemode: true },
                execute: async (input, context) => {
                    const { pageId } = input as { pageId: string }
                    const { baseUrl, auth } = confluenceEnv(context)

                    const response = await fetch(
                        `${baseUrl}/wiki/api/v2/pages/${encodeURIComponent(pageId)}?body-format=storage`,
                        {
                            method: "GET",
                            headers: {
                                Authorization: `Basic ${auth}`,
                                Accept: "application/json"
                            },
                            signal: context.signal
                        }
                    )

                    if (!response.ok) {
                        throw new Error(
                            `Confluence API error: ${response.status} ${response.statusText}`
                        )
                    }

                    return { content: JSON.stringify(await response.json()) }
                }
            })
        })
    }
})
