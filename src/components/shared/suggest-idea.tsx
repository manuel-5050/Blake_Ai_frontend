import { type FormEvent } from 'react'
import { Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useDraft } from '@/hooks/draft'
import { useSuggestIdea } from '@/hooks/idea-own'

const MAX_CHARACTERS = 500

export function SuggestIdea({ projectId }: { projectId: number }) {
  const suggest = useSuggestIdea()
  const [text, setText, clearText] = useDraft('draft:suggest-idea')
  const trimmed = text.trim()
  const tooLong = text.length > MAX_CHARACTERS

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!trimmed || tooLong) return
    suggest.mutate({ projectId, text: trimmed }, { onSuccess: clearText })
  }

  return (
    <form onSubmit={submit} className="space-y-2 rounded-lg border border-border bg-card p-4">
      <div>
        <h2 className="text-sm font-medium">Suggest your own idea</h2>
        <p className="text-xs text-muted-foreground">
          Write a rough idea in your own words. The AI keeps your topic, tightens the wording into a clear title and
          angle, and adds it to Suggested. It uses one small AI call.
        </p>
      </div>
      <textarea
        aria-label="Your video idea"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="For example: why we forget names right after hearing them"
        className="min-h-20 w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={'text-xs ' + (tooLong ? 'text-destructive' : 'text-muted-foreground')}>
          {text.length} / {MAX_CHARACTERS}
        </span>
        <Button type="submit" loading={suggest.isPending} disabled={!trimmed || tooLong}>
          <Sparkles />
          Refine and add
        </Button>
      </div>
    </form>
  )
}