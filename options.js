const btnGrant = document.getElementById('btn-grant');
const statusDiv = document.getElementById('status');
const badge = document.getElementById('permission-badge');

// ページ読み込み時に現在の権限状態を確認する
async function checkPermissionState() {
    if (!navigator.permissions) {
        setBadge('unknown', '⚠ 権限APIが使用できません');
        return;
    }
    try {
        const result = await navigator.permissions.query({ name: 'microphone' });
        applyPermissionState(result.state);

        // 権限状態が変化した場合（例：Chrome設定で変更）に追従する
        result.onchange = () => applyPermissionState(result.state);
    } catch (e) {
        setBadge('unknown', '⚠ 権限状態を確認できませんでした');
        console.warn('[Options] permissions.query 失敗:', e);
    }
}

function applyPermissionState(state) {
    if (state === 'granted') {
        setBadge('granted', '✅ マイクへのアクセスは許可済みです');
        setStatus('success', '✅ マイクは既に許可されています。\nこのページを閉じてポップアップをお使いください。');
        btnGrant.disabled = true;
        btnGrant.textContent = '✅ 許可済み';
    } else if (state === 'denied') {
        setBadge('denied', '🚫 マイクへのアクセスが拒否されています');
        setStatus('error',
            '🚫 マイクへのアクセスが「ブロック」されています。\n\n' +
            '【解除手順】\n' +
            '1. アドレスバーに chrome://settings/content/microphone と入力して開く\n' +
            '2. 「ブロック」リストから「chrome-extension://...」を削除する\n' +
            '3. このページをリロード（F5）してから再度ボタンを押す'
        );
    } else {
        setBadge('unknown', '❓ 未設定（許可が必要です）');
    }
}

function setBadge(type, text) {
    badge.className = 'permission-badge ' + type;
    badge.textContent = text;
}

function setStatus(type, text) {
    statusDiv.className = type;
    statusDiv.textContent = text;
}

// 許可ボタンの処理
btnGrant.addEventListener('click', async () => {
    btnGrant.disabled = true;
    btnGrant.textContent = '⏳ 許可ダイアログを待機中...';
    setStatus('info', '🎤 マイクの許可ダイアログが表示されるまでお待ちください。\n「許可」を選択してください。');

    let stream = null;
    try {
        // getUserMedia でマイク許可ダイアログを表示する
        stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });

        // 取得成功 → ストリームはすぐ停止して良い（権限が記憶される）
        stream.getTracks().forEach(track => track.stop());

        console.log('[Options] ✅ マイク許可取得成功');
        setBadge('granted', '✅ マイクへのアクセスは許可済みです');
        setStatus('success',
            '✅ マイクへのアクセスが許可されました！\n\n' +
            'このタブを閉じて、拡張機能のアイコンをクリックすると\n' +
            '音声入力がすぐに使えます。'
        );
        btnGrant.textContent = '✅ 許可済み';

        // popup.js 側でポーリングせずに済むよう storage に保存しておく
        chrome.storage.local.set({ micPermission: 'granted' });

    } catch (err) {
        console.error('[Options] ❌ マイク許可取得失敗:', err.name, err.message);

        btnGrant.disabled = false;
        btnGrant.textContent = '🎤 マイクへのアクセスを許可する';

        if (err.name === 'NotAllowedError') {
            setBadge('denied', '🚫 マイクへのアクセスが拒否されています');
            setStatus('error',
                '🚫 許可ダイアログで「ブロック」が選択されました。\n\n' +
                '【解除手順】\n' +
                '1. アドレスバーに chrome://settings/content/microphone と入力\n' +
                '2. 「ブロック」リストから「chrome-extension://...」を削除\n' +
                '3. このページをリロード（F5）して再度ボタンを押す'
            );
        } else if (err.name === 'NotFoundError') {
            setBadge('denied', '🚫 マイクが見つかりません');
            setStatus('error',
                '🎙 マイクデバイスが見つかりませんでした。\n\n' +
                'マイクが接続されているか確認し、\n' +
                'システム設定（Ubuntuの場合は「サウンド設定」）で\n' +
                '既定の入力デバイスが選択されているか確認してください。'
            );
        } else {
            setBadge('unknown', '⚠ エラーが発生しました');
            setStatus('error', `エラー: ${err.name}\n${err.message}`);
        }
    } finally {
        // 万が一ストリームが残っていれば解放する
        if (stream) stream.getTracks().forEach(track => track.stop());
    }
});

checkPermissionState();

// ============================================================
// 辞書エディタ
// ============================================================
const tbody      = document.getElementById('dict-tbody');
const countBadge = document.getElementById('dict-count');
const inputPattern = document.getElementById('input-pattern');
const inputValue   = document.getElementById('input-value');
const btnAdd     = document.getElementById('btn-add');
const dictMsg    = document.getElementById('dict-msg');

function isValidRegex(pattern) {
    try { new RegExp(pattern); return true; } catch (_) { return false; }
}

function showDictMsg(type, text) {
    dictMsg.className = type;
    dictMsg.textContent = text;
    clearTimeout(showDictMsg._timer);
    showDictMsg._timer = setTimeout(() => { dictMsg.className = ''; dictMsg.textContent = ''; }, 3000);
}

function renderTable(entries) {
    countBadge.textContent = `${entries.length}件`;
    if (entries.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3" class="dict-empty">エントリがありません</td></tr>';
        return;
    }
    tbody.innerHTML = entries.map((entry, i) => `
        <tr>
            <td class="td-pattern">${escapeHtml(entry.k)}</td>
            <td class="td-value">${escapeHtml(entry.v)}</td>
            <td><button class="btn-delete" data-index="${i}">削除</button></td>
        </tr>
    `).join('');

    tbody.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', () => deleteEntry(Number(btn.dataset.index)));
    });
}

function escapeHtml(str) {
    return str.replace(/[&<>"']/g, c => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
}

function loadDictionary() {
    chrome.storage.local.get(['customReplacements'], (result) => {
        renderTable(result.customReplacements ?? []);
    });
}

function addEntry(pattern, value) {
    pattern = pattern.trim();
    value   = value.trim();

    if (!pattern) {
        inputPattern.classList.add('input-error');
        showDictMsg('error', '読み / パターンを入力してください');
        return;
    }
    if (!value) {
        inputValue.classList.add('input-error');
        showDictMsg('error', '変換後のテキストを入力してください');
        return;
    }
    if (!isValidRegex(pattern)) {
        inputPattern.classList.add('input-error');
        showDictMsg('error', `正規表現が不正です: ${pattern}`);
        return;
    }

    chrome.storage.local.get(['customReplacements'], (result) => {
        const entries = result.customReplacements ?? [];

        if (entries.some(e => e.k === pattern)) {
            showDictMsg('error', '同じパターンが既に登録されています');
            return;
        }

        entries.push({ k: pattern, v: value });
        chrome.storage.local.set({ customReplacements: entries }, () => {
            inputPattern.value = '';
            inputValue.value   = '';
            inputPattern.classList.remove('input-error');
            inputValue.classList.remove('input-error');
            showDictMsg('success', `「${pattern} → ${value}」を追加しました`);
            renderTable(entries);
        });
    });
}

function deleteEntry(index) {
    chrome.storage.local.get(['customReplacements'], (result) => {
        const entries = result.customReplacements ?? [];
        const removed = entries.splice(index, 1)[0];
        chrome.storage.local.set({ customReplacements: entries }, () => {
            showDictMsg('success', `「${removed.k}」を削除しました`);
            renderTable(entries);
        });
    });
}

btnAdd.addEventListener('click', () => {
    addEntry(inputPattern.value, inputValue.value);
});

// Enter キーでも追加できるようにする
[inputPattern, inputValue].forEach(el => {
    el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') addEntry(inputPattern.value, inputValue.value);
    });
    el.addEventListener('input', () => el.classList.remove('input-error'));
});

loadDictionary();
