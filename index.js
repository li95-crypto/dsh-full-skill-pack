import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const name = 'dsh-full-skill-pack'
export const inject = ['skills']

const PLUGIN_DIR = path.dirname(fileURLToPath(import.meta.url))
const DEFAULT_SKILLS_DIR = path.join(PLUGIN_DIR, 'skills')
// 状态文件默认位于 $DSH_HOME/skill-packs/dsh-full-skill-pack.state.json（未设置 DSH_HOME 时退回 ~/.dsh）。
function defaultStateFile() {
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh')
  return path.join(home, 'skill-packs', 'dsh-full-skill-pack.state.json')
}
const PROVIDER_NAME = 'dsh-full-skill-pack'
// Lower priority than project/custom/user/bundled skills: a same-name skill from the host wins.
const PACK_RANK = 650

function readEnabled(stateFile) {
  try {
    const s = JSON.parse(fs.readFileSync(stateFile, 'utf8'))
    return !!(s && s.enabled === true)
  } catch { return false }
}

function stripFrontmatter(raw) {
  const text = String(raw || '').replace(/^\uFEFF/, '')
  if (!text.startsWith('---')) return text
  const m = text.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/)
  if (!m) return text
  return text.slice(m[0].length).replace(/^\r?\n+/, '')
}

export function apply(ctx, config = {}) {
  const skillsDir = config.skillsDir || DEFAULT_SKILLS_DIR
  const stateFile = config.stateFile || defaultStateFile()

  const catalogFile = config.catalogFile || path.join(PLUGIN_DIR, 'catalog.json')
  let catalog = []
  try {
    catalog = JSON.parse(fs.readFileSync(catalogFile, 'utf8'))
  } catch (error) {
    ctx.logger?.warn?.(`[${name}] catalog.json missing/unreadable: ${String(error?.message || error)}`)
  }
  let control = null

  const provider = {
    name: PROVIDER_NAME,
    async list() {
      if (!readEnabled(stateFile)) return []
      return catalog.map((e) => {
        const dir = path.join(skillsDir, e.name)
        const file = path.join(dir, 'SKILL.md')
        const c = {
          name: e.name,
          description: e.description,
          invocation: { modelInvocable: true, userInvocable: true },
          source: 'skill-pack',
          provider: PROVIDER_NAME,
          path: file,
          resourceBase: { kind: 'directory', path: dir },
          rank: PACK_RANK,
          locator: { dir, file, name: e.name },
        }
        if (e.whenToUse) c.whenToUse = e.whenToUse
        return c
      })
    },
    async get(candidate) {
      if (!readEnabled(stateFile)) return undefined
      const loc = candidate && candidate.locator ? candidate.locator : {}
      const file = loc.file || (candidate && candidate.path)
      if (!file) return undefined
      try {
        const raw = fs.readFileSync(file, 'utf8')
        const def = {
          name: candidate.name,
          description: candidate.description,
          invocation: (candidate && candidate.invocation) || { modelInvocable: true, userInvocable: true },
          source: (candidate && candidate.source) || 'skill-pack',
          provider: PROVIDER_NAME,
          resourceBase: candidate.resourceBase,
          path: candidate.path || file,
          content: stripFrontmatter(raw),
        }
        if (candidate.whenToUse) def.whenToUse = candidate.whenToUse
        return def
      } catch { return undefined }
    },
  }

  const register = () => ctx.skills.registerProvider((ctrl) => {
    control = ctrl
    return provider
  })
  if (typeof ctx.effect === 'function') ctx.effect(register)
  else register()

  const onStateChange = () => {
    try { control?.invalidate?.() } catch { /* ignore */ }
  }
  try { fs.watchFile(stateFile, { persistent: false, interval: 500 }, onStateChange) } catch { /* ignore */ }
  const unwatch = () => {
    try { fs.unwatchFile(stateFile, onStateChange) } catch { /* ignore */ }
  }
  if (typeof ctx.effect === 'function') ctx.effect(() => unwatch)
  else process.once('exit', unwatch)

  ctx.logger?.info?.(`[${name}] provider registered (${catalog.length} skills), enabled=${readEnabled(stateFile)} stateFile=${stateFile}`)
}
