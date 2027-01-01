import type { RuntimeErrorItem } from './types';

/**
 * Permissions for every frame that runs generated code. Never add
 * `allow-same-origin` or `allow-top-navigation`: the opaque origin is what keeps
 * generated scripts away from this site's storage, cookies and DOM.
 */
export const SANDBOX_PERMISSIONS =
  'allow-scripts allow-forms allow-popups allow-modals allow-downloads';

const RUNTIME_ERROR_TYPE = 'PROMPT2APP_RUNTIME_ERROR';
const MAX_ERROR_MESSAGE_LENGTH = 500;

/**
 * Injects a safe storage polyfill, link/navigation guard, and runtime error bridge
 * into the generated HTML before it renders inside the sandboxed <iframe srcDoc>.
 */
export function injectSandboxRuntime(
  rawHtml: string,
  instanceId = 'default'
): string {
  if (!rawHtml?.trim()) return '';

  const safeId = JSON.stringify(instanceId).replace(/</g, '\\u003c');

  const bridgeStyle = `<style data-prompt2app-scrollbars="true">
html{color-scheme:dark;}
::-webkit-scrollbar{width:7px;height:7px;}
::-webkit-scrollbar-button{display:none;width:0;height:0;}
::-webkit-scrollbar-track,::-webkit-scrollbar-corner{background:#0a0a0c;}
::-webkit-scrollbar-thumb{background:#222228;border-radius:9999px;border:1.5px solid #0a0a0c;}
::-webkit-scrollbar-thumb:hover{background:#34343e;}
::-webkit-scrollbar-thumb:active{background:#484854;}
</style>`;

  const bridgeScript = `${bridgeStyle}\n<script data-prompt2app-runtime="true">
(function() {
  var INSTANCE_ID = ${safeId};

  // 1. Safe localStorage & sessionStorage shim for opaque sandboxed origin
  function createMemoryStorage() {
    var store = Object.create(null);
    return {
      getItem: function(key) {
        return Object.prototype.hasOwnProperty.call(store, key) ? store[String(key)] : null;
      },
      setItem: function(key, val) {
        store[String(key)] = String(val);
      },
      removeItem: function(key) {
        delete store[String(key)];
      },
      clear: function() {
        store = Object.create(null);
      },
      key: function(index) {
        var keys = Object.keys(store);
        return keys[index] !== undefined ? keys[index] : null;
      },
      get length() {
        return Object.keys(store).length;
      }
    };
  }

  try {
    var testKey = '__p2a_test__';
    window.localStorage.setItem(testKey, testKey);
    window.localStorage.removeItem(testKey);
  } catch (e) {
    try {
      Object.defineProperty(window, 'localStorage', {
        value: createMemoryStorage(),
        configurable: true,
        writable: true
      });
      Object.defineProperty(window, 'sessionStorage', {
        value: createMemoryStorage(),
        configurable: true,
        writable: true
      });
    } catch (_) {
      // The app then runs without storage, as it would in a private window.
    }
  }

  // 2. Prevent accidental empty href="" or external link navigation from blanking the preview iframe
  document.addEventListener('click', function(e) {
    var anchor = e.target && e.target.closest ? e.target.closest('a') : null;
    if (!anchor) return;
    var href = anchor.getAttribute('href');
    if (href === '' || href === '#') {
      e.preventDefault();
      return;
    }
    if (href && /^https?:\\/\\//i.test(href) && !anchor.getAttribute('target')) {
      anchor.setAttribute('target', '_blank');
      anchor.setAttribute('rel', 'noopener noreferrer');
    }
  }, true);

  // 3. Runtime error reporter to parent Studio (tagged with INSTANCE_ID)
  function reportError(message, line, column) {
    try {
      window.parent.postMessage({
        type: '${RUNTIME_ERROR_TYPE}',
        instanceId: INSTANCE_ID,
        payload: {
          message: String(message || 'Unknown runtime error'),
          line: typeof line === 'number' ? line : undefined,
          column: typeof column === 'number' ? column : undefined,
          timestamp: Date.now()
        }
      }, '*');
    } catch (_) {
      // Reporting is best effort and must never break the generated app.
    }
  }

  window.addEventListener('error', function(event) {
    if (event && event.message) {
      var msg = String(event.message);
      if (msg.indexOf('ResizeObserver') !== -1 || msg === 'Script error.') return;
      reportError(msg, event.lineno, event.colno);
    }
  });

  window.addEventListener('unhandledrejection', function(event) {
    var reason = event && event.reason;
    var msg = reason instanceof Error ? reason.message : String(reason || 'Unhandled Promise Rejection');
    reportError(msg);
  });
})();
</script>`;

  // `<head` must be followed by a space or `>`, otherwise `<header>` matches too.
  const headTag = /<head(?:\s[^>]*)?>/i;
  if (headTag.test(rawHtml)) {
    return rawHtml.replace(headTag, (match) => `${match}\n${bridgeScript}`);
  }
  const htmlTag = /<html(?:\s[^>]*)?>/i;
  if (htmlTag.test(rawHtml)) {
    return rawHtml.replace(
      htmlTag,
      (match) => `${match}\n<head>${bridgeScript}</head>`
    );
  }
  return `${bridgeScript}\n${rawHtml}`;
}

function toPosition(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value)
    ? value
    : undefined;
}

/**
 * Validates a message sent by the error bridge. Generated code can post anything,
 * so every field is checked and the text is bounded before the UI uses it.
 */
export function parseRuntimeErrorMessage(
  data: unknown,
  instanceId: string
): RuntimeErrorItem | null {
  if (typeof data !== 'object' || data === null) return null;
  const message = data as Record<string, unknown>;
  if (message.type !== RUNTIME_ERROR_TYPE) return null;
  if (message.instanceId !== instanceId) return null;
  if (typeof message.payload !== 'object' || message.payload === null) {
    return null;
  }

  const payload = message.payload as Record<string, unknown>;
  if (typeof payload.message !== 'string' || !payload.message.trim()) {
    return null;
  }

  return {
    message: payload.message.slice(0, MAX_ERROR_MESSAGE_LENGTH),
    line: toPosition(payload.line),
    column: toPosition(payload.column),
    timestamp: toPosition(payload.timestamp) ?? Date.now(),
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Wraps a generated app in a page that only holds a sandboxed frame. A `blob:`
 * URL inherits this site's origin, so opening the generated HTML directly would
 * let its scripts read saved projects.
 */
export function buildIsolatedPreviewPage(html: string, title: string): string {
  const safeTitle = escapeHtml(title);
  const srcDoc = escapeHtml(injectSandboxRuntime(html, 'standalone'));

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${safeTitle}</title>
<style>html,body{margin:0;height:100%;background:#0c0c0e}iframe{display:block;width:100%;height:100%;border:0}</style>
</head>
<body><iframe title="${safeTitle}" sandbox="${SANDBOX_PERMISSIONS}" srcdoc="${srcDoc}"></iframe></body>
</html>`;
}
