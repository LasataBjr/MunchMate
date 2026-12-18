export function customerReturnPath(state: unknown) {
  const from = (state as { from?: { pathname?: string; search?: string; hash?: string } } | null)?.from
  const pathname = from?.pathname

  if (typeof pathname !== 'string' || !(
    pathname === '/contact' || pathname === '/enquiries/new' ||
    pathname === '/customer' || pathname.startsWith('/customer/')
  )) return '/customer'

  return {
    pathname,
    search: typeof from?.search === 'string' && from.search.startsWith('?') ? from.search : '',
    hash: typeof from?.hash === 'string' && from.hash.startsWith('#') ? from.hash : '',
  }
}
