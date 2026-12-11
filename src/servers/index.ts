/**
 * 通用后端 API 请求。
 *
 * 设计目标：调用方只关心「后端 api」和「参数」，其余（baseURL、query 拼接、
 * body 序列化、超时、错误处理、JSON 解析）统一在这里处理。
 *
 * 用法：
 *   import { get, post, request } from '@/servers'
 *   get<MyType>('/user/list', { page: 1 })       // query 参数
 *   post<MyType>('/user/save', { name: 'Tom' })  // JSON body
 *   request<MyType>('/user', { method: 'PUT', body: {...} })
 *
 * baseURL 来源：构建环境变量 VITE_API_BASE_URL；未配置时按同源相对路径请求。
 * 也可在运行时用 setBaseURL 覆盖。
 */

/** query 参数支持的原子值。 */
type Primitive = string | number | boolean

/** query 参数：值时支持标量或标量数组（数组会展开成重复 key）。 */
export interface RequestParams {
  [key: string]: Primitive | Primitive[] | undefined | null
}

/** request 配置项：在原生 RequestInit 基础上换成更好用的 params / body / timeout。 */
export interface RequestOptions extends Omit<RequestInit, 'body' | 'headers' | 'signal'> {
  /** 拼到 url 上的 query 参数。 */
  params?: RequestParams
  /** 请求体：普通对象/数组会 JSON 序列化；FormData/Blob/字符串等原样发送。 */
  body?: unknown
  /** 请求头。 */
  headers?: Record<string, string>
  /** 超时毫秒，默认 15000；传 0 表示不超时。 */
  timeout?: number
  /** 外部中止信号。 */
  signal?: AbortSignal
}

/** 非 2xx 响应抛出的错误，携带状态码和解析后的响应体。 */
export class ApiError extends Error {
  readonly status: number
  readonly payload: unknown

  constructor(message: string, status: number, payload?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

// 后端服务基础地址，集中维护一处。
let baseURL: string = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ''

/** 运行时覆盖 baseURL（如按环境动态切换后端服务）。 */
export function setBaseURL(url: string): void {
  baseURL = url.replace(/\/$/, '')
}

function getBaseURL(): string {
  return baseURL.replace(/\/$/, '')
}

/** 拼接 baseURL 与 api，并把 params 序列化成 query。api 为完整 url 时跳过 baseURL。 */
function buildURL(api: string, params?: RequestParams): string {
  const full = /^https?:\/\//i.test(api) ? api : `${getBaseURL()}${api}`
  if (!params) return full

  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null) return
    if (Array.isArray(value)) value.forEach((item) => search.append(key, String(item)))
    else search.append(key, String(value))
  })
  const query = search.toString()
  if (!query) return full
  return `${full}${full.includes('?') ? '&' : '?'}${query}`
}

/** body 为普通对象/数组时按 JSON 发送，其余（FormData/Blob/字符串等）原样发送。 */
function serializeBody(body: unknown): { payload: BodyInit | undefined; isJson: boolean } {
  if (body === undefined || body === null) return { payload: undefined, isJson: false }
  if (
    typeof body === 'string' ||
    body instanceof FormData ||
    body instanceof URLSearchParams ||
    body instanceof Blob ||
    body instanceof ArrayBuffer
  ) {
    return { payload: body as BodyInit, isJson: false }
  }
  return { payload: JSON.stringify(body), isJson: true }
}

async function parseResponse(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return undefined
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

/**
 * 发起请求。只需传后端 api 与配置（params/body 等），返回解析后的响应体。
 * 非 2xx 抛 ApiError；超时（AbortController）同样以异常形式抛出。
 */
export async function request<T = unknown>(api: string, options: RequestOptions = {}): Promise<T> {
  const { params, body, headers = {}, timeout = 15000, signal, ...rest } = options
  const url = buildURL(api, params)
  const { payload, isJson } = serializeBody(body)

  const controller = new AbortController()
  const timer = timeout > 0 ? setTimeout(() => controller.abort(), timeout) : undefined
  if (signal) {
    if (signal.aborted) controller.abort()
    else signal.addEventListener('abort', () => controller.abort(), { once: true })
  }

  const finalHeaders: Record<string, string> = { Accept: 'application/json', ...headers }
  if (isJson && !Object.keys(finalHeaders).some((key) => key.toLowerCase() === 'content-type')) {
    finalHeaders['Content-Type'] = 'application/json;charset=UTF-8'
  }

  try {
    const response = await fetch(url, {
      ...rest,
      headers: finalHeaders,
      body: payload,
      signal: controller.signal,
    })
    const data = await parseResponse(response)
    if (!response.ok) {
      throw new ApiError(`请求失败：${response.status} ${response.statusText}`, response.status, data)
    }
    return data as T
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

/** GET：参数作为 query。 */
export function get<T = unknown>(
  api: string,
  params?: RequestParams,
  options?: Omit<RequestOptions, 'method' | 'params' | 'body'>,
): Promise<T> {
  return request<T>(api, { ...options, method: 'GET', params })
}

/** POST：参数作为 JSON body。 */
export function post<T = unknown>(
  api: string,
  body?: unknown,
  options?: Omit<RequestOptions, 'method' | 'body'>,
): Promise<T> {
  return request<T>(api, { ...options, method: 'POST', body })
}

/** PUT：参数作为 JSON body。 */
export function put<T = unknown>(
  api: string,
  body?: unknown,
  options?: Omit<RequestOptions, 'method' | 'body'>,
): Promise<T> {
  return request<T>(api, { ...options, method: 'PUT', body })
}

/** PATCH：参数作为 JSON body。 */
export function patch<T = unknown>(
  api: string,
  body?: unknown,
  options?: Omit<RequestOptions, 'method' | 'body'>,
): Promise<T> {
  return request<T>(api, { ...options, method: 'PATCH', body })
}

/** DELETE：参数作为 query。 */
export function del<T = unknown>(
  api: string,
  params?: RequestParams,
  options?: Omit<RequestOptions, 'method' | 'params' | 'body'>,
): Promise<T> {
  return request<T>(api, { ...options, method: 'DELETE', params })
}

export default request
