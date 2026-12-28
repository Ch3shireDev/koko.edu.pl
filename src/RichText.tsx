import katex from 'katex'

const Formula = ({ tex }: { tex: string }) => <span dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, { throwOnError: false }) }} />

/** Tekst z yml: $wzór$, **pogrubienie** i blok kodu między wierszami ```. Znak po krótkim wzorze nie spada sam do nowej linii. */
export function RichText({ text }: { text: string }) {
  return text.split(/(\n?```\n[^]*?\n```\n?|\$[^$]{1,12}\$[.,:;?!)]+|\$[^$]+\$|\*\*[^*]+\*\*)/).map((part, i) =>
    part.includes('```\n') ? (
      <code key={i} className="code">
        {part.trim().split('\n').slice(1, -1).map((line, j) => (
          // Zawinięty wiersz ma wcięcie, żeby nie wyglądał jak kolejny.
          <span key={j} style={{ paddingLeft: `${line.search(/\S|$/) + 2}ch` }}>{line.trim()}</span>
        ))}
      </code>
    ) : part.startsWith('$') ? (
      part.endsWith('$') ? <Formula key={i} tex={part.slice(1, -1)} />
        : <span key={i} className="nowrap"><Formula tex={part.split('$')[1]} />{part.split('$')[2]}</span>
    ) : part.startsWith('**') ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      part
    ),
  )
}
