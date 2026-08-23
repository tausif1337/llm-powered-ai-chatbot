import { useEffect, useMemo, useState } from 'react'
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter'
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash'
import css from 'react-syntax-highlighter/dist/esm/languages/prism/css'
import diff from 'react-syntax-highlighter/dist/esm/languages/prism/diff'
import go from 'react-syntax-highlighter/dist/esm/languages/prism/go'
import java from 'react-syntax-highlighter/dist/esm/languages/prism/java'
import javascript from 'react-syntax-highlighter/dist/esm/languages/prism/javascript'
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json'
import jsx from 'react-syntax-highlighter/dist/esm/languages/prism/jsx'
import markup from 'react-syntax-highlighter/dist/esm/languages/prism/markup'
import python from 'react-syntax-highlighter/dist/esm/languages/prism/python'
import rust from 'react-syntax-highlighter/dist/esm/languages/prism/rust'
import sql from 'react-syntax-highlighter/dist/esm/languages/prism/sql'
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx'
import typescript from 'react-syntax-highlighter/dist/esm/languages/prism/typescript'
import yaml from 'react-syntax-highlighter/dist/esm/languages/prism/yaml'
import oneDark from 'react-syntax-highlighter/dist/esm/styles/prism/one-dark'

// PrismLight with an explicit language list: the full build pulls in ~300 grammars.
const LANGUAGES = {
  bash, css, diff, go, java, javascript, json, jsx, markup, python, rust, sql, tsx, typescript, yaml,
}
for (const [name, definition] of Object.entries(LANGUAGES)) {
  SyntaxHighlighter.registerLanguage(name, definition)
}

const ALIASES = {
  js: 'javascript',
  ts: 'typescript',
  py: 'python',
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  console: 'bash',
  html: 'markup',
  xml: 'markup',
  yml: 'yaml',
  golang: 'go',
  rs: 'rust',
  postgres: 'sql',
  psql: 'sql',
}

export function resolveLanguage(raw) {
  if (!raw) return null
  const name = String(raw).toLowerCase()
  const resolved = ALIASES[name] ?? name
  return resolved in LANGUAGES ? resolved : null
}

export default function CodeBlock({ code, language }) {
  const [copied, setCopied] = useState(false)
  const resolved = useMemo(() => resolveLanguage(language), [language])

  useEffect(() => {
    if (!copied) return undefined
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
    } catch {
      setCopied(false) // clipboard blocked (insecure context or denied permission)
    }
  }

  return (
    <div className="group relative my-3 overflow-hidden rounded-lg border border-line">
      <div className="flex items-center justify-between border-b border-line bg-surface-3 px-3 py-1.5">
        <span className="font-mono text-xs text-ink-2">{language || 'text'}</span>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? 'Copied' : 'Copy code'}
          className="rounded px-2 py-0.5 text-xs text-ink-2 transition hover:bg-surface hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      {/* Wide code scrolls inside this container; the page itself never scrolls sideways. */}
      <div className="overflow-x-auto">
        <SyntaxHighlighter
          language={resolved ?? 'text'}
          style={oneDark}
          customStyle={{ margin: 0, padding: '0.85rem 1rem', background: 'transparent', fontSize: '0.8125rem' }}
          codeTagProps={{ style: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' } }}
          PreTag="div"
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  )
}
