/**
 * 通用后端 API 请求（基于 axios 二次封装）。
 *
 * 设计目标：调用方只关心「后端 api」和「参数」，其余（baseURL、params 序列化、
 * body 序列化、超时、取消、错误处理、响应解析）统一由 axios 实例 + 拦截器处理。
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

import axios, { type AxiosError, type AxiosRequestConfig } from 'axios'

/** query 参数支持的原子值。 */
type Primitive = string | number | boolean

/** query 参数：值时支持标量或标量数组（数组会展开成重复 key）。 */
export interface RequestParams {
  [key: string]: Primitive | Primitive[] | undefined | null
}

/** request 配置项：在 axios 配置基础上换成更好用的 params / body / timeout。 */
export interface RequestOptions extends Omit<AxiosRequestConfig, 'params' | 'data' | 'url'> {
  /** 拼到 url 上的 query 参数。 */
  params?: RequestParams
  /** 请求体：axios 自动按类型序列化（对象→JSON，FormData/Blob 原样发送）。 */
  body?: unknown
  /** 超时毫秒，默认 15000；传 0 表示不超时。 */
  timeout?: number
}

/** 非 2xx 响应或网络异常抛出的错误，携带状态码和原始响应体。 */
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

/** 统一的 axios 实例：baseURL / 超时 / params 序列化 / 响应拦截都在这里。 */
const http = axios.create({
  baseURL: (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '',
  timeout: 15000,
  paramsSerializer: {
    serialize(params: Record<string, unknown>): string {
      const search = new URLSearchParams()
      Object.entries(params ?? {}).forEach(([key, value]) => {
        if (value === undefined || value === null) return
        if (Array.isArray(value)) value.forEach((item) => search.append(key, String(item)))
        else search.append(key, String(value))
      })
      return search.toString()
    },
  },
})

// 响应拦截：成功时直接返回数据体（调用方拿到的是 T，而非 AxiosResponse）。
// 失败时统一转成 ApiError，避免每个调用方重复处理 axios 错误结构。
http.interceptors.response.use(
  (response) => response.data,
  (error: AxiosError) => {
    if (axios.isCancel(error)) {
      return Promise.reject(new ApiError('请求已取消', 0))
    }
    const status = error.response?.status ?? 0
    const payload = error.response?.data
    const message = error.response
      ? `请求失败：${status} ${error.response.statusText ?? ''}`.trim()
      : error.message || '网络异常'
    return Promise.reject(new ApiError(message, status, payload))
  },
)

/** 运行时覆盖 baseURL（如按环境动态切换后端服务）。 */
export function setBaseURL(url: string): void {
  http.defaults.baseURL = url.replace(/\/$/, '')
}

/**
 * 发起请求。只需传后端 api 与配置，返回解析后的数据体。
 * 非 2xx / 网络异常抛 ApiError；支持 signal 取消。
 */
export async function request<T = unknown>(api: string, options: RequestOptions = {}): Promise<T> {
  const { params, body, ...rest } = options
  const config: AxiosRequestConfig = {
    ...rest,
    url: api,
    method: rest.method ?? 'GET',
    params,
    data: body,
  }
  // 响应拦截器已把 response 解包成数据体，运行时返回的就是 T。
  // axios 1.x 的 request<T,R> 返回被包成条件类型 AxiosResponseResult，无法在泛型层面推导为 T，故断言收窄。
  return http.request<T, T>(config) as Promise<T>
}

/** GET：参数作为 query。 */
export function get<T = unknown>(
  api: string,
  params?: RequestParams,
  options?: Omit<RequestOptions, 'method' | 'params' | 'body'>,
): Promise<T> {
  return request<T>(api, { ...options, method: 'GET', params })
}

/** POST：参数作为 body。 */
export function post<T = unknown>(
  api: string,
  body?: unknown,
  options?: Omit<RequestOptions, 'method' | 'body'>,
): Promise<T> {
  return request<T>(api, { ...options, method: 'POST', body })
}

/** PUT：参数作为 body。 */
export function put<T = unknown>(
  api: string,
  body?: unknown,
  options?: Omit<RequestOptions, 'method' | 'body'>,
): Promise<T> {
  return request<T>(api, { ...options, method: 'PUT', body })
}

/** PATCH：参数作为 body。 */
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
