// ============================================================
// フォーカス追跡スクリプト（MAIN world で動作）
// ============================================================
// 【解決する問題】
//   拡張機能のポップアップを開くと、ページがウィンドウフォーカスを失い
//   document.activeElement が body にリセットされる。
//   その結果、挿入先の要素を特定できなくなる。
//
// 【解決策】
//   focusin イベントで最後にフォーカスされた有効な要素を
//   window.__asukaLastFocused に記録し続ける。
//   executeScript の func（同じ MAIN world）からこの値を参照することで
//   ポップアップが開いた後でも正しい挿入先を復元できる。
// ============================================================
(function () {
    if (window.__asukaTrackerInstalled) return;
    window.__asukaTrackerInstalled = true;

    document.addEventListener('focusin', (e) => {
        const el = e.target;
        if (!el) return;
        const tag = el.tagName;
        // 文字入力を受け付ける要素のみ記録する
        if (
            tag === 'INPUT'      ||
            tag === 'TEXTAREA'   ||
            el.isContentEditable ||
            tag === 'IFRAME'
        ) {
            window.__asukaLastFocused = el;
        }
    }, true);
})();
