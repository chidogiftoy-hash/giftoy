/** ერთადერთი საერთო კონფიგურაცია. არ საჭიროებს build-ს ან ბიბლიოთეკას. */
window.GIFTOY_CONFIG = Object.assign({
    // "demo": მხოლოდ ამ ბრაუზერში შენახული სატესტო მონაცემები.
    // "api": მოთხოვნები თქვენს backend-ზე იგზავნება (დემო აღარ გამოიყენება).
    mode: 'api',
    // ცარიელი = იგივე domain. მაგალითი: 'https://api.example.ge' (ბოლოში / გარეშე).
    apiBase: '/cash-api',
    serverAuth: true,
    // Laravel-ის სალაროს შესასვლელი: შესულ მომხმარებელს როლის მიხედვით შესაბამის გვერდზე გადაიყვანს.
    loginUrl: '/cash',
    requestTimeoutMs: 20000,
    // საჭიროებისას Laravel Blade-ში დაამატეთ <meta name="csrf-token" content="...">.
    // ან მიუთითეთ backend-ის მიერ მიღებული დინამიკური მნიშვნელობა/ფუნქცია.
    csrfToken: '',
    csrfHeader: 'X-CSRF-TOKEN'
}, window.GIFTOY_CONFIG || {});
