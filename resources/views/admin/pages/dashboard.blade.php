@extends('admin.layouts.app')

@section('content')

@php
    $ratingStats = $user->getRatingStatistics();

    $ratingPercent = (float) ($ratingStats['percentage'] ?? 0);
    $ratingCount   = (int) ($ratingStats['rating_count'] ?? 0);

    // ვიზუალურად 0-100 დიაპაზონში დავტოვოთ.
    $ratingPercentForChart = max(0, min(100, $ratingPercent));
@endphp

<style>
    :root {
        --rating-bg: #f5f7fb;
        --rating-panel: #ffffff;
        --rating-text: #172033;
        --rating-muted: #7c879c;
        --rating-line: #e8edf4;

        --rating-primary: #3d74f6;
        --rating-primary-soft: #edf3ff;

        --rating-green: #20b26b;
        --rating-green-soft: #eaf9f1;

        --rating-red: #e84d5b;
        --rating-red-soft: #fff0f2;

        --rating-orange: #ff9f43;
        --rating-orange-soft: #fff5e9;

        --rating-shadow: 0 18px 45px rgba(31, 45, 74, .08);
        --rating-radius: 22px;
    }

    * {
        box-sizing: border-box;
    }

    .employee-rating-page {
        padding: 0 30px 32px;
        color: var(--rating-text);
    }

    .rating-page-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
        margin-bottom: 20px;
    }

    .rating-page-head h1 {
        margin: 0;
        font-size: clamp(26px, 3vw, 36px);
        line-height: 1.15;
        font-weight: 800;
        letter-spacing: -.035em;
    }

    .rating-page-head p {
        margin: 7px 0 0;
        color: var(--rating-muted);
        font-size: 14px;
        line-height: 1.6;
    }

    .print-btn {
        display: inline-flex;
        align-items: center;
        gap: 9px;
        border: 1px solid var(--rating-line);
        background: #fff;
        color: #344054;
        border-radius: 14px;
        padding: 11px 15px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 8px 25px rgba(31, 45, 74, .05);
        transition: .2s ease;
        white-space: nowrap;
    }

    .print-btn:hover {
        transform: translateY(-1px);
        border-color: #d8e0eb;
        box-shadow: 0 12px 30px rgba(31, 45, 74, .09);
    }

    .print-btn svg {
        width: 18px;
        height: 18px;
    }

    .rating-panel {
        background: rgba(255, 255, 255, .96);
        border: 1px solid rgba(225, 232, 241, .95);
        border-radius: var(--rating-radius);
        box-shadow: var(--rating-shadow);
    }

    /* PROFILE */
    .employee-profile {
        display: grid;
        grid-template-columns: minmax(0, 1.15fr) minmax(330px, .85fr);
        overflow: hidden;
        margin-bottom: 18px;
    }

    .employee-profile-main,
    .employee-profile-meta {
        padding: 25px;
    }

    .employee-profile-main {
        display: flex;
        align-items: flex-start;
        gap: 20px;
    }

    .employee-profile-meta {
        border-left: 1px solid var(--rating-line);
        display: grid;
        align-content: center;
        gap: 15px;
        background:
            radial-gradient(circle at 100% 0, rgba(61, 116, 246, .08), transparent 38%),
            #fff;
    }

    .employee-avatar {
        width: 92px;
        height: 92px;
        flex: 0 0 92px;
        border-radius: 26px;
        display: grid;
        place-items: center;
        color: #b58d31;
        background: linear-gradient(145deg, #fffaf0, #f4e3b9);
        border: 1px solid rgba(193, 153, 61, .14);
        box-shadow: inset 0 0 0 5px rgba(255, 255, 255, .45);
    }

    .employee-avatar svg {
        width: 43px;
        height: 43px;
    }

    .employee-name {
        margin: 2px 0 18px;
        font-size: 25px;
        line-height: 1.25;
        font-weight: 800;
        letter-spacing: -.02em;
    }

    .employee-info-grid {
        display: grid;
        grid-template-columns: 150px minmax(0, 1fr);
        gap: 10px 18px;
        margin: 0;
        font-size: 14px;
    }

    .employee-info-grid dt {
        margin: 0;
        color: #667085;
        font-weight: 600;
    }

    .employee-info-grid dd {
        margin: 0;
        color: #344054;
        font-weight: 600;
        word-break: break-word;
    }

    .profile-meta-row {
        display: grid;
        grid-template-columns: 38px 108px minmax(0, 1fr);
        align-items: center;
        gap: 8px;
    }

    .profile-meta-icon {
        width: 38px;
        height: 38px;
        border-radius: 12px;
        display: grid;
        place-items: center;
        background: #f6f8fb;
        color: #41516e;
    }

    .profile-meta-icon svg {
        width: 19px;
        height: 19px;
    }

    .profile-meta-label {
        color: #7a869a;
        font-size: 13px;
        font-weight: 600;
    }

    .profile-meta-value {
        min-width: 0;
        color: #344054;
        font-size: 14px;
        font-weight: 700;
        word-break: break-word;
    }

    .status-wrap {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
    }

    .status-badge {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        width: max-content;
        border-radius: 999px;
        padding: 8px 11px;
        font-size: 12px;
        font-weight: 800;
    }

    .status-badge::before {
        content: "";
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: currentColor;
        box-shadow: 0 0 0 4px currentColor;
        opacity: .85;
    }

    .status-badge.active {
        background: var(--rating-green-soft);
        color: #15985a;
    }

    .status-badge.inactive {
        background: var(--rating-red-soft);
        color: #cf3f4d;
    }

    .deactivate-btn {
        border: 0;
        background: var(--rating-red-soft);
        color: #c9414e;
        border-radius: 11px;
        padding: 8px 11px;
        font-size: 12px;
        font-weight: 800;
        cursor: pointer;
        transition: .2s ease;
    }

    .deactivate-btn:hover {
        background: #ffe4e8;
    }

    .deactivate-btn:disabled {
        opacity: .65;
        cursor: not-allowed;
    }

    /* SUMMARY */
    .rating-summary {
        display: grid;
        grid-template-columns: minmax(280px, .8fr) minmax(0, 1.2fr);
        gap: 18px;
        margin-bottom: 18px;
    }

    .rating-score-card,
    .latest-ratings-card {
        padding: 25px;
        min-height: 290px;
    }

    .card-heading {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 14px;
        margin-bottom: 20px;
    }

    .card-heading h2 {
        margin: 0;
        font-size: 20px;
        line-height: 1.3;
        font-weight: 800;
        letter-spacing: -.02em;
    }

    .card-heading p {
        margin: 6px 0 0;
        color: var(--rating-muted);
        font-size: 13px;
        line-height: 1.55;
    }

    .donut-wrap {
        position: relative;
        width: 210px;
        height: 210px;
        margin: 3px auto 0;
        display: grid;
        place-items: center;
    }

    .donut {
        --value: 0;
        width: 210px;
        height: 210px;
        border-radius: 50%;
        background:
            conic-gradient(
                var(--rating-green) calc(var(--value) * 1%),
                #edf1f5 0
            );
        box-shadow: 0 16px 35px rgba(32, 178, 107, .13);
        position: relative;
    }

    .donut::after {
        content: "";
        position: absolute;
        inset: 18px;
        border-radius: 50%;
        background: #fff;
        border: 1px solid #edf1f5;
    }

    .donut-center {
        position: absolute;
        z-index: 2;
        text-align: center;
    }

    .donut-center strong {
        display: block;
        font-size: 39px;
        line-height: 1;
        font-weight: 900;
        letter-spacing: -.045em;
    }

    .donut-center span {
        display: block;
        margin-top: 8px;
        color: #667085;
        font-size: 13px;
        font-weight: 700;
    }

    /* LATEST / TOTAL */
    .latest-ratings-card {
        position: relative;
        overflow: hidden;
        background:
            radial-gradient(circle at 100% 0, rgba(61, 116, 246, .11), transparent 38%),
            #fff;
    }

    .latest-ratings-card::after {
        content: "";
        position: absolute;
        right: -80px;
        bottom: -110px;
        width: 260px;
        height: 260px;
        border-radius: 50%;
        background: rgba(61, 116, 246, .035);
        pointer-events: none;
    }

    .total-ratings-box {
        position: relative;
        z-index: 1;
        display: grid;
        grid-template-columns: 74px minmax(0, 1fr);
        align-items: center;
        gap: 18px;
        padding: 22px;
        border-radius: 18px;
        background: linear-gradient(135deg, #f8fbff, #edf4ff);
        border: 1px solid #dce8ff;
        margin-bottom: 16px;
    }

    .total-ratings-icon {
        width: 74px;
        height: 74px;
        border-radius: 20px;
        display: grid;
        place-items: center;
        color: var(--rating-primary);
        background: #fff;
        border: 1px solid #dce8ff;
        box-shadow: 0 10px 25px rgba(61, 116, 246, .10);
    }

    .total-ratings-icon svg {
        width: 34px;
        height: 34px;
    }

    .total-ratings-copy span {
        display: block;
        margin-bottom: 4px;
        color: #63718a;
        font-size: 13px;
        font-weight: 700;
    }

    .total-ratings-copy strong {
        display: block;
        font-size: clamp(34px, 4vw, 48px);
        line-height: 1;
        font-weight: 900;
        letter-spacing: -.045em;
        color: #21345b;
    }

    .total-ratings-copy small {
        display: block;
        margin-top: 8px;
        color: #7b879a;
        font-size: 12px;
        line-height: 1.5;
    }

    .rating-mini-grid {
        position: relative;
        z-index: 1;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
    }

    .rating-mini-card {
        border: 1px solid var(--rating-line);
        border-radius: 16px;
        padding: 16px;
        background: rgba(255, 255, 255, .85);
    }

    .rating-mini-card span {
        display: block;
        color: #7a8699;
        font-size: 12px;
        font-weight: 700;
        margin-bottom: 6px;
    }

    .rating-mini-card strong {
        display: block;
        font-size: 24px;
        line-height: 1.2;
        font-weight: 900;
        color: #2f3e5e;
    }

    .empty-note {
        position: relative;
        z-index: 1;
        margin-top: 14px;
        padding: 14px 16px;
        border-radius: 14px;
        background: #fafbfc;
        border: 1px dashed #dce3ec;
        color: #7a8699;
        font-size: 13px;
        line-height: 1.6;
    }

    @media (max-width: 980px) {
        .employee-profile,
        .rating-summary {
            grid-template-columns: 1fr;
        }

        .employee-profile-meta {
            border-left: 0;
            border-top: 1px solid var(--rating-line);
        }
    }

    @media (max-width: 680px) {
        .employee-rating-page {
            padding: 0 0 24px;
        }

        .rating-page-head {
            align-items: flex-start;
        }

        .print-btn {
            display: none;
        }

        .employee-profile-main,
        .employee-profile-meta,
        .rating-score-card,
        .latest-ratings-card {
            padding: 18px;
        }

        .employee-profile-main {
            flex-direction: column;
        }

        .employee-avatar {
            width: 78px;
            height: 78px;
            flex-basis: 78px;
            border-radius: 22px;
        }

        .employee-info-grid {
            grid-template-columns: 1fr;
            gap: 4px;
        }

        .employee-info-grid dd {
            margin-bottom: 8px;
        }

        .profile-meta-row {
            grid-template-columns: 38px minmax(0, 1fr);
        }

        .profile-meta-label,
        .profile-meta-value {
            grid-column: 2;
        }

        .profile-meta-label {
            margin-bottom: -4px;
        }

        .donut-wrap,
        .donut {
            width: 185px;
            height: 185px;
        }

        .donut::after {
            inset: 16px;
        }

        .donut-center strong {
            font-size: 34px;
        }

        .total-ratings-box {
            grid-template-columns: 58px minmax(0, 1fr);
            gap: 14px;
            padding: 17px;
        }

        .total-ratings-icon {
            width: 58px;
            height: 58px;
            border-radius: 16px;
        }

        .total-ratings-icon svg {
            width: 28px;
            height: 28px;
        }
    }

    @media print {
        .page-content {
            padding-top: 0 !important;
        }

        .employee-rating-page {
            padding: 0;
        }

        .print-btn,
        .deactivate-btn {
            display: none !important;
        }

        .rating-panel {
            box-shadow: none;
            break-inside: avoid;
        }
    }
</style>

<div class="page-content">
    <div class="container-fluid">
        <div class="employee-rating-page">

            <div class="rating-page-head">
                <div>
                    <h1>თანამშრომლის შეფასებები</h1>
                    <p>თანამშრომლის პროფილი, საერთო შეფასება და შეფასებების სრული სტატისტიკა</p>
                </div>

                <button type="button" class="print-btn" id="printBtn">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                        <path d="M7 8V3h10v5"></path>
                        <rect x="5" y="14" width="14" height="7" rx="1.5"></rect>
                        <path d="M5 17H3V9h18v8h-2"></path>
                        <path d="M17 12h.01"></path>
                    </svg>
                    ბეჭდვა / PDF
                </button>
            </div>

            <section class="rating-panel employee-profile">
                <div class="employee-profile-main">
                    <div class="employee-avatar" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                            <circle cx="12" cy="8" r="4"></circle>
                            <path d="M4.5 21a7.5 7.5 0 0 1 15 0"></path>
                        </svg>
                    </div>

                    <div style="min-width:0; flex:1;">
                        <h2 class="employee-name">{{ $user->full_name }}</h2>

                        <dl class="employee-info-grid">
                            <dt>სახელი, გვარი:</dt>
                            <dd>{{ $user->full_name }}</dd>

                            <dt>ელ.ფოსტა:</dt>
                            <dd>{{ $user->email ?? '-' }}</dd>

                            <dt>მობილური:</dt>
                            <dd>{{ $user->tel ?? '-' }}</dd>

                            <dt>პირადი ნომერი:</dt>
                            <dd>{{ $user->personal_num ?? '-' }}</dd>
                        </dl>
                    </div>
                </div>

                <div class="employee-profile-meta">

                    <div class="profile-meta-row">
                        <div class="profile-meta-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                                <path d="M4 10h16v10H4z"></path>
                                <path d="M3 10l2-6h14l2 6"></path>
                                <path d="M8 10V6m8 4V6"></path>
                            </svg>
                        </div>
                        <span class="profile-meta-label">ფილიალი</span>
                        <span class="profile-meta-value">{{ $user->stock->address ?? '-' }}</span>
                    </div>

                    <div class="profile-meta-row">
                        <div class="profile-meta-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                                <rect x="3" y="7" width="18" height="13" rx="2"></rect>
                                <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </div>
                        <span class="profile-meta-label">პოზიცია</span>
                        <span class="profile-meta-value">მოლარე</span>
                    </div>

                    <div class="profile-meta-row">
                        <div class="profile-meta-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                                <rect x="3" y="5" width="18" height="16" rx="2"></rect>
                                <path d="M8 3v4M16 3v4M3 10h18"></path>
                            </svg>
                        </div>
                        <span class="profile-meta-label">რეგისტრაცია</span>
                        <span class="profile-meta-value">
                            {{ optional($user->created_at)->format('d.m.Y H:i') ?? '-' }}
                        </span>
                    </div>

                    <div class="profile-meta-row">
                        <div class="profile-meta-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                                <circle cx="12" cy="8" r="3"></circle>
                                <path d="M6 21a6 6 0 0 1 12 0"></path>
                            </svg>
                        </div>
                        <span class="profile-meta-label">სტატუსი</span>

                        <div class="profile-meta-value status-wrap">
                            @if($user->is_admin)
                                <span class="status-badge active">აქტიურია</span>

                                <button
                                    type="button"
                                    class="deactivate-btn"
                                    id="employeeStatusBtn"
                                    data-url="{{ route('admin.user.deactivate', $user->id) }}"
                                >
                                    სტატუსის შეწყვეტა
                                </button>
                            @else
                                <span class="status-badge inactive">არააქტიური</span>
                            @endif
                        </div>
                    </div>

                </div>
            </section>

            <div class="rating-summary">

                <section class="rating-panel rating-score-card">
                    <div class="card-heading">
                        <div>
                            <h2>საერთო შეფასება</h2>
                            <p>ყველა მიღებული შეფასების საერთო პროცენტული მაჩვენებელი</p>
                        </div>
                    </div>

                    <div class="donut-wrap">
                        <div
                            class="donut"
                            id="ratingDonut"
                            style="--value: {{ $ratingPercentForChart }};"
                        ></div>

                        <div class="donut-center">
                            <strong>{{ rtrim(rtrim(number_format($ratingPercent, 1, '.', ''), '0'), '.') }}%</strong>
                            <span>საერთო შეფასება</span>
                        </div>
                    </div>
                </section>

                <section class="rating-panel latest-ratings-card">
                    <div class="card-heading">
                        <div>
                            <h2>ბოლო შეფასებები</h2>
                            <p>ამ თანამშრომელზე დაფიქსირებული შეფასებების სრული რაოდენობა</p>
                        </div>
                    </div>

                    <div class="total-ratings-box">
                        <div class="total-ratings-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                                <path d="M8 3h8"></path>
                                <path d="M9 3v3h6V3"></path>
                                <rect x="5" y="5" width="14" height="16" rx="2"></rect>
                                <path d="M8.5 11h7M8.5 15h7"></path>
                            </svg>
                        </div>

                        <div class="total-ratings-copy">
                            <span>სულ შეფასებები</span>
                            <strong>{{ number_format($ratingCount) }}</strong>
                            <small>
                                რაოდენობა ავტომატურად მოდის
                                <!-- <b>getRatingStatistics()['rating_count']</b>-დან. -->
                            </small>
                        </div>
                    </div>

                    <div class="rating-mini-grid">
                        <div class="rating-mini-card">
                            <span>საერთო შეფასება</span>
                            <strong>{{ rtrim(rtrim(number_format($ratingPercent, 1, '.', ''), '0'), '.') }}%</strong>
                        </div>

                        <div class="rating-mini-card">
                            <span>შეფასებების რაოდენობა</span>
                            <strong>{{ number_format($ratingCount) }}</strong>
                        </div>
                    </div>

                    @if($ratingCount === 0)
                        <div class="empty-note">
                            ამ თანამშრომელზე შეფასება ჯერ არ არის დაფიქსირებული.
                        </div>
                    @endif
                </section>

            </div>

        </div>
    </div>
</div>

<script>
    document.addEventListener('DOMContentLoaded', function () {
        const printBtn = document.getElementById('printBtn');
        const employeeStatusBtn = document.getElementById('employeeStatusBtn');

        if (printBtn) {
            printBtn.addEventListener('click', function () {
                window.print();
            });
        }

        if (employeeStatusBtn) {
            employeeStatusBtn.addEventListener('click', async function () {
                const confirmed = confirm(
                    'ნამდვილად გსურთ თანამშრომლის სტატუსის არააქტიურზე შეცვლა?'
                );

                if (!confirmed) {
                    return;
                }

                const button = this;
                const originalText = button.textContent;

                button.disabled = true;
                button.textContent = 'მუშავდება...';

                try {
                    const response = await fetch(button.dataset.url, {
                        method: 'POST',
                        headers: {
                            'X-CSRF-TOKEN': '{{ csrf_token() }}',
                            'Accept': 'application/json',
                            'Content-Type': 'application/json'
                        }
                    });

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message || 'დაფიქსირდა შეცდომა');
                    }

                    window.location.reload();

                } catch (error) {
                    console.error(error);

                    alert(
                        error.message ||
                        'სტატუსის შეცვლისას დაფიქსირდა შეცდომა.'
                    );

                    button.disabled = false;
                    button.textContent = originalText;
                }
            });
        }
    });
</script>

@endsection
