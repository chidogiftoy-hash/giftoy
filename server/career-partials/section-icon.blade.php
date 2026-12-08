@php
$paths = [
 'info'=>'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
 'tasks'=>'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM9 11h6M9 15h6"/>',
 'minus'=>'<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>',
 'check'=>'<path d="m5 12 4 4L19 6"/><circle cx="12" cy="12" r="9"/>',
 'clock'=>'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 'coffee'=>'<path d="M4 8h13v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8Zm13 1h2a3 3 0 0 1 0 6h-2M3 22h16"/>',
 'book'=>'<path d="M4 5a2 2 0 0 1 2-2h6v17H6a2 2 0 0 0-2 2V5Zm8-2h6a2 2 0 0 1 2 2v17a2 2 0 0 0-2-2h-6"/>',
 'calendar'=>'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 'gift'=>'<rect x="3" y="10" width="18" height="11" rx="2"/><path d="M2 7h20v4H2zm10 0v14M12 7c-5 0-6-1-6-3 0-3 5-3 6 3Zm0 0c5 0 6-1 6-3 0-3-5-3-6 3Z"/>',
 'plus'=>'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
 'share'=>'<circle cx="18" cy="5" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="19" r="2"/><path d="m8 11 8-5M8 13l8 5"/>',
 'link'=>'<path d="M10 13a5 5 0 0 0 7 .5l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7-.5l-3 3a5 5 0 0 0 7 7l2-2"/>',
];
@endphp
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{!! $paths[$icon ?? 'info'] ?? $paths['info'] !!}</svg>
