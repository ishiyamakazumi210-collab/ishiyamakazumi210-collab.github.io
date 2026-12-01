// /play/「食べる」「泊まる」の補足ポップアップ。
// カード面は比較に必要な要点だけに絞り、設備・運用・部屋割りの詳細は
// 静的な<dialog>へ分ける。リンク遷移する「頼むこともできる」と、表だけで
// 完結する「トイレ」は対象外。
(function () {
  'use strict';

  function boot() {
    var openers = Array.prototype.slice.call(document.querySelectorAll('[data-scene-dialog-open]'));
    var dialogs = Array.prototype.slice.call(document.querySelectorAll('.top-v2-scenedialog'));
    if (!openers.length || !dialogs.length) { return; }

    openers.forEach(function (opener) {
      function openDialog() {
        var dialog = document.getElementById(opener.getAttribute('data-scene-dialog-open'));
        if (!dialog || typeof dialog.showModal !== 'function') { return; }
        document.body.classList.add('top-v2-playdialog-lock');
        dialog.showModal();
        // 2026-12-01 開いたら一番上から見せる。ブラウザが窓の中の最初のボタン（部屋割りの窓では
        // 真ん中あたりの「スタンダードプランの部屋割り」）を自動で選び、そこまで下がって開いていた
        // （オーナー「少人数プランの方が画面に出てくるのが不自然。上から見せてほしい」）
        var closeBtn = dialog.querySelector('[data-scene-dialog-close]');
        if (closeBtn) {
          try { closeBtn.focus({ preventScroll: true }); } catch (e) { closeBtn.focus(); }
        }
        dialog.scrollTop = 0;
        (window.requestAnimationFrame || window.setTimeout)(function () { dialog.scrollTop = 0; });
      }

      opener.addEventListener('click', openDialog);
    });

    dialogs.forEach(function (dialog) {
      var unlockPage = function () {
        document.body.classList.remove('top-v2-playdialog-lock');
      };
      var closeBtn = dialog.querySelector('[data-scene-dialog-close]');
      if (closeBtn) {
        closeBtn.addEventListener('click', function () {
          dialog.close();
          unlockPage();
        });
      }

      dialog.addEventListener('click', function (event) {
        if (event.target === dialog) {
          dialog.close();
          unlockPage();
        }
      });

      dialog.addEventListener('close', unlockPage);
      dialog.addEventListener('cancel', unlockPage);
    });
  }

  // ページ内のよくある質問（<details id="faq-...">）へ飛ぶリンク・URLの#つきで来たとき、
  // その質問を開く。/faq/ の faq-search.js の openFromHash と同じ働き。
  function openDetails(id) {
    if (!id) { return; }
    var el = document.getElementById(id);
    if (el && el.tagName === 'DETAILS') { el.open = true; }
    // 2026-12-01 #compact-plan のように、窓を開くボタンに飛んできたときは、その窓を開く
    // （ほかのページの「少人数プランについて、くわしく →」から来たとき）
    if (el && el.hasAttribute('data-scene-dialog-open')) { el.click(); }
  }
  function openFromHash() {
    openDetails(decodeURIComponent(location.hash.slice(1)));
  }
  // 同じ#のリンクをもう一度押したとき（hashchange が起きない）も開く
  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a[href^="#"]');
    if (link) { openDetails(decodeURIComponent(link.getAttribute('href').slice(1))); }
  });
  window.addEventListener('hashchange', openFromHash);

  function start() {
    boot();
    openFromHash();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
