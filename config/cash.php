<?php

/*
| Giftoy Cash (სალაროს დათვლა) ინტეგრაცია.
| თითოეული სია იწერება .env-ში მძიმით გამოყოფილი სახით, მაგ.:
|   CASH_MANAGER_ROLES="ადმინისტრატორი,მენეჯერი"
*/
$list = fn (string $key, string $default) => array_values(array_filter(array_map('trim', explode(',', (string) env($key, $default)))));

return [
    // ვინ შედის მენეჯერის პანელში (ხედავს ყველა ობიექტს, ამოწმებს და ამტკიცებს ჩანაწერებს).
    'manager_roles' => $list('CASH_MANAGER_ROLES', 'ადმინისტრატორი,მენეჯერი'),
    // ვინ ითვლის სალაროს თავის საწყობზე (ხედავს მხოლოდ იმ საწყობს, რომელიც პროფილში უწერია).
    // „SEO მენეჯერს“ ჩვეულებრივ საწყობი არ აქვს და სალაროს ვერ ხსნის; თუ საწყობს მიუთითებენ, იმ საწყობს ხედავს.
    'employee_roles' => $list('CASH_EMPLOYEE_ROLES', 'თანამშრომელი,საწყობის თანამშრომელი,SEO მენეჯერი'),
    // „სხვა როლის“ წესი: პანელის ნებისმიერი სხვა როლი საწყობით ხედავს იმ საწყობის სალაროს.
    // ცარიელი (ჩვეულებრივ) = როლები, რომლებსაც საიტი სამართავ პანელში უშვებს (app/Http/Middleware/IsAdmin.php) —
    // იქ როლის დამატება/ამოღება სალაროსაც ეხება. აქ სიის ჩაწერა საიტის წესს ცვლის: CASH_PANEL_ROLES="როლი1,როლი2".
    // საიტის მყიდველის როლები (მათ შორის „საბითუმო“) აქ არ უნდა ეწეროს.
    'panel_roles' => $list('CASH_PANEL_ROLES', ''),
    // ვის შეუძლია თანამშრომლებისა და ობიექტების მართვა (owner).
    'owner_roles' => $list('CASH_OWNER_ROLES', 'ადმინისტრატორი'),
    // ამაზე ნელი მოთხოვნა (მილიწამი) იწერება ლოგში: „cash slow: ...“ დროების ჩაშლით.
    'slow_ms' => (int) env('CASH_SLOW_MS', 1500),

    // დასრულებული სმენა ამდენი დღის შემდეგ გადადის არქივის ცხრილში (მთავარი ჩანაწერი პატარა რჩება).
    'archive_days' => (int) env('CASH_ARCHIVE_DAYS', 35),

    'node_binary' => env('CASH_NODE_BINARY', 'node'),
    'engine_script' => base_path('cash-engine/run.mjs'),
    // ფოტოები და სარეზერვო ასლები (storage/app/cash). არ არის საჯარო.
    'data_dir' => storage_path('app/cash'),
    'engine_timeout' => (int) env('CASH_ENGINE_TIMEOUT', 60),
    // 2 MiB სურათი base64-ში + JSON კონვერტი
    'max_body_bytes' => 3 * 1024 * 1024,
];
