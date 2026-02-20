// ==========================================
// 📖 あすか辞書
// ==========================================
const replacements = [
    // ------------------------------------------
    // 1. 記号・基本操作
    // ------------------------------------------
    { k: /まる/g, v: "。" }, { k: /てん|点/g, v: "、" },
    { k: /ビックリマーク|びっくりマーク/g, v: "！" },
    { k: /はてな|クエスチョン/g, v: "？" },
    { k: /改行/g, v: "\n" }, { k: /スペース/g, v: " " },
    { k: /矢印/g, v: "→" }, { k: /スラッシュ/g, v: "/" },
    { k: /ころん|コロン/g, v: "：" },
    { k: /あっとまーく|アットマーク/g, v: "@" },
    { k: /はっしゅ|シャープ|しゃーぷ/g, v: "#" },
    { k: /いこーる|イコール/g, v: "＝" },
    { k: /鍵カッコ閉じる|カギカッコ閉じる|かぎかっこ閉じる/g, v: "」" },
    { k: /鍵カッコ|カギカッコ|かぎかっこ/g, v: "「" },
    { k: /カッコ閉じる|括弧閉じる|かっこ閉じる/g, v: "）" },
    { k: /カッコ|括弧|かっこ/g, v: "（" },

    // ------------------------------------------
    // 2. 人物名（固有名詞）
    // ------------------------------------------
    { k: /あすか監督|あすかかんとく/g, v: "あすか監督" },
    { k: /たつる|タツル/g, v: "タツル" },
    { k: /ひろさん|ヒロさん/g, v: "ヒロさん" },
    { k: /まさひろさん|正大さん/g, v: "正大さん" },

    // ------------------------------------------
    // 3. プロジェクト名・機能名
    // ------------------------------------------
    { k: /ほうもんろぐあぷり|訪問ログアプリ/g, v: "訪問ログアプリ" },
    { k: /あいてぃーとれんど|ITトレンド|IT Trend Watcher/gi, v: "IT Trend Watcher" },
    { k: /じーろっぴゃく|G600マウス|G600/gi, v: "G600マウス修正プロジェクト" },
    { k: /でいりーたすく|デイリータスク/g, v: "デイリータスク" },
    { k: /あすかじしょ|あすか辞書/g, v: "あすか辞書" },

    // ------------------------------------------
    // 4. 技術用語 - AI / LLM
    // ------------------------------------------
    { k: /じぇみに|じぇみにん|じみ(?:に)?|じむ|ぜむ|ぜみに|ジェミニ/g, v: "Gemini" },
    { k: /くろーど|クロード/g, v: "Claude" },
    { k: /ちゃっとじーぴーてぃー|チャットGPT|ちゃっとジーピーティー/g, v: "ChatGPT" },
    { k: /おーぷんえーあい|オープンエーアイ/g, v: "OpenAI" },
    { k: /ぱーぷれくしてぃ|ぱーぷれきしてぃ|パープレクシティ/g, v: "Perplexity" },
    { k: /こぱいろっと|コパイロット/g, v: "Copilot" },
    { k: /ぷろんぷと/g, v: "プロンプト" },
    { k: /のーとぶっく(?:えるえむ)?/g, v: "NotebookLM" },
    { k: /ばいぶこーでぃんぐ/g, v: "Vibe Coding" },

    // ------------------------------------------
    // 5. 技術用語 - 開発ツール・言語
    // ------------------------------------------
    { k: /ぎっとはぶ|ぎふとはぶ|ギットハブ|ギフトハブ/g, v: "GitHub" },
    { k: /ぶいえす|こーでぃあむ|りゅうしゅつこーでぃあむ|ブイエスコード/g, v: "VSCodium" },
    { k: /あっぷすすくりぷと|あっぷるすぷりっと/g, v: "Apps Script" },
    { k: /かーそる|かーぞる/g, v: "Cursor" },
    { k: /じゃばすくりぷと|ジャバスクリプト/g, v: "JavaScript" },
    { k: /たいぷすくりぷと|タイプスクリプト/g, v: "TypeScript" },
    { k: /りあくと|リアクト/g, v: "React" },
    { k: /ねくすとじぇいえす|ネクストジェイエス/g, v: "Next.js" },
    { k: /どっかー|ドッカー/g, v: "Docker" },
    { k: /えぬぴーえむ|エヌピーエム/g, v: "npm" },
    { k: /ぱいそん/g, v: "Python" },
    { k: /ふらすく/g, v: "Flask" },
    { k: /えすきゅーらいと/g, v: "SQLite" },
    { k: /れんだー/g, v: "Render" },
    { k: /うぶんとぅ/g, v: "Ubuntu" },
    { k: /のーしょん/g, v: "Notion" },
    { k: /じーゆーあい/g, v: "GUI" },
    { k: /しーゆーあい/g, v: "CUI" },
    { k: /ぎっと/g, v: "Git" },

    // ------------------------------------------
    // 6. 特殊コマンド（置換後は空文字）
    // ------------------------------------------
    { k: /送信\s*ボタン|送信\s*して/g, v: "" },
    { k: /停止|終了/g, v: "" }
];

// ==========================================
// ⚙️ システム動作
// ==========================================
const btnRec = document.getElementById('btn_rec');
const statusDiv = document.getElementById('status');
const previewDiv = document.getElementById('preview');

// ストレージのカスタム辞書を起動時に1回だけ読み込む
// RegExp はシリアライズ不可なため文字列パターンで保存し、ここでコンパイルする
let customEntries = [];
chrome.storage.local.get(['customReplacements'], (result) => {
    customEntries = (result.customReplacements ?? []).flatMap(item => {
        try {
            return [{ k: new RegExp(item.k, 'g'), v: item.v }];
        } catch (_) {
            return [];
        }
    });
    console.log('[Voice] カスタム辞書ロード完了:', customEntries.length, '件');
});

// Web Speech API の対応チェック
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SpeechRecognition) {
    statusDiv.innerText = "❌ このブラウザはWeb Speech APIに対応していません";
    console.error('[Voice] Web Speech API が見つかりません');
    btnRec.disabled = true;
}

const rec = new SpeechRecognition();
rec.continuous = true;
rec.lang = 'ja-JP';
rec.interimResults = true;

let isRecording = false;
let silenceTimer = null;
let autoEnterDone = false;

// 録音開始から終了まで全イベントをログ出力
rec.onstart = () => {
    console.log('[Voice] ✅ 音声認識エンジン起動完了');
    statusDiv.innerText = "🎤 マイク起動中...";
};

rec.onspeechstart = () => {
    console.log('[Voice] 🗣 音声検出');
    statusDiv.innerText = "🗣 音声を検出しました";
};

rec.onspeechend = () => {
    console.log('[Voice] 音声入力終了（無音検出）');
};

rec.onaudiostart = () => {
    console.log('[Voice] 🎙 オーディオキャプチャ開始（マイク接続OK）');
    statusDiv.innerText = "聞いています... (待機中)";
};

rec.onaudioend = () => {
    console.log('[Voice] オーディオキャプチャ終了');
};

rec.onerror = (event) => {
    console.error('[Voice] ❌ エラー発生:', event.error);
    console.error('[Voice] エラー詳細メッセージ:', event.message || '（詳細なし）');

    isRecording = false;
    btnRec.innerHTML = '🔴 録音開始';
    btnRec.classList.remove('recording');
    clearTimeout(silenceTimer);

    // not-allowed / service-not-allowed → オプションページへ誘導
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        statusDiv.innerText = '🔒 マイクの権限が必要です';
        previewDiv.innerText =
            'マイクの権限が必要です。\n設定ページを開いて「許可」を選択してください。\n\n（3秒後に設定ページが開きます）';
        console.warn('[Voice] → オプションページを開きます...');
        setTimeout(() => chrome.runtime.openOptionsPage(), 3000);
        return;
    }

    const errorGuide = {
        'no-speech': '音声が検出されませんでした。マイクに向かって話してください。',
        'audio-capture': [
            'マイクが見つかりません。',
            'マイクが接続されているか確認し、',
            'システム設定で既定のマイクが設定されているか確認してください。'
        ].join('\n'),
        'network': [
            'ネットワークエラー。Web Speech APIはGoogleサーバーへの接続が必要です。',
            'インターネット接続を確認してください。'
        ].join('\n'),
        'aborted': '音声認識が中断されました（正常な停止の場合もあります）。',
        'language-not-supported': '言語「ja-JP」がサポートされていません。',
        'bad-grammar': '文法エラー。',
    };

    const guide = errorGuide[event.error] || `不明なエラー: ${event.error}`;
    console.error('[Voice] 案内:', guide);
    statusDiv.innerText = '❌ エラー: ' + event.error;
    previewDiv.innerText = guide;
};

rec.onend = () => {
    console.log('[Voice] 音声認識セッション終了。isRecording =', isRecording);
    if (isRecording) {
        // continuous=true でも onend が発火することがある → 自動再起動
        console.log('[Voice] 🔄 音声認識を自動再起動します...');
        setTimeout(() => {
            try {
                rec.start();
                console.log('[Voice] 再起動成功');
            } catch (e) {
                console.error('[Voice] 再起動失敗:', e.message);
            }
        }, 200);
    } else {
        statusDiv.innerText = "停止しました";
    }
};

// 起動して0.3秒後に録音開始
setTimeout(() => { toggleRecording(); }, 300);

btnRec.addEventListener('click', toggleRecording);

function toggleRecording() {
    if (!isRecording) {
        try {
            rec.start();
            isRecording = true;
            btnRec.innerHTML = '⬛ 録音停止';
            btnRec.classList.add('recording');
            statusDiv.innerText = "起動中...";
            console.log('[Voice] 録音開始リクエスト送信');
        } catch(e) {
            console.error('[Voice] rec.start() 失敗:', e.message);
            statusDiv.innerText = '❌ 起動失敗: ' + e.message;
        }
    } else {
        rec.stop();
        isRecording = false;
        btnRec.innerHTML = '🔴 録音開始';
        btnRec.classList.remove('recording');
        statusDiv.innerText = "停止しました";
        clearTimeout(silenceTimer);
        console.log('[Voice] 録音停止');
    }
}

rec.onresult = (event) => {
    clearTimeout(silenceTimer);
    autoEnterDone = false; 

    let interim = '';
    
    for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
            let original = event.results[i][0].transcript;
            
            // ★停止コマンド
            if (/停止|終了/.test(original)) {
                 statusDiv.innerText = "🛑 停止コマンド";
                 toggleRecording(); 
                 return;
            }

            // ★送信コマンド（「送信して」「送信ボタン」で反応）
            if (/送信\s*ボタン|送信\s*して/.test(original)) {
                statusDiv.innerText = "🚀 送信コマンド実行";
                triggerSubmit(); 
                autoEnterDone = true; 
            } else {
                // 通常入力
                let sentence = applyDictionary(original);
                insertTextToPage(sentence);
                previewDiv.innerText = "入力: " + sentence;
                
                startSilenceTimer();
            }
        } else {
            interim += event.results[i][0].transcript;
        }
    }
    if (interim) statusDiv.innerText = "聞き取り中: " + interim;
};

function applyDictionary(text) {
    let converted = text;
    [...replacements, ...customEntries].forEach(item => {
        try { converted = converted.replace(item.k, item.v); } catch (_) {}
    });
    return converted;
}

function startSilenceTimer() {
    if (autoEnterDone) return;

    statusDiv.innerText = "⏳ ...";
    silenceTimer = setTimeout(() => {
        if (!isRecording) return;
        
        insertTextToPage("。\n");
        statusDiv.innerText = "✅ 文を区切りました";
        previewDiv.innerText += " [Auto Enter]";
        
        autoEnterDone = true; 
    }, 3000); 
}

async function insertTextToPage(text) {
    try {
        let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab) return;

        chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: (t) => {
                // ---- ヘルパー①: Shadow DOM / iframe を再帰探索 + フォーカス復元 ----
                // 【重要】ポップアップを開くとページがウィンドウフォーカスを失い、
                //   document.activeElement が body にリセットされる。
                //   content.js（MAIN world）が記録した window.__asukaLastFocused を
                //   フォールバックとして参照することで正しい要素を復元する。
                function getDeepActiveElement(root) {
                    const isDoc = root.nodeType === Node.DOCUMENT_NODE;
                    let active = root.activeElement;

                    // Document のみフォールバック（ShadowRoot の activeElement は保持される）
                    if (isDoc) {
                        const isUseless = !active || active.tagName === 'BODY' || active.tagName === 'HTML';
                        if (isUseless) {
                            const win = root.defaultView ?? window;
                            const last = win.__asukaLastFocused;
                            if (last && root.contains(last)) active = last;
                        }
                    }

                    if (!active) return null;

                    // iframe → 内部ドキュメントへ再帰（クロスオリジンは例外でスキップ）
                    if (active.tagName === 'IFRAME') {
                        try {
                            const innerDoc = active.contentDocument;
                            if (innerDoc) return getDeepActiveElement(innerDoc) ?? active;
                        } catch (_) {
                            return active;
                        }
                    }

                    // Shadow Root を持つ要素 → シャドウ内に再帰
                    if (active.shadowRoot) {
                        const deeper = getDeepActiveElement(active.shadowRoot);
                        if (deeper) return deeper;
                    }

                    return active;
                }

                // ---- ヘルパー②: ClipboardEvent にデータを乗せてペースト ----
                // 実際のクリップボードを一切使わない:
                //   DataTransfer に直接テキストをセットした ClipboardEvent をディスパッチ。
                //   Google Docs はこの paste イベントの clipboardData を読んでテキストを挿入する。
                //   ユーザージェスチャー不要・クリップボード汚染なし。
                function pasteViaClipboardEvent(el, text) {
                    el.focus();
                    const escaped = text.replace(/[&<>"]/g, c =>
                        ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])
                    );
                    const dt = new DataTransfer();
                    dt.setData('text/plain', text);
                    dt.setData('text/html', `<span>${escaped}</span>`);
                    el.dispatchEvent(new ClipboardEvent('paste', {
                        bubbles: true, composed: true, cancelable: true,
                        clipboardData: dt,
                    }));
                }

                const el = getDeepActiveElement(document);
                if (!el) return;

                const tag = el.tagName;
                const isInputOrTextarea = (tag === 'INPUT' || tag === 'TEXTAREA');
                const isContentEditable = el.isContentEditable;
                // el が iframe 内の要素か判定（Google Docs 等の判別に使用）
                const isInIframe = (el.ownerDocument !== document);

                // 要素が属するウィンドウ。iframe 内要素なら iframe の window になる。
                const elWin = el.ownerDocument?.defaultView ?? window;
                // 要素が属するドキュメント。execCommand はここから呼ぶ（iframe 対応）。
                const elDoc = el.ownerDocument ?? document;

                // ---- ① <input> / <textarea> 向け処理（Google Search 等）----
                if (isInputOrTextarea) {
                    el.focus();

                    // 変更前の値とカーソル位置を保存（各 Attempt の成否判定に使う）
                    const valueBefore = el.value;
                    const start = el.selectionStart ?? el.value.length;
                    const end   = el.selectionEnd   ?? el.value.length;

                    // Attempt 1: execCommand
                    //   フォーカス取得に成功していれば isTrusted:true 相当のイベントが生成される。
                    //   ポップアップが OS フォーカスを持っている場合は失敗（false を返す）。
                    const execOk = elDoc.execCommand('insertText', false, t);
                    console.log('[Voice] ① execCommand:', execOk, '/ el:', tag, el.className?.slice(0,40));
                    if (execOk || el.value !== valueBefore) return;

                    // Attempt 2: ClipboardEvent paste
                    //   Google Search など「paste イベントの clipboardData を読む」サイト向け。
                    //   DataTransfer に直接テキストを乗せるため実クリップボード不要。
                    //   同期ハンドラが値を変更した場合はここで終了（重複挿入を防ぐ）。
                    pasteViaClipboardEvent(el, t);
                    console.log('[Voice] ② pasteViaClipboardEvent: value changed =', el.value !== valueBefore);
                    if (el.value !== valueBefore) return;

                    // Attempt 3: setRangeText + NativeInputValueSetter + 完全擬似タイピングイベント列
                    //   React / Vue などの仮想 DOM フレームワーク向け最終手段。
                    console.log('[Voice] ③ setRangeText + NativeInputValueSetter fallback');
                    const keyInit = {
                        key: t.length === 1 ? t : 'Process',
                        bubbles: true, composed: true, cancelable: true,
                    };
                    el.dispatchEvent(new KeyboardEvent('keydown',  keyInit));
                    el.dispatchEvent(new KeyboardEvent('keypress', keyInit));

                    if (typeof el.setRangeText === 'function') {
                        el.setRangeText(t, start, end, 'end');
                    } else {
                        el.value = el.value.slice(0, start) + t + el.value.slice(end);
                        el.setSelectionRange(start + t.length, start + t.length);
                    }

                    // React / Vue 向け NativeInputValueSetter（iframe 対応）
                    const proto = tag === 'INPUT'
                        ? elWin.HTMLInputElement.prototype
                        : elWin.HTMLTextAreaElement.prototype;
                    const nativeInputSetter =
                        Object.getOwnPropertyDescriptor(proto, 'value')?.set;
                    if (nativeInputSetter) {
                        nativeInputSetter.call(el, el.value);
                    }

                    el.dispatchEvent(new InputEvent('input', {
                        bubbles: true, composed: true, cancelable: true,
                        inputType: 'insertText', data: t,
                    }));
                    el.dispatchEvent(new KeyboardEvent('keyup', keyInit));
                    el.dispatchEvent(new Event('change', { bubbles: true, composed: true }));

                // ---- ② iframe 内の contenteditable（Google Docs 等）----
                //   execCommand('insertText') は Google Docs の独自レンダラに届かない。
                //   ClipboardEvent に直接テキストを乗せてペーストするのが唯一の安定解。
                } else if (isContentEditable && isInIframe) {
                    pasteViaClipboardEvent(el, t);

                // ---- ③ 通常ページの contenteditable（Gemini、ChatGPT 等）----
                } else if (isContentEditable) {
                    elDoc.execCommand('insertText', false, t);
                    el.dispatchEvent(new InputEvent('input', {
                        bubbles: true, composed: true,
                        inputType: 'insertText', data: t,
                    }));

                // ---- ④ Canvas エディタ等への最終フォールバック ----
                } else {
                    pasteViaClipboardEvent(el, t);
                }
            },
            args: [text]
        });
    } catch (e) {
        console.error('[Voice] insertTextToPage エラー:', e);
    }
}

async function triggerSubmit() {
    try {
        let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab) return;

        chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => {
                const el = document.activeElement;
                if (el) {
                    const event = new KeyboardEvent('keydown', {
                        key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true
                    });
                    el.dispatchEvent(event);
                    const sendBtn = document.querySelector('button[aria-label*="送信"], button[aria-label*="Send"]');
                    if (sendBtn) sendBtn.click();
                }
            }
        });
    } catch (e) { console.log(e); }
}