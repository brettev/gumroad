import { getToken, getApiUrl } from "./config.js";
import { GumroadAPIError, AuthenticationError } from "./utils/errors.js";

export interface APIResponse {
  success: boolean;
  message?: string;
}

export interface PaginatedResponse extends APIResponse {
  next_page_url?: string;
  next_page_key?: string;
  [key: string]: unknown;
}

export class GumroadClient {
  private token: string;
  private baseUrl: string;

  constructor(token?: string, baseUrl?: string) {
    try {
      this.token = token || getToken();
      this.baseUrl = baseUrl || getApiUrl();
    } catch {
      throw new AuthenticationError();
    }
  }

  private async request<T extends { success: boolean }>(
    method: string,
    path: string,
    params?: Record<string, string | undefined>,
  ): Promise<T> {
    const url = new URL(path, this.baseUrl.replace(/\/v2\/?$/, "") + "/v2/");

    const filteredParams: Record<string, string> = {};
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        if (v !== undefined && v !== "") filteredParams[k] = v;
      }
    }

    const options: RequestInit = {
      method,
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    };

    if (method === "GET") {
      filteredParams["access_token"] = this.token;
      url.search = new URLSearchParams(filteredParams).toString();
    } else {
      filteredParams["access_token"] = this.token;
      options.body = new URLSearchParams(filteredParams).toString();
    }

    const response = await fetch(url.toString(), options);
    const data = (await response.json()) as T;

    if (!response.ok || !data.success) {
      const msg = (data as Record<string, unknown>).message;
      throw new GumroadAPIError(
        response.status,
        (typeof msg === "string" ? msg : null) || `Request failed with status ${response.status}`,
      );
    }

    return data;
  }

  async get<T extends { success: boolean }>(
    path: string,
    params?: Record<string, string | undefined>,
  ): Promise<T> {
    return this.request<T>("GET", path, params);
  }

  async post<T extends { success: boolean }>(
    path: string,
    params?: Record<string, string | undefined>,
  ): Promise<T> {
    return this.request<T>("POST", path, params);
  }

  async put<T extends { success: boolean }>(
    path: string,
    params?: Record<string, string | undefined>,
  ): Promise<T> {
    return this.request<T>("PUT", path, params);
  }

  async delete<T extends { success: boolean }>(
    path: string,
    params?: Record<string, string | undefined>,
  ): Promise<T> {
    return this.request<T>("DELETE", path, params);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async getAny(path: string, params?: Record<string, string | undefined>): Promise<any> {
    return this.get(path, params);
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async postAny(path: string, params?: Record<string, string | undefined>): Promise<any> {
    return this.post(path, params);
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async putAny(path: string, params?: Record<string, string | undefined>): Promise<any> {
    return this.put(path, params);
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async deleteAny(path: string, params?: Record<string, string | undefined>): Promise<any> {
    return this.delete(path, params);
  }

  async *paginate<T extends PaginatedResponse>(
    path: string,
    params?: Record<string, string | undefined>,
  ): AsyncGenerator<T> {
    let pageKey: string | undefined;
    do {
      const reqParams = { ...params };
      if (pageKey) reqParams["page_key"] = pageKey;
      const data = await this.get<T>(path, reqParams);
      yield data;
      pageKey = data.next_page_key as string | undefined;
    } while (pageKey);
  }
}

export function createClient(token?: string, baseUrl?: string): GumroadClient {
  return new GumroadClient(token, baseUrl);
}
