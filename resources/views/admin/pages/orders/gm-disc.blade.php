                            <button
                                    type="button"
                                    class="btn-report-discrepancy mt-2 {{ $discrepancySent ? 'discrepancy-sent' : '' }}"
                                    data-modal-id="discrepancyModal-{{ $orderDetail->id }}"
                                    data-detail-id="{{ $orderDetail->id }}"
                                    data-product-name="{{ $orderDetail->product->title }}"
                                    data-product-image="{{ $orderDetail->product->get_image }}"
                                    data-expected-qty="{{ $orderDetail->quantity }}"
                                    style="{{ $showButton ? '' : 'display:none;' }}"
                                    {{ $discrepancySent ? 'disabled' : '' }}
                            >
                                @if($discrepancySent)
                                    <span class="report-icon">✓</span>
                                    უზუსტობა გაგზავნილია
                                @else
                                    <span class="report-icon">⚠</span>
                                    უზუსტობის დაფიქსირება
                                @endif
                            </button>

                            @if($showButton && !$discrepancySent)
                            <div
                                    class="modal fade discrepancy-modal"
                                    data-side="{{ $gmDiscSide ?? '' }}"
                                    id="discrepancyModal-{{ $orderDetail->id }}"
                                    tabindex="-1"
                                    aria-hidden="true"
                            >
                                <div class="modal-dialog modal-dialog-centered modal-dialog-scrollable">
                                    <div class="modal-content discrepancy-modal-content">

                                        <div class="modal-header">
                                            <h5 class="modal-title">
                                                უზუსტობის დაფიქსირება
                                            </h5>

                                            <button
                                                    type="button"
                                                    class="btn-close"
                                                    data-bs-dismiss="modal"
                                            ></button>
                                        </div>

                                        <form
                                                class="discrepancy-form"
                                                id="discrepancyForm-{{ $orderDetail->id }}"
                                                enctype="multipart/form-data"
                                                novalidate
                                        >
                                            @csrf

                                            <div class="modal-body">

                                                <input
                                                        type="hidden"
                                                        name="order_detail_id"
                                                        value="{{ $orderDetail->id }}"
                                                >

                                                <div class="discrepancy-product">
                                                    <img
                                                            class="discrepancy-product-image"
                                                            loading="lazy" decoding="async"
                                                            src="{{ $gmThumb($orderDetail->product) }}"
                                                            alt="პროდუქტი"
                                                    >

                                                    <div>
                                                        <div class="fw-semibold">
                                                            {{ $orderDetail->product->title }}
                                                        </div>

                                                        <small class="text-muted">
                                                            შეკვეთილი რაოდენობა:
                                                            <strong>{{ $orderDetail->quantity }}</strong>
                                                        </small>
                                                    </div>
                                                </div>

                                                <div class="mb-3 mt-3">
                                                    <label class="form-label fw-semibold">
                                                        ფაქტობრივი რაოდენობა
                                                        <span class="text-danger">*</span>
                                                    </label>

                                                    <div class="discrepancy-qty-control">
                                                        <button
                                                                type="button"
                                                                class="discrepancy-minus"
                                                        >−</button>

                                                        <input
                                                                type="number"
                                                                class="discrepancy-actual-qty"
                                                                name="actual_quantity"
                                                                value="0"
                                                                min="0"
                                                                step="1"
                                                                required
                                                        >

                                                        <button
                                                                type="button"
                                                                class="discrepancy-plus"
                                                        >+</button>
                                                    </div>
                                                </div>

                                                <div class="mb-3 discrepancy-upload">
                                                    <div class="du-heading"><strong>
                                                            ფოტოების ატვირთვა
                                                            <span class="text-danger discrepancy-photo-required" style="display:none;">*</span>
                                                        </strong><span class="du-count" aria-live="polite">0 / 5</span></div>
                                                    <p class="du-help" style="color: red;">გადაიღეთ ისე, რომ პროდუქციის რაოდენობის დათვლა შესაძლებელი იყოს.</p>
                                                    <div class="du-zone">
                                                        <svg aria-hidden="true" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 16V4m-4 4 4-4 4 4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/></svg>
                                                        <strong>ჩააგდეთ ფოტოები აქ</strong>
                                                        <span class="du-help">ან აირჩიეთ მოწყობილობიდან</span>
                                                        <div class="du-actions">
                                                            <button type="button" class="du-button du-choose">ფოტოების არჩევა</button>
                                                            <button type="button" class="du-button du-camera">ფოტოს გადაღება</button>
                                                        </div>
                                                        <input type="file" name="photos[]" accept="image/jpeg,image/png,image/webp" multiple class="discrepancy-photos" hidden aria-label="პროდუქციის ფოტოები">
                                                        <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" class="du-camera-input" hidden aria-label="ფოტოს გადაღება">
                                                    </div>
                                                    <div class="du-meta"><small>JPG, PNG, WEBP · მაქს. 5 ფოტო · თითოეული 5 MB-მდე</small><button type="button" class="du-clear" hidden>ყველას წაშლა</button></div>
                                                    <div class="du-errors" role="alert"></div>
                                                    <div class="discrepancy-photos-preview"></div>
                                                </div>

                                                <div class="mb-3">
                                                    <label class="form-label fw-semibold">
                                                        კომენტარი (არასავალდებულო)
                                                    </label>

                                                    <textarea
                                                            name="comment"
                                                            class="form-control"
                                                            rows="3"
                                                            maxlength="2000"
                                                            placeholder="დაწერეთ კომენტარი..."
                                                    ></textarea>
                                                </div>

                                                <div class="alert alert-primary small">
                                                    ფოტო გადაიღე ისე რომ რაოდენობის დათვლა შესაძლებელი იყოს ფოტოდან.
                                                </div>

                                                <button
                                                        type="button"
                                                        class="btn btn-discrepancy-submit w-100"
                                                >
    <span class="submit-label">
        ➤ საკითხის გაგზავნა
    </span>

                                                    <span class="spinner-border spinner-border-sm d-none discrepancy-spinner"></span>
                                                </button>
                                            </div>

                                            <div class="modal-footer">
                                               
                                            </div>

                                        </form>
                                    </div>
                                </div>
                            </div>
                            @endif
