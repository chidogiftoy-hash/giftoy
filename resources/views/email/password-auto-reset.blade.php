<!DOCTYPE html>
<html>
<head>
    <title>New Password</title>
</head>
<body>
    <p>მოგესალმებით {{ $user->name }},</p>
    <p>თქვენი პაროლი წარმატებით შეიცვალა. ახალი პაროლია:</p>
    <p><strong>{{ $password }}</strong></p>
    <p>გთხოვთ ავტორიზაციის შემდეგ შეცვალოთ პაროლი უსაფრთხოების მიზნით.</p>
</body>
</html>
