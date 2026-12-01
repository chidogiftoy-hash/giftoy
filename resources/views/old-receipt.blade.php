<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>ინფორმაცია შეკვეთაზე - #{{ $order->id }}</title>

    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">

    <style>
        @font-face {

            font-family: HelveticaNeueLTGEO-75Bold;

            font-style: normal;

            font-weight: 400;

            src: url('https://giftoy.ge/assets/fonts/Linotype-HelveticaNeueLTGEO55Roman.ttf') format("truetype");

        }

        body {
            background-color: #f8f9fa;
            font-family: HelveticaNeueLTGEO-75Bold;
        }

        .receipt-container {
            max-width: 700px;
            margin: 40px auto;
            background: #fff;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        }

        .header {
            text-align: center;
        }

        .order-details th {
            width: 40%;
        }

        .table th,
        .table td {
            vertical-align: middle;
        }

        .star-rating .star {
            font-size: 20px;
      color: gray;
      cursor: pointer;
      transition: color 0.2s;
    }

    .star-rating .star.hover,
    .star-rating .star.selected {
      color: gold;
    }
    </style>
</head>

<body>

    <div class="container">
        <div class="receipt-container">
            <a href="{{ route('index') }}"><img src="{{asset('/assets/images/logo.svg')}}" style="width: 100%; height: 90px; object-fit: contain; margin-bottom: 20px; margin-top: 10px;"></a>
            <div class="header mb-4">
                <h2>ინფორმაცია შეკვეთაზე</h2>
                <p class="text-muted">შეკვეთის #{{ $order->order_number }} | {{ $order->formatted_order_date }}</p>
            </div>
            @if (\Session::has('Success'))
                <div class="alert alert-success">
                        {!! \Session::get('Success') !!}
                </div>
            @endif
            @if (\Session::has('Error'))
                <div class="alert alert-danger">
                        {!! \Session::get('Error') !!}
                </div>
            @endif

            <h5>ზოგადი ინფორმაცია</h5>

            <table class="table table-borderless order-details">
                {{--- 
                <tr>
                    <th>სახელი, გვარი:</th>
                    <td>{{ $order->user->full_name }}</td>
                </tr>
                <tr>
                    <th>ელ. ფოსტა:</th>
                    <td>{{ $order->user->email }}</td>
                </tr>
                <tr>
                    <th>მობილური:</th>
                    <td>{{ $order->user->tel }}</td>
                </tr>
                <tr>
                    <th>მისამართი:</th>
                    <td>{{ $order->user->address }}</td>
                </tr>
                ---}}
                <tr>
                    <th>თანამშრომელი:</th>
                    <td>
                    @if($order->admin)
                    {{ $order->admin->name }} {{ mb_substr($order->admin->surname,0,1) }}.
                    @else
                    {{ $order->employee_name }}
                    @endif</td>
                </tr>
                <tr>
                    <th>მაღაზია:</th>
                    <td><a href="https://www.google.com/maps?q={{$order->stock->latitude}},{{$order->stock->longitude}}" style="text-decoration:none">{{ $order->stock->address }}</a></td>
                </tr>
            </table>

            <h5 class="mt-4">ინფორმაცია პროდუქციაზე</h5>
            <div class="table-responsive">
                <table class="table table-bordered">
                    <thead class="table-light">
                        <tr>
                            <th>პროდუქტი</th>
                            <th>შტრიხკოდი</th>
                            <th>რაო.</th>
                            <th>ფასი</th>
                            <th>სულ</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach ($order->order_details as $item)
                        <tr>
                            <td>{{ $item->product->title }}</td>
                            <td>{{ $item->product->barcode }}</td>
                            <td>{{ $item->quantity }}</td>
                            <td>{{ number_format($item->base_price, 2) }} ₾</td>
                            <td>{{ number_format($item->total_price, 2) }} ₾</td>
                        </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
            <h5 class="text-end">სულ თანხა: <strong>{{ number_format($order->total_price, 2) }} ₾</strong></h5>
            <div class="text-center mt-4">
                <p class="text-muted">გაყიდული საქონელი უკან არ ბრუნდება!</p>
                <p class="text-muted">მადლობა შენაძენისთვის!</p>
            </div>
        </div>
    </div>

    <div class="modal fade" id="myModal" tabindex="-1" aria-labelledby="myModalLabel" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title" id="myModalLabel">შეფასება</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body">
        


        <div style="margin:0 auto;text-align:center;">

        

        
        </div>
<form action="{{ route('receipt.rate.store') }}" method="POST">
              @csrf
        <div  class="mt-3 ">
                <!-- -->
<input type="hidden" name="order_id" value="{{ $order->id }}">
@foreach($questions as $key => $question)
    <input type="hidden" name="question_id[]" value="{{ $question->id }}">
    <input type="hidden" name="rating-{{ $question->id }}" class="rating-input" value="0"> <!-- dynamic name -->
    <div class="container">
        <h4 style="font-size: 17px; color:#FF7300">{{ $question->question }}:</h4>
        <div class="star-rating" data-question-id="{{ $question->id }}">
            @for($i = 1; $i <= $question->max_rating; $i++)
                <span class="star" data-value="{{ $i }}">&#9733;</span>
            @endfor
        </div>
        <div style="font-size: 13px;">
            <strong>თქვენი შეფასება:</strong> <span class="rating-value">0</span>/{{ $question->max_rating }}
        </div>
    </div>
    <hr />
@endforeach


{{--- 
                <!-- -->
                

                <div class="container">
  <h4 style="    font-size: 15px;"> შეფასების ტექსტი:</h4>
  <div class="star-rating">
    <span class="star" data-value="1">&#9733;</span>
    <span class="star" data-value="2">&#9733;</span>
    <span class="star" data-value="3">&#9733;</span>
    <span class="star" data-value="4">&#9733;</span>
    <span class="star" data-value="5">&#9733;</span>
  </div>

  <div  style="    font-size: 13px;">
    <strong>თქვენი შეფასება:</strong> <span class="rating-value">ცარიელი</span>
  </div>

    

</div>

                <!-- -->
                <hr />

                <div class="container">
  <h4 style="    font-size: 15px;"> შეფასების ტექსტი:</h4>
  <div class="star-rating">
    <span class="star" data-value="1">&#9733;</span>
    <span class="star" data-value="2">&#9733;</span>
    <span class="star" data-value="3">&#9733;</span>
    <span class="star" data-value="4">&#9733;</span>
    <span class="star" data-value="5">&#9733;</span>
  </div>

  <div  style="    font-size: 13px;">
    <strong>თქვენი შეფასება:</strong> <span class="rating-value">ცარიელი</span>
  </div>

    

</div>
----}}
<!-- <hr /> -->

<div class="mb-3">
      <label for="reviewTextarea" class="form-label" >საერთო შეფასება</label>
      <textarea class="form-control review-textarea" name="comment" rows="4" placeholder="შეიყვანეთ საერთო შეფასება..."></textarea>
    </div>


<div class="modal-footer">                

<button type="button" class="btn btn-secondary" data-bs-dismiss="modal" >დახურვა</button>
<button type="submit" class="btn btn-primary">გაგზავნა</button>
</div>
</div>
</form>
      </div>
     
    </div>
  </div>
</div>
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>


    <script>
  @if($order->poll()->count() == 0)
  window.addEventListener('DOMContentLoaded', () => {
    const myModal = new bootstrap.Modal(document.getElementById('myModal'));
    myModal.show();
  });
  @endif


  document.getElementById('showDivBtn').addEventListener('click', function () {
    const div = document.getElementById('hiddenDiv');
    div.style.display = 'block'; // or use 'flex' if it's a flex container
  });

</script>

<script>
  
document.querySelectorAll('.star-rating').forEach((starContainer) => {
    const stars = starContainer.querySelectorAll('.star');
    const ratingDisplay = starContainer.nextElementSibling.querySelector('.rating-value');
    const questionId = starContainer.dataset.questionId;
    const hiddenInput = document.querySelector(`input[name="rating-${questionId}"]`);
    let selectedRating = 0;

    stars.forEach(star => {
        star.addEventListener('mouseover', () => {
            const val = parseInt(star.dataset.value);
            updateStars(val);
        });

        star.addEventListener('mouseout', () => {
            updateStars(selectedRating);
        });

        star.addEventListener('click', () => {
            selectedRating = parseInt(star.dataset.value);
            hiddenInput.value = selectedRating;
            ratingDisplay.textContent = selectedRating;
            updateStars(selectedRating);
        });
    });

    function updateStars(rating) {
        stars.forEach(star => {
            const val = parseInt(star.dataset.value);
            star.classList.toggle('selected', val <= rating);
        });
    }
});

</script>

</body>

</html>