/* Camera-only capture. A watermark records context, not bank verification or proof of authenticity. */
(() => {
    'use strict';
    let active = null;
    const escape = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    /* ფოტო იკუმშება ასატვირთად: მობილურ ინტერნეტზე დიდი ფაილი ნელა იგზავნება. ტექსტი ჩეკზე იკითხება. */
    function fit(canvas) { let data = ''; for (const quality of [.76, .64, .52, .4]) { data = canvas.toDataURL('image/jpeg', quality); if (data.length <= 240000) break; } return data; }
    function stamp(canvas, video, context, capturedAt) { const scale = Math.min(1, 1400 / Math.max(video.videoWidth || video.naturalWidth, video.videoHeight || video.naturalHeight)), width = Math.round((video.videoWidth || video.naturalWidth) * scale), height = Math.round((video.videoHeight || video.naturalHeight) * scale), font = Math.max(14, Math.round(width / 50)); const lines = [new Date(Date.parse(capturedAt) + 14400000).toISOString().slice(0, 19).replace('T', ' ') + ' · თბილისი', context.branchName || 'ობიექტი', context.employeeName || 'თანამშრომელი']; canvas.width = width; canvas.height = height + font * 5; const c = canvas.getContext('2d'); c.drawImage(video, 0, 0, width, height); c.fillStyle = '#451952'; c.fillRect(0, height, width, font * 5); c.fillStyle = '#fff'; c.font = font + 'px sans-serif'; lines.forEach((line, i) => c.fillText(line, font, height + font * (1.3 + i * 1.3), width - font * 2)); return fit(canvas); }
    function capture(context = {}) {
        if (active)
            active();
        return new Promise((resolve, reject) => {
            let stream = null, closed = false;
            const el = document.createElement('dialog');
            el.className = 'live-camera-dialog';
            el.setAttribute('aria-label', 'ფოტოს გადაღება');
            el.innerHTML = '<div class="camera-top"><button type="button" class="camera-x" aria-label="დახურვა">×</button><strong>' + escape(context.title || 'ახალი ფოტოს გადაღება') + '</strong></div><div class="camera-stage"><video autoplay playsinline muted></video><p class="camera-hint">ჩარჩოში მოათავსეთ მთელი დოკუმენტი</p></div><p class="camera-context">' + escape(context.branchName) + ' · ' + escape(context.employeeName) + '</p><div class="camera-bottom"><button type="button" class="camera-shutter" disabled aria-label="ფოტოს გადაღება"></button></div><p class="camera-error" role="status"></p>';
            document.body.append(el);
            el.showModal();
            const finish = (value, error) => { if (closed)
                return; closed = true; stream?.getTracks().forEach(t => t.stop()); window.removeEventListener('pagehide', cancel); document.removeEventListener('visibilitychange', visibility); el.close(); el.remove(); active = null; error ? reject(error) : resolve(value); }, cancel = () => finish(null), visibility = () => { if (document.hidden)
                cancel(); };
            active = cancel;
            el.oncancel = e => { e.preventDefault(); cancel(); };
            el.querySelector('.camera-x').onclick = cancel;
            window.addEventListener('pagehide', cancel);
            document.addEventListener('visibilitychange', visibility);
            (async () => { try {
                if (!navigator.mediaDevices?.getUserMedia)
                    throw Error('კამერა მიუწვდომელია. გახსენით საიტი HTTPS-ით Safari-ში ან Chrome-ში.');
                const acquired = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1600 }, height: { ideal: 1200 } } });
                if (closed) {
                    acquired.getTracks().forEach(t => t.stop());
                    return;
                }
                stream = acquired;
                const video = el.querySelector('video');
                video.srcObject = stream;
                await video.play();
                if (closed)
                    return;
                const button = el.querySelector('.camera-shutter');
                button.disabled = false;
                button.onclick = () => { if (!video.videoWidth || !video.videoHeight) {
                    el.querySelector('.camera-error').textContent = 'კამერა ჯერ მზად არ არის';
                    return;
                } button.disabled = true; try {
                    const capturedAt = new Date(window.GiftoyNow ? GiftoyNow() : Date.now()).toISOString(), data = stamp(document.createElement('canvas'), video, context, capturedAt);
                    finish({ data, capturedAt, captureMethod: 'live-camera', watermark: { branchName: context.branchName || '', employeeName: context.employeeName || '', timezone: 'Asia/Tbilisi' } });
                }
                catch (e) {
                    button.disabled = false;
                    el.querySelector('.camera-error').textContent = e.message;
                } };
            }
            catch (e) {
                if (closed)
                    return;
                stream?.getTracks().forEach(t => t.stop());
                el.querySelector('.camera-error').textContent = e.name === 'NotAllowedError' ? 'დაუშვით კამერის გამოყენება ბრაუზერის პარამეტრებში და სცადეთ ხელახლა.' : e.message;
            } })();
        });
    }
    function thumbnail(id, src, status, removable = true) {
        return `<div class="receipt-photo"><button type="button" class="photo-open" data-open="${escape(id)}"><img src="${escape(src)}" alt="ფოტოს გახსნა"></button>${removable ? `<button type="button" class="photo-remove" data-remove="${escape(id)}" aria-label="ფოტოს წაშლა">×</button>` : ''}<small class="${status === 'შეცდომა' ? 'error' : ''}">${escape(status)}</small></div>`;
    }
    function preview(src) {
        const dialog = document.createElement('dialog');
        dialog.className = 'receipt-viewer';
        dialog.setAttribute('aria-label','ფოტოს ნახვა');
        dialog.innerHTML = '<header><strong>ფოტო</strong><button type="button">დახურვა ×</button></header><img alt="სრული ფოტო">';
        dialog.querySelector('img').src = src;
        dialog.querySelector('button').onclick = () => dialog.close();
        dialog.onclose = () => dialog.remove();
        document.body.append(dialog);
        dialog.showModal();
    }
    function receiptPicker(label = 'ფოტოს ატვირთვა') {
        return `<label class="secondary receipt-source">${escape(label)}<input type="file" accept="image/*" data-receipt-source="picker"></label>`;
    }
    async function prepareReceipt(file, source, context) {
        const url = URL.createObjectURL(file);
        try {
            const image = new Image();
            image.src = url;
            try { await image.decode(); }
            catch { throw Error('ფოტო ვერ გაიხსნა. აირჩიეთ სხვა ფოტო ან გადაიღეთ თავიდან.'); }
            const capturedAt = new Date(window.GiftoyNow ? GiftoyNow() : Date.now()).toISOString();
            const canvas = document.createElement('canvas');
            const data = stamp(canvas, image, context, capturedAt);
            return { data, capturedAt, captureMethod: source === 'camera' ? 'device-camera' : source,
                watermark: { ...context, timezone: 'Asia/Tbilisi' } };
        } finally {
            URL.revokeObjectURL(url);
        }
    }
    window.GiftoyCamera = { capture, stamp, thumbnail, preview, receiptPicker, prepareReceipt, cancel: () => active?.() };

})();
