let promise:
  Promise<ReturnType<typeof import('./setup').setupMonaco>> | undefined

// Monaco is large, so it is only reachable through this dynamic import to keep
// it out of the initial page load.
export function loadMonaco() {
  return (promise ||= import('./setup').then(({ setupMonaco }) =>
    setupMonaco(),
  ))
}
