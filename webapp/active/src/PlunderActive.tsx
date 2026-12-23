// import { useMemo, useState } from 'react'
import { PageTabs } from './PageTabs'
import { PlunderSites, PlunderSocket } from './PlunderSites'
// import { PlunderSites } from './PlunderSites.ts'
import styles from './PlunderActive.module.css'

function PlunderActive() {
    // const plundering = useMemo(() => {
    //     return new PlunderSites(
    //         'ws://localhost:5173/plundering',
    //         onWebSocketEvent,
    //     )
    // }, [])
    // const [_wsOpen, _setWsOpen] = useState<boolean>(false)

    // function onWebSocketEvent(e: string) {
    //     setWsOpen(e === 'open')
    // }

    return (
        <>
            <header className={styles.appHeader}>
                <PageTabs
                    plundering={new PlunderSites(PlunderSocket.create())}
                />
            </header>
            <aside className={styles.foo}>
                <div>asdf</div>
            </aside>
        </>
    )
}

export default PlunderActive
