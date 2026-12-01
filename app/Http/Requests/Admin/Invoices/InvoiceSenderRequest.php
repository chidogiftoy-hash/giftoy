<?php

namespace App\Http\Requests\Admin\Invoices;

use Illuminate\Foundation\Http\FormRequest;

class InvoiceSenderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // უფლება მოწმდება კონტროლერის middleware-ში
    }

    protected function prepareForValidation(): void
    {
        // ცარიელი საბანკო სტრიქონები ამოვაგდოთ
        $accounts = collect($this->input('bank_accounts', []))
            ->map(fn ($a) => array_map(fn ($v) => is_string($v) ? trim($v) : $v, (array) $a))
            ->filter(fn ($a) => ($a['iban'] ?? '') !== '' || ($a['bank'] ?? '') !== '')
            ->values()->all();
        $this->merge([
            'bank_accounts' => $accounts,
            'vat_payer' => $this->boolean('vat_payer'),
            'is_default' => $this->boolean('is_default'),
            'invoice_prefix' => strtoupper(trim((string) $this->input('invoice_prefix', 'INV'))) ?: 'INV',
        ]);
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'identification_code' => ['nullable', 'string', 'max:32'],
            'legal_address' => ['nullable', 'string', 'max:255'],
            'actual_address' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:64'],
            'email' => ['nullable', 'email', 'max:255'],
            'website' => ['nullable', 'string', 'max:255'],
            'director' => ['nullable', 'string', 'max:255'],
            'vat_payer' => ['boolean'],
            'is_default' => ['boolean'],
            'invoice_prefix' => ['required', 'string', 'max:16', 'regex:/^[A-Z0-9\-]+$/'],
            'footer_note' => ['nullable', 'string', 'max:2000'],
            'bank_accounts' => ['array', 'max:5'],
            'bank_accounts.*.bank' => ['nullable', 'string', 'max:255'],
            'bank_accounts.*.swift' => ['nullable', 'string', 'max:32'],
            'bank_accounts.*.iban' => ['required', 'string', 'max:64'],
            'bank_accounts.*.currency' => ['nullable', 'string', 'max:3'],
            'logo' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:2048'],
            'stamp' => ['nullable', 'image', 'mimes:png,jpg,jpeg,webp', 'max:2048'],
            'remove_logo' => ['nullable', 'boolean'],
            'remove_stamp' => ['nullable', 'boolean'],
        ];
    }

    public function attributes(): array
    {
        return [
            'name' => 'დასახელება', 'identification_code' => 'საიდენტიფიკაციო კოდი', 'email' => 'ელფოსტა',
            'invoice_prefix' => 'ნომრის პრეფიქსი', 'bank_accounts.*.iban' => 'ანგარიშის ნომერი (IBAN)',
            'logo' => 'ლოგო', 'stamp' => 'ბეჭედი',
        ];
    }
}
