// 사용자에게 보여 줄 수 있는 오류. message는 그대로 응답 본문 { error } 에 들어간다.
export class HttpError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}
