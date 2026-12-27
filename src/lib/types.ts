export type Role = "OWNER" | "ADMIN" | "EDITOR" | "VIEWER";
export type Mode = "RAG_ONLY" | "AGENTIC_RAG";

export type User = { id: string; name: string; email: string };
export type Workspace = { id: string; name: string; domains: string[]; serviceMode: Mode; role: Role };
export type Member = { userId: string; name?: string; email?: string; role: Role };
export type Assistant = { id: string; name: string; mode: Mode; status: "ACTIVE" | "DISABLED"; knowledgeBaseId: string };

export type SourceType = "raw_text" | "file" | "website_url" | "website_crawl" | "sitemap";
export type SourceStatus = "PENDING_UPLOAD" | "QUEUED" | "PROCESSING" | "READY" | "FAILED" | "DELETING";
export type Source = {
  id: string;
  type: SourceType;
  name: string;
  url?: string;
  filename?: string;
  status: SourceStatus;
  error?: string;
  createdAt: string;
  upload?: { url: string; method: string; headers: Record<string, string> };
};

export type QuestionStatus = "OPEN" | "RESOLVED" | "DISMISSED";
export type Question = {
  id: string;
  question: string;
  occurrences: number;
  status: QuestionStatus;
  lastSeenAt: string;
};

export type Citation = {
  index: number;
  title?: string | null;
  snippet: string;
  sourceUrl?: string | null;
  pageNumber?: number | null;
};
export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  status?: "answered" | "insufficient_evidence";
  citations?: Citation[];
};
export type Conversation = { id: string; title: string; userId: string; updatedAt: string };
export type Page<T> = { items: T[]; pagination?: { page: number; totalPages: number; total: number } };
