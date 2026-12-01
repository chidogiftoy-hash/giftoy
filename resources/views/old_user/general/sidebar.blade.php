

<ul class="list-group list-group-flush">


                           
                           <li class="list-group-item py-5 px-0">
                              <div class="d-flex justify-content-between">
                                 <div class="d-flex">
                                  
                                    <img src="{{asset('/assets/images/icons/no-photo.png')}}" style="height: 35px; object-fit: contain;" alt="">
                          
                                    <div class="ms-4">
                                       <h5 class="mb-0 h6 h6">{{ currentUser()->full_name ?? '' }}</h5>
                                       <p class="mb-0 small">პრომო კოდი:  <b>{{ currentUser()->promo_code ?? '' }}</b></p>
                                       {{---- 
                                       <p class="mb-0 small">ბონუს ქულა:  <b>{{ number_format(currentUser()->bonus_balance,2) }} ₾</b></p>
                                       -----}}
                                    </div>
                                 </div>
                                 
                              </div>
                           </li>
                          


                        </ul>



<ul class="nav flex-column nav-pills nav-pills-dark">
    @if(!currentUser()->hasRole('მომხმარებელი') && !currentUser()->hasRole('საბითუმო'))
        <li class="nav-item">
            <a class="nav-link" aria-current="page" href="{{ route('admin.dashboard') }}">
                <i class="feather-icon icon-shopping-bag me-2"></i>
                სამართავი პანელი
            </a>
        </li>
    @endif



    <li class="nav-item">
        <a class="nav-link" aria-current="page" href="{{ route('user.dashboard') }}">
            <i class="feather-icon icon-shopping-bag me-2"></i>
            ჩემი შეკვეთები
        </a>
    </li>

    <li class="nav-item">
        <a class="nav-link" href="{{ route('user.invited.users') }}">

            <i class="feather-icon icon-credit-card me-2"></i>
            მოწვეული მომხმარებლები
        </a>
    </li>

    <li class="nav-item">
        <a class="nav-link" href="{{ route('user.profile') }}">
            <i class="feather-icon icon-settings me-2"></i>
            პარამეტრები
        </a>
    </li>


    <li class="nav-item">
        <a class="nav-link" href="{{ route('favorites') }}">
            <i class="bi bi-heart me-2"></i>
            რჩეულები
        </a>
    </li>

    {{--- 
    <li class="nav-item">
        <a class="nav-link" href="{{ route('user.transactions') }}">

            <i class="feather-icon icon-credit-card me-2"></i>
            გადახდები
        </a>
    </li>
    ---}}

    <li class="nav-item">
        <a class="nav-link" href="{{ route('user.change.password') }}">
            <i class="bi bi-person-gear me-2"></i>


            პაროლის შეცვლა
        </a>
    </li>

    <li class="nav-item">
        <hr/>
    </li>

    <li class="nav-item">
        <a class="nav-link" style="  background-color:#451952;color:#fff;"
           href="{{ route('logout') }}" onclick="event.preventDefault();
                                                     document.getElementById('logout-form').submit();">
            <form id="logout-form" action="{{ route('logout') }}" method="POST"
                  class="d-none">
                @csrf
            </form>
            <i class="feather-icon icon-log-out me-2"></i>
            გამოსვლა
        </a>
    </li>
</ul>
