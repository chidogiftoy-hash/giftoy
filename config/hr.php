<?php

/*
| CHIDO HR ინტეგრაცია.
| თითოეული სია იწერება .env-ში მძიმით გამოყოფილი სახით, მაგ.:
|   HR_ADMIN_ROLES="ადმინისტრატორი,დირექტორი"
*/
$list = fn (string $key, string $default) => array_values(array_filter(array_map('trim', explode(',', (string) env($key, $default)))));

return [
    // HR-ის ადმინისტრატორი: ხედავს და მართავს ყველაფერს (პარამეტრები, როლები, ხელფასი).
    'admin_roles' => $list('HR_ADMIN_ROLES', 'ადმინისტრატორი,დირექტორი'),
    // მენეჯერი: მართავს თავის გუნდს (გრაფიკი, განაცხადების დამტკიცება).
    'manager_roles' => $list('HR_MANAGER_ROLES', 'მენეჯერი'),
    // თანამშრომელი: საკუთარი გრაფიკი, დასწრება, განაცხადები.
    'employee_roles' => $list('HR_EMPLOYEE_ROLES', 'თანამშრომელი'),
    // ვინ ითვლება დირექტორად (კომპანიის ხელმძღვანელი HR-ში). თუ ასეთი არავინაა — პირველი ადმინისტრატორი.
    'director_roles' => $list('HR_DIRECTOR_ROLES', 'დირექტორი'),

    'company' => env('HR_COMPANY', env('APP_NAME', 'HR')),
    // true: პირველი გაშვებისას ჩაიწერება სავარჯიშო მაგალითები (ცვლები, ტესტი, გამოკითხვა). ნაგულისხმევად ცარიელი იწყება.
    'samples' => (bool) env('HR_SAMPLES', false),
    // სად ბრუნდება მომხმარებელი HR-იდან „გასვლის“ ღილაკით (Laravel-ის ანგარიშიდან არ გადის).
    'exit_url' => env('HR_EXIT_URL', '/'),

    'node_binary' => env('HR_NODE_BINARY', env('CASH_NODE_BINARY', 'node')),
    'engine_script' => base_path('hr-engine/run.mjs'),
    // HR-ის მონაცემები (storage/app/hr). არ არის საჯარო; სარეზერვო ასლში ეს საქაღალდე უნდა მოხვდეს.
    'data_dir' => storage_path('app/hr'),
    'engine_timeout' => (int) env('HR_ENGINE_TIMEOUT', 60),
    // ძრავა ერთ მოთხოვნაში 8 MB-მდე იღებს
    'max_body_bytes' => 8 * 1024 * 1024,
];
