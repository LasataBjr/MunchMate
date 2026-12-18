import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import logo from '../assets/images/logo.jpg'
import {
  publicPages, publicSiteOrigin, resolvePublicUrl, seoHead, siteName, type SeoPage,
} from '../config/seo'

const origin = publicSiteOrigin(import.meta.env.VITE_SITE_URL)

export function usePageTitle(pageTitle: string, detail?: SeoPage | null) {
  const { pathname } = useLocation()
  const path = pathname.replace(/\/+$/, '') || '/'
  const publicPage = detail ?? publicPages.find((page) => page.path === path)
  const loadingOrUnavailableMachine = detail === undefined && /^\/machines\/[^/]+$/.test(path)

  useEffect(() => {
    const canonical = document.querySelector<HTMLLinkElement>('link[data-grab24-seo][rel="canonical"]')
    if (loadingOrUnavailableMachine && canonical && new URL(canonical.href).pathname === path) return

    document.title = `${publicPage?.title ?? pageTitle} | ${siteName}`
    const page = publicPage && !publicPage.image
      ? { ...publicPage, image: resolvePublicUrl(logo, origin), imageAlt: `${siteName} logo` }
      : publicPage
    const metadata = document.createElement('template')
    metadata.innerHTML = seoHead(page, origin, !loadingOrUnavailableMachine)
    document.head.querySelectorAll('[data-grab24-seo]').forEach((element) => element.remove())
    document.head.append(metadata.content)
  }, [loadingOrUnavailableMachine, pageTitle, path, publicPage])
}
