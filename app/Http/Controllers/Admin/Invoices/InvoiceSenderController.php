<?php

namespace App\Http\Controllers\Admin\Invoices;

use App\Http\Requests\Admin\Invoices\InvoiceSenderRequest;
use App\Models\InvoiceSender;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/** ინვოისის გამგზავნები — თქვენი კომპანიები */
class InvoiceSenderController extends InvoiceBaseController
{
    public function index(Request $request)
    {
        $senders = InvoiceSender::query()
            ->when($request->filled('q'), fn ($q) => $q->where(fn ($w) => $w->where('name', 'like', '%' . $request->q . '%')
                ->orWhere('identification_code', 'like', '%' . $request->q . '%')))
            ->withCount('invoices')
            ->orderByDesc('is_default')->orderBy('name')
            ->paginate(25)->withQueryString();
        return view('admin.pages.invoices.senders.index', compact('senders'));
    }

    public function create()
    {
        return view('admin.pages.invoices.senders.form', ['sender' => new InvoiceSender(['invoice_prefix' => 'INV', 'vat_payer' => true])]);
    }

    public function store(InvoiceSenderRequest $request)
    {
        $sender = DB::transaction(function () use ($request) {
            $sender = new InvoiceSender($request->safe()->except(['logo', 'stamp', 'remove_logo', 'remove_stamp']));
            $this->storeImages($sender, $request);
            $sender->save();
            $this->applyDefault($sender);
            return $sender;
        });
        return redirect()->route('admin.invoices.senders.index')->with('success', 'გამგზავნი „' . $sender->name . '“ დაემატა.');
    }

    public function edit(InvoiceSender $sender)
    {
        return view('admin.pages.invoices.senders.form', compact('sender'));
    }

    public function update(InvoiceSenderRequest $request, InvoiceSender $sender)
    {
        DB::transaction(function () use ($request, $sender) {
            $sender->fill($request->safe()->except(['logo', 'stamp', 'remove_logo', 'remove_stamp']));
            $this->storeImages($sender, $request);
            $sender->save();
            $this->applyDefault($sender);
        });
        return redirect()->route('admin.invoices.senders.index')->with('success', 'გამგზავნი განახლდა. უკვე გამოწერილ ინვოისებზე ძველი მონაცემები რჩება.');
    }

    public function destroy(InvoiceSender $sender)
    {
        $sender->delete(); // soft delete — ძველი ინვოისები ხელუხლებელია
        return redirect()->route('admin.invoices.senders.index')->with('success', 'გამგზავნი წაიშალა.');
    }

    /** ერთი ნაგულისხმევი გამგზავნი */
    private function applyDefault(InvoiceSender $sender): void
    {
        if ($sender->is_default) {
            InvoiceSender::where('id', '!=', $sender->id)->where('is_default', true)->update(['is_default' => false]);
        }
    }

    private function storeImages(InvoiceSender $sender, InvoiceSenderRequest $request): void
    {
        $disk = Storage::disk(config('invoices.disk', 'public'));
        foreach (['logo' => 'logo_path', 'stamp' => 'stamp_path'] as $input => $column) {
            if ($request->boolean('remove_' . $input) && $sender->{$column}) {
                $disk->delete($sender->{$column});
                $sender->{$column} = null;
            }
            if ($request->hasFile($input)) {
                if ($sender->{$column}) {
                    $disk->delete($sender->{$column});
                }
                $sender->{$column} = $request->file($input)->store('invoice-senders', config('invoices.disk', 'public'));
            }
        }
    }
}
