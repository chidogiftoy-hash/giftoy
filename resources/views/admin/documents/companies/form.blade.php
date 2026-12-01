@extends('admin.layouts.app')

@section('content')
    @include('admin.documents.companies._styles')

    @php($editing = $company->exists)
    <div class="page-content">
        <div class="dc-wrap">
            <div class="dc-head">
                <div>
                    <h1>{{ $editing ? 'კომპანიის რედაქტირება' : 'ახალი კომპანია' }}</h1>
                    <div class="dc-sub">დოკუმენტების მენეჯერი / კომპანიები</div>
                </div>
                <a class="dc-btn" href="{{ $editing ? route('admin.documents.companies.show', $company) : route('admin.documents.companies.index') }}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6M9 12h12"/></svg> დაბრუნება</a>
            </div>

            @if($errors->any())
                <div class="dc-error">
                    @foreach($errors->all() as $error)
                        <div>{{ $error }}</div>
                    @endforeach
                </div>
            @endif

            <form method="POST" action="{{ $editing ? route('admin.documents.companies.update', $company) : route('admin.documents.companies.store') }}" class="dc-card">
                @csrf
                @if($editing)
                    @method('PUT')
                @endif

                <div class="dc-form-grid">
                    <div class="dc-field">
                        <label for="company_name"><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21V5l9-3 9 3v16M3 9h18M9 21v-5h6v5"/></svg></span> კომპანიის დასახელება *</label>
                        <input id="company_name" class="dc-input" name="name" required maxlength="255" value="{{ old('name', $company->name) }}">
                    </div>
                    <div class="dc-field">
                        <label for="company_code"><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9h14M4 15h14M11 4 7 20M17 4l-4 16"/></svg></span> საიდენტიფიკაციო კოდი</label>
                        <input id="company_code" class="dc-input" name="identification_code" maxlength="50" value="{{ old('identification_code', $company->identification_code) }}">
                    </div>
                    <div class="dc-field">
                        <label for="company_contact"><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 21v-2a6 6 0 0 0-12 0v2M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/></svg></span> საკონტაქტო პირი</label>
                        <input id="company_contact" class="dc-input" name="contact_person" value="{{ old('contact_person', $company->contact_person) }}">
                    </div>
                    <div class="dc-field">
                        <label for="company_phone"><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h4l1 5-3 2a16 16 0 0 0 6 6l2-3 5 1v4a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z"/></svg></span> ტელეფონი</label>
                        <input id="company_phone" class="dc-input" name="phone" value="{{ old('phone', $company->phone) }}">
                    </div>
                    <div class="dc-field">
                        <label for="company_email"><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v14H3zM3 6l9 7 9-7"/></svg></span> Email</label>
                        <input id="company_email" type="email" class="dc-input" name="email" value="{{ old('email', $company->email) }}">
                    </div>
                    <div class="dc-field">
                        <label for="company_address"><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM12 10h.01"/></svg></span> მისამართი</label>
                        <input id="company_address" class="dc-input" name="address" value="{{ old('address', $company->address) }}">
                    </div>
                    <div class="dc-field" style="grid-column:1/-1">
                        <label for="company_notes"><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h10l4 4v14H5zM15 3v5h4M8 13h8m-8 4h8"/></svg></span> შენიშვნა</label>
                        <textarea id="company_notes" class="dc-input" name="notes">{{ old('notes', $company->notes) }}</textarea>
                    </div>
                    <div class="dc-field">
                        <label for="company_status"><span class="dc-field-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></span> სტატუსი</label>
                        <select id="company_status" class="dc-input" name="is_active">
                            <option value="1" @selected(old('is_active', $company->exists ? (int)$company->is_active : 1) == 1)>აქტიური</option>
                            <option value="0" @selected(old('is_active', $company->exists ? (int)$company->is_active : 1) == 0)>არააქტიური</option>
                        </select>
                    </div>
                </div>
                <div class="dc-actions" style="margin-top:25px">
                    <button class="dc-btn primary" type="submit"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h12l4 4v14H3V3h2Zm2 0v7h10V3M7 21v-8h10v8"/></svg> {{ $editing ? 'ცვლილებების შენახვა' : 'კომპანიის შექმნა' }}</button>
                </div>
            </form>

            @if($editing)
                <form method="POST" action="{{ route('admin.documents.companies.destroy', $company) }}" onsubmit="return confirm('ნამდვილად წავშალოთ კომპანია?')">
                    @csrf
                    @method('DELETE')
                    <button class="dc-btn danger" type="submit">კომპანიის წაშლა</button>
                    <span class="dc-muted">თუ კომპანიას ფაილები აქვს, წაშლა დაიბლოკება.</span>
                </form>
            @endif
        </div>
    </div>
@endsection
