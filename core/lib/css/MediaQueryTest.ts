// map of media query test leaf node media query id to media query test
export type MapOfMediaQueryTests = Record<string, MediaQueryTest>

export type MediaQueryTest = {
    // root scenario's id (a css media query that is not nested within another)
    rootMediaQueryId: string
    leafMediaQueryId: string
    scenario: MediaQueryTestScenario
}

export type MediaQueryTestScenario = {
    parameters: Array<MediaQueryTestParameter>
}

export type MediaQueryTestViewportDimension = 'height' | 'width'

export type MediaQueryTestParameter = {
    mediaQueryId: string
} &
    // | {
    //       kind: 'line-breakpoint'
    //       property: MediaQueryTestViewportDimension
    //       pxOn: number
    //       pxOutLow: number
    //       pxOutHigh: number
    //   }
    (
        | {
              kind: 'bound-range'
              property: MediaQueryTestViewportDimension
              pxIn: number
              pxOut: number
          }
        | {
              kind: 'within-range'
              property: MediaQueryTestViewportDimension
              pxInLow: number
              pxInHigh: number
              pxOutLow: number
              pxOutHigh: number
          }
        | {
              kind: 'theme'
              theme: 'light' | 'dark'
          }
        | {
              kind: 'media'
              media: 'print'
          }
    )
