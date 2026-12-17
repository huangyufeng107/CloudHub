/* Same-origin HTTP boundary. No browser business database or fixture fallback. */
export class ApiError extends Error {
  constructor(status, payload) {
    super(payload?.error?.message || `请求未完成（${status}）`);
    this.status = status;
    this.code = payload?.error?.code || 'HTTP_ERROR';
    this.details = payload?.error?.details;
  }
}
export async function request(path, options = {}) {
  const response = await fetch('/api' + path, {
    credentials: 'same-origin', cache: 'no-store', ...options,
    headers: { Accept: 'application/json', ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
    ...(options.body ? { body: JSON.stringify(options.body) } : {})
  });
  let payload;
  try { payload = await response.json(); }
  catch { throw new ApiError(response.status, { error: { message: '服务返回了无法识别的内容，请检查本地服务是否启动。' } }); }
  if (!response.ok) throw new ApiError(response.status, payload);
  return payload;
}
export const get = path => request(path);
export const post = (path, body = {}) => request(path, { method: 'POST', body });
export const put = (path, body) => request(path, { method: 'PUT', body });
export const remove = (path, body) => request(path, { method: 'DELETE', body });
export function queryString(values) {
  return new URLSearchParams(Object.entries(values).filter(([, value]) => value !== '' && value !== undefined && value !== null)).toString();
}
