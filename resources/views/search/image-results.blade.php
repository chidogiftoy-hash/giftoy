@extends('website.layouts.app')

@section('title', 'ფოტოთი ძიება')

@section('content')
    <div class="isr">

        {{-- ===== ატვირთვის ზონა ===== --}}
        <form action="{{ route('search.image') }}" method="POST" enctype="multipart/form-data"
              class="isr-upload {{ $queryImage ? 'has-image' : '' }}" id="isrForm">
            @csrf

            {{-- ფაილის არჩევა (გალერეა / კომპიუტერი) --}}
            <input type="file" name="photo" accept="image/*" id="isrInput" hidden>
            {{-- კამერა: მობილურზე პირდაპირ უკანა კამერას ხსნის --}}
            <input type="file" accept="image/*" capture="environment" id="isrCaptureInput" hidden>

            <div class="isr-drop" id="isrDrop" role="button" tabindex="0">
                <div class="isr-preview" id="isrPreviewWrap" @unless($queryImage) hidden @endunless>
                    <img src="{{ $queryImage }}" id="isrPreview" alt="საძიებო ფოტო">
                </div>

                <div class="isr-drop-text">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>
                    </svg>
                    <strong>{{ $queryImage ? 'სხვა ფოტოთი ძიება' : 'მოძებნე ფოტოთი' }}</strong>
                    <span>გადაიღე, აირჩიე, გადმოათრიე აქ ან ჩასვი (Ctrl+V)</span>

                    <div class="isr-actions">
                        <button type="button" class="isr-btn isr-btn-primary" id="isrCameraBtn">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>
                            </svg>
                            გადაღება
                        </button>
                        <button type="button" class="isr-btn" id="isrPickBtn">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>
                            </svg>
                            ფოტოს არჩევა
                        </button>
                    </div>
                </div>
            </div>

            <div class="isr-loading" id="isrLoading" hidden>
                <span class="isr-spinner"></span> ვეძებთ მსგავს პროდუქტებს…
            </div>

            @error('photo')
            <p class="isr-error">{{ $message }}</p>
            @enderror
        </form>

        {{-- ===== კამერის ფანჯარა (კომპიუტერი / ბრაუზერის კამერა) ===== --}}
        <div class="isr-cam" id="isrCam" hidden>
            <div class="isr-cam-box">
                <video id="isrVideo" autoplay playsinline muted></video>
                <div class="isr-cam-frame" aria-hidden="true"></div>
                <p class="isr-cam-hint">ნივთი ჩარჩოში მოათავსე</p>

                <div class="isr-cam-bar">
                    <button type="button" class="isr-cam-side" id="isrCamClose" aria-label="დახურვა">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>
                    </button>
                    <button type="button" class="isr-shutter" id="isrShutter" aria-label="გადაღება"></button>
                    <button type="button" class="isr-cam-side" id="isrCamSwitch" aria-label="კამერის შეცვლა" hidden>
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7h-3l-2-3H9L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="m9 13 1.5-1.5L12 13"/><path d="M15 13l-1.5 1.5L12 13"/><path d="M10.5 11.5A2.5 2.5 0 0 1 14.5 12M13.5 14.5a2.5 2.5 0 0 1-4-.5"/></svg>
                    </button>
                </div>
            </div>
            <canvas id="isrCanvas" hidden></canvas>
        </div>

        {{-- ===== შედეგები ===== --}}
        @if($error)
            <div class="isr-empty">
                <p>{{ $error }}</p>
            </div>

        @elseif($searched && $products->isEmpty())
            <div class="isr-empty">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
                    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="M8 11h6"/>
                </svg>
                <h3>მსგავსი პროდუქტი ვერ მოიძებნა</h3>
                <p>სცადე სხვა კუთხით გადაღებული ფოტო, კარგ განათებაზე, სადაც ნივთი კადრის დიდ ნაწილს იკავებს.</p>
            </div>

        @elseif($products->isNotEmpty())
            <div class="isr-head">
                <h2>მსგავსი პროდუქტები</h2>
                <span class="isr-count">{{ $products->count() }} შედეგი</span>
            </div>

            <div class="isr-grid">
                @foreach($products as $product)
                    <a href="{{ route('product.detail',['id' => $product->id,'slug' => $product->slug]) }}" class="isr-card">
                        <div class="isr-card-img">
                            <img src="{{ $product->get_image }}" alt="{{ $product->title }}" loading="lazy">
                            <span class="isr-badge {{ $product->similarity >= 85 ? 'high' : '' }}">
                                {{ $product->similarity }}% მსგავსი
                            </span>
                        </div>
                        <div class="isr-card-body">
                            <h3 class="isr-name">{{ $product->title }}</h3>
                            <div class="isr-price">
                                <span>{{ number_format($product->price, 2) }} ₾</span>
                                @if(!empty($product->old_price) && $product->old_price > $product->price)
                                    <del>{{ number_format($product->old_price, 2) }} ₾</del>
                                @endif
                            </div>
                        </div>
                    </a>
                @endforeach
            </div>
        @endif
    </div>

    {{-- სტილი და სკრიპტი პირდაპირ გვერდშია, რომ layout-ში @stack-ზე არ იყოს დამოკიდებული --}}
    <style>
        .isr {
            --isr-accent: #2563eb;
            --isr-border: #e5e7eb;
            --isr-muted: #6b7280;
            --isr-bg: #f9fafb;
            --isr-card: #fff;
            --isr-text: #111827;
            max-width: 1200px;
            margin: 0 auto;
            padding: 24px 16px 48px;
            color: var(--isr-text);
        }
        @media (prefers-color-scheme: dark) {
            .isr { --isr-border:#374151; --isr-muted:#9ca3af; --isr-bg:#1f2937; --isr-card:#111827; --isr-text:#f3f4f6; }
        }

        /* upload */
        .isr-upload { margin-bottom: 32px; }
        .isr-drop {
            display: flex; align-items: center; justify-content: center; gap: 24px;
            min-height: 200px; padding: 24px;
            border: 2px dashed var(--isr-border); border-radius: 16px;
            background: var(--isr-bg); cursor: pointer;
            transition: border-color .15s, background .15s;
        }
        .isr-drop:hover, .isr-drop.drag { border-color: var(--isr-accent); }
        .isr-drop.drag { background: color-mix(in srgb, var(--isr-accent) 6%, var(--isr-bg)); }
        .isr-drop-text { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; color: var(--isr-muted); }
        .isr-drop-text strong { color: var(--isr-text); font-size: 1.05rem; }
        .isr-drop-text span { font-size: .875rem; }
        .isr-preview img { width: 140px; height: 140px; object-fit: cover; border-radius: 12px; display: block; box-shadow: 0 2px 8px rgba(0,0,0,.12); }
        .has-image .isr-drop { min-height: 0; justify-content: flex-start; }
        .has-image .isr-drop-text { align-items: flex-start; text-align: left; }
        @media (max-width: 520px) {
            .has-image .isr-drop { flex-direction: column; }
            .has-image .isr-drop-text { align-items: center; text-align: center; }
        }

        .isr-actions { display: flex; gap: 10px; margin-top: 12px; flex-wrap: wrap; justify-content: inherit; }
        .isr-btn {
            display: inline-flex; align-items: center; gap: 8px;
            padding: 10px 18px; border-radius: 10px; font: inherit; font-weight: 600; font-size: .95rem;
            border: 1px solid var(--isr-border); background: var(--isr-card); color: var(--isr-text);
            cursor: pointer; transition: background .15s, border-color .15s;
        }
        .isr-btn:hover { border-color: var(--isr-accent); }
        .isr-btn-primary { background: var(--isr-accent); border-color: var(--isr-accent); color: #fff; }
        .isr-btn-primary:hover { filter: brightness(1.08); }

        .isr-loading { display: flex; align-items: center; gap: 10px; margin-top: 14px; color: var(--isr-muted); }
        .isr-spinner { width: 18px; height: 18px; border: 2px solid var(--isr-border); border-top-color: var(--isr-accent); border-radius: 50%; animation: isr-spin .7s linear infinite; }
        @keyframes isr-spin { to { transform: rotate(360deg); } }
        .isr-error { color: #dc2626; margin-top: 10px; }

        /* camera modal */
        .isr-cam { position: fixed; inset: 0; z-index: 9999; background: #000; display: flex; align-items: center; justify-content: center; }
        .isr-cam[hidden] { display: none; }
        .isr-cam-box { position: relative; width: 100%; height: 100%; max-width: 900px; max-height: 100%; display: flex; align-items: center; justify-content: center; }
        .isr-cam video { width: 100%; height: 100%; object-fit: contain; background: #000; }
        .isr-cam-frame {
            position: absolute; width: min(70vw, 70vh, 480px); aspect-ratio: 1;
            border: 2px solid rgba(255,255,255,.85); border-radius: 18px;
            box-shadow: 0 0 0 100vmax rgba(0,0,0,.35); pointer-events: none;
        }
        .isr-cam-hint { position: absolute; top: 20px; left: 0; right: 0; text-align: center; color: #fff; font-size: .95rem; text-shadow: 0 1px 3px rgba(0,0,0,.6); margin: 0; }
        .isr-cam-bar {
            position: absolute; bottom: 0; left: 0; right: 0;
            display: flex; align-items: center; justify-content: space-around;
            padding: 20px 16px calc(20px + env(safe-area-inset-bottom));
        }
        .isr-shutter {
            width: 72px; height: 72px; border-radius: 50%; cursor: pointer;
            background: #fff; border: 5px solid rgba(255,255,255,.4); background-clip: padding-box;
            transition: transform .1s;
        }
        .isr-shutter:active { transform: scale(.92); }
        .isr-cam-side {
            width: 48px; height: 48px; border-radius: 50%; border: 0; cursor: pointer;
            background: rgba(255,255,255,.18); color: #fff; display: flex; align-items: center; justify-content: center;
        }
        .isr-cam-side[hidden] { visibility: hidden; display: flex; }
        .isr-cam.flash::after { content: ""; position: absolute; inset: 0; background: #fff; animation: isr-flash .25s ease-out forwards; pointer-events: none; }
        @keyframes isr-flash { from { opacity: .8; } to { opacity: 0; } }

        /* results */
        .isr-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 16px; }
        .isr-head h2 { margin: 0; font-size: 1.35rem; }
        .isr-count { color: var(--isr-muted); font-size: .9rem; }

        .isr-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; }
        @media (max-width: 520px) { .isr-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; } }

        .isr-card {
            display: flex; flex-direction: column;
            background: var(--isr-card); border: 1px solid var(--isr-border); border-radius: 14px;
            overflow: hidden; text-decoration: none; color: inherit;
            transition: transform .15s, box-shadow .15s;
        }
        .isr-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,.08); }
        .isr-card-img { position: relative; aspect-ratio: 1; background: var(--isr-bg); }
        .isr-card-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .isr-badge {
            position: absolute; top: 8px; left: 8px;
            padding: 3px 8px; border-radius: 999px;
            background: rgba(17,24,39,.75); color: #fff; font-size: .75rem; font-weight: 600;
        }
        .isr-badge.high { background: #16a34a; }
        .isr-card-body { padding: 12px 14px 14px; display: flex; flex-direction: column; gap: 6px; }
        .isr-name { margin: 0; font-size: .95rem; font-weight: 500; line-height: 1.35;
            display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .isr-price { display: flex; gap: 8px; align-items: baseline; }
        .isr-price span { font-weight: 700; font-size: 1.05rem; }
        .isr-price del { color: var(--isr-muted); font-size: .85rem; }

        .isr-empty { text-align: center; padding: 48px 16px; color: var(--isr-muted); }
        .isr-empty h3 { color: var(--isr-text); margin: 12px 0 6px; }
        .isr-empty p { max-width: 420px; margin: 0 auto; }
    </style>

    <script>
        (() => {
            const $ = id => document.getElementById(id);
            const form = $('isrForm'), input = $('isrInput'), captureInput = $('isrCaptureInput');
            const drop = $('isrDrop'), preview = $('isrPreview'), previewWrap = $('isrPreviewWrap');
            const loading = $('isrLoading');
            const cam = $('isrCam'), video = $('isrVideo'), canvas = $('isrCanvas');
            const MAX_SIDE = 1024;

            // მობილური მოწყობილობა — იქ ტელეფონის საკუთარი კამერის აპი ჯობია (ფოკუსი, განათება)
            const isMobile = window.matchMedia('(pointer: coarse)').matches && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

            // ---------------------------------------------------------- ფოტოს შემცირება
            function shrink(file) {
                return new Promise(resolve => {
                    if (!/^image\/(jpeg|png|webp|gif|bmp)$/.test(file.type) || typeof DataTransfer === 'undefined') return resolve(file);
                    const img = new Image();
                    img.onload = () => {
                        const scale = Math.min(1, MAX_SIDE / Math.max(img.width, img.height));
                        if (scale === 1 && file.size < 1.5e6) return resolve(file);
                        const c = document.createElement('canvas');
                        c.width = Math.round(img.width * scale);
                        c.height = Math.round(img.height * scale);
                        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                        c.toBlob(b => resolve(b ? new File([b], 'photo.jpg', { type: 'image/jpeg' }) : file), 'image/jpeg', 0.88);
                    };
                    img.onerror = () => resolve(file);
                    img.src = URL.createObjectURL(file);
                });
            }

            // ---------------------------------------------------------- გაგზავნა
            function go() {
                loading.hidden = false;
                HTMLFormElement.prototype.submit.call(form);
            }

            async function submitFile(file, fromInput = false) {
                if (!file) return;
                if (file.type && !file.type.startsWith('image/')) { alert('აირჩიე ფოტო'); return; }

                try { preview.src = URL.createObjectURL(file); previewWrap.hidden = false; } catch (e) {}

                try {
                    const small = await shrink(file);
                    if (small !== file || !fromInput) {
                        const dt = new DataTransfer();
                        dt.items.add(small);
                        input.files = dt.files;
                    }
                } catch (e) {
                    console.warn('image shrink failed, sending original', e);
                    if (!fromInput) return;
                }
                go();
            }

            // ---------------------------------------------------------- არჩევა
            $('isrPickBtn').addEventListener('click', e => { e.stopPropagation(); input.click(); });
            drop.addEventListener('click', () => input.click());
            drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
            input.addEventListener('change', () => submitFile(input.files[0], true));

            // მობილურის კამერის input — ფაილი მთავარ input-ში გადაგვაქვს
            captureInput.addEventListener('change', () => {
                const f = captureInput.files[0];
                captureInput.value = '';
                submitFile(f, false);
            });

            // ---------------------------------------------------------- კამერა
            let stream = null, facing = 'environment';

            async function startStream() {
                stopStream();
                stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1080 } },
                    audio: false,
                });
                video.srcObject = stream;
                await video.play().catch(() => {});

                // კამერის შეცვლის ღილაკი მხოლოდ მაშინ, თუ 1-ზე მეტი კამერაა
                const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
                $('isrCamSwitch').hidden = devices.filter(d => d.kind === 'videoinput').length < 2;
            }

            function stopStream() {
                if (stream) stream.getTracks().forEach(t => t.stop());
                stream = null;
                video.srcObject = null;
            }

            async function openCamera() {
                // მობილურზე ან ძველ ბრაუზერზე — ნატიური კამერა
                if (isMobile || !navigator.mediaDevices?.getUserMedia || !window.isSecureContext) {
                    captureInput.click();
                    return;
                }
                cam.hidden = false;
                document.body.style.overflow = 'hidden';
                try {
                    await startStream();
                } catch (err) {
                    closeCamera();
                    if (err.name === 'NotAllowedError') {
                        alert('კამერაზე წვდომა უარყოფილია. ნება დართე ბრაუზერის მისამართის ზოლში 🔒 ხატულაზე დაჭერით.');
                    } else if (err.name === 'NotFoundError' || err.name === 'OverconstrainedError') {
                        alert('კამერა ვერ მოიძებნა. აირჩიე ფოტო ფაილიდან.');
                        input.click();
                    } else {
                        captureInput.click();   // სხვა შეცდომა — ნატიური ვარიანტი
                    }
                }
            }

            function closeCamera() {
                stopStream();
                cam.hidden = true;
                document.body.style.overflow = '';
            }

            function capture() {
                if (!video.videoWidth) return;

                // ვჭრით ჩარჩოს არეს (კვადრატი ცენტრში) — ფონი ნაკლები, ძიება ზუსტი
                const vw = video.videoWidth, vh = video.videoHeight;
                const frame = document.querySelector('.isr-cam-frame').getBoundingClientRect();
                const vr = video.getBoundingClientRect();
                const scale = Math.min(vr.width / vw, vr.height / vh);          // object-fit: contain
                const offX = (vr.width - vw * scale) / 2, offY = (vr.height - vh * scale) / 2;

                let sx = (frame.left - vr.left - offX) / scale;
                let sy = (frame.top - vr.top - offY) / scale;
                let side = frame.width / scale;
                sx = Math.max(0, sx); sy = Math.max(0, sy);
                side = Math.min(side, vw - sx, vh - sy);

                const out = Math.min(MAX_SIDE, Math.round(side));
                canvas.width = out; canvas.height = out;
                canvas.getContext('2d').drawImage(video, sx, sy, side, side, 0, 0, out, out);

                cam.classList.add('flash');
                setTimeout(() => cam.classList.remove('flash'), 260);

                canvas.toBlob(blob => {
                    closeCamera();
                    if (blob) submitFile(new File([blob], 'camera.jpg', { type: 'image/jpeg' }), false);
                }, 'image/jpeg', 0.9);
            }

            $('isrCameraBtn').addEventListener('click', e => { e.stopPropagation(); openCamera(); });
            $('isrShutter').addEventListener('click', capture);
            $('isrCamClose').addEventListener('click', closeCamera);
            $('isrCamSwitch').addEventListener('click', async () => {
                facing = facing === 'environment' ? 'user' : 'environment';
                try { await startStream(); } catch (e) { facing = 'environment'; }
            });
            document.addEventListener('keydown', e => {
                if (cam.hidden) return;
                if (e.key === 'Escape') closeCamera();
                if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); capture(); }
            });
            window.addEventListener('pagehide', stopStream);

            // ---------------------------------------------------------- drag & drop / paste
            ['dragenter', 'dragover'].forEach(e => drop.addEventListener(e, ev => {
                ev.preventDefault(); drop.classList.add('drag');
            }));
            ['dragleave', 'drop'].forEach(e => drop.addEventListener(e, ev => {
                ev.preventDefault(); drop.classList.remove('drag');
            }));
            drop.addEventListener('drop', ev => submitFile(ev.dataTransfer.files[0]));

            document.addEventListener('paste', ev => {
                const item = [...(ev.clipboardData?.items || [])].find(i => i.type.startsWith('image/'));
                if (item) submitFile(item.getAsFile());
            });

            // ?camera=1 — ჰედერის კამერის ღილაკიდან პირდაპირ კამერის გახსნა
            if (new URLSearchParams(location.search).get('camera') === '1' && !isMobile) openCamera();
        })();
    </script>
@endsection