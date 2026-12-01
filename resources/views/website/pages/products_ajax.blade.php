<!-- Your HTML file -->
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Scroll Down Pagination</title>
</head>
<body>
    <div id="posts-container">
        <!-- Posts will be displayed here -->
    </div>

    <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.6.0/jquery.min.js"></script>
    <script>
        var nextPageUrl = '/products_ajax'; // URL to fetch the next page
var loading = false; // Flag to prevent multiple simultaneous requests

$(document).ready(function() {
    loadPosts();

    $(window).scroll(function() {
        if(($(window).scrollTop() + $(window).height()) >= ($(document).height() - 200) && !loading) {
            loadPosts();
        }
    });
});

function loadPosts() {
    if (nextPageUrl && !loading) {
        loading = true; // Set loading to true to prevent multiple requests
        $.ajax({
            url: nextPageUrl,
            method: 'GET',
            success: function(response) {
                nextPageUrl = response.next_page_url; // Update the next page URL
                displayPosts(response.data);
                loading = false; // Reset loading flag after successful response
            },
            error: function(xhr, status, error) {
                console.error('Error loading posts:', error);
                loading = false; // Reset loading flag on error
            }
        });
    }
}

function displayPosts(posts) {
    var postsContainer = $('#posts-container');

    posts.forEach(function(post) {
        var postHtml = '<div class="post">' +
                           '<h2>' + post.title + '</h2>' +
                           '<p>' + post.price + '</p>' +
                       '</div>';

        postsContainer.append(postHtml);
    });
}
    </script>
</body>
</html>
