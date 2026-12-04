/** The worked example has its own URL and never writes into the visitor's own run. */
export function isWorkedExample(search = window.location.search) {
  return new URLSearchParams(search).get('example') === 'worked';
}

export function workedExampleUrl(open: boolean) {
  const url = new URL(window.location.href);
  if (open) url.searchParams.set('example', 'worked');
  else url.searchParams.delete('example');
  url.hash = open ? '/record' : '/';
  return url.href;
}
