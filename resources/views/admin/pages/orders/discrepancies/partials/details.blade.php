
@php
    $product = $discrepancy->product;

    $difference = $discrepancy->actual_quantity
        - $discrepancy->expected_quantity;

    $statusNames = [
        'pending' => 'ახალი',
        'done' => 'შესრულებული',
        'resolved' => 'დასრულებული',
    ];

    $status = $discrepancy->status;
@endphp

{{-- PRODUCT --}}
<div class="d-flex align-items-center gap-3 mb-3 issue-detail-product">

    <img
            data-issue-photo role="button" tabindex="0" aria-label="პროდუქტის ფოტოს გადიდება"
            src="{{ $product->get_image ?? '' }}"
            alt="პროდუქტი"
            style="width:75px;height:75px;object-fit:contain;border:1px solid #e9edf3;border-radius:9px"
    >

    <div class="flex-grow-1">
        <span class="issue-status status-{{ $status }} float-end">
            {{ $statusNames[$status] ?? $status }}
        </span>

        <strong class="d-block mb-1">
            {{ $product->title ?? 'პროდუქტი' }}
        </strong>

        <div class="issue-muted issue-barcode">
            {{ $product->barcode ?? '' }}
        </div>

        <div class="issue-muted mt-1">
            შეკვეთა #{{ $discrepancy->order->order_number }}
        </div>
    </div>

</div>

{{-- TRANSFER DETAILS --}}
<div class="row g-2 mt-2 issue-transfer-details">

    <div class="col-6">
        <div class="issue-muted mb-1">
            <i class="bi bi-geo-alt"></i>
            გამგზავნი საწყობი
        </div>

        <strong>
            {{ $discrepancy->senderStock->title
                ?? $discrepancy->senderStock->address
                ?? 'არ არის მითითებული' }}
        </strong>
    </div>

    <div class="col-6">
        <div class="issue-muted mb-1">
            <i class="bi bi-geo-alt"></i>
            მიმღები საწყობი
        </div>

        <strong>
            {{ $discrepancy->receiverStock->title
                ?? $discrepancy->receiverStock->address
                ?? 'არ არის მითითებული' }}
        </strong>

    </div>

    <div class="col-6 mt-3">
        <div class="issue-muted mb-1">
            <i class="bi bi-person"></i>
            გამგზავნი თანამშრომელი
        </div>

        <strong>
            {{ $discrepancy->senderUser->full_name ?? 'არ არის მითითებული' }}
        </strong>
        <br>
        <strong>
            აღწერის დრო: {{ optional($discrepancy->orderDetail)->finished_at ? Carbon\Carbon::parse($discrepancy->orderDetail->finished_at)->format('d.m.Y H:i') : '—' }}
        </strong>
    </div>

    <div class="col-6 mt-3">
        <div class="issue-muted mb-1">
            <i class="bi bi-person-check"></i>
            მიმღები თანამშრომელი
        </div>

        <strong>
            {{ $discrepancy->receiverUser->full_name ?? 'არ არის მითითებული' }}
        </strong>
        <br>
        <strong>
            დაფიქსირების დრო: {{ optional($discrepancy->orderDetail)->user_finished_at ? Carbon\Carbon::parse($discrepancy->orderDetail->user_finished_at)->format('d.m.Y H:i') : '—' }}
        </strong>
    </div>

</div>

{{-- QUANTITY --}}
<div class="issue-qty-summary">

    <div>
        <small>შეკვეთილი რაოდენობა</small>
        <strong>{{ $discrepancy->expected_quantity }}</strong>
    </div>

    <div>
        <small>ფაქტობრივი რაოდენობა</small>
        <strong class="text-danger" id="issueDisplayedActualQty">
            {{ $discrepancy->actual_quantity }}
        </strong>
    </div>

    <div>
        <small>სხვაობა</small>
        <strong id="issueDisplayedDifference"
                class="{{ $difference < 0 ? 'text-danger' : ($difference > 0 ? 'text-primary' : 'text-success') }}">
            {{ $difference > 0 ? '+' : '' }}{{ $difference }}
        </strong>
    </div>

</div>

<div class="issue-qty-editor">
    <label for="issueActualQuantity">ფაქტობრივი რაოდენობის შეცვლა</label>
        <div class="input-group" id="issueQtyControl" data-issue-id="{{ $discrepancy->id }}"
             data-url="{{ route('admin.discrepancies.quantity', $discrepancy->id) }}">

            <button type="button" class="btn btn-outline-secondary" id="issueQtyMinus" aria-label="რაოდენობის შემცირება">
                <i class="bi bi-dash-lg"></i>
            </button>

            <input
                    type="number"
                    class="form-control text-center fw-bold"
                    id="issueActualQuantity"
                    name="actual_quantity"
                    value="{{ $discrepancy->actual_quantity }}"
                    data-saved-quantity="{{ $discrepancy->actual_quantity }}"
                    min="0"
                    step="1"
                    
            >

            <button type="button" class="btn btn-outline-secondary" id="issueQtyPlus" aria-label="რაოდენობის გაზრდა">
                <i class="bi bi-plus-lg"></i>
            </button>

        </div>

        <input
                type="hidden"
                id="issueExpectedQuantity"
                value="{{ $discrepancy->expected_quantity }}"
        >

        <button
                type="button"
                id="saveIssueQuantity"
                class="btn btn-success w-100 mt-3"
                disabled
        >
            <i class="bi bi-check2-circle me-1"></i>
            რაოდენობის შენახვა
        </button>

        <div id="issueQtyMessage" class="small mt-2" role="status" aria-live="polite"></div>
</div>

{{-- REPORTER
<div class="d-flex justify-content-between align-items-center mb-2">

    <div>
        <div class="issue-muted">საკითხი დააფიქსირა</div>
        <strong>
            {{ $discrepancy->reporter->name ?? 'უცნობი' }}
        </strong>
    </div>

    <div class="text-end">
        <div class="issue-muted">დაფიქსირების თარიღი</div>
        <strong>
            {{ $discrepancy->created_at?->format('d.m.Y H:i') }}
        </strong>
    </div>

</div>
--}}
{{-- ATTEMPTS --}}
<h6 class="issue-section-title">
    მცდელობების ისტორია
    <span class="badge rounded-pill bg-secondary ms-1">
        {{ $attempts->count() }}
    </span>
</h6>

<div class="table-responsive">
    <table class="issue-attempt-table">
        <thead>
        <tr>
            <th>#</th>
            <th>თანამშრომელი</th>
            <th>რაოდენობა</th>
            <th>თარიღი</th>
        </tr>
        </thead>

        <tbody>
        @forelse($attempts as $attempt)
            @php
                $isCorrect = (int)$attempt->entered_quantity
                    === (int)$attempt->expected_quantity;
            @endphp

            <tr>
                <td>{{ $loop->iteration }}</td>

                <td>
                    {{ $attempt->user->full_name ?? 'უცნობი' }}
                </td>

                <td>
                    <strong class="{{ $isCorrect ? 'text-success' : 'text-danger' }}">
                        {{ $attempt->entered_quantity }}
                    </strong>
                </td>

                <td class="text-muted">
                    {{ $attempt->created_at?->format('d.m.Y H:i') }}
                </td>
            </tr>
        @empty
            <tr>
                <td colspan="4" class="text-center text-muted py-3">
                    მცდელობები არ მოიძებნა
                </td>
            </tr>
        @endforelse
        </tbody>
    </table>
</div>

{{-- PHOTOS --}}
<h6 class="issue-section-title">
    ფოტოები
    <span class="badge rounded-pill bg-secondary ms-1">
        {{ $discrepancy->photos->count() }}
    </span>
</h6>

<div class="issue-photos">
    @forelse($discrepancy->photos as $photo)

        <a
                href="{{ $photo->url }}"
                target="_blank"
                rel="noopener noreferrer"
                data-issue-photo aria-label="ფოტოს გადიდება"
        >
            <img
                    src="{{ $photo->url }}"
                    alt="უზუსტობის ფოტო"
                    loading="lazy"
            >
        </a>

    @empty
        <div class="text-muted small">
            ფოტოები არ არის ატვირთული
        </div>
    @endforelse
</div>

{{-- COMMENTS --}}
<h6 class="issue-section-title">
    კომენტარები
    <span class="badge rounded-pill bg-secondary ms-1" id="issueCommentCount">
        {{ $discrepancy->comments->count() }}
    </span>
</h6>

@if($discrepancy->comment)
    <div class="issue-comment issue-comment-initial">
        <div class="issue-comment-head">
            <span class="issue-comment-avatar"><i class="bi bi-flag"></i></span>
            <div class="flex-grow-1">
                <strong>საწყისი კომენტარი</strong>
                <div class="issue-muted">{{ $discrepancy->created_at?->format('d.m.Y H:i') }}</div>
            </div>
        </div>
        <div class="issue-comment-body">{{ $discrepancy->comment }}</div>
    </div>
@endif

<div id="issueCommentList">
    @foreach($discrepancy->comments as $comment)
        @include('admin.pages.orders.discrepancies.partials.comment', ['comment' => $comment])
    @endforeach
</div>

<div id="issueCommentEmpty" class="text-muted small mb-2" @if($discrepancy->comments->count() || $discrepancy->comment) hidden @endif>
    კომენტარები ჯერ არ არის.
</div>

<form id="issueCommentForm" class="issue-comment-form"
      action="{{ route('admin.discrepancies.comments.store', $discrepancy->id) }}">
    <textarea name="body" id="issueCommentBody" class="form-control" rows="3" maxlength="2000"
              placeholder="დაწერეთ კომენტარი... (Ctrl+Enter — გაგზავნა)" required></textarea>
    <div class="d-flex justify-content-between align-items-center mt-2 gap-2">
        <small class="issue-muted"><span id="issueCommentChars">0</span> / 2000</small>
        <button type="submit" class="issue-orange-btn" id="issueCommentSubmit" disabled>
            <i class="bi bi-send"></i> დამატება
        </button>
    </div>
</form>

{{-- STATUS MANAGEMENT --}}
<h6 class="issue-section-title">
    საკითხის დამუშავება
</h6>

<div class="row">

<div class="col-6">
        <div class="issue-muted mb-1">
            <i class="bi bi-geo-alt"></i>
            მიმღები საწყობი
        </div>

        <strong>
            {{ $discrepancy->receiverStock->title
                ?? $discrepancy->receiverStock->address
                ?? 'არ არის მითითებული' }}
        </strong>

    </div>

    <div class="col-6 mt-3">
        <div class="issue-muted mb-1">
            <i class="bi bi-person"></i>
            გამგზავნი თანამშრომელი
        </div>

        <strong>
            {{ $discrepancy->senderUser->full_name ?? 'არ არის მითითებული' }}
        </strong>
        <br>
        <strong>
            აღწერის დრო: {{ optional($discrepancy->orderDetail)->finished_at ? Carbon\Carbon::parse($discrepancy->orderDetail->finished_at)->format('d.m.Y H:i') : '—' }}
        </strong>
    </div>

</div>
<form
        id="issueStatusForm"
        method="POST"
        action="{{ route('admin.discrepancies.status', $discrepancy->id) }}"
>
    @csrf
    @method('PATCH')

    <div class="row g-3">

        <div class="col-md-6">
            <label class="form-label fw-semibold">
                საკითხის სტატუსი
            </label>

            <select name="status" class="form-select" required>
                <option value="pending" @selected($status === 'pending')>
                    ახალი
                </option>
                <option value="done" @selected($status === 'done')>
                    შესრულებული
                </option>
                @if(currentUser()->hasRole('ადმინისტრატორი'))
                <option value="resolved" @selected($status === 'resolved')>
                    დასრულებული
                </option>
                @endif

            </select>
        </div>

        <div class="col-md-6">
            <label class="form-label fw-semibold">
                პასუხისმგებელი თანამშრომელი
            </label>

            <select name="responsible_user_id" class="form-select">
                <option value="">აირჩიეთ თანამშრომელი</option>

                @if($discrepancy->sender_user_id)
                    <option
                            value="{{ $discrepancy->sender_user_id }}"
                            @selected($discrepancy->responsible_user_id == $discrepancy->sender_user_id)
                    >
                        {{ $discrepancy->senderUser->name ?? 'გამგზავნი თანამშრომელი' }}
                        (გამგზავნი)
                    </option>
                @endif

                @if(
                    $discrepancy->receiver_user_id &&
                    $discrepancy->receiver_user_id != $discrepancy->sender_user_id
                )
                    <option
                            value="{{ $discrepancy->receiver_user_id }}"
                            @selected($discrepancy->responsible_user_id == $discrepancy->receiver_user_id)
                    >
                        {{ $discrepancy->receiverUser->name ?? 'მიმღები თანამშრომელი' }}
                        (მიმღები)
                    </option>
                @endif
            </select>
        </div>

        <div class="col-12">
            <button type="submit" class="issue-orange-btn w-100">
                <i class="bi bi-check2-circle"></i>
                ცვლილებების შენახვა
            </button>
        </div>

    </div>
</form>
<script>
    // თითო ღილაკზე თითო AJAX მოთხოვნა.
    // შენახვის პროცესში ღილაკები დროებით ითიშება,
    // რათა არ მოხდეს ერთდროულად რამდენიმე ცვლილება.

    // რაოდენობის + / -
    $(document)
        .off('click.issueQty', '#issueQtyPlus, #issueQtyMinus')
        .on('click.issueQty', '#issueQtyPlus, #issueQtyMinus', function (e) {

            e.preventDefault();

            const input = $('#issueActualQuantity');

            const currentQty = parseInt(input.val(), 10) || 0;

            const delta = this.id === 'issueQtyPlus' ? 1 : -1;

            const newQty = Math.max(0, currentQty + delta);

            input.val(newQty).trigger('input');
        });


    // რაოდენობის ცვლილებისას სხვაობის ჩვენება
    $(document)
        .off('input.issueQty', '#issueActualQuantity')
        .on('input.issueQty', '#issueActualQuantity', function () {

            const input = $(this);

            const actualQty = Number(input.val());
            const savedQty = Number(input.attr('data-saved-quantity'));
            const expectedQty = Number($('#issueExpectedQuantity').val());

            const valid = input.val() !== '' &&
                Number.isInteger(actualQty) &&
                actualQty >= 0;

            const saveButton = $('#saveIssueQuantity');

            saveButton.prop(
                'disabled',
                !valid || actualQty === savedQty
            );

            if (!valid) {
                $('#issueDifference').text('—');
                return;
            }

            const difference = actualQty - expectedQty;

            $('#issueDifference').text(
                difference > 0 ? '+' + difference : difference
            );

            if (actualQty !== savedQty) {
                $('#issueQtyMessage').html(
                    '<span class="text-warning">შესანახი ცვლილებაა</span>'
                );
            } else {
                $('#issueQtyMessage').empty();
            }
        });

    function formatIssueDiff(d) {
        return d > 0 ? '+' + d : String(d);
    }

    // შეკვეთის „მინუსები / პლუსები“ ღილაკების ხელახლა დათვლა
    function refreshFolderExportCounts(folder) {
        let minus = 0, plus = 0;

        $('.order-issue-row').filter(function () {
            return String($(this).attr('data-folder-item')) === folder;
        }).find('.issue-checkbox').each(function () {
            const d = Number($(this).attr('data-difference'));
            if (d < 0) minus++;
            else if (d > 0) plus++;
        });

        $('.order-export-btn').filter(function () {
            return String($(this).attr('data-export-folder')) === folder;
        }).each(function () {
            const isMinus = $(this).attr('data-export-sign') === 'minus';
            const count = isMinus ? minus : plus;
            $(this)
                .prop('disabled', count === 0)
                .html('<i class="bi bi-file-earmark-excel"></i> ' +
                    (isMinus ? 'მინუსები' : 'პლუსები') + ' (' + count + ')');
        });
    }

    $(document)
        .off('click.issueQtySave', '#saveIssueQuantity')
        .on('click.issueQtySave', '#saveIssueQuantity', function (e) {

            e.preventDefault();

            const control = $('#issueQtyControl');
            const input = $('#issueActualQuantity');
            const button = $(this);

            if (control.data('saving')) return;

            const oldQty = Number(input.attr('data-saved-quantity'));
            const newQty = Number(input.val());

            if (input.val() === '' || !Number.isInteger(newQty) || newQty < 0) {
                Swal.fire({
                    icon: 'warning',
                    title: 'არასწორი რაოდენობა',
                    text: 'მიუთითეთ სწორი რაოდენობა.'
                });
                return;
            }

            if (oldQty === newQty) return;

            control.data('saving', true);
            button.prop('disabled', true).html(
                '<span class="spinner-border spinner-border-sm me-1"></span> ინახება...'
            );

            $.ajax({
                url: control.data('url'),
                type: 'PATCH',
                data: {
                    _token: '{{ csrf_token() }}',
                    actual_quantity: newQty,
                    expected_current_quantity: oldQty
                },

                success: function (res) {
                    if (!res.success) {
                        Swal.fire({
                            icon: 'error',
                            title: 'შეცდომა',
                            text: res.message || 'ვერ შეინახა.'
                        });
                        return;
                    }

                    const actual = Number(res.actual_quantity);
                    const diff = Number(res.difference);

                    // 1) დეტალების პანელი (ეგრევე)
                    input.val(actual).attr('data-saved-quantity', actual);
                    $('#issueDisplayedActualQty').text(actual);
                    $('#issueDisplayedDifference')
                        .text(formatIssueDiff(diff))
                        .removeClass('text-danger text-primary text-success')
                        .addClass(diff < 0 ? 'text-danger' : (diff > 0 ? 'text-primary' : 'text-success'));

                    // 2) ცხრილის მწკრივი
                    const issueId = String(control.data('issue-id'));
                    const row = $('.issue-row').filter(function () {
                        return String($(this).data('id')) === issueId;
                    });

                    if (row.length) {
                        row.find('.issue-actual-qty').text(actual);
                        row.find('.issue-difference')
                            .text(formatIssueDiff(diff))
                            .removeClass('issue-diff-plus issue-diff-minus issue-diff-zero')
                            .addClass(diff > 0 ? 'issue-diff-plus' : (diff < 0 ? 'issue-diff-minus' : 'issue-diff-zero'));

                        row.removeClass('issue-plus issue-minus')
                            .addClass(diff > 0 ? 'issue-plus' : (diff < 0 ? 'issue-minus' : ''));

                        // Excel ექსპორტი ახალ სხვაობას გამოიყენებს
                        row.find('.issue-checkbox')
                            .attr('data-difference', diff)
                            .trigger('change');

                        refreshFolderExportCounts(String(row.attr('data-folder-item')));

                        row.css('transition', 'background .3s').css('background', '#e4f8ed');
                        setTimeout(() => row.css('background', ''), 900);
                    }

                    // 3) დეტალების ხელახლა ჩატვირთვა (მცდელობების ისტორიისთვის)
                    const detailUrl = row.data('url');
                    if (detailUrl) {
                        $.get(detailUrl).done(function (html) {
                            $('#issueDetailContent').html(html);
                            $('#issueQtyMessage').html(
                                '<span class="text-success">✓ რაოდენობა შენახულია</span>'
                            );
                        });
                    } else {
                        $('#issueQtyMessage').html(
                            '<span class="text-success">✓ რაოდენობა შენახულია</span>'
                        );
                    }
                },

                error: function (xhr) {
                    Swal.fire({
                        icon: 'error',
                        title: 'შენახვა ვერ მოხერხდა',
                        text: xhr.responseJSON?.message || 'დაფიქსირდა შეცდომა.'
                    });
                },

                complete: function () {
                    control.data('saving', false);
                    button.html('<i class="bi bi-check2-circle me-1"></i> რაოდენობის შენახვა');

                    if (document.contains(input[0])) {
                        input.trigger('input');
                    }
                }
            });
        });
</script>
<style>
[data-issue-photo]{cursor:zoom-in}
[data-issue-photo]:focus-visible{outline:3px solid #f59e0b;outline-offset:3px}
#issuePhotoViewer[hidden],#issuePhotoViewer [hidden]{display:none!important}
#issuePhotoViewer{position:fixed;inset:0;z-index:2147483000;background:rgba(8,12,20,.96);color:#fff;display:flex;flex-direction:column;padding:12px;padding-top:max(12px,env(safe-area-inset-top));padding-bottom:max(12px,env(safe-area-inset-bottom));overscroll-behavior:contain}
#issuePhotoViewer button{border:1px solid #ffffff40;background:#ffffff16;color:#fff;border-radius:12px;min-width:44px;min-height:44px;cursor:pointer;flex-shrink:0}
#issuePhotoViewer button:focus-visible{outline:3px solid #fbbf24;outline-offset:3px}
#issuePhotoViewer .ipv-toolbar{display:flex;justify-content:space-between;align-items:center;flex-shrink:0;gap:12px;padding:0 4px 10px}
#issuePhotoViewer [data-close]{font-size:30px;line-height:1}
#issuePhotoViewer .ipv-stage{flex:1;min-height:0;display:flex;align-items:center;gap:12px}
#issuePhotoViewer figure{flex:1;min-width:0;height:100%;margin:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}
#issuePhotoViewer [data-image]{display:block;max-width:100%;max-height:calc(100% - 42px);object-fit:contain;min-height:0}
#issuePhotoViewer figcaption{font-size:13px;color:#d1d5db;text-align:center;flex-shrink:0}
#issuePhotoViewer [data-prev],#issuePhotoViewer [data-next]{font-size:32px}
#issuePhotoViewer .ipv-thumbs{display:flex;gap:8px;overflow-x:auto;max-width:100%;align-self:center;flex-shrink:0;padding:12px 4px 4px}
#issuePhotoViewer .ipv-thumbs button{padding:3px;width:64px;height:64px;opacity:.55}
#issuePhotoViewer .ipv-thumbs button[aria-current=true]{opacity:1;border:2px solid #fbbf24}
#issuePhotoViewer .ipv-thumbs img{width:100%;height:100%;object-fit:cover;border-radius:7px}
@media(max-width:600px){#issuePhotoViewer{padding-left:6px;padding-right:6px}#issuePhotoViewer .ipv-stage{gap:4px}#issuePhotoViewer [data-prev],#issuePhotoViewer [data-next]{min-width:36px;width:36px;padding:0}#issuePhotoViewer .ipv-thumbs button{width:52px;height:52px}}

</style>
<script>
(function () {
    if (window.issuePhotoViewer) return;
    const viewer = document.createElement('div');
    viewer.id = 'issuePhotoViewer';
    viewer.hidden = true;
    viewer.setAttribute('role', 'dialog');
    viewer.setAttribute('aria-modal', 'true');
    viewer.setAttribute('aria-label', 'ფოტოების გალერეა');
    viewer.innerHTML = `<div class="ipv-toolbar"><span data-counter aria-live="polite"></span><button type="button" data-close aria-label="გალერეის დახურვა">×</button></div><div class="ipv-stage"><button type="button" data-prev aria-label="წინა ფოტო">‹</button><figure><img data-image alt=""><figcaption data-caption></figcaption><p data-error hidden>ფოტო ვერ ჩაიტვირთა.</p></figure><button type="button" data-next aria-label="შემდეგი ფოტო">›</button></div><div class="ipv-thumbs" data-thumbs></div>`;
    document.body.appendChild(viewer);
    const image = viewer.querySelector('[data-image]');
    const prev = viewer.querySelector('[data-prev]');
    const next = viewer.querySelector('[data-next]');
    const thumbs = viewer.querySelector('[data-thumbs]');
    const closeButton = viewer.querySelector('[data-close]');
    let items = [], index = 0, opener = null, oldOverflow = '', touch = null;
    function show(position) {
        index = (position + items.length) % items.length;
        const item = items[index];
        viewer.querySelector('[data-error]').hidden = true;
        image.alt = item.alt;
        image.src = item.src;
        viewer.querySelector('[data-counter]').textContent = (index + 1) + ' / ' + items.length;
        viewer.querySelector('[data-caption]').textContent = item.alt;
        prev.hidden = next.hidden = items.length < 2;
        thumbs.hidden = items.length < 2;
        [...thumbs.children].forEach((button, i) => {
            button.setAttribute('aria-current', i === index ? 'true' : 'false');
            if (i === index) button.scrollIntoView({block:'nearest', inline:'nearest'});
        });
    }
    function close() {
        if (viewer.hidden) return;
        viewer.hidden = true;
        image.removeAttribute('src');
        document.body.style.overflow = oldOverflow;
        if (opener?.isConnected) opener.focus({preventScroll:true});
        items = [];
    }
    function open(target) {
        const group = target.closest('.issue-photos');
        const nodes = group ? [...group.querySelectorAll('[data-issue-photo]')] : [target];
        items = nodes.map(node => ({src: node.getAttribute('href') || node.getAttribute('src'), alt: node.querySelector('img')?.alt || node.getAttribute('alt') || 'ფოტო'})).filter(item => item.src);
        if (!items.length) return;
        opener = target;
        oldOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        thumbs.replaceChildren();
        items.forEach((item, i) => {
            const button = document.createElement('button');
            button.type = 'button'; button.setAttribute('aria-label', 'ფოტო ' + (i + 1));
            const thumb = document.createElement('img'); thumb.src = item.src; thumb.alt = ''; thumb.loading = 'lazy';
            button.appendChild(thumb); button.addEventListener('click', () => show(i)); thumbs.appendChild(button);
        });
        viewer.hidden = false;
        show(Math.max(0, nodes.indexOf(target)));
        closeButton.focus();
    }
    document.addEventListener('click', function (event) {
        const target = event.target.closest('[data-issue-photo]');
        if (!target) return;
        event.preventDefault(); event.stopImmediatePropagation();
        open(target);
    }, true);
    document.addEventListener('keydown', function (event) {
        if (viewer.hidden) {
            if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('img[data-issue-photo]')) {
                event.preventDefault(); open(event.target);
            }
            return;
        }
        if (['Escape','ArrowLeft','ArrowRight','Tab'].includes(event.key)) {
            event.stopImmediatePropagation();
            if (event.key === 'Escape') { event.preventDefault(); close(); }
            if (event.key === 'ArrowLeft') { event.preventDefault(); show(index - 1); }
            if (event.key === 'ArrowRight') { event.preventDefault(); show(index + 1); }
            if (event.key === 'Tab') {
                const buttons = [...viewer.querySelectorAll('button')].filter(button => !button.hidden && !button.closest('[hidden]'));
                const active = buttons.indexOf(document.activeElement);
                event.preventDefault(); buttons[(active + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length].focus();
            }
        }
    }, true);
    // Keep Bootstrap's underlying modal open while using this gallery.
    document.addEventListener('focusin', function (event) {
        if (!viewer.hidden && viewer.contains(event.target)) event.stopImmediatePropagation();
    }, true);
    closeButton.addEventListener('click', close);
    prev.addEventListener('click', () => show(index - 1));
    next.addEventListener('click', () => show(index + 1));
    viewer.addEventListener('click', event => {
        if (event.target === viewer || event.target.classList.contains('ipv-stage') || event.target.tagName === 'FIGURE') close();
    });
    image.addEventListener('error', () => { viewer.querySelector('[data-error]').hidden = false; });
    image.addEventListener('touchstart', event => { if (event.touches.length === 1) touch = {x:event.touches[0].clientX,y:event.touches[0].clientY}; else touch = null; }, {passive:true});
    image.addEventListener('touchend', event => {
        if (!touch || !event.changedTouches.length) return;
        const dx = event.changedTouches[0].clientX - touch.x, dy = event.changedTouches[0].clientY - touch.y;
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && items.length > 1) show(index + (dx < 0 ? 1 : -1));
        touch = null;
    }, {passive:true});
    window.issuePhotoViewer = {close:close};
})();

</script>
<style>
    .issue-comment{background:#f8fafc;border:1px solid #edf0f4;border-radius:11px;padding:11px 12px;margin-bottom:8px}
    .issue-comment-initial{background:#ffdebe;border-color:#ff790f}
    .issue-comment-head{display:flex;align-items:center;gap:9px;margin-bottom:6px}
    .issue-comment-head strong{font-size:12px;color:#26364c}
    .issue-comment-avatar{width:30px;height:30px;border-radius:50%;background:#fff0e8;color:#ff681f;display:grid;place-items:center;font-weight:800;font-size:13px;flex-shrink:0}
    .issue-comment-body{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12.5px;color:#334155}
    .issue-comment-delete{border:0;background:transparent;color:#94a3b8;width:34px;height:34px;border-radius:8px}
    .issue-comment-delete:hover{background:#fff0f0;color:#dc2626}
    .issue-comment-form{margin-top:10px}
    .issue-comment-form textarea{resize:vertical;min-height:80px}
    .issue-comment.is-new{animation:issueCommentIn .6s ease}
    @keyframes issueCommentIn{from{background:#e4f8ed}to{background:#f8fafc}}
</style>

<script>
    // სიმბოლოების მთვლელი + ღილაკის ჩართვა
    $(document)
        .off('input.issueComment', '#issueCommentBody')
        .on('input.issueComment', '#issueCommentBody', function () {
            const len = this.value.length;
            $('#issueCommentChars').text(len);
            $('#issueCommentSubmit').prop('disabled', this.value.trim() === '');
        });

    // Ctrl/Cmd + Enter — გაგზავნა
    $(document)
        .off('keydown.issueComment', '#issueCommentBody')
        .on('keydown.issueComment', '#issueCommentBody', function (e) {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                $('#issueCommentForm').trigger('submit');
            }
        });

    // კომენტარის დამატება
    $(document)
        .off('submit.issueComment', '#issueCommentForm')
        .on('submit.issueComment', '#issueCommentForm', function (e) {
            e.preventDefault();

            const form = $(this);
            const textarea = $('#issueCommentBody');
            const button = $('#issueCommentSubmit');
            const body = textarea.val().trim();

            if (!body || form.data('sending')) return;

            form.data('sending', true);
            button.prop('disabled', true)
                .html('<span class="spinner-border spinner-border-sm me-1"></span> იგზავნება...');

            $.ajax({
                url: form.attr('action'),
                type: 'POST',
                data: { _token: @json(csrf_token()), body: body },

                success: function (res) {
                    const item = $(res.html).addClass('is-new');
                    $('#issueCommentList').append(item);
                    $('#issueCommentCount').text(res.count);
                    $('#issueCommentEmpty').prop('hidden', true);
                    textarea.val('').trigger('input');
                    item[0].scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                },

                error: function (xhr) {
                    Swal.fire({
                        icon: 'error',
                        title: 'შეცდომა',
                        text: xhr.responseJSON?.message || 'კომენტარი ვერ დაემატა.'
                    });
                },

                complete: function () {
                    form.data('sending', false);
                    button.html('<i class="bi bi-send"></i> დამატება');
                    if (document.contains(textarea[0])) textarea.trigger('input');
                }
            });
        });

    // კომენტარის წაშლა
    $(document)
        .off('click.issueComment', '.issue-comment-delete')
        .on('click.issueComment', '.issue-comment-delete', async function () {
            const button = $(this);
            const item = button.closest('.issue-comment');

            const confirm = await Swal.fire({
                text: 'წავშალო კომენტარი?',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'დიახ, წაშლა',
                cancelButtonText: 'გაუქმება',
                confirmButtonColor: '#dc2626'
            });
            if (!confirm.isConfirmed) return;

            button.prop('disabled', true);

            $.ajax({
                url: button.data('url'),
                type: 'DELETE',
                data: { _token: @json(csrf_token()) },

                success: function (res) {
                    item.fadeOut(200, function () { $(this).remove(); });
                    $('#issueCommentCount').text(res.count);
                    if (res.count === 0 && !$('.issue-comment-initial').length) {
                        $('#issueCommentEmpty').prop('hidden', false);
                    }
                },

                error: function (xhr) {
                    button.prop('disabled', false);
                    Swal.fire({
                        icon: 'error',
                        text: xhr.responseJSON?.message || 'წაშლა ვერ მოხერხდა.'
                    });
                }
            });
        });
</script>