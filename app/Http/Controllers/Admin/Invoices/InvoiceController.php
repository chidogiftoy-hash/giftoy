<?php

namespace App\Http\Controllers\Admin\Invoices;

use App\Http\Requests\Admin\Invoices\InvoiceRequest;
use App\Models\Invoice;
use App\Models\InvoiceRecipient;
use App\Models\InvoiceSender;
use App\Services\Invoices\AmountInWords;
use App\Services\Invoices\InvoiceCalculator;
use App\Services\Invoices\InvoiceNumberGenerator;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use PDF;

class InvoiceController extends InvoiceBaseController
{
    public function index(Request $request)
    {
        $query = Invoice::query()->with(['recipient', 'sender'])
            ->when($request->filled('q'), function ($q) use ($request) {
                $term = '%' . $request->q . '%';
                $q->where(fn ($w) => $w->where('number', 'like', $term)
                    ->orWhereHas('recipient', fn ($r) => $r->where('name', 'like', $term)->orWhere('identification_code', 'like', $term)));
            })
            ->when($request->filled('status'), fn ($q) => $request->status === 'overdue'
                ? $q->where('status', 'issued')->whereDate('due_date', '<', now()->toDateString())
                : $q->where('status', $request->status))
            ->when($request->filled('sender_id'), fn ($q) => $q->where('sender_id', $request->sender_id))
            ->when($request->filled('recipient_id'), fn ($q) => $q->where('recipient_id', $request->recipient_id))
            ->when($request->filled('from'), fn ($q) => $q->whereDate('issue_date', '>=', $request->from))
            ->when($request->filled('to'), fn ($q) => $q->whereDate('issue_date', '<=', $request->to));

        // ჯამები ვალუტების მიხედვით (გაუქმებულის გარეშე)
        $totals = (clone $query)->where('status', '!=', 'cancelled')
            ->selectRaw("currency, SUM(total) as total, SUM(CASE WHEN status = 'paid' THEN total ELSE 0 END) as paid")
            ->groupBy('currency')->get();

        $invoices = $query->orderByDesc('issue_date')->orderByDesc('id')->paginate(25)->withQueryString();
        $senders = InvoiceSender::orderBy('name')->get(['id', 'name']);
        return view('admin.pages.invoices.index', compact('invoices', 'senders', 'totals'));
    }

    public function create(Request $request)
    {
        $invoice = new Invoice([
            'issue_date' => now(),
            'due_date' => now()->addDays((int) config('invoices.default_due_days', 10)),
            'currency' => 'GEL',
            'vat_rate' => config('invoices.default_vat_rate', 18),
            'prices_include_vat' => true,
            'status' => 'draft',
            'sender_id' => InvoiceSender::where('is_default', true)->value('id'),
            'recipient_id' => $request->integer('recipient_id') ?: null,
        ]);
        $items = [['description' => '', 'unit' => 'ცალი', 'quantity' => 1, 'unit_price' => '']];

        // „დუბლირება“: ძველი ინვოისის პოზიციები და პარამეტრები, ახალი თარიღით და ნომრით
        if ($request->filled('duplicate') && ($source = Invoice::with('items')->find($request->integer('duplicate')))) {
            $invoice->fill($source->only(['sender_id', 'recipient_id', 'currency', 'vat_rate', 'prices_include_vat', 'notes']));
            $items = $source->items->map->only(['description', 'unit', 'quantity', 'unit_price'])->all();
        }
        return $this->form($invoice, $items);
    }

    public function store(InvoiceRequest $request)
    {
        $invoice = DB::transaction(function () use ($request) {
            $data = $request->validated();
            $sender = InvoiceSender::findOrFail($data['sender_id']);
            $issue = Carbon::parse($data['issue_date']);
            $numbering = InvoiceNumberGenerator::next($sender, (int) $issue->year);
            $invoice = new Invoice($numbering + ['created_by' => $request->user()->id, 'status' => $data['status'] ?? 'draft']);
            $this->fillAndSave($invoice, $data);
            return $invoice;
        });
        return redirect()->route('admin.invoices.show', $invoice)->with('success', 'ინვოისი ' . $invoice->number . ' შეიქმნა.');
    }

    public function show(Invoice $invoice)
    {
        $invoice->load(['items', 'sender', 'recipient', 'creator']);
        return view('admin.pages.invoices.show', [
            'invoice' => $invoice,
            'words' => AmountInWords::money($invoice->total, $invoice->currency),
        ]);
    }

    public function edit(Invoice $invoice)
    {
        abort_unless($invoice->isEditable(), 403, 'გადახდილი ან გაუქმებული ინვოისი აღარ რედაქტირდება.');
        $invoice->load('items');
        return $this->form($invoice, $invoice->items->map->only(['description', 'unit', 'quantity', 'unit_price'])->all());
    }

    public function update(InvoiceRequest $request, Invoice $invoice)
    {
        abort_unless($invoice->isEditable(), 403, 'გადახდილი ან გაუქმებული ინვოისი აღარ რედაქტირდება.');
        DB::transaction(function () use ($request, $invoice) {
            $data = $request->validated();
            // გამგზავნი ან წელი თუ შეიცვალა — ნომერი თავიდან გაიცემა იმავე წესით
            $year = (int) Carbon::parse($data['issue_date'])->year;
            if ((int) $data['sender_id'] !== (int) $invoice->sender_id || $year !== (int) $invoice->year) {
                $invoice->fill(InvoiceNumberGenerator::next(InvoiceSender::findOrFail($data['sender_id']), $year));
            }
            if (!empty($data['status'])) {
                $invoice->status = $data['status'];
            }
            $this->fillAndSave($invoice, $data);
        });
        return redirect()->route('admin.invoices.show', $invoice)->with('success', 'ინვოისი განახლდა.');
    }

    public function destroy(Invoice $invoice)
    {
        abort_unless($invoice->status === 'draft', 403, 'წაიშლება მხოლოდ მონახაზი. გაგზავნილი ინვოისი გააუქმეთ.');
        $invoice->delete();
        return redirect()->route('admin.invoices.index')->with('success', 'მონახაზი წაიშალა.');
    }

    /** სტატუსის შეცვლა: გაგზავნილი / გადახდილი / გაუქმებული / მონახაზი */
    public function status(Request $request, Invoice $invoice)
    {
        $data = $request->validate(['status' => ['required', Rule::in(array_keys(Invoice::STATUSES))]]);
        $allowed = [
            'draft' => ['issued', 'cancelled'],
            'issued' => ['paid', 'cancelled', 'draft'],
            'paid' => ['issued'],
            'cancelled' => ['draft'],
        ];
        abort_unless(in_array($data['status'], $allowed[$invoice->status] ?? [], true), 422, 'ამ სტატუსზე გადასვლა შეუძლებელია.');
        $invoice->status = $data['status'];
        $invoice->paid_at = $data['status'] === 'paid' ? now() : null;
        $invoice->save();
        return back()->with('success', 'სტატუსი: ' . $invoice->statusLabel());
    }

    /** PDF: ?download=1 — ჩამოტვირთვა, სხვა შემთხვევაში ბრაუზერში გახსნა */
    public function pdf(Request $request, Invoice $invoice)
    {
        $invoice->load('items');
        $pdf = PDF::loadView('admin.pages.invoices.pdf', [
            'invoice' => $invoice,
            's' => $invoice->sender_snapshot ?? [],
            'r' => $invoice->recipient_snapshot ?? [],
            'words' => AmountInWords::money($invoice->total, $invoice->currency),
        ], [], [
            'title' => 'ინვოისი ' . $invoice->number,
            'format' => 'A4',
            'default_font' => 'dejavusans',
            'margin_top' => 12, 'margin_bottom' => 14, 'margin_left' => 12, 'margin_right' => 12,
        ]);
        $file = 'invoice-' . $invoice->number . '.pdf';
        return $request->boolean('download') ? $pdf->download($file) : $pdf->stream($file);
    }

    // ───────────────────────────────────────────────────────────────

    private function form(Invoice $invoice, array $items)
    {
        return view('admin.pages.invoices.form', [
            'invoice' => $invoice,
            'items' => old('items', $items),
            'senders' => InvoiceSender::orderByDesc('is_default')->orderBy('name')->get(),
            'recipients' => InvoiceRecipient::orderBy('name')->get(['id', 'name', 'identification_code']),
            'currencies' => config('invoices.currencies'),
            'units' => config('invoices.units'),
        ]);
    }

    private function fillAndSave(Invoice $invoice, array $data): void
    {
        $sender = InvoiceSender::findOrFail($data['sender_id']);
        $recipient = InvoiceRecipient::findOrFail($data['recipient_id']);
        $vatRate = (float) $data['vat_rate'];
        $calc = InvoiceCalculator::calculate($data['items'], $vatRate, (bool) $data['prices_include_vat']);

        $invoice->fill([
            'sender_id' => $sender->id,
            'recipient_id' => $recipient->id,
            'issue_date' => $data['issue_date'],
            'due_date' => $data['due_date'] ?? null,
            'currency' => $data['currency'],
            'vat_rate' => $vatRate,
            'prices_include_vat' => (bool) $data['prices_include_vat'],
            'notes' => $data['notes'] ?? null,
            'subtotal' => InvoiceCalculator::toMoney($calc['subtotal']),
            'vat_amount' => InvoiceCalculator::toMoney($calc['vat']),
            'total' => InvoiceCalculator::toMoney($calc['total']),
            // შენახვის მომენტის ასლი — კომპანიის შემდგომი ცვლილება ამ ინვოისს არ შეეხება
            'sender_snapshot' => $sender->snapshot(),
            'recipient_snapshot' => $recipient->snapshot(),
        ]);
        $invoice->save();

        $invoice->items()->delete();
        foreach (array_values($data['items']) as $i => $item) {
            $invoice->items()->create([
                'position' => $i + 1,
                'description' => $item['description'],
                'unit' => $item['unit'] ?? null,
                'quantity' => $item['quantity'],
                'unit_price' => $item['unit_price'],
                'line_total' => InvoiceCalculator::toMoney($calc['lines'][$i]),
            ]);
        }
    }
}
