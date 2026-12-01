
<script>

    document.querySelector(".search-btn").addEventListener("click", function () {

      let value = document.querySelector(".search-wrapper input").value;

      console.log(value);

    });

  </script>

  <script>
document.addEventListener("DOMContentLoaded",function(){

// Hover Animation

document.querySelectorAll(".aqcat-card").forEach(function(card){

    card.addEventListener("mouseenter",function(){

        this.style.transition=".35s";

    });

});





// Click Effect

document.querySelectorAll(".aqcat-card").forEach(function(card){

    card.addEventListener("click",function(){

        this.classList.add("aqcat-click");

        setTimeout(()=>{

            this.classList.remove("aqcat-click");

        },200);

    });

});





// Arrow Animation

document.querySelectorAll(".aqcat-arrow").forEach(function(arrow){

    arrow.innerHTML='<i class="bi bi-arrow-up-right"></i>';

});

});
  </script>
<script>
  document.addEventListener("DOMContentLoaded", function () {

/* ==========================================
   STORE ITEMS
========================================== */

const storeItems = document.querySelectorAll(".aq-store-item");
const markers = document.querySelectorAll(".aq-marker");

function activateStore(index) {

    storeItems.forEach(item => item.classList.remove("active"));
    markers.forEach(marker => marker.classList.remove("active"));

    if (storeItems[index])
        storeItems[index].classList.add("active");

    if (markers[index])
        markers[index].classList.add("active");

}

storeItems.forEach((item, index) => {

    item.addEventListener("click", function () {

        activateStore(index);

        this.scrollIntoView({

            behavior: "smooth",
            block: "nearest"

        });

    });

});

markers.forEach((marker, index) => {

    marker.addEventListener("click", function () {

        activateStore(index);

        if (storeItems[index]) {

            storeItems[index].scrollIntoView({

                behavior: "smooth",
                block: "center"

            });

        }

    });

});




/* ==========================================
   FILTER BUTTONS
========================================== */

const filters = document.querySelectorAll(".aq-filter-btn");

filters.forEach(button => {

    button.addEventListener("click", function () {

        filters.forEach(btn => btn.classList.remove("active"));

        this.classList.add("active");

    });

});




/* ==========================================
   PHONE BUTTON
========================================== */

document.querySelectorAll(".aq-store-actions button:not(.orange)").forEach(button => {

    button.addEventListener("click", function (e) {

        e.stopPropagation();

        window.location.href = "tel:+995555123456";

    });

});




/* ==========================================
   DIRECTIONS BUTTON
========================================== */

document.querySelectorAll(".aq-store-actions .orange").forEach(button => {

    button.addEventListener("click", function (e) {

        e.stopPropagation();

        window.open(
            "https://maps.google.com",
            "_blank"
        );

    });

});




/* ==========================================
   MAP FOOTER BUTTON
========================================== */

const footerButton = document.querySelector(".aq-map-footer button");

if (footerButton) {

    footerButton.addEventListener("click", function () {

        window.open(
            "https://maps.google.com",
            "_blank"
        );

    });

}




/* ==========================================
   CARD HOVER
========================================== */

storeItems.forEach(item => {

    item.addEventListener("mouseenter", function () {

        this.style.transition = ".3s";

    });

});




/* ==========================================
   MAP MARKER ANIMATION
========================================== */

markers.forEach(marker => {

    marker.addEventListener("mouseenter", function () {

        this.animate([

            {
                transform: "scale(1)"
            },

            {
                transform: "scale(1.2)"
            },

            {
                transform: "scale(1)"
            }

        ], {

            duration: 350

        });

    });

});




/* ==========================================
   PULSE ACTIVE MARKER
========================================== */

setInterval(function () {

    const active = document.querySelector(".aq-marker.active");

    if (!active) return;

    active.animate([

        {
            transform: "scale(1)"
        },

        {
            transform: "scale(1.18)"
        },

        {
            transform: "scale(1)"
        }

    ], {

        duration: 1000

    });

}, 1800);

});
</script>
<script>
  document.addEventListener("DOMContentLoaded", function () {

/* ===================================
   FOOTER LINKS
=================================== */

document.querySelectorAll(".aq-footer-links a").forEach(link => {

    link.addEventListener("mouseenter", function () {

        this.style.transition = ".3s";

    });

});





/* ===================================
   PAYMENT ICONS
=================================== */

document.querySelectorAll(".aq-payment-icons img").forEach(icon => {

    icon.addEventListener("mouseenter", function () {

        this.animate([

            {
                transform: "translateY(0px)"
            },

            {
                transform: "translateY(-6px)"
            },

            {
                transform: "translateY(0px)"
            }

        ], {

            duration: 350

        });

    });

});





/* ===================================
   APP STORE BUTTONS
=================================== */

document.querySelectorAll(".aq-store-buttons img").forEach(button => {

    button.addEventListener("mouseenter", function () {

        this.style.transition = ".3s";

        this.style.transform = "translateY(-5px)";

    });

    button.addEventListener("mouseleave", function () {

        this.style.transform = "translateY(0px)";

    });

});





/* ===================================
   SOCIAL ICONS
=================================== */

document.querySelectorAll(".aq-footer-social a").forEach(icon => {

    icon.addEventListener("mouseenter", function () {

        this.style.transform = "translateY(-5px) rotate(-8deg)";

    });

    icon.addEventListener("mouseleave", function () {

        this.style.transform = "";

    });

});





/* ===================================
   PHONE CARD
=================================== */

const phoneCard = document.querySelector(".aq-footer-phone");

if (phoneCard) {

    phoneCard.addEventListener("click", function () {

        const phone = "+995706706706";

        if (navigator.clipboard) {

            navigator.clipboard.writeText(phone);

        }

    });

}





/* ===================================
   BACK TO TOP
=================================== */

const topButton = document.querySelector(".aq-back-top");

if (topButton) {

    topButton.addEventListener("click", function (e) {

        e.preventDefault();

        window.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    });

}





/* ===================================
   FOOTER FADE IN
=================================== */

const footer = document.querySelector(".aq-footer");

if (footer) {

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                footer.animate([

                    {
                        opacity: 0,
                        transform: "translateY(40px)"
                    },

                    {
                        opacity: 1,
                        transform: "translateY(0px)"
                    }

                ], {

                    duration: 700,

                    easing: "ease-out",

                    fill: "forwards"

                });

                observer.disconnect();

            }

        });

    });

    observer.observe(footer);

}





/* ===================================
   NEWSLETTER (თუ Footer-ში დაამატებ)
=================================== */

const newsletter = document.querySelector("#aq-footer-newsletter");

if (newsletter) {

    newsletter.addEventListener("submit", function (e) {

        e.preventDefault();

        const btn = this.querySelector("button");

        const original = btn.innerHTML;

        btn.disabled = true;

        btn.innerHTML =
            '<i class="bi bi-arrow-repeat spin"></i> იგზავნება...';

        setTimeout(() => {

            btn.innerHTML =
                '<i class="bi bi-check2"></i> წარმატებით გაიგზავნა';

            btn.style.background = "#28a745";

        }, 1200);

        setTimeout(() => {

            btn.disabled = false;

            btn.style.background = "";

            btn.innerHTML = original;

            this.reset();

        }, 3500);

    });

}

});
</script>
<script>
  document.addEventListener("DOMContentLoaded", function () {

const openBtn = document.getElementById("aqMegaOpen");
const megaMenu = document.querySelector(".aq-mega-menu");
const overlay = document.querySelector(".aq-mega-overlay");
const closeBtn = document.querySelector(".aq-mega-close");

/* ===============================
   OPEN MENU
=============================== */

openBtn.addEventListener("click", function (e) {

    e.preventDefault();

    megaMenu.classList.add("show");
    overlay.classList.add("show");

    document.body.style.overflow = "hidden";

});

/* ===============================
   CLOSE MENU
=============================== */

function closeMegaMenu() {

    megaMenu.classList.remove("show");
    overlay.classList.remove("show");

    document.body.style.overflow = "";

}

closeBtn.addEventListener("click", closeMegaMenu);

overlay.addEventListener("click", closeMegaMenu);

/* ===============================
   ESC
=============================== */

document.addEventListener("keydown", function (e) {

    if (e.key === "Escape") {

        closeMegaMenu();

    }

});

/* ===============================
   CATEGORY SWITCH
=============================== */

const categories = document.querySelectorAll(".aq-mega-category");
const panels = document.querySelectorAll(".aq-mega-panel");

categories.forEach(function (category) {

    category.addEventListener("mouseenter", function () {

        categories.forEach(c => c.classList.remove("active"));

        this.classList.add("active");

        const target = this.dataset.target;

        panels.forEach(panel => {

            panel.classList.remove("active");

        });

        const panel = document.getElementById(target);

        if (panel) {

            panel.classList.add("active");

        }

    });

});

/* ===============================
   MOBILE CLICK
=============================== */

categories.forEach(function (category) {

    category.addEventListener("click", function () {

        categories.forEach(c => c.classList.remove("active"));

        this.classList.add("active");

        const target = this.dataset.target;

        panels.forEach(panel => {

            panel.classList.remove("active");

        });

        const panel = document.getElementById(target);

        if (panel) {

            panel.classList.add("active");

        }

    });

});

});
</script>

<script>
new Swiper(".flashSwiper", {
    slidesPerView: 4,
    spaceBetween: 20,
    navigation: {
        nextEl: ".flash-next",
        prevEl: ".flash-prev",
    },
    breakpoints: {
        0: {
            slidesPerView:1.9
        },
        768: {
            slidesPerView: 3
        },
        992: {
            slidesPerView: 4
        },
        1200: {
            slidesPerView: 5
        }
    }
});
</script>


<script>
document.addEventListener("DOMContentLoaded", function () {

const header = document.getElementById("siteHeader");
const placeholder = document.createElement("div");

let fixed = false;

window.addEventListener("scroll", function () {

    if (window.scrollY > 180 && !fixed) {

        placeholder.style.height = header.offsetHeight + "px";
        header.parentNode.insertBefore(placeholder, header);

        header.classList.add("header-fixed");
        fixed = true;

    }

    if (window.scrollY <= 180 && fixed) {

        header.classList.remove("header-fixed");

        if (placeholder.parentNode) {
            placeholder.parentNode.removeChild(placeholder);
        }

        fixed = false;
    }

});

});
</script>
<script>
document.addEventListener("DOMContentLoaded", function () {

const drawer = document.querySelector(".gt-cart-drawer");
const overlay = document.querySelector(".gt-cart-overlay");
const openBtn = document.getElementById("gtOpenCart");
const closeBtn = document.querySelector(".gt-cart-close");

function openCart() {

    drawer.classList.add("active");
    overlay.classList.add("active");

    document.body.style.overflow = "hidden";

}

function closeCart() {

    drawer.classList.remove("active");
    overlay.classList.remove("active");

    document.body.style.overflow = "";

}

if(openBtn){
    openBtn.addEventListener("click", function(e){

        e.preventDefault();

        openCart();

    });
}

if(closeBtn){
    closeBtn.addEventListener("click", closeCart);
}

overlay.addEventListener("click", closeCart);

document.addEventListener("keydown", function(e){

    if(e.key === "Escape"){

        closeCart();

    }

});

});
</script>