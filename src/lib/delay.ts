// Returns a copy of the value after a short pause, so mock data behaves like a real request.
export function withDelay<T>(value: T, ms = 300): Promise<T> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(value)), ms)
  })
}
