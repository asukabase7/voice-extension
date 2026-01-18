// ==========================================
// 📖 あすか辞書（ジェミニー・ひらがな対応版）
// ==========================================
const replacements = [
    // 記号・操作
    { k: /まる/g, v: "。" }, { k: /てん|点/g, v: "、" },
    { k: /ビックリマーク|びっくりマーク/g, v: "！" },
    { k: /はてな|クエスチョン/g, v: "？" },
    { k: /改行/g, v: "\n" }, { k: /スペース/g, v: " " },
    { k: /矢印/g, v: "→" }, { k: /スラッシュ/g, v: "/" },

    // カッコ（ひらがな・カタカナ・漢字すべて対応）
    { k: /鍵カッコ閉じる|カギカッコ閉じる|かぎかっこ閉じる/g, v: "」" },
    { k: /鍵カッコ|カギカッコ|かぎかっこ/g, v: "「" },
    { k: /カッコ閉じる|括弧閉じる|かっこ閉じる/g, v: "）" },
    { k: /カッコ|括弧|かっこ/g, v: "（" },

    // 技術用語（正しい発音も追加！）
    { k: /ブイエスコード|vs\s*コード/gi, v: "VSCodium" },
    // ↓ここを強化しました！
    { k: /ジェミニー|ジムニー|地味に|ゼミに/g, v: "Gemini" }, 
    { k: /パイソン/g, v: "Python" },
    { k: /ノーション/g, v: "Notion" },
    { k: /エスキューライト|sq\s*ライト/gi, v: "SQLite" },
    { k: /ギットハブ/g, v: "GitHub" },
    { k: /ギット/g, v: "Git" },
    { k: /ボイスイン/g, v: "Voice In" },

    // ★重要：コマンド（「送信して」「送信ボタン」で反応）
    { k: /送信\s*ボタン|送信\s*して/g, v: "" }, 
    { k: /停止|終了/g, v: "" } 
];

// ==========================================
// ⚙️ システム動作（安定版）
// ==========================================
const btnRec = document.getElementById('btn_rec');
const statusDiv = document.getElementById('status');
const previewDiv = document.getElementById('preview');

const rec = new webkitSpeechRecognition();
rec.continuous = true;
rec.lang = 'ja-JP';
rec.interimResults = true;

let isRecording = false;
let silenceTimer = null;
let autoEnterDone = false; 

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
            statusDiv.innerText = "聞いています... (待機中)";
        } catch(e) { console.log(e); }
    } else {
        rec.stop();
        isRecording = false;
        btnRec.innerHTML = '🔴 録音開始';
        btnRec.classList.remove('recording');
        statusDiv.innerText = "停止しました";
        clearTimeout(silenceTimer);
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
    replacements.forEach(item => {
        converted = converted.replace(item.k, item.v);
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
    // ★エラー対策：もしタブが見つからなければ何もしない
    try {
        let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab) return;

        chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: (t) => {
                const el = document.activeElement;
                if (el) {
                    document.execCommand('insertText', false, t);
                    el.dispatchEvent(new Event('input', { bubbles: true }));
                }
            },
            args: [text]
        });
    } catch (e) {
        console.log("Error: " + e); // これで「太陽（TypeError）」は出なくなります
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