<?php

namespace App\Http\Requests\Admin\Invoices;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class InvoiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        // ცარიელი ხაზები ამოვაგდოთ; მძიმე → წერტილი (12,50 → 12.50)
        $items = collect($this->input('items', []))
            ->map(function ($i) {
                $i = (array) $i;
                foreach (['quantity', 'unit_price'] as $k) {
                    $i[$k] = isset($i[$k]) ? str_replace([',', ' '], ['.', ''], (string) $i[$k]) : null;
                }
                $i['description'] = trim((string) ($i['description'] ?? ''));
                $i['unit'] = trim((string) ($i['unit'] ?? ''));
                return $i;
            })
            ->filter(fn ($i) => $i['description'] !== '' || ($i['unit_price'] ?? '') !== '')
            ->values()->all();
        $this->merge([
            'items' => $items,
            'prices_include_vat' => $this->boolean('prices_include_vat'),
            'vat_rate' => str_replace(',', '.', (string) $this->input('vat_rate', '0')),
        ]);
    }

    public function rules(): array
    {
        return [
            'sender_id' => ['required', Rule::exists('invoice_senders', 'id')->whereNull('deleted_at')],
            'recipient_id' => ['required', Rule::exists('invoice_recipients', 'id')->whereNull('deleted_at')],
            'issue_date' => ['required', 'date'],
            'due_date' => ['nullable', 'date', 'after_or_equal:issue_date'],
            'currency' => ['required', Rule::in(array_keys(config('invoices.currencies', [])))],
            'vat_rate' => ['required', 'numeric', 'min:0', 'max:100'],
            'prices_include_vat' => ['boolean'],
            'status' => ['nullable', Rule::in(['draft', 'issued'])],
            'notes' => ['nullable', 'string', 'max:4000'],
            'items' => ['required', 'array', 'min:1', 'max:200'],
            'items.*.description' => ['required', 'string', 'max:500'],
            'items.*.unit' => ['nullable', 'string', 'max:32'],
            'items.*.quantity' => ['required', 'numeric', 'gt:0', 'max:99999999'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0', 'max:999999999'],
        ];
    }

    public function attributes(): array
    {
        return [
            'sender_id' => 'გამგზავნი', 'recipient_id' => 'მიმღები', 'issue_date' => 'გამოწერის თარიღი',
            'due_date' => 'გადახდის ვადა', 'currency' => 'ვალუტა', 'vat_rate' => 'დღგ', 'items' => 'პროდუქცია / მომსახურება',
            'items.*.description' => 'დასახელება', 'items.*.quantity' => 'რაოდენობა', 'items.*.unit_price' => 'ფასი',
        ];
    }

    public function messages(): array
    {
        return ['items.required' => 'დაამატეთ მინიმუმ ერთი პოზიცია.', 'items.min' => 'დაამატეთ მინიმუმ ერთი პოზიცია.'];
    }
}
