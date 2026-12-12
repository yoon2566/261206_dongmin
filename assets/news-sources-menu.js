(function () {
    const menu = document.querySelector('.home-reference');
    if (!menu) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'home-encyclopedia-btn';
    button.textContent = '출처 확인';
    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-label', '뉴스 사진 출처');
    dialog.style.cssText = 'margin:auto;width:min(760px,90vw);padding:18px;background:#142525;color:#eee;border:1px solid #7f9283';
    const close = document.createElement('button');
    close.textContent = '닫기';
    close.className = 'home-encyclopedia-btn';
    close.onclick = () => dialog.close();
    const frame = document.createElement('iframe');
    frame.title = '뉴스 사진 출처 목록';
    frame.style.cssText = 'display:block;width:100%;height:70dvh;border:0;margin-top:12px';
    dialog.append(close, frame);
    document.body.append(dialog);
    button.onclick = () => {
        // A single-file build carries this page inline, because a relative address cannot be opened from it.
        const inline = window.PORTABLE_PAGES?.['news-sources.html'];
        if (inline) frame.srcdoc = inline; else frame.src = 'news-sources.html';
        dialog.showModal();
    };
    menu.append(button);
})();
