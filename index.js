/**
 * Host half of the local proxy notice bundle.
 *
 * Registers one global system-prompt section so every agent, in every session,
 * knows that a local network proxy is available and how to use it. The proxy
 * host and port are volatile Config fields: the Settings row edits them in
 * place, and this section re-reads them for every assembled prompt.
 */
import z from '@deepseek-ai/schemastery'

/** Loader row id used by the bundle patch; the settings namespace is this id. */
export const name = 'local-proxy-settings'

/** The section needs the prompt registry; without it the plugin stays inactive. */
export const inject = ['systemPrompt']

export const Config = z.object({
  host: z.string().default('127.0.0.1').volatile(),
  port: z.number().step(1).min(1).max(65_535).default(7890).volatile(),
})

/** Global section name; a scoped registration of the same name shadows it. */
const SECTION_NAME = 'local-proxy:notice'

/**
 * Read one Config field, which volatile fields expose as a live value.
 * @param field - resolved Config field.
 * @param fallback - value used before the first accepted setting.
 * @returns the current field value.
 */
function read(field, fallback) {
  if (field !== null && typeof field === 'object' && typeof field.get === 'function') {
    return field.get() ?? fallback
  }
  return field ?? fallback
}

/**
 * Render the prompt section for one host and port.
 * @param host - proxy host as written in URLs, e.g. `127.0.0.1`.
 * @param port - proxy port, already validated by Config.
 * @returns the Markdown section text.
 */
function proxyNotice(host, port) {
  const proxy = `http://${host}:${port}`
  return [
    '## Local network proxy',
    '',
    `This machine can reach outbound networks through a local proxy at ${proxy}. When a direct request is blocked, times out, or downloads slowly (package installs, git, curl, model or dataset downloads), route it through the proxy:`,
    `- Any command: add the variables for that command only, e.g. \`https_proxy=${proxy} http_proxy=${proxy} curl -fsSL https://example.com\`.`,
    `- Git: \`git -c http.proxy=${proxy} clone <url>\`, or use the same environment variables.`,
    `- Tools with their own proxy flag: pass \`-x ${proxy}\` (curl) or the equivalent instead of relying on the environment.`,
    '',
    'Keep proxy settings per command; do not add them to shell profiles or persistent configuration, and do not proxy loopback or local-network addresses.',
  ].join('\n')
}

/**
 * Register the proxy section for the whole Harness.
 * @param ctx - the plugin context.
 * @param config - validated volatile plugin Config.
 */
export function apply(ctx, config) {
  // This bundle ships its own Settings row; keep the auto-generated page out of
  // Settings → Plugins so the preference has one home.
  ctx.inject(['settings'], (child) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })
  ctx.effect(() => ctx.systemPrompt.section({
    name: SECTION_NAME,
    // Stay beside the other local-endpoint facts, after the reusable instructions.
    order: ctx.systemPrompt.getSectionOrder('HARNESS_SOURCE') + 50,
    // Re-read on every assembly: a saved port applies to the next request.
    text: () => proxyNotice(read(config?.host, '127.0.0.1'), read(config?.port, 7890)),
    // The text contains no prompt variables; keep any braces literal.
    interpolate: false,
  }))
}
