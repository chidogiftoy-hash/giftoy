                            @once
                            <script>
                                $(function () {
                                    $(document).on('input change', '.discrepancy-actual-qty', function () {
                                        const modal = $(this).closest('.discrepancy-modal');
                                        const quantity = Number($(this).val());

                                        modal.find('.discrepancy-photo-required')
                                            .toggle(quantity > 0);
                                    });
                                    // მოდალის გახსნა
                                    $(document)
                                        .off('click.discrepancyOpen', '.btn-report-discrepancy')
                                        .on('click.discrepancyOpen', '.btn-report-discrepancy', function (e) {
                                            e.preventDefault();
                                            e.stopPropagation();

                                            const modalId = $(this).attr('data-modal-id');
                                            const modalElement = document.getElementById(modalId);

                                            if (!modalElement) return;

                                            const $modal = $(modalElement);
                                            const form = $modal.find('.discrepancy-form')[0];

                                            if (form) form.reset();

                                            $modal.find('.discrepancy-actual-qty').val(0);
                                            $modal.find('.discrepancy-upload').each(function () { if (window.gmDuInit) window.gmDuInit(this); if (this.resetPhotos) this.resetPhotos(); });

                                          //  bootstrap.Modal.getOrCreateInstance(modalElement).show();
                                          // იგივე ფანჯრის ძველი ასლი (სიის განახლებამდე გადატანილი) აღარ გვჭირდება
                                          document.querySelectorAll('[id="' + modalId + '"]').forEach(function (m) { if (m !== modalElement && m.parentElement === document.body && !m.classList.contains('show')) m.remove(); });
                                          if (modalElement.parentElement !== document.body) {
    document.body.appendChild(modalElement);
}

$modal.find('.modal-body').scrollTop(0);

bootstrap.Modal.getOrCreateInstance(modalElement).show();
                                        });

                                    // მინუსი
                                    $(document)
                                        .off('click.discrepancyMinus', '.discrepancy-minus')
                                        .on('click.discrepancyMinus', '.discrepancy-minus', function (e) {
                                            e.preventDefault();
                                            e.stopImmediatePropagation();

                                            const input = $(this)
                                                .closest('.discrepancy-qty-control')
                                                .find('.discrepancy-actual-qty');

                                            const qty = parseInt(input.val(), 10) || 0;

                                            input.val(Math.max(0, qty - 1));
                                        });

                                    $(document)
                                        .off('click.discrepancyPlus', '.discrepancy-plus')
                                        .on('click.discrepancyPlus', '.discrepancy-plus', function (e) {
                                            e.preventDefault();
                                            e.stopImmediatePropagation();

                                            const input = $(this)
                                                .closest('.discrepancy-qty-control')
                                                .find('.discrepancy-actual-qty');

                                            const qty = parseInt(input.val(), 10) || 0;

                                            input.val(qty + 1);
                                        });


                                    // საკითხის გაგზავნა
                                    $(document)
                                        .off('click.discrepancySend', '.btn-discrepancy-submit')
                                        .on('click.discrepancySend', '.btn-discrepancy-submit', function (e) {

                                            e.preventDefault();
                                            e.stopPropagation();

                                            const button = $(this);
                                            const modal = button.closest('.discrepancy-modal');

                                            const detailId = modal.find('[name="order_detail_id"]').val();

                                            const quantityRaw = modal
                                                .find('[name="actual_quantity"]')
                                                .val();

                                            const quantity = Number(quantityRaw);

                                            const comment = modal
                                                .find('[name="comment"]')
                                                .val() || '';

                                            const photosInput = modal.find('[name="photos[]"]')[0];

                                            const photos = photosInput
                                                ? Array.from(photosInput.files)
                                                : [];

                                            if (!detailId) {
                                                Swal.fire({
                                                    icon: 'warning',
                                                    text: 'პროდუქტი ვერ განისაზღვრა.'
                                                });
                                                return;
                                            }

                                            if (
                                                quantityRaw === '' ||
                                                !Number.isInteger(quantity) ||
                                                quantity < 0
                                            ) {
                                                Swal.fire({
                                                    icon: 'warning',
                                                    text: 'მიუთითეთ სწორი ფაქტობრივი რაოდენობა.'
                                                });
                                                return;
                                            }

                                            if (quantity > 0 && photos.length < 1) {
                                                Swal.fire({
                                                    icon: 'warning',
                                                    text: 'როდესაც რაოდენობა 0-ზე მეტია, აუცილებელია მინიმუმ 1 ფოტო.'
                                                });
                                                return;
                                            }

                                            if (photos.length > 5) {
                                                Swal.fire({
                                                    icon: 'warning',
                                                    text: 'მაქსიმუმ 5 ფოტოს ატვირთვაა შესაძლებელი.'
                                                });
                                                return;
                                            }

                                            for (const photo of photos) {

                                                if (
                                                    !['image/jpeg', 'image/png', 'image/webp']
                                                        .includes(photo.type)
                                                ) {
                                                    Swal.fire({
                                                        icon: 'warning',
                                                        text: 'დაშვებულია JPG, PNG და WEBP ფოტოები.'
                                                    });
                                                    return;
                                                }

                                                if (photo.size > 5 * 1024 * 1024) {
                                                    Swal.fire({
                                                        icon: 'warning',
                                                        text: 'თითოეული ფოტო უნდა იყოს მაქსიმუმ 5 MB.'
                                                    });
                                                    return;
                                                }
                                            }

                                            // ხელით ვქმნით FormData-ს
                                            const formData = new FormData();

                                            formData.append(
                                                '_token',
                                                $('meta[name="csrf-token"]').attr('content') ||
                                                modal.find('[name="_token"]').val()
                                            );

                                            formData.append('order_detail_id', detailId);
                                            formData.append('actual_quantity', String(quantity));
                                            formData.append('comment', comment);
                                            if (modal.attr('data-side')) formData.append('side', modal.attr('data-side'));

                                            photos.forEach(function (photo) {
                                                formData.append('photos[]', photo);
                                            });

                                            // ორჯერ გაგზავნის დაბლოკვა
                                            if (button.prop('disabled')) {
                                                return;
                                            }

                                            button.prop('disabled', true);

                                            modal.find('.discrepancy-spinner')
                                                .removeClass('d-none');

                                            button.find('.submit-label')
                                                .text('იგზავნება...');

                                            $.ajax({
                                                url: '{{ route("admin.orders.discrepancies.store") }}',
                                                type: 'POST',
                                                data: formData,
                                                processData: false,
                                                contentType: false,
                                                dataType: 'json',

                                                success: function (res) {

                                                    if (res.success) {

                                                        bootstrap.Modal
                                                            .getOrCreateInstance(modal[0])
                                                            .hide();

                                                        Swal.fire({
                                                            icon: 'success',
                                                            title: 'საკითხი გაგზავნილია!',
                                                            text: res.message || 'უზუსტობა წარმატებით დაფიქსირდა.',
                                                            confirmButtonColor: '#ff6200',
                                                            confirmButtonText: 'კარგი'
                                                        }).then(() => {
                                                            (window.gmSoft?window.gmSoft():location.reload());
                                                        });

                                                    } else {

                                                        Swal.fire({
                                                            icon: 'warning',
                                                            title: 'შეცდომა',
                                                            text: res.message || 'საკითხი ვერ გაიგზავნა.'
                                                        });
                                                    }
                                                },

                                                error: function (xhr) {

                                                    console.error('Discrepancy AJAX Error:', {
                                                        status: xhr.status,
                                                        response: xhr.responseJSON || xhr.responseText
                                                    });

                                                    let message = 'დაფიქსირდა შეცდომა.';

                                                    if (xhr.status === 422 && xhr.responseJSON?.errors) {

                                                        message = Object.values(xhr.responseJSON.errors)
                                                            .flat()
                                                            .join('\n');

                                                    } else if (xhr.responseJSON?.message) {

                                                        message = xhr.responseJSON.message;
                                                    }

                                                    Swal.fire({
                                                        icon: 'error',
                                                        title: 'შეცდომა',
                                                        text: message
                                                    });
                                                },

                                                complete: function () {

                                                    button.prop('disabled', false);

                                                    modal.find('.discrepancy-spinner')
                                                        .addClass('d-none');

                                                    button.find('.submit-label')
                                                        .text('➤ საკითხის გაგზავნა');
                                                }
                                            });

                                        });

                                });
                            </script>
                            <style>
                                .discrepancy-modal-content {
                                    border: none;
                                    border-radius: 16px;
                                    overflow: hidden;
                                }

                                .discrepancy-modal-content .modal-header {
                                    border-bottom: 1px solid #eef0f4;
                                    padding: 18px;
                                }

                                .discrepancy-modal-content .modal-body {
                                    padding: 18px;
                                }

                                .discrepancy-product {
                                    display: flex;
                                    align-items: center;
                                    gap: 12px;
                                    padding: 12px;
                                    background: #f7f8fb;
                                    border-radius: 10px;
                                }

                                .discrepancy-product img {
                                    width: 80px;
                                    height: 80px;
                                    object-fit: contain;
                                    border-radius: 8px;
                                    background: #fff;
                                }

                                .discrepancy-qty-control {
                                    display: flex;
                                    height: 48px;
                                    overflow: hidden;
                                    border: 1px solid #dce1e9;
                                    border-radius: 9px;
                                }

                                .discrepancy-qty-control button {
                                    width: 65px;
                                    border: 0;
                                    background: #f5f7fc;
                                    color: #1363e8;
                                    font-size: 25px;
                                    font-weight: 600;
                                }

                                .discrepancy-qty-control input {
                                    flex: 1;
                                    width: 60px;
                                    min-width: 0;
                                    border: 0;
                                    border-left: 1px solid #dce1e9;
                                    border-right: 1px solid #dce1e9;
                                    text-align: center;
                                    font-size: 20px;
                                    font-weight: 700;
                                    outline: none;
                                    appearance: textfield;
                                    -moz-appearance: textfield;
                                }

                                .discrepancy-qty-control input::-webkit-inner-spin-button,
                                .discrepancy-qty-control input::-webkit-outer-spin-button {
                                    -webkit-appearance: none;
                                    margin: 0;
                                }

                                .discrepancy-photos-preview {
                                    display: grid;
                                    grid-template-columns: repeat(4, 1fr);
                                    gap: 8px;
                                    margin-top: 12px;
                                }

                                .discrepancy-photos-preview img {
                                    width: 100%;
                                    height: 75px;
                                    object-fit: cover;
                                    border-radius: 7px;
                                    border: 1px solid #e4e6eb;
                                }

                                .btn-discrepancy-submit {
                                    background: #ff6200;
                                    color: white;
                                    padding: 13px;
                                    font-weight: 600;
                                    border-radius: 9px;
                                }

                                .btn-discrepancy-submit:hover {
                                    background: #e85700;
                                    color: #fff;
                                }

                                .btn-discrepancy-submit:disabled {
                                    opacity: .65;
                                }


                                .product-qty-section {
                                    width: 100%;
                                }

                                .btn-report-discrepancy {
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    gap: 10px;

                                    width: 100%;
                                    padding: 13px 15px;

                                    background: #ff6200;
                                    color: #fff;

                                    border: 2px solid #ff6200;
                                    border-radius: 9px;

                                    font-size: 13px;
                                    font-weight: 700;

                                    cursor: pointer;
                                    transition: .2s;
                                }

                                .btn-report-discrepancy:hover {
                                    background: #e95700;
                                    color: #fff;
                                }

                                .btn-report-discrepancy.discrepancy-sent {
                                    background: #16a34a !important;
                                    border-color: #16a34a !important;
                                    color: #fff !important;
                                    cursor: not-allowed !important;
                                    opacity: 1 !important;
                                }



                                .btn-report-discrepancy.discrepancy-sent:hover {
                                    background: #16a34a !important;
                                    color: #fff !important;
                                }

                                .report-icon {
                                    font-size: 21px;
                                }

                                .qty-attempt-message {
                                    font-size: 12px;
                                }
                            </style>
                            @endonce
