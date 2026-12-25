import {
    useEffect,
    useMemo,
    useState,
    type FC,
    type KeyboardEvent,
} from 'react'
import styles from './PageTabs.module.css'
import {
    OpenPage,
    OpenSite,
    PlunderSites,
    type NewSiteEventDetail,
    type NewSitePageEventDetail,
} from './PlunderSites.ts'

export type PageTabsProps = {
    plundering: PlunderSites
}

export const PageTabs: FC<PageTabsProps> = ({ plundering }) => {
    const [openUrlInput, setOpenUrlInput] = useState<boolean>(true)
    const [siteHosts, setSiteHosts] = useState<Array<string>>([])

    useEffect(() => {
        function onNewSite(e: CustomEvent<NewSiteEventDetail>) {
            setSiteHosts(siteHosts => [...siteHosts, e.detail.host])
        }
        plundering.addEventListener('site:new', onNewSite)
        return () => plundering.removeEventListener('site:new', onNewSite)
    }, [])

    const openUrlUI = openUrlInput ? (
        <OpenUrlInput
            onCancel={() => {
                if (siteHosts.length) setOpenUrlInput(false)
            }}
            onUrl={url => {
                plundering.openPage(url)
                setOpenUrlInput(false)
            }}
        />
    ) : (
        <OpenUrlTrigger onTrigger={() => setOpenUrlInput(true)} />
    )

    return (
        <>
            {openUrlUI}
            <div className={styles.siteTabs}>
                {siteHosts.map(host => {
                    const site = plundering.getSite(host)
                    return <SiteTab key={host} site={site} />
                })}
            </div>
        </>
    )
}

type OpenUrlTriggerProps = {
    onTrigger: () => void
}

const OpenUrlTrigger: FC<OpenUrlTriggerProps> = ({ onTrigger }) => {
    return (
        <button className={styles.urlTrigger} type="button" onClick={onTrigger}>
            Open page
        </button>
    )
}

type OpenUrlInputProps = {
    onCancel: () => void
    onUrl: (url: URL) => void
}

const OpenUrlInput: FC<OpenUrlInputProps> = ({ onCancel, onUrl }) => {
    function onFocus(e: any) {
        let moveCursorPostProtocol = false
        if (e.target.value.length === 0) {
            e.target.value = 'https://'
            moveCursorPostProtocol = true
        } else if (e.target.value === 'https://') {
            moveCursorPostProtocol = true
        }
        if (moveCursorPostProtocol) {
            requestAnimationFrame(() => e.target.setSelectionRange(8, 8))
        }
    }
    function onInput(_e: any) {}
    function onSubmit(e: any) {
        e.preventDefault()
        onUrl(new URL(e.target.elements.namedItem('url').value))
    }
    function onKeyUp(e: KeyboardEvent) {
        if (e.code === 'Escape') {
            onCancel()
        }
    }
    function onPaste(e: any) {
        const fromClipboard = e.clipboardData.getData('text')
        if (
            e.target.value === 'https://' &&
            /https?:\/\//.test(fromClipboard) &&
            isInputCursorAfterText(e.target)
        ) {
            e.target.value = fromClipboard
            e.preventDefault()
        }
    }
    return (
        <dialog open className={styles.urlDialog}>
            <form
                className={styles.urlForm}
                method="dialog"
                onSubmit={onSubmit}
            >
                <input
                    className={styles.urlInput}
                    autoFocus
                    autoComplete="off"
                    name="url"
                    type="url"
                    required
                    onKeyUp={onKeyUp}
                    onPaste={onPaste}
                    onFocus={onFocus}
                    onInput={onInput}
                    placeholder="https://"
                ></input>
            </form>
        </dialog>
    )
}

function isInputCursorAfterText(elem: HTMLInputElement): boolean {
    return (
        elem.selectionStart === elem.selectionEnd &&
        elem.selectionStart === elem.value.length
    )
}

type SiteTabProps = {
    site: OpenSite
}

const SiteTab: FC<SiteTabProps> = ({ site }) => {
    const [pages, setPages] = useState(site.pages)

    useEffect(() => {
        function onNewPage(e: CustomEvent<NewSitePageEventDetail>) {
            setPages(pages => [e.detail.page, ...pages])
        }
        site.addEventListener('page:new', onNewPage)
        return () => site.removeEventListener('page:new', onNewPage)
    }, [site])

    switch (pages.length) {
        case 0:
            throw TypeError()
        case 1:
            const page = pages[0]
            return (
                <div className={styles.siteTab}>
                    <PageTab key={page.path} page={page} showHost />
                </div>
            )
        default:
            return (
                <div className={styles.siteTab}>
                    {site.host}:{' '}
                    {pages.map(page => (
                        <PageTab key={page.path} page={page} />
                    ))}
                </div>
            )
    }
}

type PageTabProps = {
    page: OpenPage
    showHost?: boolean
}

const PageTab: FC<PageTabProps> = ({ page, showHost }) => {
    const label = useMemo(() => {
        if (showHost) {
            return page.path === '/' ? page.host : `${page.host}${page.path}`
        }
        return page.path
    }, [page, showHost])
    return <div>{label}</div>
}
