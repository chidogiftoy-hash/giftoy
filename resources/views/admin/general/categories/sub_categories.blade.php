<ul class="list-group">
    @foreach($category->subCategories as $key => $subCategory)
            <li class="list-group-item">{{ $subCategory->title }} <a class="btn btn-primary shadow btn-xs sharp mr-1 edit-sub-category" href="javascript:void(0)" data-id="{{ $subCategory->id }}"><i class="fa fa-edit"></i></a></li>
            
            
    @endforeach
</ul>
<form action="" method="POST" enctype="multipart/form-data" id="sub-category-form">
    @csrf
    <div class="m-b-20 mt-3">
        <input type="hidden" class="form-control" name="method" value="" id="method">
        <input type="hidden" class="form-control" name="category_id" value="{{ $category->id }}">
        <input type="hidden" class="form-control" name="id" value="" id="id">

        <div class="card card-outline-info" style="padding:10px;">
            <div class="row ">

                <div class="col-xxl-12 col-md-12">
                    <div>
                        <label for="sub_category_title" class="form-label">ქვეკატეგორიის დასახელება</label>
                        <input type="text" class="form-control" name="sub_category_title" value="" id="sub_category_title">
                    </div>
                </div>

            </div>
        </div>
    </div>
    <div class="mt-3">
        <a type="button" class="btn btn-primary waves-effect waves-light" id="save-sub-category" data-id="{{ $category->id }}" href="javascript:void(0)">შენახვა</a>
    </div>
</form>

<script>
    $(document.body).on('click', '.edit-sub-category', function () {
        let userId = $(this).data('id');

        $.ajax({
            url: "{{ route('admin.settings.categories.edit.sub.category') }}",
            method: "POST",
            data: {
                _token: '{{ csrf_token() }}',
                'id': userId,
            },
            success: function (msg) {
                if (msg.status == 0) {
                    $('#method').val('update')
                    $('#id').val(msg.sub_category.id)
                    $('#sub_category_title').val(msg.sub_category.title)
                }else if(msg.status == 2){
                    $('.htmlDisplay').html(`<h3 align=center class=text-danger>${msg.error}</h3>`);
                }
                else {
                    $('.htmlDisplay').html('<h3 align=center class=text-danger><i class="fa fa-spin fa-spinner"></i> ამანათზე ინფორმაცია ვერ მოიძებნა!</h3>');
                }
            },
            error: function () {
                alert('შეცდომა, გაიმეორეთ მოქმედება.');
            }
        })
    })
</script>