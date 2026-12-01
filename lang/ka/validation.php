<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Validation Language Lines
    |--------------------------------------------------------------------------
    |
    | The following language lines contain the default error messages used by
    | the validator class. Some of these rules have multiple versions such
    | as the size rules. Feel free to tweak each of these messages here.
    |
    */

    'accepted' => ':attribute უნდა იყოს დადასტურებული.',
    'accepted_if' => ':attribute უნდა იყოს დადასტურებული, როცა :other არის :value.',
    'active_url' => ':attribute უნდა იყოს სწორი URL მისამართი.',
    'after' => ':attribute უნდა იყოს თარიღი :date-ის შემდეგ.',
    'after_or_equal' => ':attribute უნდა იყოს თარიღი :date-ის შემდეგ ან ტოლი მასთან.',
    'alpha' => ':attribute უნდა შეიცავდეს მხოლოდ ასოებს.',
    'alpha_dash' => ':attribute უნდა შეიცავდეს მხოლოდ ასოებს, რიცხვებს, ტირეებს და ქვედა ტირეებს.',
    'alpha_num' => ':attribute უნდა შეიცავდეს მხოლოდ ასოებს და რიცხვებს.',
    'array' => ':attribute უნდა იყოს მასივი.',
    'ascii' => ':attribute უნდა შეიცავდეს მხოლოდ ASCII სიმბოლოებს.',
    'before' => ':attribute უნდა იყოს თარიღი :date-მდე.',
    'before_or_equal' => ':attribute უნდა იყოს თარიღი :date-მდე ან ტოლი მასთან.',
    'between' => [
        'array' => ':attribute უნდა შეიცავდეს :min-დან :max-მდე ელემენტს.',
        'file' => ':attribute უნდა იყოს :min-დან :max-მდე კილობაიტი.',
        'numeric' => ':attribute უნდა იყოს :min-დან :max-მდე.',
        'string' => ':attribute უნდა შეიცავდეს :min-დან :max-მდე სიმბოლოს.',
    ],
    'boolean' => ':attribute უნდა იყოს ჭეშმარიტი ან მცდარი.',
    'can' => ':attribute შეიცავს დაუშვებელ მნიშვნელობას.',
    'confirmed' => ':attribute-ის დადასტურება არ ემთხვევა.',
    'current_password' => 'პაროლი არასწორია.',
    'date' => ':attribute უნდა იყოს სწორი თარიღი.',
    'date_equals' => ':attribute უნდა იყოს თარიღი ტოლი :date-სთან.',
    'date_format' => ':attribute არ ემთხვევა ფორმატს: :format.',
    'decimal' => ':attribute უნდა შეიცავდეს :decimal ათწილადი რიცხვს.',


    'declined' => ':attribute უნდა იყოს უარყოფილი.',
    'declined_if' => ':attribute უნდა იყოს უარყოფილი, როცა :other არის :value.',
    'different' => ':attribute და :other უნდა იყოს სხვადასხვა.',
    'digits' => ':attribute უნდა იყოს :digits ციფრი.',
    'digits_between' => ':attribute უნდა იყოს :min-დან :max-მდე ციფრი.',
    'dimensions' => ':attribute აქვს არასწორი გამოსახულების განზომილებები.',
    'distinct' => ':attribute შეიცავს დუბლირებულ მნიშვნელობას.',
    'doesnt_end_with' => ':attribute არ უნდა მთავრდებოდეს შემდეგით: :values.',
    'doesnt_start_with' => ':attribute არ უნდა იწყებოდეს შემდეგით: :values.',
    'email' => ':attribute უნდა იყოს ვალიდური ელ.ფოსტის მისამართი.',
    'ends_with' => ':attribute უნდა მთავრდებოდეს ერთით შემდეგიდან: :values.',
    'enum' => 'შერჩეული :attribute არასწორია.',
    'exists' => 'შერჩეული :attribute არასწორია.',
    'extensions' => ':attribute უნდა იყოს შემდეგი გაფართოების მქონე: :values.',
    'file' => ':attribute უნდა იყოს ფაილი.',
    'filled' => ':attribute უნდა ჰქონდეს მნიშვნელობა.',
    'gt' => [
        'array' => ':attribute უნდა შეიცავდეს :value-ზე მეტ ელემენტს.',
        'file' => ':attribute უნდა იყოს :value კილობაიტზე მეტი.',
        'numeric' => ':attribute უნდა იყოს :value-ზე მეტი.',
        'string' => ':attribute უნდა შეიცავდეს :value-ზე მეტ სიმბოლოს.',
    ],
    'gte' => [
        'array' => ':attribute უნდა შეიცავდეს :value ან მეტ ელემენტს.',
        'file' => ':attribute უნდა იყოს :value კილობაიტზე მეტი ან ტოლი.',
        'numeric' => ':attribute უნდა იყოს :value-ზე მეტი ან ტოლი.',
        'string' => ':attribute უნდა იყოს :value სიმბოლოზე მეტი ან ტოლი.',
    ],
    'hex_color' => ':attribute უნდა იყოს სწორი HEX ფერი.',
    'image' => ':attribute უნდა იყოს სურათი.',
    'in' => 'შერჩეული :attribute არასწორია.',
    'in_array' => ':attribute არ მოიძებნა :other-ში.',
    'integer' => ':attribute უნდა იყოს მთელი რიცხვი.',
    'ip' => ':attribute უნდა იყოს სწორი IP მისამართი.',
    'ipv4' => ':attribute უნდა იყოს სწორი IPv4 მისამართი.',
    'ipv6' => ':attribute უნდა იყოს სწორი IPv6 მისამართი.',
    'json' => ':attribute უნდა იყოს სწორი JSON სტრიქონი.',
    'lowercase' => ':attribute უნდა იყოს მცირე ასოებით.',


    'lt' => [
        'array' => ':attribute უნდა შეიცავდეს ნაკლებად ვიდრე :value ელემენტს.',
        'file' => ':attribute უნდა იყოს ნაკლებად ვიდრე :value კილობაიტი.',
        'numeric' => ':attribute უნდა იყოს ნაკლებად ვიდრე :value.',
        'string' => ':attribute უნდა იყოს ნაკლებად ვიდრე :value სიმბოლო.',
    ],
    'lte' => [
        'array' => ':attribute არ უნდა შეიცავდეს :value-ზე მეტ ელემენტს.',
        'file' => ':attribute უნდა იყოს არაუმეტეს :value კილობაიტი.',
        'numeric' => ':attribute უნდა იყოს არაუმეტეს :value.',
        'string' => ':attribute უნდა იყოს არაუმეტეს :value სიმბოლო.',
    ],
    'mac_address' => ':attribute უნდა იყოს სწორი MAC მისამართი.',
    'max' => [
        'array' => ':attribute არ უნდა შეიცავდეს :max-ზე მეტ ელემენტს.',
        'file' => ':attribute არ უნდა იყოს მეტი ვიდრე :max კილობაიტი.',
        'numeric' => ':attribute არ უნდა იყოს მეტი ვიდრე :max.',
        'string' => ':attribute არ უნდა იყოს მეტი ვიდრე :max სიმბოლო.',
    ],
    'max_digits' => ':attribute არ უნდა შეიცავდეს :max-ზე მეტ ციფრს.',
    'mimes' => ':attribute უნდა იყოს ფაილი შემდეგი ტიპებიდან: :values.',
    'mimetypes' => ':attribute უნდა იყოს ფაილი შემდეგი ტიპებიდან: :values.',
    'min' => [
        'array' => ':attribute უნდა შეიცავდეს მინიმუმ :min ელემენტს.',
        'file' => ':attribute უნდა იყოს მინიმუმ :min კილობაიტი.',
        'numeric' => ':attribute უნდა იყოს მინიმუმ :min.',
        'string' => ':attribute უნდა შეიცავდეს მინიმუმ :min სიმბოლოს.',
    ],
    'min_digits' => ':attribute უნდა შეიცავდეს მინიმუმ :min ციფრს.',
    'missing' => ':attribute უნდა აკლდეს.',
    'missing_if' => ':attribute უნდა აკლდეს, როცა :other არის :value.',
    'missing_unless' => ':attribute უნდა აკლდეს, გარდა შემთხვევისა, როცა :other არის :value.',
    'missing_with' => ':attribute უნდა აკლდეს, როცა :values არის მითითებული.',
    'missing_with_all' => ':attribute უნდა აკლდეს, როცა :values ყველა მითითებულია.',
    'multiple_of' => ':attribute უნდა იყოს :value-ის ჯერადი.',
    'not_in' => 'შერჩეული :attribute არასწორია.',
    'not_regex' => ':attribute-ის ფორმატი არასწორია.',
    'numeric' => ':attribute უნდა იყოს რიცხვი.',
    'password' => [
        'letters' => ':attribute უნდა შეიცავდეს მინიმუმ ერთ ასოს.',
        'mixed' => ':attribute უნდა შეიცავდეს მინიმუმ ერთ დიდ და ერთ მცირე ასოს.',
        'numbers' => ':attribute უნდა შეიცავდეს მინიმუმ ერთ რიცხვს.',
        'symbols' => ':attribute უნდა შეიცავდეს მინიმუმ ერთ სიმბოლოს.',
        'uncompromised' => 'მითითებული :attribute გამოჩნდა მონაცემთა გაჟონვაში. გთხოვ აირჩიო სხვა :attribute.',
    ],
    'present' => ':attribute უნდა იყოს წარმოდგენილი.',
    'present_if' => ':attribute უნდა იყოს წარმოდგენილი, როცა :other არის :value.',
    'present_unless' => ':attribute უნდა იყოს წარმოდგენილი, გარდა შემთხვევისა, როცა :other არის :value.',
    'present_with' => ':attribute უნდა იყოს წარმოდგენილი, როცა :values მითითებულია.',
    'present_with_all' => ':attribute უნდა იყოს წარმოდგენილი, როცა ყველა :values მითითებულია.',
    'prohibited' => ':attribute ველი აკრძალულია.',
    'prohibited_if' => ':attribute ველი აკრძალულია, როცა :other არის :value.',
    'prohibited_unless' => ':attribute ველი აკრძალულია, გარდა იმ შემთხვევისა, როცა :other არის :values-ში.',
    'prohibits' => ':attribute ველი კრძალავს :other-ის არსებობას.',


   'regex' => ':attribute ველის ფორმატი არასწორია.',
    'required' => ':attribute ველი სავალდებულოა.',
    'required_array_keys' => ':attribute ველს უნდა ჰქონდეს ჩანაწერები შემდეგისთვის: :values.',
    'required_if' => ':attribute ველი სავალდებულოა, როცა :other არის :value.',
    'required_if_accepted' => ':attribute ველი სავალდებულოა, როცა :other მიღებულია.',
    'required_unless' => ':attribute ველი სავალდებულოა, გარდა შემთხვევისა, როცა :other არის :values-ში.',
    'required_with' => ':attribute ველი სავალდებულოა, როცა :values მითითებულია.',
    'required_with_all' => ':attribute ველი სავალდებულოა, როცა ყველა :values მითითებულია.',
    'required_without' => ':attribute ველი სავალდებულოა, როცა :values არ არის მითითებული.',
    'required_without_all' => ':attribute ველი სავალდებულოა, როცა არცერთი :values არ არის მითითებული.',
    'same' => ':attribute უნდა ემთხვეოდეს :other-ს.',
    'size' => [
        'array' => ':attribute უნდა შეიცავდეს :size ელემენტს.',
        'file' => ':attribute უნდა იყოს :size კილობაიტი.',
        'numeric' => ':attribute უნდა იყოს :size.',
        'string' => ':attribute უნდა იყოს :size სიმბოლო.',
    ],
    'starts_with' => ':attribute უნდა იწყებოდეს ერთით შემდეგიდან: :values.',
    'string' => ':attribute უნდა იყოს სტრიქონი.',
    'timezone' => ':attribute უნდა იყოს ვალიდური დროის სარტყელი.',
    'unique' => ':attribute უკვე გამოყენებულია.',
    'uploaded' => ':attribute ატვირთვა ვერ მოხერხდა.',
    'uppercase' => ':attribute უნდა იყოს დიდი ასოებით.',
    'url' => ':attribute უნდა იყოს ვალიდური URL მისამართი.',
    'ulid' => ':attribute უნდა იყოს ვალიდური ULID.',
    'uuid' => ':attribute უნდა იყოს ვალიდური UUID.',

    /*
    |--------------------------------------------------------------------------
    | Custom Validation Language Lines
    |--------------------------------------------------------------------------
    |
    | Here you may specify custom validation messages for attributes using the
    | convention "attribute.rule" to name the lines. This makes it quick to
    | specify a specific custom language line for a given attribute rule.
    |
    */

    'custom' => [
        'attribute-name' => [
            'rule-name' => 'custom-message',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Custom Validation Attributes
    |--------------------------------------------------------------------------
    |
    | The following language lines are used to swap our attribute placeholder
    | with something more reader friendly such as "E-Mail Address" instead
    | of "email". This simply helps us make our message more expressive.
    |
    */

   'attributes' => [
    'name' => 'სახელი',
    'surname' => 'გვარი',
    'email' => 'Email-მისამართი',
    'personal_num' => 'პირადი ნომერი',
    'tel' => 'მობილური',
    'email' => 'Email-მისამართი',
    'password' => 'პაროლი',
    'terms' => 'წესები და პირობები',
    'password_confirmation' => 'პაროლის დადასტურება',
],

];
