import type { KyInstance } from "ky";
import type { Comment } from "@/lib/types/api";
import { unwrap } from "./client";

export async function getComments(
  api: KyInstance,
  articleId: string,
): Promise<Comment[]> {
  return unwrap<Comment[]>(api.get(`articles/${articleId}/comments`));
}

export async function addComment(
  api: KyInstance,
  articleId: string,
  input: { body: string; parentId?: string | null },
): Promise<Comment> {
  return unwrap<Comment>(
    api.post(`articles/${articleId}/comments`, { json: input }),
  );
}

export async function deleteComment(
  api: KyInstance,
  articleId: string,
  commentId: string,
): Promise<void> {
  await api.delete(`articles/${articleId}/comments/${commentId}`).json();
}
