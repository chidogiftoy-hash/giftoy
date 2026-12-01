<!DOCTYPE html>
<html lang="ka">
<head>
    <meta charset="UTF-8">
    <title>ტექნიკური სამუშაოები</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <!-- Font -->
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Georgian:wght@300;400;600&display=swap" rel="stylesheet">

    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            font-family: 'Noto Sans Georgian', sans-serif;
        }

        body {
            height: 100vh;
            background: #f8fafc;
            color: #222;
            display: flex;
            align-items: center;
            justify-content: center;
            text-align: center;
        }

        .wrapper {
            max-width: 600px;
            padding: 40px 20px;
        }

        .icon {
            font-size: 70px;
            margin-bottom: 20px;
            animation: bounce 1.5s infinite;
        }

        @keyframes bounce {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
        }

        h1 {
            font-size: 34px;
            font-weight: 600;
            margin-bottom: 10px;
            color: #eab308;
        }

        h2 {
            font-size: 18px;
            font-weight: 400;
            color: #555;
            margin-bottom: 25px;
        }

        .bar {
            width: 100%;
            height: 6px;
            background: #e5e7eb;
            overflow: hidden;
            border-radius: 4px;
            margin-bottom: 25px;
        }

        .bar::before {
            content: "";
            display: block;
            height: 100%;
            width: 40%;
            background: #eab308;
            animation: move 2s infinite;
        }

        @keyframes move {
            0% { margin-left: -40%; }
            50% { margin-left: 60%; }
            100% { margin-left: 100%; }
        }

        p {
            font-size: 14px;
            color: #666;
            margin-bottom: 25px;
            line-height: 1.6;
        }

        .btn {
            display: inline-block;
            padding: 10px 24px;
            border: 1px solid #eab308;
            color: #eab308;
            text-decoration: none;
            font-size: 14px;
            transition: 0.3s;
            border-radius: 4px;
        }

        .btn:hover {
            background: #eab308;
            color: #fff;
        }

        .footer {
            margin-top: 35px;
            font-size: 12px;
            color: #999;
        }
    </style>
</head>
<body>

<div class="wrapper">

    <div class="icon">🚧</div>

    <h1>მიმდინარეობს ტექნიკური სამუშაოები - {{ \request()->ip() }}</h1>

    <h2>საიტი დროებით მიუწვდომელია</h2>

    <div class="bar"></div>

    <a href="" class="btn" onclick="location.reload()">განახლება</a>

    <div class="footer">
        © {{ date('Y') }} ყველა უფლება დაცულია
    </div>

</div>

</body>
</html>
