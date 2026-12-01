<form action="javascript:void(0)" id="category_sale_form" method="post">
    @csrf
    <input hidden name="id" value="{{ $category->id }}">
    <div class="row">
        
        <div class="col-xxl-12 col-md-12">
            <div>
                <label for="value" class="form-label">პროცენტი</label>
                <input type="text" class="form-control" name="sale_percent" value="{{ $category->sale_percent }}" id="value">
                <span class="text-danger errors value_err"></span>
            </div>
        </div>

        <div class="col-xxl-12 col-md-12">
            <div>
                <label for="value" class="form-label">დაწყების თარიღი</label>
                <input type="date" class="form-control" name="start_date" value="{{ $category->start_date }}" id="value">
                <span class="text-danger errors value_err"></span>
            </div>
        </div>

        <div class="col-xxl-12 col-md-12">
            <div>
                <label for="value" class="form-label">დასრულების თარიღი</label>
                <input type="date" class="form-control" name="end_date" value="{{ $category->end_date }}" id="value">
                <span class="text-danger errors value_err"></span>
            </div>
        </div>

    </div>
    <div class="form-group form-check">
            <input type="checkbox" @checked($category->is_sale) name="is_sale" class="form-check-input" id="exampleCheck1">
            <label class="form-check-label" for="exampleCheck1">ფასდაკლება</label>
        </div>
    <div class="mt-3">
        <button type="submit" class="btn btn-primary waves-effect waves-light save-btn" data-link="{{ route('admin.settings.categories.sale.status.save') }}" href="javascript:void(0)">შენახვა</button>
    </div>
</form>
