'use client';

import { memo } from 'react';
import { Loader2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MentionTextarea } from '@/components/video-page/mention-textarea';
import type { VideoAsset } from '@/components/video-page/types';

interface CommentComposerProps {
  commentText: string;
  setCommentText: (value: string) => void;
  handleAddComment: () => void;
  isSubmittingComment: boolean;
  assets: VideoAsset[];
}

export const CommentComposer = memo(function CommentComposer({
  commentText,
  setCommentText,
  handleAddComment,
  isSubmittingComment,
  assets,
}: CommentComposerProps) {
  return (
    <div className="shrink-0 border-t bg-background p-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
        <MentionTextarea
          placeholder="輸入留言，記得寫明影片秒數與修改建議…"
          value={commentText}
          onChange={setCommentText}
          assets={assets}
          rows={3}
          className="min-h-20 w-full resize-y"
          onKeyDown={(event) => {
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) handleAddComment();
          }}
        />
        <Button
          size="icon"
          onClick={handleAddComment}
          disabled={!commentText.trim() || isSubmittingComment}
          aria-label="送出留言"
          title="送出留言"
        >
          {isSubmittingComment ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">按 Cmd／Ctrl + Enter 送出</p>
    </div>
  );
});
