/* Innovexa website chat popup — talks to the n8n chat webhook.
   Opens when a visitor clicks any "Chat On WhatsApp" (wa.me) link. */
(function () {
  'use strict';
  if (window.__ivxChat) return;
  window.__ivxChat = true;

  var WEBHOOK_URL = 'https://aroganam2026.app.n8n.cloud/webhook/innovexa-chat';
  var WHATSAPP_URL = 'https://wa.me/917396494242';

  function visitorId() {
    try {
      var id = localStorage.getItem('innovexa_chat_id');
      if (!id) {
        id = 'web_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
        localStorage.setItem('innovexa_chat_id', id);
      }
      return id;
    } catch (e) {
      return 'web_' + Date.now().toString(36);
    }
  }

  var vid = visitorId();
  var panel, bodyEl, inputEl, sendBtn;
  var loading = false;
  var started = false;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function clean(t) {
    return String(t == null ? '' : t).replace(/\*\*/g, '').replace(/__/g, '');
  }

  function scrollDown() {
    bodyEl.scrollTop = bodyEl.scrollHeight;
  }

  function addMsg(from, text, options) {
    var wrap = el('div', 'ivx-msg ivx-msg-' + from);
    wrap.appendChild(el('div', 'ivx-bubble', clean(text)));
    if (options && options.length) {
      var box = el('div', 'ivx-options');
      options.forEach(function (opt) {
        var label = opt.title || opt.label || opt.text || String(opt);
        var b = el('button', 'ivx-option', label);
        b.type = 'button';
        b.addEventListener('click', function () {
          if (loading) return;
          addMsg('user', label);
          send(label, true, opt.id || opt.value || '');
        });
        box.appendChild(b);
      });
      wrap.appendChild(box);
    }
    bodyEl.appendChild(wrap);
    scrollDown();
    return wrap;
  }

  function setLoading(on) {
    loading = on;
    sendBtn.disabled = on;
    var t = bodyEl.querySelector('.ivx-typing');
    if (on && !t) {
      var w = el('div', 'ivx-msg ivx-msg-bot ivx-typing');
      w.appendChild(el('div', 'ivx-bubble', 'typing…'));
      bodyEl.appendChild(w);
      scrollDown();
    } else if (!on && t) {
      t.remove();
    }
  }

  function errorMsg() {
    var wrap = el('div', 'ivx-msg ivx-msg-bot');
    var b = el('div', 'ivx-bubble');
    b.appendChild(document.createTextNode('Sorry, something went wrong reaching us. Please '));
    var a = el('a', 'ivx-link', 'chat with us on WhatsApp');
    a.href = WHATSAPP_URL;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('data-ivx-ignore', '1');
    b.appendChild(a);
    b.appendChild(document.createTextNode(' or call +91 7396494242.'));
    wrap.appendChild(b);
    bodyEl.appendChild(wrap);
    scrollDown();
  }

  function send(text, silent, interactiveId) {
    if (!text || loading) return;
    if (!silent) addMsg('user', text);
    inputEl.value = '';
    setLoading(true);
    fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: vid, message: text, name: 'Website Visitor', interactiveId: interactiveId || '' })
    })
      .then(function (res) {
        if (!res.ok) throw new Error('bad response');
        return res.json();
      })
      .then(function (data) {
        var reply = data.text || data.reply || data.message || "Sorry, I didn't catch that.";
        var options = Array.isArray(data.options) ? data.options
          : Array.isArray(data.rows) ? data.rows
          : Array.isArray(data.buttons) ? data.buttons : null;
        setLoading(false);
        addMsg('bot', reply, options);
      })
      .catch(function () {
        setLoading(false);
        errorMsg();
      });
  }

  function build() {
    panel = el('div', 'ivx-panel');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'Chat with Innovexa');

    var head = el('div', 'ivx-head');
    head.appendChild(el('span', 'ivx-title', 'Chat with Innovexa'));
    var close = el('button', 'ivx-close', '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close chat');
    close.addEventListener('click', closePanel);
    head.appendChild(close);

    bodyEl = el('div', 'ivx-body');

    var form = el('form', 'ivx-form');
    inputEl = el('input', 'ivx-input');
    inputEl.type = 'text';
    inputEl.placeholder = 'Type your message…';
    inputEl.setAttribute('aria-label', 'Type your message');
    sendBtn = el('button', 'ivx-send', 'Send');
    sendBtn.type = 'submit';
    form.appendChild(inputEl);
    form.appendChild(sendBtn);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      send(inputEl.value.trim(), false, '');
    });

    panel.appendChild(head);
    panel.appendChild(bodyEl);
    panel.appendChild(form);
    document.body.appendChild(panel);
  }

  function openPanel() {
    if (!panel) build();
    panel.classList.add('ivx-open');
    if (!started) {
      started = true;
      send('Hi', true, '');
    }
    setTimeout(function () { inputEl.focus(); }, 50);
  }

  function closePanel() {
    if (panel) panel.classList.remove('ivx-open');
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closePanel();
  });

  // Any "Chat On WhatsApp" (wa.me) link on the site opens the chat popup instead.
  document.addEventListener('click', function (e) {
    var t = e.target;
    var a = t && t.closest ? t.closest('a[href*="wa.me"]') : null;
    if (!a || a.hasAttribute('data-ivx-ignore')) return;
    e.preventDefault();
    e.stopPropagation();
    openPanel();
  }, true);
})();
