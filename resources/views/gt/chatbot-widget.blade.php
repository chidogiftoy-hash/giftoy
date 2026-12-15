{{-- 2026-12-15: მომხმარებლის ჩატბოტის ფანჯარა. რეჟიმი: /gt/chatbot (ნაგულისხმევი — გამორთული) --}}
@php($gtCb = \App\Http\Controllers\Admin\ChatbotSsoController::widgetFor(auth()->user()))
@if($gtCb === 'new')
<script>window.GIFTOY_CHAT_API = "{{ url('/chatbot') }}";</script>
<script defer src="/chatbot/widget.js"></script>
@elseif($gtCb === 'old')
<script>window.GIFTOY_CHAT_API = "https://giftoy-admin.nebulahub.ai";</script>
<script defer src="https://giftoy-admin.nebulahub.ai/widget.js"></script>
@endif
