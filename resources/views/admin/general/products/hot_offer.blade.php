<form action="javascript:void(0)" id="hot_offer_form" method="post">
    @csrf
    <input hidden name="id" value="{{ $product->id }}">
    <div class="row">
        
        <div class="col-xxl-12 col-md-12">
            <div>
                <label for="value" class="form-label">ფასდაკლებული ფასი</label>
                <input type="text" class="form-control" name="hot_offer_price" value="{{ $product->hot_offer_price }}" id="value">
                <span class="text-danger errors value_err"></span>
            </div>
        </div>

    </div>
    <div class="form-group form-check">
            <input type="checkbox" @checked($product->is_hot_offer) name="is_hot_offer" class="form-check-input" id="exampleCheck1">
            <label class="form-check-label" for="exampleCheck1">ცხელი შეთავაზება</label>
        </div>
    <div class="mt-3">
        <button type="submit" class="btn btn-primary waves-effect waves-light save-btn" data-link="{{ route('admin.products.change.hot_offer.status') }}" href="javascript:void(0)">შენახვა</button>
    </div>
</form>
