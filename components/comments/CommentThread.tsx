"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { browserApi } from "@/lib/api/client";
import { getComments, addComment } from "@/lib/api/comments";
import { formatRelative } from "@/lib/utils/format";
import type { Comment } from "@/lib/types/api";
import { cn } from "@/lib/utils/cn";

export function CommentThread({
  articleId,
  canComment,
}: {
  articleId: string;
  canComment: boolean;
}) {
  const qc = useQueryClient();

  const { data: comments = [], isLoading } = useQuery({
    queryKey: ["comments", articleId],
    queryFn: () => getComments(browserApi(), articleId),
  });

  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);

  const mut = useMutation({
    mutationFn: (input: { body: string; parentId?: string | null }) =>
      addComment(browserApi(), articleId, input),
    onSuccess: () => {
      setBody("");
      setReplyTo(null);
      qc.invalidateQueries({ queryKey: ["comments", articleId] });
    },
  });

  const tree = buildTree(comments);

  return (
    <section aria-label="Comments" className="space-y-6">
      <h2 className="headline text-xl font-bold text-[#1a1c1c] dark:text-white transition-colors">Comments</h2>

      {canComment ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (body.trim()) mut.mutate({ body: body.trim(), parentId: replyTo });
          }}
          className="space-y-2"
        >
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your comment..."
            className="w-full rounded-lg border border-slate-200 dark:border-[#333333] bg-white dark:bg-[#1C1C1C] p-3 text-sm text-[#1a1c1c] dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:border-brand-500 focus:outline-none transition-colors"
            rows={3}
          />
          <div className="flex justify-end gap-2">
            {replyTo && (
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
              >
                Cancel reply
              </button>
            )}
            <button
              type="submit"
              disabled={!body.trim() || mut.isPending}
              className="rounded-full bg-brand-500 px-4 py-1.5 text-sm font-medium text-white disabled:opacity-50 transition-opacity"
            >
              Post comment
            </button>
          </div>
        </form>
      ) : (
        <p className="rounded-lg border border-slate-200 dark:border-[#333333] bg-slate-50 dark:bg-[#1C1C1C] p-3 text-sm text-slate-500 dark:text-slate-400 transition-colors">
          Log in to comment.
        </p>
      )}

      {isLoading ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 transition-colors">…</p>
      ) : tree.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400 transition-colors">No comments yet.</p>
      ) : (
        <ul className="space-y-4">
          {tree.map((c) => (
            <CommentNode
              key={c.id}
              comment={c}
              onReply={(id) => setReplyTo(id)}
              activeReply={replyTo}
              canComment={canComment}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function buildTree(flat: Comment[]): Comment[] {
  const byId = new Map<string, Comment>();
  flat.forEach((c) => byId.set(c.id, { ...c, replies: [] }));
  const roots: Comment[] = [];
  byId.forEach((c) => {
    if (c.parentId && byId.has(c.parentId)) {
      byId.get(c.parentId)!.replies!.push(c);
    } else {
      roots.push(c);
    }
  });
  return roots;
}

function CommentNode({
  comment,
  onReply,
  activeReply,
  canComment,
}: {
  comment: Comment;
  onReply: (id: string) => void;
  activeReply: string | null;
  canComment: boolean;
}) {
  return (
    <li className={cn("rounded-lg border border-slate-100 dark:border-[#333333] bg-white dark:bg-[#1C1C1C] p-3 transition-colors", comment.depth > 0 && "ml-6")}>
      <header className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 transition-colors">
        <span className="font-medium text-slate-700 dark:text-slate-300 transition-colors">
          {comment.author?.name ?? "User"}
        </span>
        <span>{formatRelative(comment.createdAt)}</span>
      </header>
      <p className="mt-1 whitespace-pre-wrap text-sm text-slate-800 dark:text-slate-200 transition-colors">
        {comment.body}
      </p>
      {canComment && comment.depth < 2 && (
        <button
          onClick={() => onReply(comment.id)}
          className={cn(
            "mt-2 text-xs transition-colors",
            activeReply === comment.id ? "text-brand-600" : "text-slate-500 dark:text-slate-400 hover:text-brand-600 dark:hover:text-brand-500",
          )}
        >
          Reply
        </button>
      )}
      {comment.replies && comment.replies.length > 0 && (
        <ul className="mt-3 space-y-3">
          {comment.replies.map((r) => (
            <CommentNode
              key={r.id}
              comment={r}
              onReply={onReply}
              activeReply={activeReply}
              canComment={canComment}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
