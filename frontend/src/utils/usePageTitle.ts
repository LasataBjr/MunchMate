import { useEffect } from 'react'

const APP_NAME = 'GRAB 24 VENDINGS'

export function usePageTitle(pageTitle: string) {
  useEffect(() => {
    document.title = `${pageTitle} | ${APP_NAME}`
  }, [pageTitle])
}