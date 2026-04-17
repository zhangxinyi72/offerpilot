(function () {
  const CHAT_STATE_KEY = 'lucy_tracker_chat_v1';

  function getChatStateKey() {
    const userId = window.LucyTracker?.getCurrentUser?.()?.id || 'guest';
    return `${CHAT_STATE_KEY}:${userId}`;
  }

  function uid() {
    return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function escapeHtml(value) {
    return String(value || '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(getChatStateKey());
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function saveState(state) {
    localStorage.setItem(getChatStateKey(), JSON.stringify({
      previousResponseId: state.previousResponseId || null,
      messages: (state.messages || []).slice(-24)
    }));
  }

  function defaultMessages() {
    return [
      {
        id: uid(),
        role: 'assistant',
        text: [
          'Hi, I am your Lucy Copilot.',
          'I can summarize your pipeline, spot risks, draft follow-ups, and help you decide your next best actions from the tracker data.'
        ].join('\n')
      }
    ];
  }

  function scrollToBottom(container) {
    container.scrollTop = container.scrollHeight;
  }

  function createMarkup(message) {
    const roleClass = message.role === 'user' ? 'ai-msg--user' : 'ai-msg--assistant';
    return `<div class="ai-msg ${roleClass}">${escapeHtml(message.text)}</div>`;
  }

  function LucyChatbox() {
    this.state = loadState() || {
      previousResponseId: null,
      messages: defaultMessages()
    };

    this.pending = false;

    this.nodes = {
      launcher: document.getElementById('ai-chat-launcher'),
      panel: document.getElementById('ai-chatbox'),
      close: document.getElementById('ai-chat-close'),
      messages: document.getElementById('ai-chat-messages'),
      form: document.getElementById('ai-chat-form'),
      input: document.getElementById('ai-chat-input'),
      status: document.getElementById('ai-chat-status'),
      reset: document.getElementById('ai-chat-reset'),
      quick: Array.from(document.querySelectorAll('.ai-chip'))
    };
  }

  LucyChatbox.prototype.init = function () {
    if (!this.nodes.launcher || !this.nodes.panel) return;

    this.bindEvents();
    this.render();
  };

  LucyChatbox.prototype.bindEvents = function () {
    this.nodes.launcher.addEventListener('click', () => this.toggle());
    this.nodes.close.addEventListener('click', () => this.close());
    this.nodes.reset.addEventListener('click', () => this.resetConversation());

    this.nodes.quick.forEach(button => {
      button.addEventListener('click', () => {
        const prompt = button.dataset.prompt || '';
        this.nodes.input.value = prompt;
        this.nodes.input.focus();
      });
    });

    this.nodes.form.addEventListener('submit', event => {
      event.preventDefault();
      this.handleSubmit();
    });

    this.nodes.input.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        this.handleSubmit();
      }
    });
  };

  LucyChatbox.prototype.toggle = function () {
    const isOpen = this.nodes.panel.classList.toggle('is-open');
    this.nodes.panel.setAttribute('aria-hidden', String(!isOpen));
    this.nodes.launcher.setAttribute('aria-expanded', String(isOpen));

    if (isOpen) {
      this.nodes.input.focus();
      scrollToBottom(this.nodes.messages);
    }
  };

  LucyChatbox.prototype.close = function () {
    this.nodes.panel.classList.remove('is-open');
    this.nodes.panel.setAttribute('aria-hidden', 'true');
    this.nodes.launcher.setAttribute('aria-expanded', 'false');
  };

  LucyChatbox.prototype.resetConversation = function () {
    this.state = {
      previousResponseId: null,
      messages: defaultMessages()
    };

    saveState(this.state);
    this.setStatus('Started a fresh conversation.');
    this.render();
  };

  LucyChatbox.prototype.reloadForUser = function () {
    this.state = loadState() || {
      previousResponseId: null,
      messages: defaultMessages()
    };

    this.pending = false;
    this.setStatus('Ready');
    this.render();
  };

  LucyChatbox.prototype.setStatus = function (text) {
    this.nodes.status.textContent = text || '';
  };

  LucyChatbox.prototype.getTrackerContext = function () {
    if (!window.LucyTracker || typeof window.LucyTracker.getChatContext !== 'function') {
      return {};
    }

    return window.LucyTracker.getChatContext();
  };

  LucyChatbox.prototype.getConversationHistory = function () {
    return (this.state.messages || [])
      .filter(message => message && message.text && (message.role === 'user' || message.role === 'assistant'))
      .slice(-10)
      .map(message => ({
        role: message.role,
        text: message.text
      }));
  };

  LucyChatbox.prototype.pushMessage = function (role, text) {
    this.state.messages.push({
      id: uid(),
      role,
      text
    });

    this.state.messages = this.state.messages.slice(-24);
    saveState(this.state);
  };

  LucyChatbox.prototype.handleSubmit = async function () {
    const message = (this.nodes.input.value || '').trim();
    if (!message || this.pending) return;
    const history = this.getConversationHistory();

    this.pending = true;
    this.pushMessage('user', message);
    this.nodes.input.value = '';
    this.setStatus('Thinking...');
    this.render();

    try {
      const data = await window.LucyApi.sendChat({
        message,
        history,
        previousResponseId: this.state.previousResponseId,
        trackerContext: this.getTrackerContext()
      });

      this.state.previousResponseId = data.responseId || null;
      this.pushMessage('assistant', data.text || 'No response returned.');
      this.setStatus(`Model: ${data.model || 'unknown'}`);
    } catch (error) {
      this.pushMessage(
        'assistant',
        `I hit an error while calling the API:\n${error.message}\n\nCheck your server, .env, and Hugging Face setup.`
      );
      this.setStatus('Request failed.');
    } finally {
      this.pending = false;
      this.render();
    }
  };

  LucyChatbox.prototype.render = function () {
    if (!this.state.messages.length) {
      this.nodes.messages.innerHTML = '<div class="ai-chatbox__empty">Ask anything about your applications, interviews, follow-ups, networking, or weekly strategy.</div>';
      return;
    }

    this.nodes.messages.innerHTML = this.state.messages.map(createMarkup).join('');
    scrollToBottom(this.nodes.messages);
  };

  window.LucyChat = {
    mount: function () {
      const chatbox = new LucyChatbox();
      chatbox.init();
      return chatbox;
    }
  };
})();
