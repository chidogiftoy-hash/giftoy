@php
  $raw = trim((string)($salary ?? ''));
  if ($raw === '' || mb_strtolower($raw) === 'შეთანხმებით') {
      $salaryText = 'შეთანხმებით';
  } elseif (preg_match('/(?:₾|ლარ|\bGEL\b|\blari\b)/iu', $raw)) {
      $salaryText = $raw;
  } else {
      $salaryText = $raw . (preg_match('/\d/u', $raw) ? ' ლარი' : '');
  }
@endphp
{{ $salaryText }}