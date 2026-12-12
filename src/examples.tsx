import { useEffect, useRef, useState } from 'react'
import { Bitcoin, CodeXml, Headset, Maximize, Minimize, X } from 'lucide-react'
import { OperatorDesk } from './kit/_operator'
import { BitcoinDCA } from './kit/_investing'
import { Button } from './kit/button'
import { install, registryPath } from './catalog'
import { Code } from './panels'
import './examples.css'

const apps = {
  operator: {
    title: 'Operator CRM',
    slug: 'forma-operator',
    name: 'OperatorDesk',
    path: '_operator',
    view: OperatorDesk,
    icon: Headset,
  },
  bitcoin: {
    title: 'Bitcoin DCA',
    slug: 'forma-bitcoin',
    name: 'BitcoinDCA',
    path: '_investing',
    view: BitcoinDCA,
    icon: Bitcoin,
  },
}
type Page = keyof typeof apps
export function Examples({
  page,
  openSource,
  ...settings
}: {
  page: Page
  motion: boolean
  accent: string
  depth: number
  openSource: () => void
}) {
  const [full, setFull] = useState(false)
  const View = apps[page].view
  useEffect(() => {
    if (!full) return
    const end = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) setFull(false)
    }
    document.addEventListener('keydown', end)
    return () => document.removeEventListener('keydown', end)
  }, [full])
  return (
    <div className="examples" data-wide={full}>
      <div className="page-bar examples-bar">
        <h1>Examples</h1>
        <div className="page-tabs examples-links" role="group" aria-label="Example apps">
          {(Object.keys(apps) as Page[]).map((id) => {
            const { title, icon: Icon } = apps[id]
            return (
              <Button
                key={id}
                variant="ghost"
                label={title}
                aria-pressed={page === id}
                onClick={() => {
                  location.hash = 'examples/' + id
                }}
              >
                <Icon size={16} />
                {title}
              </Button>
            )
          })}
        </div>
        <Button variant="ghost" className="example-source" label="App source" onClick={openSource}>
          <CodeXml size={16} />
          <span>App source</span>
        </Button>
        <Button
          variant="ghost"
          label={full ? 'Exit full screen' : 'Full screen'}
          title={full ? 'Exit full screen' : 'Full screen'}
          onClick={() => setFull(!full)}
        >
          {full ? <Minimize size={16} /> : <Maximize size={16} />}
        </Button>
      </div>
      <div key={page} className="example-scene">
        <View {...settings} />
      </div>
    </div>
  )
}

export function ExampleCode({ page, close }: { page: Page; close: () => void }) {
  const { slug, title, name, path } = apps[page]
  const modal = useRef<HTMLDialogElement>(null)
  const [source, setSource] = useState(false)
  const [file, setFile] = useState(0)
  const [files, setFiles] = useState<{ path: string; content: string }[]>([])
  const [error, setError] = useState(false)
  useEffect(() => {
    const dialog = modal.current!
    dialog.showModal()
    const request = new AbortController()
    fetch(registryPath(slug), { signal: request.signal })
      .then((response) => response.json())
      .then((data) => setFiles(data.files))
      .catch(() => {
        if (!request.signal.aborted) setError(true)
      })
    return () => {
      request.abort()
      dialog.close()
    }
  }, [slug])
  return (
    <dialog
      ref={modal}
      className="detail-dialog"
      aria-label={title + ' code'}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="detail">
        <div className="row">
          <h2>{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X size={19} />
          </button>
        </div>
        <div className="subtabs">
          <button aria-pressed={!source} onClick={() => setSource(false)}>
            Install
          </button>
          <button aria-pressed={source} onClick={() => setSource(true)}>
            Source
          </button>
        </div>
        {source ? (
          files.length ? (
            <>
              <select aria-label="Source file" value={file} onChange={(e) => setFile(Number(e.target.value))}>
                {files.map((f, i) => (
                  <option key={f.path} value={i}>
                    {f.path.replace('src/kit/', '')}
                  </option>
                ))}
              </select>
              <Code title={files[file].path.split('/').pop()} text={files[file].content} />
            </>
          ) : (
            <p>{error ? 'Could not load the source.' : 'Loading…'}</p>
          )
        ) : (
          <>
            <p>
              Install the editable app and its Forma components into a React project configured for shadcn.
            </p>
            <Code text={install(slug)} />
            <Code
              title="App.tsx"
              text={
                '"use client"\n\nimport { ' +
                name +
                ' } from "@/components/forma/' +
                path +
                '"\n\nexport default function App() {\n  return <' +
                name +
                ' />\n}'
              }
            />
            <p>
              {page === 'operator'
                ? 'Calls and assistant replies are simulated. The browser audio test runs locally on HTTPS or localhost.'
                : 'This historical simulation includes daily BTC-USD closing prices. It does not place orders.'}
            </p>
          </>
        )}
      </div>
    </dialog>
  )
}
