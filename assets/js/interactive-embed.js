(function () {
  'use strict';

  var iframes = Array.prototype.slice.call(
    document.querySelectorAll('.interactive-figure iframe[data-embed-id]')
  );

  if (iframes.length) {
    window.addEventListener('message', function (event) {
      if (
        window.location.origin &&
        window.location.origin !== 'null' &&
        event.origin !== window.location.origin
      ) {
        return;
      }
      var data = event.data;
      if (!data || data.type !== 'interactive-embed:resize') return;
      var height = Number(data.height);
      if (!isFinite(height) || height < 200 || height > 5000) return;

      for (var i = 0; i < iframes.length; i++) {
        var frame = iframes[i];
        var idMatches = data.embedId && frame.getAttribute('data-embed-id') === data.embedId;
        var sourceMatches = frame.contentWindow && event.source === frame.contentWindow;
        if (idMatches || sourceMatches) {
          frame.style.height = Math.ceil(height) + 'px';
          break;
        }
      }
    });

    function requestHeight(frame) {
      if (!frame.contentWindow) return;
      var targetOrigin = window.location.origin && window.location.origin !== 'null'
        ? window.location.origin
        : '*';
      try {
        frame.contentWindow.postMessage({ type: 'interactive-embed:request-height' }, targetOrigin);
      } catch (e) {
        // Ignore cross-origin errors if any.
      }
    }

    iframes.forEach(function (frame) {
      frame.addEventListener('load', function () {
        requestHeight(frame);
      });
      requestHeight(frame);
    });
  }

  var expandButtons = Array.prototype.slice.call(
    document.querySelectorAll('.interactive-expand')
  );

  if (expandButtons.length && typeof HTMLDialogElement !== 'undefined') {
    var dialog = document.createElement('dialog');
    dialog.className = 'interactive-dialog';
    dialog.setAttribute('aria-labelledby', 'interactive-dialog-title');
    dialog.innerHTML =
      '<div class="interactive-dialog-header">' +
      '<h2 id="interactive-dialog-title">Interactive diagram</h2>' +
      '<div class="interactive-dialog-actions">' +
      '<a class="interactive-action interactive-dialog-open" target="_blank" rel="noopener">Open in new tab &#x2197;</a>' +
      '<button type="button" class="interactive-action interactive-dialog-close" autofocus>Close</button>' +
      '</div></div>' +
      '<div class="interactive-dialog-body"></div>';
    document.body.appendChild(dialog);

    var titleEl = dialog.querySelector('#interactive-dialog-title');
    var openLink = dialog.querySelector('.interactive-dialog-open');
    var closeBtn = dialog.querySelector('.interactive-dialog-close');
    var bodyEl = dialog.querySelector('.interactive-dialog-body');

    function cleanupDialog() {
      bodyEl.innerHTML = '';
    }

    closeBtn.addEventListener('click', function () {
      dialog.close();
    });

    dialog.addEventListener('close', cleanupDialog);
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    expandButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var src = btn.getAttribute('data-interactive-src');
        var label = btn.getAttribute('data-interactive-title') || 'Interactive diagram';
        if (!src) return;

        titleEl.textContent = label;
        openLink.href = src;

        var modalFrame = document.createElement('iframe');
        modalFrame.src = src;
        modalFrame.title = label;
        bodyEl.innerHTML = '';
        bodyEl.appendChild(modalFrame);

        dialog.showModal();
      });
    });
  } else {
    expandButtons.forEach(function (btn) {
      btn.hidden = true;
    });
  }
})();
