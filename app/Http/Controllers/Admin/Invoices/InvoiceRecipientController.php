<?php

namespace App\Http\Controllers\Admin\Invoices;

use App\Http\Requests\Admin\Invoices\InvoiceRecipientRequest;
use App\Models\InvoiceRecipient;
use Illuminate\Http\Request;

/** ინვოისის მიმღები კომპანიები (კლიენტები) */
class InvoiceRecipientController extends InvoiceBaseController
{
    public function index(Request $request)
    {
        $recipients = InvoiceRecipient::query()
            ->when($request->filled('q'), fn ($q) => $q->where(fn ($w) => $w->where('name', 'like', '%' . $request->q . '%')
                ->orWhere('identification_code', 'like', '%' . $request->q . '%')
                ->orWhere('contact_person', 'like', '%' . $request->q . '%')))
            ->withCount('invoices')
            ->orderBy('name')
            ->paginate(25)->withQueryString();
        return view('admin.pages.invoices.recipients.index', compact('recipients'));
    }

    public function create()
    {
        return view('admin.pages.invoices.recipients.form', ['recipient' => new InvoiceRecipient()]);
    }

    public function store(InvoiceRecipientRequest $request)
    {
        $recipient = InvoiceRecipient::create($request->validated());
        // ინვოისის ფორმიდან „+ ახალი მიმღები“ — უკან დაბრუნება არჩეული მიმღებით
        if ($request->filled('return_to_invoice')) {
            return redirect()->route('admin.invoices.create', ['recipient_id' => $recipient->id])->with('success', 'მიმღები დაემატა.');
        }
        return redirect()->route('admin.invoices.recipients.index')->with('success', 'მიმღები „' . $recipient->name . '“ დაემატა.');
    }

    public function edit(InvoiceRecipient $recipient)
    {
        return view('admin.pages.invoices.recipients.form', compact('recipient'));
    }

    public function update(InvoiceRecipientRequest $request, InvoiceRecipient $recipient)
    {
        $recipient->update($request->validated());
        return redirect()->route('admin.invoices.recipients.index')->with('success', 'მიმღები განახლდა. უკვე გამოწერილ ინვოისებზე ძველი მონაცემები რჩება.');
    }

    public function destroy(InvoiceRecipient $recipient)
    {
        $recipient->delete();
        return redirect()->route('admin.invoices.recipients.index')->with('success', 'მიმღები წაიშალა.');
    }
}
