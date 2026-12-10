const svg = (paths: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`

export const icons = {
  alignLeft: svg('<path d="M15 12H3"/><path d="M17 18H3"/><path d="M21 6H3"/>'),
  alignCenter: svg('<path d="M17 12H7"/><path d="M19 18H5"/><path d="M21 6H3"/>'),
  alignRight: svg('<path d="M21 12H9"/><path d="M21 18H7"/><path d="M21 6H3"/>'),
  reset: svg('<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>')
}
