(function () {
  if (window.__mcBridgeInstalled) return;
  window.__mcBridgeInstalled = true;

  var seq = 0, pending = {};

  window.__mcBridgeResult = function (id, status, body) {
    var p = pending[id];
    if (!p) return;
    delete pending[id];
    var resp = {
      status: status,
      statusText: status > 0 ? String(status) : 'bridge-error',
      responseText: body || '',
      finalUrl: p.url,
      readyState: 4
    };
    if (p.type === 'json') {
      try { resp.response = JSON.parse(resp.responseText); } catch (e) { resp.response = null; }
    } else {
      resp.response = resp.responseText;
    }
    try {
      if (status >= 200 && status < 300) { p.onload && p.onload(resp); }
      else { p.onerror && p.onerror(resp); }
    } catch (e) { console.warn('[MC bridge]', e); }
  };

  window.GM_xmlhttpRequest = function (d) {
    var id = 'r' + (++seq);
    pending[id] = { url: d.url, onload: d.onload, onerror: d.onerror, type: d.responseType };
    try {
      window.AndroidBridge.httpRequest(
        id,
        (d.method || 'GET'),
        d.url,
        JSON.stringify(d.headers || {}),
        d.data == null ? '' : String(d.data)
      );
    } catch (e) {
      delete pending[id];
      d.onerror && d.onerror({ status: 0, responseText: String(e), readyState: 4 });
    }
    return { abort: function () { delete pending[id]; } };
  };

  window.GM_addStyle = function (css) {
    var s = document.createElement('style');
    s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
    return s;
  };

  window.GM_info = window.GM_info || { script: { name: 'MongolClient', version: '2.4' } };
})();
