// Mirroring types of MediaQuery from lightningcss to export from plunder-core
// without requiring dependency on lightningcss

export type MediaQueryRule = {
    condition?: MediaQueryCondition | null
    mediaType: string
    qualifier?: 'only' | 'not' | null
}

export type MediaQueryCondition =
    | {
          type: 'feature'
          value: MediaQueryFeature
      }
    | {
          type: 'not'
          value: MediaQueryCondition
      }
    | {
          conditions: Array<MediaQueryCondition>
          operator: 'and'
          type: 'operation'
      }
    | {
          conditions: Array<MediaQueryCondition>
          operator: 'or'
          type: 'operation'
      }
    | {
          type: 'unknown'
          value: Array<MediaQueryFeatureTokenOrValue>
      }

export type MediaQueryFeature =
    | {
          type: 'plain'
          name: string
          value: MediaQueryFeatureValue
      }
    | {
          type: 'boolean'
          name: string
      }
    | {
          type: 'range'
          name: string
          operator: MediaQueryFeatureComparison
          value: MediaQueryFeatureValue
      }
    | {
          type: 'interval'
          name: string
          start: MediaQueryFeatureValue
          startOperator: MediaQueryFeatureComparison
          end: MediaQueryFeatureValue
          endOperator: MediaQueryFeatureComparison
      }

export type MediaQueryFeatureComparison =
    | 'equal'
    | 'greater-than'
    | 'greater-than-equal'
    | 'less-than'
    | 'less-than-equal'

export type MediaQueryFeatureValue =
    | {
          type: 'length'
          value: MediaQueryFeatureLength
      }
    | {
          type: 'number'
          value: number
      }
    | {
          type: 'integer'
          value: number
      }
    | {
          type: 'boolean'
          value: boolean
      }
    | {
          type: 'resolution'
          value: MediaQueryFeatureResolution
      }
    | {
          type: 'ratio'
          value: MediaQueryFeatureRatio
      }
    | {
          type: 'ident'
          value: string
      }
    | {
          type: 'env'
          value: MediaQueryFeatureEnvironmentVariable
      }

export type MediaQueryFeatureLength =
    | {
          type: 'value'
          value: MediaQueryFeatureLengthValue
      }
    | {
          type: 'calc'
          value: MediaQueryFeatureLengthCalc
      }

export type MediaQueryFeatureLengthValue = {
    unit: MediaQueryFeatureLengthUnit
    value: number
}

export type MediaQueryFeatureLengthUnit =
    | 'px'
    | 'in'
    | 'cm'
    | 'mm'
    | 'q'
    | 'pt'
    | 'pc'
    | 'em'
    | 'rem'
    | 'ex'
    | 'rex'
    | 'ch'
    | 'rch'
    | 'cap'
    | 'rcap'
    | 'ic'
    | 'ric'
    | 'lh'
    | 'rlh'
    | 'vw'
    | 'lvw'
    | 'svw'
    | 'dvw'
    | 'cqw'
    | 'vh'
    | 'lvh'
    | 'svh'
    | 'dvh'
    | 'cqh'
    | 'vi'
    | 'svi'
    | 'lvi'
    | 'dvi'
    | 'cqi'
    | 'vb'
    | 'svb'
    | 'lvb'
    | 'dvb'
    | 'cqb'
    | 'vmin'
    | 'svmin'
    | 'lvmin'
    | 'dvmin'
    | 'cqmin'
    | 'vmax'
    | 'svmax'
    | 'lvmax'
    | 'dvmax'
    | 'cqmax'

export type MediaQueryFeatureLengthCalc =
    | {
          type: 'value'
          value: MediaQueryFeatureLength
      }
    | {
          type: 'number'
          value: number
      }
    | {
          type: 'sum'
          value: [MediaQueryFeatureLengthCalc, MediaQueryFeatureLengthCalc]
      }
    | {
          type: 'product'
          value: [number, MediaQueryFeatureLengthCalc]
      }
    | {
          type: 'function'
          value: MediaQueryFeatureLengthMathFunction
      }

export type MediaQueryFeatureLengthMathFunction =
    | {
          type: 'calc'
          value: MediaQueryFeatureLengthCalc
      }
    | {
          type: 'abs'
          value: MediaQueryFeatureLengthCalc
      }
    | {
          type: 'sign'
          value: MediaQueryFeatureLengthCalc
      }
    | {
          type: 'min'
          value: Array<MediaQueryFeatureLengthCalc>
      }
    | {
          type: 'max'
          value: Array<MediaQueryFeatureLengthCalc>
      }
    | {
          type: 'hypot'
          value: Array<MediaQueryFeatureLengthCalc>
      }
    | {
          type: 'clamp'
          value: [
              MediaQueryFeatureLengthCalc,
              MediaQueryFeatureLengthCalc,
              MediaQueryFeatureLengthCalc,
          ]
      }
    | {
          type: 'round'
          value: [
              MediaQueryFeatureRoundingStrategy,
              MediaQueryFeatureLengthCalc,
              MediaQueryFeatureLengthCalc,
          ]
      }
    | {
          type: 'mod'
          value: [MediaQueryFeatureLengthCalc, MediaQueryFeatureLengthCalc]
      }

export type MediaQueryFeatureRoundingStrategy =
    'nearest' | 'up' | 'down' | 'to-zero'

export type MediaQueryFeatureResolution =
    | {
          type: 'dpi'
          value: number
      }
    | {
          type: 'dpcm'
          value: number
      }
    | {
          type: 'dppx'
          value: number
      }

export type MediaQueryFeatureRatio = [number, number]

export type MediaQueryFeatureEnvironmentVariable = {
    fallback?: Array<MediaQueryFeatureTokenOrValue> | null
    indices?: Array<number>
    name: MediaQueryFeatureEnvironmentVariableName
}

export type MediaQueryFeatureEnvironmentVariableName =
    | {
          type: 'ua'
          value: string
      }
    | {
          type: 'custom'
          from?: MediaQueryFeatureSpecifier | null
          ident: string
      }
    | {
          type: 'unknown'
          value: string
      }

export type MediaQueryFeatureSpecifier =
    | {
          type: 'global'
      }
    | {
          type: 'file'
          value: string
      }
    | {
          type: 'source-index'
          value: number
      }

export type MediaQueryFeatureTokenOrValue =
    | {
          type: 'token'
          value: any // Token > MediaQueryFeatureToken
      }
    | {
          type: 'color'
          value: MediaQueryFeatureCssColor
      }
    | {
          type: 'unresolved-color'
          value: MediaQueryFeatureUnresolvedColor
      }
    | {
          type: 'url'
          value: MediaQueryFeatureUrl
      }
    | {
          type: 'var'
          value: MediaQueryFeatureVariable
      }
    | {
          type: 'env'
          value: MediaQueryFeatureEnvironmentVariable
      }
    | {
          type: 'function'
          value: MediaQueryFeatureFunction
      }
    | {
          type: 'length'
          value: MediaQueryFeatureLength
      }
    | {
          type: 'angle'
          value: MediaQueryFeatureAngle
      }
    | {
          type: 'time'
          value: MediaQueryFeatureTime
      }
    | {
          type: 'resolution'
          value: MediaQueryFeatureResolution
      }
    | {
          type: 'dashed-indent'
          value: string
      }
    | {
          type: 'animation-name'
          value: MediaQueryFeatureAnimationName
      }

export type MediaQueryFeatureCssColor =
    | string
    | {
          type: 'currentcolor'
      }
    | {
          type: 'rgb'
          alpha: number
          r: number
          g: number
          b: number
      }
    | {
          type: 'lab'
          alpha: number
          l: number
          a: number
          b: number
      }
    | {
          type: 'lch'
          alpha: number
          l: number
          c: number
          h: number
      }
    | {
          type: 'oklab'
          alpha: number
          l: number
          a: number
          b: number
      }
    | {
          type: 'oklch'
          alpha: number
          l: number
          c: number
          h: number
      }
    | {
          type: 'hsl'
          alpha: number
          h: number
          s: number
          l: number
      }
    | {
          type: 'hwb'
          alpha: number
          h: number
          w: number
          b: number
      }
    | {
          type: 'srgb'
          alpha: number
          r: number
          g: number
          b: number
      }
    | {
          type: 'srgb-linear'
          alpha: number
          r: number
          g: number
          b: number
      }
    | {
          type: 'display-p3'
          alpha: number
          r: number
          g: number
          b: number
      }
    | {
          type: 'a98-rgb'
          alpha: number
          r: number
          g: number
          b: number
      }
    | {
          type: 'prophoto-rgb'
          alpha: number
          r: number
          g: number
          b: number
      }
    | {
          type: 'rec2020'
          alpha: number
          r: number
          g: number
          b: number
      }
    | {
          type: 'xyz-d50'
          alpha: number
          x: number
          y: number
          z: number
      }
    | {
          type: 'xyz-d65'
          alpha: number
          x: number
          y: number
          z: number
      }
    | {
          type: 'light-dark'
          light: MediaQueryFeatureCssColor
          dark: MediaQueryFeatureCssColor
      }

export type MediaQueryFeatureUnresolvedColor =
    | {
          type: 'rgb'
          alpha: Array<MediaQueryFeatureTokenOrValue>
          r: number
          g: number
          b: number
      }
    | {
          type: 'hsl'
          alpha: Array<MediaQueryFeatureTokenOrValue>
          h: number
          s: number
          l: number
      }
    | {
          type: 'light-dark'
          light: Array<MediaQueryFeatureTokenOrValue>
          dark: Array<MediaQueryFeatureTokenOrValue>
      }

export type MediaQueryFeatureUrl = {
    loc: {
        column: number
        line: number
    }
    url: string
}

export type MediaQueryFeatureVariable = {
    fallback?: Array<MediaQueryFeatureTokenOrValue> | null
    name: {
        from?: MediaQueryFeatureSpecifier | null
        ident: string
    }
}

export type MediaQueryFeatureFunction = {
    arguments: Array<MediaQueryFeatureTokenOrValue>
    name: string
}

export type MediaQueryFeatureAngle =
    | {
          type: 'deg'
          value: number
      }
    | {
          type: 'rad'
          value: number
      }
    | {
          type: 'grad'
          value: number
      }
    | {
          type: 'turn'
          value: number
      }

export type MediaQueryFeatureTime =
    | {
          type: 'seconds'
          value: number
      }
    | {
          type: 'milliseconds'
          value: number
      }

export type MediaQueryFeatureAnimationName =
    | {
          type: 'none'
      }
    | {
          type: 'ident'
          value: string
      }
    | {
          type: 'string'
          value: string
      }
