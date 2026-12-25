import { useEffect, useState, type FC } from 'react'
import { CaptureScreenshots } from './CaptureScreenshots.tsx'
import { PageTabs } from './PageTabs.tsx'
import styles from './PlunderActive.module.css'
import {
    E_PAGE_ACTIVE,
    type OpenPage,
    type PlunderSites,
    type PageActiveEventDetail,
} from './PlunderSites.ts'

export type PlunderActiveProps = {
    plundering: PlunderSites
}

const PlunderActive: FC<PlunderActiveProps> = ({ plundering }) => {
    const [currentPage, setCurrentPage] = useState<OpenPage | null>(null)

    useEffect(() => {
        function onPageActive(e: CustomEvent<PageActiveEventDetail>) {
            setCurrentPage(e.detail.page)
        }
        plundering.addEventListener(E_PAGE_ACTIVE, onPageActive)
        return () => plundering.removeEventListener(E_PAGE_ACTIVE, onPageActive)
    }, [plundering])

    return (
        <>
            <header className={styles.appHeader}>
                <PageTabs plundering={plundering} />
            </header>
            <aside className={styles.foo}>
                <CaptureScreenshots page={currentPage} />
            </aside>
        </>
    )
}

export default PlunderActive
