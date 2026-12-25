import type { FC } from 'react'
import type { OpenPage } from './PlunderSites.ts'

export type CaptureScreenshotsProps = {
    page: OpenPage | null
}

export const CaptureScreenshots: FC<CaptureScreenshotsProps> = ({ page }) => {
    return <p>{page?.path}</p>
}
