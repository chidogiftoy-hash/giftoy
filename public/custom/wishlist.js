// Get the first segment of the path, assuming it's the locale
const locale = window.location.pathname.split('/')[1];
const csrfToken = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
const domain = window.location.hostname;

// Add to wishlist
$(document.body).on('click', '.add-to-wishlist', function () {
    let id = $(this).data('id');
    let button = $(this);

    $.ajax({
        url: 'https://'+domain+'/wishlist/add',
        method: "POST",
        data: {
            _token: csrfToken,
            product_id: id
        },
        success: function (response) {
            if (response.status === 'success') {
                notify('success', response.message);
                button.removeClass('add-to-wishlist').addClass('remove-from-wishlist');
                button.find('i').removeClass('bi bi-heart').addClass('bi bi-heart-fill');
                $('.count_favorites').html(response.wishlist_count);
            } else {
                notify('error', response.message);
            }
        }
    });
});

// Remove from wishlist
$(document.body).on('click', '.remove-from-wishlist', function () {
    let id = $(this).data('id');
    let button = $(this);

    $.ajax({
        url: 'https://'+domain+'/wishlist/remove',
        method: "POST",
        data: {
            _token: csrfToken,
            product_id: id
        },
        success: function (response) {
            if (response.status === 'success') {
                notify('success', response.message);
                button.removeClass('remove-from-wishlist').addClass('add-to-wishlist');
                button.find('i').removeClass('bi bi-heart-fill').addClass('bi bi-heart');
                $('.count_favorites').html(response.wishlist_count);
            } else {
                notify('error', response.message);
            }
        }
    });
});