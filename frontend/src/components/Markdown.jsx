import { memo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

import CodeBlock from './CodeBlock'

/**
 * Renders model output as Markdown (PRD 7).
 *
 * SECURITY: `rehype-raw` is deliberately absent. react-markdown escapes embedded HTML
 * by default, so model output can never become live markup. Do not add a raw-HTML
 * plugin here, and never render this content with dangerouslySetInnerHTML.
 */

function extractText(node) {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(extractText).join('')
  if (node.props?.children !== undefined) return extractText(node.props.children)
  return ''
}

const components = {
  code({ inline, className, children, ...props }) {
    const language = /language-([\w-]+)/.exec(className || '')?.[1]
    const text = extractText(children).replace(/\n$/, '')

    // react-markdown v10 stopped passing `inline`; a fenced block always has a
    // language class or a newline, which is enough to tell the two apart.
    const isBlock = inline === false || Boolean(language) || text.includes('\n')

    if (!isBlock) {
      return (
        <code
          className="rounded bg-surface-3 px-1.5 py-0.5 font-mono text-[0.85em] text-ink"
          {...props}
        >
          {children}
        </code>
      )
    }
    return <CodeBlock code={text} language={language} />
  },

  pre({ children }) {
    // CodeBlock renders its own container; a nested <pre> would double the padding.
    return <>{children}</>
  },

  a({ children, href, ...props }) {
    return (
      <a
        href={href}
        target="_blank"
        // noopener/noreferrer: model output can contain arbitrary links.
        rel="noopener noreferrer nofollow"
        className="text-brand underline underline-offset-2 hover:opacity-80"
        {...props}
      >
        {children}
      </a>
    )
  },

  table({ children, ...props }) {
    return (
      <div className="my-3 overflow-x-auto rounded-lg border border-line">
        <table className="w-full border-collapse text-sm" {...props}>
          {children}
        </table>
      </div>
    )
  },
  th: ({ children, ...props }) => (
    <th className="border-b border-line bg-surface-2 px-3 py-2 text-left font-semibold" {...props}>
      {children}
    </th>
  ),
  td: ({ children, ...props }) => (
    <td className="border-b border-line px-3 py-2 align-top" {...props}>
      {children}
    </td>
  ),

  h1: ({ children }) => <h1 className="mt-4 mb-2 text-xl font-semibold">{children}</h1>,
  h2: ({ children }) => <h2 className="mt-4 mb-2 text-lg font-semibold">{children}</h2>,
  h3: ({ children }) => <h3 className="mt-3 mb-1.5 text-base font-semibold">{children}</h3>,
  p: ({ children }) => <p className="my-2 leading-7 first:mt-0 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="my-2 list-disc space-y-1 pl-6">{children}</ul>,
  ol: ({ children }) => <ol className="my-2 list-decimal space-y-1 pl-6">{children}</ol>,
  blockquote: ({ children }) => (
    <blockquote className="my-3 border-l-2 border-line pl-4 text-ink-2 italic">{children}</blockquote>
  ),
  hr: () => <hr className="my-4 border-line" />,
}

function Markdown({ children }) {
  return (
    <div className="min-w-0 break-words">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  )
}

export default memo(Markdown)
