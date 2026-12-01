@extends('admin.layouts.app')

@push('css')
    <link href="{{ asset('admin/libs/datatables.net-bs4/css/dataTables.bootstrap4.min.css') }}"
          rel="stylesheet"
          type="text/css"/>

    <link href="{{ asset('admin/libs/datatables.net-buttons-bs4/css/buttons.bootstrap4.min.css') }}"
          rel="stylesheet"
          type="text/css"/>

    <link href="{{ asset('admin/libs/datatables.net-responsive-bs4/css/responsive.bootstrap4.min.css') }}"
          rel="stylesheet"
          type="text/css"/>

    <link href="{{ asset('/admin/libs/select2/css/select2.min.css') }}"
          rel="stylesheet"
          type="text/css"/>

    <link rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.1/font/bootstrap-icons.min.css">

    <style>

        :root {
            --ticket-primary: #1684f8;
            --ticket-primary-dark: #0866ce;
            --ticket-primary-soft: #edf6ff;

            --ticket-bg: #f5f7fb;
            --ticket-card: #ffffff;

            --ticket-text: #172033;
            --ticket-muted: #7d8798;

            --ticket-border: #e7ebf1;

            --ticket-green: #18b978;
            --ticket-orange: #f59e0b;
            --ticket-red: #ef4444;

            --ticket-shadow:
                    0 10px 35px rgba(27, 39, 61, .055);
        }


        /*
        |--------------------------------------------------------------------------
        | General
        |--------------------------------------------------------------------------
        */

        .ticket-page {
            max-width: 1500px;
            margin: 0 auto;
        }

        .ticket-card {
            background: var(--ticket-card);
            border: 1px solid var(--ticket-border);
            border-radius: 18px;
            box-shadow: var(--ticket-shadow);
        }


        /*
        |--------------------------------------------------------------------------
        | Header
        |--------------------------------------------------------------------------
        */

        .ticket-main-header {
            position: relative;
            overflow: hidden;

            padding: 26px;

            background:
                    radial-gradient(
                            circle at top right,
                            rgba(22, 132, 248, .10),
                            transparent 35%
                    ),
                    #fff;

            border: 1px solid var(--ticket-border);
            border-radius: 22px;

            box-shadow:
                    0 12px 40px rgba(25, 42, 70, .06);

            margin-bottom: 20px;
        }


        .ticket-main-header::before {
            content: "";
            position: absolute;

            width: 230px;
            height: 230px;

            right: -100px;
            top: -120px;

            border-radius: 50%;

            background:
                    rgba(22, 132, 248, .06);
        }


        .ticket-header-row {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;

            gap: 25px;

            position: relative;
            z-index: 2;
        }


        .ticket-title-wrap {
            display: flex;
            align-items: flex-start;

            gap: 15px;
        }


        .ticket-main-icon {
            width: 56px;
            height: 56px;

            flex: 0 0 56px;

            border-radius: 17px;

            display: flex;
            align-items: center;
            justify-content: center;

            background:
                    linear-gradient(
                            135deg,
                            #eaf5ff,
                            #dbeeff
                    );

            color: var(--ticket-primary);

            font-size: 26px;
        }


        .ticket-title {
            font-size: 23px;

            font-weight: 800;

            color: var(--ticket-text);

            margin: 1px 0 5px;

            letter-spacing: -.3px;
        }


        .ticket-subtitle {
            display: flex;
            flex-wrap: wrap;

            align-items: center;

            gap: 7px;

            font-size: 12px;

            color: var(--ticket-muted);
        }


        .ticket-subtitle-dot {
            width: 4px;
            height: 4px;

            background: #bec6d1;

            border-radius: 50%;
        }


        /*
        |--------------------------------------------------------------------------
        | Status
        |--------------------------------------------------------------------------
        */

        .ticket-status-wrap {
            display: flex;

            align-items: center;

            gap: 9px;

            flex-wrap: wrap;
        }


        .ticket-status-badge {
            display: inline-flex;

            align-items: center;

            gap: 6px;

            padding: 7px 12px;

            border-radius: 30px;

            font-size: 12px;

            font-weight: 700;
        }


        .ticket-status-select {
            min-width: 155px;

            height: 38px;

            border: 1px solid #dce2ea;

            border-radius: 10px;

            padding-left: 12px;

            font-size: 12px;

            background-color: #fff;

            box-shadow: none !important;
        }


        .ticket-status-select:focus {
            border-color: var(--ticket-primary);

            box-shadow:
                    0 0 0 3px rgba(22, 132, 248, .08) !important;
        }


        /*
        |--------------------------------------------------------------------------
        | Info grid
        |--------------------------------------------------------------------------
        */

        .ticket-info-grid {
            display: grid;

            grid-template-columns:
                repeat(4, minmax(0, 1fr));

            gap: 12px;

            margin-top: 22px;

            position: relative;
            z-index: 2;
        }


        .ticket-info-box {
            min-height: 82px;

            display: flex;

            align-items: center;

            gap: 12px;

            padding: 14px;

            background:
                    rgba(255, 255, 255, .78);

            border: 1px solid #e8edf3;

            border-radius: 14px;

            transition:
                    transform .2s ease,
                    border-color .2s ease,
                    box-shadow .2s ease;
        }


        .ticket-info-box:hover {
            transform: translateY(-2px);

            border-color: #d4e4f6;

            box-shadow:
                    0 9px 24px rgba(26, 44, 75, .05);
        }


        .ticket-info-icon {
            width: 42px;
            height: 42px;

            flex: 0 0 42px;

            border-radius: 12px;

            display: flex;

            align-items: center;

            justify-content: center;

            font-size: 18px;

            background: var(--ticket-primary-soft);

            color: var(--ticket-primary);
        }


        .ticket-info-content {
            min-width: 0;
        }


        .ticket-info-label {
            display: block;

            margin-bottom: 4px;

            font-size: 10px;

            text-transform: uppercase;

            letter-spacing: .45px;

            color: #9aa3b1;

            font-weight: 700;
        }


        .ticket-info-value {
            display: block;

            font-size: 13px;

            font-weight: 700;

            color: #2d384a;

            line-height: 1.35;

            word-break: break-word;
        }


        /*
        |--------------------------------------------------------------------------
        | Priority
        |--------------------------------------------------------------------------
        */

        .ticket-priority {
            display: inline-flex;

            align-items: center;

            gap: 6px;

            padding: 5px 9px;

            border-radius: 20px;

            font-size: 11px;

            font-weight: 700;
        }


        .ticket-priority::before {
            content: "";

            width: 6px;
            height: 6px;

            border-radius: 50%;

            background: currentColor;
        }


        .ticket-priority-medium {
            color: #ad7900;
            background: #fff6d8;
        }


        .ticket-priority-hard {
            color: #c86400;
            background: #fff0dd;
        }


        .ticket-priority-critical {
            color: #d92d3d;
            background: #ffe7ea;
        }


        /*
        |--------------------------------------------------------------------------
        | Section
        |--------------------------------------------------------------------------
        */

        .ticket-section {
            background: #fff;

            border: 1px solid var(--ticket-border);

            border-radius: 18px;

            overflow: hidden;

            margin-bottom: 20px;

            box-shadow: var(--ticket-shadow);
        }


        .ticket-section-header {
            min-height: 59px;

            display: flex;

            align-items: center;

            justify-content: space-between;

            gap: 15px;

            padding: 14px 19px;

            background:
                    linear-gradient(
                            180deg,
                            #ffffff,
                            #fbfcfe
                    );

            border-bottom:
                    1px solid #edf0f4;
        }


        .ticket-section-title {
            display: flex;

            align-items: center;

            gap: 9px;

            margin: 0;

            color: #263246;

            font-size: 14px;

            font-weight: 800;
        }


        .ticket-section-title-icon {
            width: 32px;
            height: 32px;

            border-radius: 9px;

            display: flex;

            align-items: center;

            justify-content: center;

            background: #edf6ff;

            color: var(--ticket-primary);

            font-size: 16px;
        }


        .ticket-section-body {
            padding: 19px;
        }


        /*
        |--------------------------------------------------------------------------
        | Users
        |--------------------------------------------------------------------------
        */

        .ticket-users {
            display: flex;

            flex-wrap: wrap;

            gap: 9px;
        }


        .ticket-user-item {
            display: flex;

            align-items: center;

            gap: 8px;

            padding:
                    5px 8px
                    5px 5px;

            border:
                    1px solid #e7ebf1;

            border-radius: 40px;

            background: #fafbfc;
        }


        .ticket-user-avatar {
            width: 34px;
            height: 34px;

            border-radius: 50%;

            display: flex;

            align-items: center;

            justify-content: center;

            color: #fff;

            background:
                    linear-gradient(
                            135deg,
                            #1684f8,
                            #006bd6
                    );

            font-size: 12px;

            font-weight: 800;

            box-shadow:
                    0 4px 12px rgba(22, 132, 248, .20);
        }


        .ticket-user-name {
            font-size: 12px;

            color: #39465a;

            font-weight: 700;

            white-space: nowrap;
        }


        .ticket-user-remove {
            width: 22px;
            height: 22px;

            display: flex;

            align-items: center;

            justify-content: center;

            padding: 0;

            border: 0;

            border-radius: 50%;

            background: #ffe6e9;

            color: #e22d40;

            font-size: 14px;

            transition: .18s;
        }


        .ticket-user-remove:hover {
            color: #fff;

            background: #e22d40;
        }


        /*
        |--------------------------------------------------------------------------
        | Add user
        |--------------------------------------------------------------------------
        */

        .ticket-add-user {
            margin-top: 17px;

            padding-top: 17px;

            border-top:
                    1px solid #edf0f4;
        }


        .ticket-add-user-form {
            display: flex;

            gap: 8px;

            max-width: 430px;

            align-items: center;
        }


        .ticket-add-btn {
            min-height: 38px;

            border-radius: 9px;

            padding:
                    7px 15px;

            display: flex;

            align-items: center;

            justify-content: center;

            gap: 5px;
        }


        /*
        |--------------------------------------------------------------------------
        | Chat
        |--------------------------------------------------------------------------
        */

        .ticket-chat-box {
            min-height: 200px;

            max-height: 650px;

            overflow-y: auto;

            padding: 20px;

            background:
                    linear-gradient(
                            180deg,
                            #f8fafc,
                            #fbfcfe
                    );
        }


        .ticket-chat-box::-webkit-scrollbar {
            width: 6px;
        }


        .ticket-chat-box::-webkit-scrollbar-thumb {
            background: #d4dae3;
            border-radius: 20px;
        }


        .ticket-message {
            display: flex;

            gap: 10px;

            margin-bottom: 19px;
        }
        /* სხვისი შეტყობინება */
        .ticket-message-other {
            justify-content: flex-start;
        }


        /* ჩემი შეტყობინება */
        .ticket-message-mine {
            justify-content: flex-end;
        }


        /* ჩემი ტექსტიც მარჯვნივ */
        .ticket-message-mine .ticket-message-inner {
            display: flex;
            flex-direction: column;
            align-items: flex-end;
        }


        /* სხვისი */
        .ticket-message-other .ticket-message-inner {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
        }


        /* საერთო bubble */
        .ticket-message-bubble {
            max-width: 650px;

            padding: 11px 14px;

            font-size: 13px;
            line-height: 1.6;

            word-break: break-word;
        }


        /* სხვისი bubble */
        .ticket-message-other .ticket-message-bubble {
            background: #ffffff;

            color: #344054;

            border: 1px solid #e3e8ef;

            border-radius: 5px 15px 15px 15px;

            box-shadow:
                    0 3px 12px rgba(31, 45, 61, .04);
        }


        /* ჩემი bubble */
        .ticket-message-mine .ticket-message-bubble {
            background: #1684f8;

            color: #ffffff;

            border: 0;

            border-radius: 15px 5px 15px 15px;

            box-shadow:
                    0 5px 15px rgba(22, 132, 248, .18);
        }


        /* ჩემი სახელიც და დრო მარჯვნივ */
        .ticket-message-mine .ticket-message-head {
            text-align: right;
        }


        /* მეორე მომხმარებლის */
        .ticket-message-other .ticket-message-head {
            text-align: left;
        }


        /* message header */
        .ticket-message-head {
            margin-bottom: 5px;

            font-size: 11px;

            color: #8b94a4;
        }


        /* ჩემი სახელის ფერი */
        .ticket-message-mine .ticket-message-head strong {
            color: #536176;
        }


        /* avatar */
        .ticket-message-avatar {
            width: 34px;
            height: 34px;

            flex: 0 0 34px;

            display: flex;
            align-items: center;
            justify-content: center;

            border-radius: 50%;

            background:
                    linear-gradient(
                            135deg,
                            #1684f8,
                            #0870da
                    );

            color: #fff;

            font-size: 11px;
            font-weight: 800;
        }

        .ticket-message:last-child {
            margin-bottom: 0;
        }


        .ticket-message-avatar {
            width: 36px;
            height: 36px;

            flex: 0 0 36px;

            display: flex;

            align-items: center;

            justify-content: center;

            border-radius: 50%;

            background:
                    linear-gradient(
                            135deg,
                            #1684f8,
                            #0870da
                    );

            color: #fff;

            font-size: 12px;

            font-weight: 800;
        }


        .ticket-message-inner {
            max-width: 78%;
        }


        .ticket-message-head {
            margin-bottom: 5px;

            font-size: 11px;

            color: #8b94a4;
        }


        .ticket-message-head strong {
            color: #4a5669;

            font-weight: 700;
        }


        .ticket-message-bubble {
            padding: 11px 14px;

            border-radius:
                    4px 14px 14px 14px;

            border:
                    1px solid #e3e8ef;

            background: #fff;

            color: #354256;

            font-size: 13px;

            line-height: 1.6;

            box-shadow:
                    0 3px 14px rgba(31, 45, 61, .035);
        }


        .ticket-message-image {
            display: block;

            max-width: 230px;
            max-height: 200px;

            object-fit: cover;

            border-radius: 10px;

            border:
                    1px solid #e2e7ed;

            margin-top: 10px;

            transition: .2s;
        }


        .ticket-message-image:hover {
            transform: scale(1.02);
        }


        /*
        |--------------------------------------------------------------------------
        | Message form
        |--------------------------------------------------------------------------
        */

        .ticket-message-form {
            padding: 18px;

            background: #fff;

            border-top:
                    1px solid #edf0f4;
        }


        .ticket-file-input {
            margin-bottom: 12px;
        }


        .ticket-file-input label {
            color: #7a8495;

            font-size: 11px;

            font-weight: 700;

            margin-bottom: 6px;
        }


        .ticket-send-wrap {
            display: flex;

            gap: 8px;

            align-items: stretch;
        }


        .ticket-send-input {
            min-height: 44px;

            border:
                    1px solid #dde3eb;

            border-radius: 11px !important;

            padding-left: 14px;

            font-size: 13px;

            box-shadow: none !important;
        }


        .ticket-send-input:focus {
            border-color:
                    var(--ticket-primary);
        }


        .ticket-send-btn {
            min-width: 125px;

            border: 0;

            border-radius: 11px !important;

            background:
                    linear-gradient(
                            135deg,
                            #1684f8,
                            #0872dc
                    );

            color: #fff;

            font-size: 12px;

            font-weight: 700;

            box-shadow:
                    0 7px 18px rgba(22, 132, 248, .18);
        }


        .ticket-send-btn:hover {
            color: #fff;

            filter: brightness(.97);
        }


        /*
        |--------------------------------------------------------------------------
        | Tables
        |--------------------------------------------------------------------------
        */

        .ticket-table {
            margin-bottom: 0;
        }


        .ticket-table thead th {
            padding:
                    12px 18px;

            border-bottom:
                    1px solid #e8ecf2;

            background: #f8fafc;

            color: #8993a3;

            font-size: 10px;

            font-weight: 800;

            text-transform: uppercase;

            letter-spacing: .45px;
        }


        .ticket-table tbody td {
            padding:
                    13px 18px;

            vertical-align: middle;

            border-color:
                    #edf0f4;

            color: #455267;

            font-size: 12px;
        }


        .ticket-table tbody tr:hover {
            background: #fbfcfe;
        }


        .ticket-history-user {
            display: flex;

            align-items: center;

            gap: 8px;
        }


        .ticket-history-avatar {
            width: 30px;
            height: 30px;

            display: flex;

            align-items: center;

            justify-content: center;

            border-radius: 50%;

            background: #edf4fb;

            color: #4477a9;

            font-size: 10px;

            font-weight: 800;
        }


        /*
        |--------------------------------------------------------------------------
        | Empty
        |--------------------------------------------------------------------------
        */

        .ticket-empty {
            padding: 30px;

            text-align: center;

            color: #929cab;

            font-size: 12px;
        }


        .ticket-empty i {
            display: block;

            margin-bottom: 8px;

            font-size: 28px;

            color: #c5ccd6;
        }


        /*
        |--------------------------------------------------------------------------
        | Alert
        |--------------------------------------------------------------------------
        */

        .ticket-alert {
            border: 0;

            border-radius: 13px;

            padding:
                    12px 15px;

            box-shadow:
                    0 5px 20px rgba(25, 130, 80, .06);
        }


        /*
        |--------------------------------------------------------------------------
        | Select2
        |--------------------------------------------------------------------------
        */

        .select2-container {
            flex: 1;
        }


        .select2-container--default
        .select2-selection--single {
            height: 38px;

            border:
                    1px solid #dfe4eb;

            border-radius: 9px;
        }


        .select2-container--default
        .select2-selection--single
        .select2-selection__rendered {
            line-height: 36px;

            padding-left: 12px;

            font-size: 12px;
        }


        .select2-container--default
        .select2-selection--single
        .select2-selection__arrow {
            height: 36px;
        }


        /*
        |--------------------------------------------------------------------------
        | Responsive
        |--------------------------------------------------------------------------
        */

        @media(max-width: 1199px) {

            .ticket-info-grid {
                grid-template-columns:
                    repeat(2, minmax(0, 1fr));
            }

        }


        @media(max-width: 767px) {

            .ticket-main-header {
                padding: 18px;
            }


            .ticket-header-row {
                flex-direction: column;
            }


            .ticket-status-wrap {
                width: 100%;
            }


            .ticket-status-select {
                flex: 1;
            }


            .ticket-info-grid {
                grid-template-columns: 1fr;
            }


            .ticket-message-inner {
                max-width: calc(100% - 46px);
            }


            .ticket-send-wrap {
                flex-direction: column;
            }


            .ticket-send-btn {
                min-height: 43px;
            }


            .ticket-add-user-form {
                flex-direction: column;
                align-items: stretch;

                max-width: 100%;
            }


            .ticket-title {
                font-size: 19px;
            }

        }

    </style>

@endpush


@section('content')

    @php

        $labels = [
            'cancel' => 'გაუქმებული',
            'pending' => 'მიმდინარე',
            'preparing' => 'მუშავდება',
            'done' => 'შესრულებული',
            'show_user' => 'შენიშვნა',
            'completed' => 'დასრულებული'
        ];


        $badge = [
            'pending' => 'bg-warning',
            'done' => 'bg-info',
            'preparing' => 'bg-info',
            'show_user' => 'bg-success',
            'completed' => 'bg-success',
            'cancel' => 'bg-danger'
        ];


        $communicationLabels = [
            'text' => 'წერილობითი',
            'call' => 'ზარი',
            'private' => 'პირადად'
        ];


        $communicationIcons = [
            'text' => 'bi bi-chat-dots',
            'call' => 'bi bi-telephone',
            'private' => 'bi bi-person'
        ];


        $priorityLabels = [
            'medium' => 'საშუალო',
            'hard' => 'რთული',
            'critical' => 'კრიტიკულად რთული'
        ];


        $isEmployee =
            currentUser()
                ->hasRole('თანამშრომელი');


        $isAdmin =
            currentUser()
                ->hasRole('ადმინისტრატორი');


        $isShowUserStatus =
            $ticket->status === 'show_user';

    @endphp


    <div class="page-content">

        <div class="container-fluid">


            {{-- PAGE TITLE --}}

            <div class="row">

                <div class="col-12">

                    <div class="page-title-box d-sm-flex align-items-center justify-content-between">

                        <h4 class="mb-sm-0 font-size-18">

                            საკითხი #{{ $ticket->id }}

                        </h4>

                    </div>

                </div>

            </div>


            <div class="ticket-page">


                {{-- SUCCESS --}}

                @if ($message = Session::get('success'))

                    <div
                            class="alert alert-success alert-dismissible fade show ticket-alert"
                            role="alert"
                    >

                        <i class="bi bi-check-circle-fill me-1"></i>

                        <strong>
                            {{ $message }}
                        </strong>

                        <button
                                type="button"
                                class="btn-close"
                                data-bs-dismiss="alert"
                                aria-label="Close"
                        ></button>

                    </div>

                @endif


                {{-- ======================================
                     HEADER
                ======================================= --}}

                <div class="ticket-main-header">


                    <div class="ticket-header-row">


                        {{-- TITLE --}}

                        <div class="ticket-title-wrap">

                            <div class="ticket-main-icon">

                                <i class="bi bi-ticket-detailed"></i>

                            </div>


                            <div>

                                <h1 class="ticket-title">

                                    {{ $ticket->title ?? $ticket->subject?->title ?? 'საკითხი' }}


                                    @if($ticket->status == 'show_user')

                                        <i
                                                class="bi bi-exclamation-triangle-fill ms-1"
                                                style="
                                                color:#ef4444;
                                                font-size:16px;
                                            "
                                        ></i>

                                    @endif

                                </h1>


                                <div class="ticket-subtitle">

                                    <span>

                                        <i class="bi bi-hash"></i>

                                        {{ $ticket->id }}

                                    </span>


                                    <span class="ticket-subtitle-dot"></span>


                                    <span>

                                        <i class="bi bi-calendar3"></i>

                                        {{ $ticket->created_at?->format('d.m.Y') }}

                                    </span>


                                    <span class="ticket-subtitle-dot"></span>


                                    <span>

                                        <i class="bi bi-clock"></i>

                                        {{ $ticket->created_at?->format('H:i') }}

                                    </span>

                                </div>

                            </div>

                        </div>



                        {{-- STATUS --}}

                        <div class="ticket-status-wrap">

                            <span
                                    id="status-badge"
                                    class="
                                    badge
                                    ticket-status-badge
                                    {{ $badge[$ticket->status] ?? 'bg-secondary' }}
                                "
                            >

                                {{ $labels[$ticket->status] ?? $ticket->status }}

                            </span>


                            <select
                                    id="status-select"
                                    class="
                                    form-select
                                    form-select-sm
                                    ticket-status-select
                                "
                                    data-url="{{ route('admin.tickets.update',$ticket->id) }}"
                                    @if(
                                        $isEmployee &&
                                        $isShowUserStatus
                                    )
                                        disabled
                                    @endif
                            >

                                @foreach(
                                    $labels
                                    as $value => $text
                                )

                                    @if(
                                        (
                                            $value != 'completed' &&
                                            $value != 'show_user'
                                        ) ||
                                        $isAdmin
                                    )

                                        <option
                                                value="{{ $value }}"
                                                @selected(
                                                    $ticket->status == $value
                                                )
                                        >

                                            {{ $text }}

                                        </option>

                                    @endif

                                @endforeach

                            </select>

                        </div>

                    </div>



                    {{-- ======================================
                         INFO
                    ======================================= --}}

                    <div class="ticket-info-grid">


                        {{-- SUBJECT --}}

                        <div class="ticket-info-box">

                            <div class="ticket-info-icon">

                                <i class="bi bi-file-earmark-text"></i>

                            </div>


                            <div class="ticket-info-content">

                                <span class="ticket-info-label">

                                    საკითხის ტიპი

                                </span>


                                <span class="ticket-info-value">

                                    {{ $ticket->subject?->title ?? '-' }}

                                </span>

                            </div>

                        </div>



                        {{-- PHONE --}}

                        <div class="ticket-info-box">

                            <div class="ticket-info-icon">

                                <i class="bi bi-telephone"></i>

                            </div>


                            <div class="ticket-info-content">

                                <span class="ticket-info-label">

                                    ტელეფონის ნომერი

                                </span>


                                <span class="ticket-info-value">

                                    {{ $ticket->phone ?? '-' }}

                                </span>

                            </div>

                        </div>



                        {{-- COMMUNICATION --}}

                        <div class="ticket-info-box">

                            <div class="ticket-info-icon">

                                <i
                                        class="
                                        {{
                                            $communicationIcons[
                                                $ticket->communication
                                            ] ??
                                            'bi bi-chat'
                                        }}
                                    "
                                ></i>

                            </div>


                            <div class="ticket-info-content">

                                <span class="ticket-info-label">

                                    კომუნიკაციის არხი

                                </span>


                                <span class="ticket-info-value">

                                    {{
                                        $communicationLabels[
                                            $ticket->communication
                                        ] ??
                                        '-'
                                    }}

                                </span>

                            </div>

                        </div>



                        {{-- PRIORITY --}}

                        <div class="ticket-info-box">

                            <div class="ticket-info-icon">

                                <i class="bi bi-bar-chart-fill"></i>

                            </div>


                            <div class="ticket-info-content">

                                <span class="ticket-info-label">

                                    სირთულე

                                </span>


                                @if($ticket->priority)

                                    <span
                                            class="
                                            ticket-priority
                                            ticket-priority-{{ $ticket->priority }}
                                        "
                                    >

                                        {{
                                            $priorityLabels[
                                                $ticket->priority
                                            ] ??
                                            $ticket->priority
                                        }}

                                    </span>

                                @else

                                    <span class="ticket-info-value">

                                        -

                                    </span>

                                @endif

                            </div>

                        </div>

                    </div>

                </div>



                {{-- ======================================
                     USERS
                ======================================= --}}

                <div class="ticket-section">


                    <div class="ticket-section-header">

                        <div class="ticket-section-title">

                            <span class="ticket-section-title-icon">

                                <i class="bi bi-people-fill"></i>

                            </span>

                            პასუხისმგებელი თანამშრომლები

                        </div>


                        <span
                                class="badge bg-light text-secondary"
                                style="
                                border-radius:20px;
                                font-size:10px;
                            "
                        >

                            {{ $ticket->users->count() }}

                        </span>

                    </div>



                    <div class="ticket-section-body">


                        @if($ticket->users->count())


                            <div class="ticket-users">


                                @foreach($ticket->users as $user)


                                    <div class="ticket-user-item">


                                        <div class="ticket-user-avatar">

                                            {{
                                                mb_substr(
                                                    $user->name,
                                                    0,
                                                    1
                                                )
                                            }}

                                        </div>


                                        <span class="ticket-user-name">

                                            {{ $user->full_name }}

                                        </span>



                                        @if(
                                            currentUser()->hasRole(
                                                'ადმინისტრატორი'
                                            ) ||
                                            currentUser()->hasRole(
                                                'მენეჯერი'
                                            )
                                        )

                                            <button
                                                    type="button"
                                                    class="
                                                    ticket-user-remove
                                                    remove-user-btn
                                                "
                                                    data-user-id="{{ $user->id }}"
                                                    title="წაშლა"
                                            >

                                                <i class="bi bi-x"></i>

                                            </button>

                                        @endif


                                    </div>


                                @endforeach


                            </div>


                        @else


                            <div class="ticket-empty">

                                <i class="bi bi-people"></i>

                                პასუხისმგებელი თანამშრომელი
                                დამატებული არ არის.

                            </div>


                        @endif



                        @if(
                            currentUser()->hasRole(
                                'ადმინისტრატორი'
                            ) ||
                            currentUser()->hasRole(
                                'მენეჯერი'
                            )
                        )


                            <div class="ticket-add-user">


                                <form
                                        id="add-user-form"
                                        class="ticket-add-user-form"
                                >


                                    <select
                                            id="add-user-select"
                                            class="
                                            form-select
                                            form-select-sm
                                            js-example-basic-simple
                                        "
                                            required
                                    >

                                        <option value="">

                                            თანამშრომლის არჩევა...

                                        </option>


                                        @foreach($allUsers as $user)


                                            @if(
                                                !$ticket
                                                    ->users
                                                    ->contains(
                                                        $user->id
                                                    )
                                            )

                                                <option
                                                        value="{{ $user->id }}"
                                                >

                                                    {{ $user->full_name }} - {{ $user->stock->address ?? '-' }}

                                                </option>

                                            @endif


                                        @endforeach


                                    </select>


                                    <button
                                            type="submit"
                                            class="
                                            btn
                                            btn-primary
                                            btn-sm
                                            ticket-add-btn
                                        "
                                    >

                                        <i class="bi bi-person-plus"></i>

                                        დამატება

                                    </button>


                                </form>

                            </div>


                        @endif


                    </div>

                </div>



                {{-- ======================================
                     CHAT
                ======================================= --}}

                <div class="ticket-section">


                    <div class="ticket-section-header">

                        <div class="ticket-section-title">

                            <span class="ticket-section-title-icon">

                                <i class="bi bi-chat-dots-fill"></i>

                            </span>

                            მიმოწერა

                        </div>


                        <span
                                class="badge bg-light text-secondary"
                                style="
                                border-radius:20px;
                                font-size:10px;
                            "
                        >

                            {{ $ticket->ticket_messages->count() }}

                        </span>

                    </div>



                    <div
                            class="ticket-chat-box"
                            id="chat-box"
                    >


                        @forelse(
                            $ticket
                                ->ticket_messages
                                
                            as $msg
                        )
                            @php
                                $isMine = $msg->user_id == currentUser()->id;
                            @endphp

                            <div class="ticket-message {{ $isMine ? 'ticket-message-mine' : 'ticket-message-other' }}">

                                @if(!$isMine)
                                    <div class="ticket-message-avatar">

                                        {{
                                            mb_substr(
                                                $msg->user->name,
                                                0,
                                                1
                                            )
                                        }}

                                    </div>

                                @endif



                                <div class="ticket-message-inner">


                                    <div class="ticket-message-head">


                                        <strong>

                                            {{ $msg->user->full_name }}

                                        </strong>


                                        @if(
                                            currentUser()
                                                ->hasRole(
                                                    'ადმინისტრატორი'
                                                ) || currentUser()
                                                ->hasRole(
                                                    'თანამშრომელი'
                                                ) || currentUser()
                                                ->hasRole(
                                                    'საწყობის თანამშრომელი'
                                                )
                                        )


                                            @if($msg->user->tel)

                                                · {{ $msg->user->tel }}

                                            @endif


                                            @if($msg->user?->stock?->address)

    · {{ $msg->user?->stock?->address }}

@endif


                                        @endif


                                        ·
                                        {{
                                            $msg
                                                ->created_at
                                                ->format(
                                                    'H:i d.m.Y'
                                                )
                                        }}


                                    </div>



                                    <div class="ticket-message-bubble">


                                        {{ $msg->message }}



                                        @if($msg->image)


                                            <a
                                                    href="{{
                                                    asset(
                                                        'storage/' .
                                                        $msg->image
                                                    )
                                                }}"
                                                    target="_blank"
                                                    class="d-block"
                                            >


                                                <img
                                                        src="{{
                                                        asset(
                                                            'storage/' .
                                                            $msg->image
                                                        )
                                                    }}"
                                                        alt="attachment"
                                                        class="ticket-message-image"
                                                >


                                            </a>


                                        @endif


                                    </div>


                                </div>


                            </div>


                        @empty


                            <div class="ticket-empty">

                                <i class="bi bi-chat-square-text"></i>

                                შეტყობინებები ჯერ არ არის.

                            </div>


                        @endforelse


                    </div>



                    {{-- MESSAGE FORM --}}

                    <div class="ticket-message-form">


                        <form
                                method="POST"
                                action="{{
                                route(
                                    'admin.tickets.message.store',
                                    $ticket->id
                                )
                            }}"
                                enctype="multipart/form-data"
                                id="msg-form"
                        >


                            @csrf


                            <div class="ticket-file-input">

                                <label class="form-label">

                                    <i class="bi bi-paperclip"></i>

                                    სურათის დამატება

                                </label>


                                <input
                                        type="file"
                                        name="image"
                                        class="form-control form-control-sm"
                                        accept="image/*"
                                >

                            </div>



                            <div class="ticket-send-wrap">

                            <textarea
    name="message"
    class="form-control ticket-send-input"
    placeholder="დაწერეთ შეტყობინება..."
    rows="3"
    style="resize: vertical;"
    required
></textarea>

                                <button
                                        class="
                                        btn
                                        ticket-send-btn
                                    "
                                >

                                    <i class="bi bi-send-fill me-1"></i>

                                    გაგზავნა

                                </button>


                            </div>


                        </form>


                    </div>


                </div>



                {{-- ======================================
                     STATUS HISTORY
                ======================================= --}}

                <div class="ticket-section">


                    <div class="ticket-section-header">

                        <div class="ticket-section-title">

                            <span class="ticket-section-title-icon">

                                <i class="bi bi-clock-history"></i>

                            </span>

                            სტატუსების ისტორია

                        </div>

                    </div>



                    <div class="table-responsive">


                        <table
                                class="
                                table
                                ticket-table
                            "
                        >


                            <thead>

                            <tr>

                                <th>

                                    თანამშრომელი

                                </th>

                                <th>

                                    სტატუსი

                                </th>

                                <th>

                                    თარიღი

                                </th>

                            </tr>

                            </thead>



                            <tbody>


                            @forelse(
                                $ticket[
                                    'ticket_status_logs'
                                ]
                                as $log
                            )


                                <tr>


                                    <td>


                                        <div class="ticket-history-user">


                                            <div
                                                    class="ticket-history-avatar"
                                            >

                                                {{
                                                    mb_substr(
                                                        $log
                                                            ->user
                                                            ->name,
                                                        0,
                                                        1
                                                    )
                                                }}

                                            </div>


                                            <strong>

                                                {{
                                                    $log
                                                        ->user
                                                        ->full_name
                                                }}

                                            </strong>


                                        </div>


                                    </td>



                                    <td>


                                            <span
                                                    class="
                                                    badge
                                                    {{
                                                        $badge[
                                                            $log
                                                                ->status
                                                        ] ??
                                                        'bg-secondary'
                                                    }}
                                                "
                                                    style="
                                                    padding:6px 10px;
                                                    border-radius:20px;
                                                    font-size:10px;
                                                "
                                            >

                                                {{
                                                    $labels[
                                                        $log
                                                            ->status
                                                    ] ??
                                                    $log
                                                        ->status
                                                }}

                                            </span>


                                    </td>



                                    <td>


                                        <i
                                                class="
                                                    bi
                                                    bi-calendar3
                                                    me-1
                                                    text-muted
                                                "
                                        ></i>


                                        {{
                                            Carbon\Carbon::parse(
                                                $log[
                                                    'created_at'
                                                ]
                                            )
                                            ->format(
                                                'd.m.Y H:i'
                                            )
                                        }}


                                    </td>


                                </tr>


                            @empty


                                <tr>

                                    <td
                                            colspan="3"
                                            class="ticket-empty"
                                    >

                                        სტატუსების ისტორია
                                        ცარიელია.

                                    </td>

                                </tr>


                            @endforelse


                            </tbody>


                        </table>


                    </div>


                </div>



                {{-- ======================================
                     VIEW HISTORY
                ======================================= --}}

                <div class="ticket-section">


                    <div class="ticket-section-header">

                        <div class="ticket-section-title">

                            <span class="ticket-section-title-icon">

                                <i class="bi bi-eye-fill"></i>

                            </span>

                            ნახვების ისტორია

                        </div>

                    </div>



                    <div class="table-responsive">


                        <table
                                class="
                                table
                                ticket-table
                            "
                        >


                            <thead>


                            <tr>

                                <th>

                                    თანამშრომელი

                                </th>

                                <th>

                                    თარიღი

                                </th>

                            </tr>


                            </thead>



                            <tbody>


                            @forelse(
                                $ticket[
                                    'ticket_view_logs'
                                ]
                                as $log
                            )


                                <tr>


                                    <td>


                                        <div class="ticket-history-user">


                                            <div
                                                    class="ticket-history-avatar"
                                            >

                                                {{
                                                    mb_substr(
                                                        $log
                                                            ->user
                                                            ->name,
                                                        0,
                                                        1
                                                    )
                                                }}

                                            </div>


                                            <strong>

                                                {{
                                                    $log
                                                        ->user
                                                        ->full_name
                                                }}

                                            </strong>


                                        </div>


                                    </td>



                                    <td>


                                        <i
                                                class="
                                                    bi
                                                    bi-calendar3
                                                    me-1
                                                    text-muted
                                                "
                                        ></i>


                                        {{
                                            Carbon\Carbon::parse(
                                                $log[
                                                    'created_at'
                                                ]
                                            )
                                            ->format(
                                                'd.m.Y H:i'
                                            )
                                        }}


                                    </td>


                                </tr>


                            @empty


                                <tr>

                                    <td
                                            colspan="2"
                                            class="ticket-empty"
                                    >

                                        ნახვების ისტორია
                                        ცარიელია.

                                    </td>

                                </tr>


                            @endforelse


                            </tbody>


                        </table>


                    </div>


                </div>


            </div>


        </div>

    </div>



    {{-- ==========================================
         JAVASCRIPT
    =========================================== --}}

    <script
            src="{{ asset('admin/libs/select2/js/select2.min.js') }}"
    ></script>


    {{-- STATUS UPDATE --}}

    <script>

        $(function () {

            $('#status-select').on(
                'change',
                function () {

                    const $select =
                        $(this);


                    $.ajax({

                        url:
                            $select.data(
                                'url'
                            ),

                        type:
                            'POST',

                        data: {

                            _method:
                                'PUT',

                            _token:
                                '{{ csrf_token() }}',

                            status:
                                $select.val()

                        },


                        success(res) {

                            location.href =
                                res.redirect_url;

                        },


                        error() {

                            alert(
                                'სტატუსის შეცვლა ვერ მოხერხდა'
                            );


                            $select.val(
                                '{{ $ticket->status }}'
                            );

                        }

                    });

                }
            );

        });

    </script>



    {{-- SELECT2 --}}

    <script>

        $(document).ready(
            function () {

                $('.js-example-basic-simple')
                    .select2({

                        width:
                            '100%'

                    });

            }
        );

    </script>



    {{-- USERS --}}

    <script>

        $(function () {


            /*
            |--------------------------------------------------------------------------
            | Add user
            |--------------------------------------------------------------------------
            */

            $('#add-user-form')
                .submit(
                    function (e) {

                        e.preventDefault();


                        const userId =
                            $('#add-user-select')
                                .val();


                        if (!userId) {

                            return;

                        }


                        $.ajax({

                            url:
                                "{{
                                    route(
                                        'admin.tickets.users.store',
                                        $ticket->id
                                    )
                                }}",

                            method:
                                "POST",

                            data: {

                                user_id:
                                userId,

                                _token:
                                    '{{ csrf_token() }}'

                            },


                            success() {

                                location.reload();

                            },


                            error() {

                                alert(
                                    'თანამშრომლის დამატება ვერ მოხერხდა'
                                );

                            }

                        });

                    }
                );



            /*
            |--------------------------------------------------------------------------
            | Remove user
            |--------------------------------------------------------------------------
            */

            $('.remove-user-btn')
                .click(
                    function () {


                        if (
                            !confirm(
                                'ნამდვილად გინდა თანამშრომლის წაშლა?'
                            )
                        ) {

                            return;

                        }


                        const userId =
                            $(this)
                                .data(
                                    'user-id'
                                );


                        const url =
                            "{{
                                route(
                                    'admin.tickets.users.destroy',
                                    [
                                        'ticket' => $ticket->id,
                                        'user' => '__USERID__'
                                    ]
                                )
                            }}"
                                .replace(
                                    '__USERID__',
                                    userId
                                );


                        $.ajax({

                            url:
                            url,

                            method:
                                "DELETE",

                            data: {

                                _token:
                                    '{{ csrf_token() }}'

                            },


                            success() {

                                location.reload();

                            },


                            error() {

                                alert(
                                    'წაშლა ვერ მოხერხდა'
                                );

                            }

                        });

                    }
                );

        });

    </script>


@endsection