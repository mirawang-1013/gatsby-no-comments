let options: Options = {}

type RenamedLangCode = {
  langCode: string
  as: string
}

type Options = {
  
  [key: string]: any
} & {
  languageConfig?: {
    enabledLanguages?: Array<string | RenamedLangCode>
    renamedEnabledLanguages?: Array<RenamedLangCode>
    filterByLanguages?: boolean
    defaultLanguage?: string
    translatableEntities?: Array<string>
    nonTranslatableEntities?: Array<string>
  }
}

const mutateOptions = (options: Options) => {
  if (options?.languageConfig?.enabledLanguages?.length) {
    
    options.languageConfig.enabledLanguages.forEach(lang => {
      if (typeof lang === `object`) {
        
        options!.languageConfig!.enabledLanguages!.push(lang.as)
        
        options!.languageConfig!.renamedEnabledLanguages ||= []
        options!.languageConfig!.renamedEnabledLanguages.push(lang)
      }
    })

    
    options.languageConfig.enabledLanguages =
      options.languageConfig.enabledLanguages.filter(
        lang => typeof lang === `string`
      )
  }

  return options
}

export const setOptions = (newOptions: Options) => {
  options = mutateOptions(newOptions)
}

export const getOptions = () => options
