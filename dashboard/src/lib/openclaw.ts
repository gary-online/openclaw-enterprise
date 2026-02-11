export interface HealthStatus {
  status: "ok" | "error";
  uptime?: number;
  version?: string;
}

export interface AgentResponse {
  message: string;
  sessionId?: string;
}

export interface Session {
  id: string;
  createdAt: string;
  channel: string;
}

export class OpenClawClient {
  private baseUrl: string;
  private token: string;

  constructor(baseUrl?: string, token?: string) {
    this.baseUrl =
      baseUrl || process.env.OPENCLAW_GATEWAY_URL || "http://localhost:18789";
    this.token = token || process.env.OPENCLAW_GATEWAY_TOKEN || "";
  }

  private async request<T>(path: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options?.headers,
      },
    });

    if (!res.ok) {
      throw new Error(`OpenClaw API error: ${res.status} ${res.statusText}`);
    }

    return res.json();
  }

  async getHealth(): Promise<HealthStatus> {
    return this.request<HealthStatus>("/health");
  }

  async sendMessage(message: string): Promise<AgentResponse> {
    return this.request<AgentResponse>("/agent", {
      method: "POST",
      body: JSON.stringify({ message }),
    });
  }

  async getSessions(): Promise<Session[]> {
    return this.request<Session[]>("/sessions");
  }
}

// Singleton for server-side usage
let client: OpenClawClient | null = null;

export function getOpenClawClient(): OpenClawClient {
  if (!client) {
    client = new OpenClawClient();
  }
  return client;
}
