<div class="mt-2">
    განცხადების ID: <a href="{{ route('property.show',$property->id) }}" target="_blank">{{ $property->id }}</a>
    @if($property->comments()->count() > 0)
        <h5>კომენტარები:</h5>
        @foreach($property->comments as $comment)
            <div class="d-flex py-3 border-bottom">
                <div class="flex-shrink-0 me-3">
                    <img src="{{ $comment->user->profile_image }}" class="avatar-xs rounded-circle" alt="img">
                </div>

                <div class="flex-grow-1">
                    <ul class="list-inline float-sm-end mb-sm-0">
                        <li class="list-inline-item">
                            <p class="text-muted mb-4">
                                @for($i = 1; $i<= $comment->stars; $i++)
                                    <i class="bx bxs-star text-warning"></i>
                                @endfor
                            </p>
                        </li>
                    </ul>
                    <h5 class="mb-1 font-size-15">{{ $comment->user->full_name }}</h5>
                    <p class="text-muted">{{ $comment->comment }}</p>
                    <ul class="list-inline float-sm-end mb-sm-0">
                        <li class="list-inline-item">
                            <a href="javascript: void(0);" id="delete_comment" data-id="{{ $comment->id }}" class="text-danger"><i class="fa fa-trash me-1"></i> წაშლა</a>
                        </li>
                    </ul>
                    <div class="text-muted font-size-12"><i class="far fa-calendar-alt text-primary me-1"></i> {{ $comment->formatted_date }}</div>
                </div>
            </div>
        @endforeach
    @else
        <div class="alert alert-danger" role="alert">
            კომენტარები ვერ მოიძებნა!
        </div>
    @endif
</div>
