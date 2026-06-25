export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly traceId?: string,
  ) {
    super(message)
    this.name = 'AppError'
  }
}
