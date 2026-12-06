import { execFile } from 'node:child_process'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'

const exec = promisify(execFile)
const bundledCli = [
  process.resourcesPath,
  join(homedir(), 'Applications/Orca.app/Contents/Resources'),
  '/Applications/Orca.app/Contents/Resources'
].filter(Boolean).map(path => join(path, 'bin', 'orca')).find(existsSync)
const orcaCli = bundledCli ?? 'orca'
const app = 'com.tencent.workbuddy.mac'
const label = '总剩余积分'
const billingPage = 'https://www.workbuddy.cn/profile/plans-usage'
const profileLabel = 'WorkBuddy 积分'
const numberFormat = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 8 })
let stopped = false
let timer

async function runOrca(args, timeout = 5000) {
  try {
    const { stdout } = await exec(orcaCli, [
      ...args, '--environment', 'local', '--json'
    ], { timeout })
    return JSON.parse(stdout).result ?? {}
  } catch {
    return {}
  }
}

function computer(...args) {
  return runOrca(['computer', ...args, '--app', app])
}

export async function balanceInPage() {
  const response = await fetch('/billing/meter/get-user-resource-summary', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
    credentials: 'same-origin',
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(6000)
  })
  if (!response.ok) return null
  const { code, data } = await response.json()
  if (code !== 0 || !Array.isArray(data?.Packages)) return null
  const credits = data.Packages.filter(item => item?.CapacityUnit === 'credits')
  if (!credits.length) return null
  let total = 0
  for (const { CycleRemainCapacity } of credits) {
    if (!/^(?:\d+)(?:\.\d+)?$/.test(String(CycleRemainCapacity))) return null
    total += Number(CycleRemainCapacity)
  }
  return Number.isFinite(total) ? total : null
}

export async function readWebBalance() {
  const { tabs = [] } = await runOrca(['tab', 'list', '--worktree', 'all', '--show-profile'])
  const matches = tabs.filter(tab => tab.profileLabel === profileLabel && tab.url === billingPage)
  if (matches.length !== 1) return null
  const { result } = await runOrca([
    'eval', '--page', matches[0].browserPageId, '--expect-url', billingPage,
    '--expression', `(${balanceInPage.toString()})().catch(() => null)`
  ], 18_000)
  if (typeof result === 'number' && Number.isFinite(result) && result >= 0) return result
  if (typeof result !== 'string' || !/^\d+(?:\.\d+)?$/.test(result)) return null
  const balance = Number(result)
  return Number.isFinite(balance) ? balance : null
}

export function parseBalance(tree) {
  const match = tree.match(/^([\t ]+)\d+ text (\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?\r?\n\1\d+ text 总剩余积分\r?$/m)
  if (!match) return null
  const value = Number(match[2].replaceAll(',', '') + (match[3] ?? ''))
  return Number.isFinite(value) ? value : null
}

export async function readBalance() {
  const { windows = [] } = await computer('list-windows')
  for (const window of windows.toReversed()) {
    const target = [
      'get-app-state', '--window-id', String(window.id),
      '--session', 'workbuddy-balance', '--no-screenshot'
    ]
    const { snapshot } = await computer(...target, '--query', label)
    const match = snapshot?.treeText?.match(/^([\t ]+)\d+ container credits-usage\r?\n(?:.*\n)*?^[\t ]+(\d+) container\r?\n[\t ]+\d+ text 总剩余积分\r?$/m)
    if (!match) continue
    const section = await computer(...target, '--element-index', match[2])
    const balance = parseBalance(section.snapshot?.treeText ?? '')
    if (balance !== null) return balance
  }
  return null
}

export default async function activate(orca) {
  stopped = false
  const host = orca.host
  if (process.platform !== 'darwin') {
    await host.call('statusBar.update', { id: 'balance', text: 'WorkBuddy 积分仅支持 macOS' })
    return
  }
  const { value } = await host.call('storage.get', { key: 'balance' })
  let last = Number.isFinite(value?.balance) && Number.isFinite(value?.readAt) ? value : null

  async function refresh() {
    try {
      const webBalance = await readWebBalance()
      const balance = webBalance ?? await readBalance()
      if (stopped) return
      if (balance !== null) {
        last = { balance, readAt: Date.now() }
        await host.call('storage.set', { key: 'balance', value: last })
      }
      if (!last) return
      const isCached = balance === null
      const readAt = new Date(last.readAt).toLocaleString('zh-CN')
      await host.call('statusBar.update', {
        id: 'balance',
        text: `WorkBuddy ${isCached ? '上次 ' : ''}${numberFormat.format(last.balance)} 积分`,
        tooltip: isCached
          ? `上次读取于 ${readAt}。检查 Orca 内的 WorkBuddy 官网登录或桌面端的套餐与积分页面。`
          : `来自 WorkBuddy ${webBalance === null ? '桌面端「总剩余积分」' : '官网'}，读取于 ${readAt}。`
      })
    } finally {
      if (!stopped) timer = setTimeout(() => refresh().catch(() => {}), 60_000)
    }
  }

  await refresh()
}

export function deactivate() {
  stopped = true
  clearTimeout(timer)
}
