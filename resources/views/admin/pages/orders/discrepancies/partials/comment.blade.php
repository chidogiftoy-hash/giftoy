@php
    $canDelete = $comment->user_id === currentUser()->id || currentUser()->hasRole('ადმინისტრატორი');
@endphp
<div class="issue-comment" data-comment-id="{{ $comment->id }}">
    <div class="issue-comment-head">
        <span class="issue-comment-avatar">
            {{ mb_substr($comment->user->full_name ?? '?', 0, 1) }}
        </span>
        <div class="flex-grow-1" style="min-width:0">
            <strong>{{ $comment->user->full_name ?? 'უცნობი' }}</strong>
            <div class="issue-muted">{{ $comment->created_at?->format('d.m.Y H:i') }}</div>
        </div>
        @if($canDelete)
{{--            <button type="button" class="issue-comment-delete"--}}
{{--                    data-url="#"--}}
{{--                    aria-label="კომენტარის წაშლა" title="წაშლა">--}}
{{--                <i class="bi bi-trash3"></i>--}}
{{--            </button>--}}
        @endif
    </div>
    <div class="issue-comment-body">{{ $comment->body }}</div>
</div>