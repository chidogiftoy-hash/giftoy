<h2>Laravel Log Viewer</h2>

    <form method="GET" action="https://giftoy.ge/test">
        <label for="file">აირჩიე ლოგის ფაილი:</label>
        <select name="file" id="file" onchange="this.form.submit()">
            @foreach($files as $file)
                <option value="{{ $file }}" {{ $file == $selectedFile ? 'selected' : '' }}>{{ $file }}</option>
            @endforeach
        </select>
    </form>

    <hr>

    <h4>ფაილი: {{ $selectedFile }}</h4>
    <div style="background: #000; color: #0f0; padding: 10px; font-family: monospace; white-space: pre-wrap; max-height: 600px; overflow-y: auto;">
        {{ $logContent }}
    </div>