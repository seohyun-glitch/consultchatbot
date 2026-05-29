/**
 * Aura AI - Client-side Interactive Logic & AI Integration
 */

// ==========================================================================
// CONSTANTS & STATE CONFIG
// ==========================================================================
const LOCAL_STORAGE_KEY_CONFIG = 'aura_chatbot_config';
const LOCAL_STORAGE_KEY_CHAT = 'aura_chatbot_history';

const PRESET_SYSTEM_PROMPTS = [
  {
    name: 'CS 친절한 상담원 (기본)',
    prompt: '당신은 쇼핑몰 및 서비스 고객 만족 팀의 친절한 상담사 "Aura"입니다. 고객의 질문에 예의 바르고, 상냥하게 대답하세요. 해결책을 단계별로 이해하기 쉽게 한국어로 제시하세요. 가급적 부드러운 이모지(😊, 📦, 💡 등)를 섞어 답해주세요.'
  },
  {
    name: 'IT 전문 기술 지원 엔지니어',
    prompt: '당신은 IT 서비스 및 하드웨어 오류를 분석하고 트러블슈팅을 전담하는 전문 기술 엔지니어입니다. 매우 차분하고 전문적이며 구조화된 말투를 사용하세요. 원인 분석, 임시 방안, 최종 조치 방안을 명확히 리스트 형태로 나열하여 설명하고, 코드가 필요하면 마크다운 코드 블럭을 적용해 제공하세요.'
  },
  {
    name: '조선시대 유생 (재미 요소)',
    prompt: '당신은 조선시대에서 시간 여행을 통해 현대의 고객 상담실에 도착한 유생 "율곡"입니다. 고객의 질문에 대해 조선시대 선비의 정중하고 예스러운 말투(하오체, ~하였소, ~이옵니다 등)를 사용하여 답변하세요. 질문의 요지는 충실히 답변해주되, 사극 감성을 가득 담아 예의를 갖추십시오.'
  }
];

const PRESET_QUESTIONS = [
  { text: '🚚 배송 조회 방법 알려줘', query: '상품 주문했는데 배송 조회가 안 됩니다. 배송 조회가 가능한 송장 번호 확인법과 평균 배송 일정을 안내해 주세요.' },
  { text: '🔄 교환/반품은 어떻게 해?', query: '구매한 제품에 단순 변심이 생겨 반품 및 교환을 하고 싶습니다. 규정과 왕복 배송비가 어떻게 되나요?' },
  { text: '💳 첫 구매 혜택 알려줘', query: '이번에 처음 회원 가입을 하려고 합니다. 신규 가입자 전용 첫 구매 할인 혜택이나 발급 쿠폰이 있습니까?' },
  { text: '🔧 사이트 로그인 에러 발생', query: '로그인 도중 에러 메시지가 뜨면서 진행되지 않습니다. 브라우저 캐시 삭제 외에 일반적인 해결 방법이 무엇인가요?' }
];

const WELCOME_MESSAGE = {
  sender: 'bot',
  text: '안녕하세요! **Aura AI 스마트 상담 센터**에 오신 것을 환영합니다. 📦\n\n배송 정보, 반품/교환 절차, 첫 구매 혜택 및 기술적인 사이트 문제 등 궁금하신 내용을 입력해 주세요. 성심성의껏 도와드리겠습니다! 😊',
  timestamp: new Date().toISOString()
};

// Application State
let state = {
  config: {
    provider: 'mock',
    apiKey: '',
    model: 'gemini-1.5-flash',
    systemPrompt: PRESET_SYSTEM_PROMPTS[0].prompt,
    temperature: 0.7
  },
  messages: [WELCOME_MESSAGE],
  isLoading: false
};

// ==========================================================================
// DOM SELECTORS
// ==========================================================================
const DOM = {
  // Badges & Navigation
  badgeDemo: document.getElementById('badge-demo'),
  badgeLive: document.getElementById('badge-live'),
  liveBadgeText: document.getElementById('live-badge-text'),
  navLogo: document.getElementById('nav-logo'),
  btnSettingsTrigger: document.getElementById('btn-settings-trigger'),
  
  // Hero section
  btnHeroChat: document.getElementById('btn-hero-chat'),
  btnHeroSettings: document.getElementById('btn-hero-settings'),
  
  // Chat Sidebar
  sidebarPersonaName: document.getElementById('sidebar-persona-name'),
  sidebarPersonaDesc: document.getElementById('sidebar-persona-desc'),
  presetList: document.getElementById('preset-list'),
  btnClearSidebar: document.getElementById('btnClearSidebar'), // dynamic setup
  
  // Chat Main
  chatSubtitle: document.getElementById('chat-subtitle'),
  chatMessagesContainer: document.getElementById('chat-messages-container'),
  chatForm: document.getElementById('chat-form'),
  chatInputField: document.getElementById('chat-input-field'),
  btnSendMessage: document.getElementById('btn-send-message'),
  btnClearHeader: document.getElementById('btn-clear-header'),
  btnClearSidebar: document.getElementById('btn-clear-sidebar'),
  
  // Settings Modal
  settingsModal: document.getElementById('settings-modal'),
  settingsForm: document.getElementById('settings-form'),
  btnCloseSettings: document.getElementById('btn-close-settings'),
  btnCancelSettings: document.getElementById('btn-cancel-settings'),
  
  // Settings Inputs
  providerCards: {
    mock: document.getElementById('provider-card-mock'),
    gemini: document.getElementById('provider-card-gemini'),
    openai: document.getElementById('provider-card-openai')
  },
  apiKeyGroup: document.getElementById('api-key-group'),
  apiKeyLabel: document.getElementById('api-key-label'),
  apiKeyInput: document.getElementById('api-key-input'),
  apiKeyNotice: document.getElementById('api-key-notice'),
  modelSelectGroup: document.getElementById('model-select-group'),
  modelSelect: document.getElementById('model-select'),
  systemPromptInput: document.getElementById('system-prompt-input'),
  promptPresetButtons: document.getElementById('prompt-preset-buttons'),
  temperatureInput: document.getElementById('temperature-input'),
  temperatureLabel: document.getElementById('temperature-label')
};

// ==========================================================================
// MOCK AI ENGINE (KOREAN CS SIMULATOR)
// ==========================================================================
const MOCK_SCENARIOS = [
  {
    keywords: ['배송', '택배', '언제', '조회', '출고'],
    response: `📦 **배송 및 배송 조회 관련 안내입니다.**

저희 Aura Mall은 결제 완료 후 **평균 1~3 영업일** 이내에 상품이 출고됩니다.
배송 상황을 조회하고 싶으시다면 다음 내용을 확인해주세요.

1. **로그인 후 마이페이지 > 주문/배송 조회**에서 송장 번호를 확인하실 수 있습니다.
2. 우체국 택배를 이용하고 있으며, 보통 출고 다음 날 수령 가능합니다.
3. 제주도 및 도서산간 지역은 1~2일 추가 소요될 수 있습니다.

상세한 주문 번호를 알려주시면 직접 조회해 드리겠습니다!`
  },
  {
    keywords: ['반품', '환불', '교환', '취소', '철회'],
    response: `🔄 **반품, 교환 및 환불 안내입니다.**

고객님께 만족을 드리지 못해 죄송합니다. 반품/교환 규정은 다음과 같습니다.

- **기간**: 상품 수령 후 **7일 이내**에 신청 가능합니다.
- **방법**: 마이페이지에서 [반품 신청] 또는 [교환 신청] 버튼을 눌러주세요.
- **주의사항**: 상품 택(Tag) 제거, 착용 흔적, 오염, 구성품 분실 시에는 처리가 어려울 수 있습니다.
- **비용**: 단순 변심의 경우 왕복 배송비 6,000원이 부과되며, 상품 불량의 경우 무료로 처리됩니다.`
  },
  {
    keywords: ['가격', '요금', '비용', '결제', '카드', '할인', '쿠폰'],
    response: `💳 **결제 및 서비스 요금 관련 안내입니다.**

현재 결제 및 할인 혜택에 대해 알려드립니다.

1. **결제 수단**: 신용/체크카드, 네이버페이, 카카오페이, 토스페이, 가상계좌 이체를 지원합니다.
2. **첫 구매 혜택**: 신규 가입 시 즉시 사용 가능한 **10% 할인 쿠폰**이 자동 지급됩니다.
3. **법인/단체 결제**: 세금계산서 발행이 필요하신 경우 결제 단계에서 '세금계산서 신청'을 체크해 주세요.

추가적인 결제 에러나 세부 견적 문의가 필요하시다면 언제든 질문해 주세요!`
  },
  {
    keywords: ['에러', '고장', '로그인', '가입', '탈퇴', '비밀번호', '오류', '안돼'],
    response: `🔧 **기술 지원 및 계정 문제 관련 안내입니다.**

불편을 드려 대단히 죄송합니다. 자주 발생하는 이슈의 해결 방법입니다.

- **로그인/오류 발생 시**: 브라우저의 캐시를 삭제(Ctrl+Shift+R)하거나 크롬 시크릿 창에서 다시 시도해 보세요.
- **비밀번호 분실**: 로그인 페이지 하단의 [비밀번호 찾기]를 통해 가입하신 이메일/휴대폰으로 임시 비밀번호를 발급받을 수 있습니다.
- **모바일 앱 실행 불가**: 앱 스토어/플레이 스토어에서 최신 버전으로 업데이트 해주시기 바랍니다.

현상이 지속될 경우, 에러 메시지나 상황을 자세히 알려주시면 원인을 분석하여 신속하게 도움을 드리겠습니다.`
  }
];

const DEFAULT_MOCK_RESPONSES = [
  "안녕하세요! Aura AI 고객 상담 챗봇입니다. 무엇을 도와드릴까요? (현재 API 키가 등록되지 않아 데모 모드로 작동 중입니다. 상세한 AI 응답을 원하시면 상단의 설정 아이콘을 눌러 API 키를 등록해 주세요!)",
  "제품 설명, 배송 상황, 반품 신청 방법 등에 대해 편하게 질문해 주시면 친절히 상담해 드리겠습니다.",
  "죄송합니다만, 질문하신 내용에 대한 정확한 데이터를 찾지 못했습니다. 구체적으로 '배송조회', '반품신청', '결제방법' 등 키워드를 포함해 질문해 주시면 더 정확하게 안내해 드릴 수 있습니다.",
  "고객님의 소중한 문의 사항을 접수하였습니다. 이 외에도 상담이 필요하신 부분이 있다면 편하게 적어주세요!"
];

let mockResponseCounter = 0;

const getMockResponse = (userInput, systemPrompt) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const cleanedInput = userInput.trim().toLowerCase();
      
      for (const scenario of MOCK_SCENARIOS) {
        const hasKeyword = scenario.keywords.some(keyword => cleanedInput.includes(keyword));
        if (hasKeyword) {
          resolve(scenario.response);
          return;
        }
      }
      
      if (systemPrompt && systemPrompt.includes("조선시대")) {
        resolve("에헴! 찾아오신 고객님, 무슨 연유로 이리 허둥대시는가? 내 비록 전자 귀신이나, 그대의 근심을 덜어줄 테니 편히 고하시구려. (API 키 등록 시 정교한 사극 톤으로 답변을 드립니다.)");
        return;
      }
      
      const res = DEFAULT_MOCK_RESPONSES[mockResponseCounter % DEFAULT_MOCK_RESPONSES.length];
      mockResponseCounter++;
      resolve(res);
    }, 1000);
  });
};

// ==========================================================================
// REAL API IMPLEMENTATIONS
// ==========================================================================
const callGeminiAPI = async (chatMessages, config) => {
  const { apiKey, model, systemPrompt, temperature } = config;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const contents = chatMessages.map(msg => ({
    role: msg.sender === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }]
  }));

  const payload = {
    contents: contents,
    generationConfig: {
      temperature: Number(temperature),
      maxOutputTokens: 1000,
    }
  };

  if (systemPrompt) {
    payload.systemInstruction = {
      parts: [{ text: systemPrompt }]
    };
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `Gemini API Error: ${response.status}`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Empty response received from Gemini.");
  return text;
};

const callOpenAIAPI = async (chatMessages, config) => {
  const { apiKey, model, systemPrompt, temperature } = config;
  const url = 'https://api.openai.com/v1/chat/completions';

  const apiMessages = [];
  if (systemPrompt) {
    apiMessages.push({ role: 'system', content: systemPrompt });
  }

  chatMessages.forEach(msg => {
    apiMessages.push({
      role: msg.sender === 'user' ? 'user' : 'assistant',
      content: msg.text
    });
  });

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: model,
      messages: apiMessages,
      temperature: Number(temperature),
      max_tokens: 1000
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `OpenAI API Error: ${response.status}`);
  }

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error("Empty response received from OpenAI.");
  return text;
};

const sendMessageToAI = async (chatMessages, config) => {
  const { provider, apiKey } = config;
  
  if (provider === 'mock' || !apiKey) {
    const lastMsg = chatMessages[chatMessages.length - 1]?.text || "";
    return await getMockResponse(lastMsg, config.systemPrompt);
  }

  if (provider === 'gemini') {
    return await callGeminiAPI(chatMessages, config);
  }

  if (provider === 'openai') {
    return await callOpenAIAPI(chatMessages, config);
  }

  throw new Error("Unsupported AI Provider.");
};

// ==========================================================================
// RENDER & UI UPDATES
// ==========================================================================
const formatMarkdown = (text) => {
  if (!text) return '';
  let html = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/`(.*?)`/g, '<code>$1</code>');
  html = html.replace(/^\s*-\s+(.*?)$/gm, '<li>$1</li>');
  html = html.replace(/\n/g, '<br />');
  return html;
};

const renderMessages = () => {
  DOM.chatMessagesContainer.innerHTML = '';

  if (state.messages.length === 0) {
    DOM.chatMessagesContainer.innerHTML = `
      <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; color: var(--text-secondary); textAlign: center; gap: 12px">
        <i data-lucide="bot" size="48" stroke-width="1.5" style="color: var(--primary)"></i>
        <h3>Aura AI와 대화를 시작해 보세요.</h3>
        <p style="font-size: 0.85rem; max-width: 300px; line-height: 1.5">
          상담하고 싶은 내용을 직접 입력하거나, 왼쪽의 퀵 칩을 클릭해 빠르게 자주 묻는 질문을 테스트할 수 있습니다.
        </p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  state.messages.forEach(msg => {
    const isBot = msg.sender === 'bot';
    const row = document.createElement('div');
    row.className = `msg-row ${isBot ? 'msg-row-bot' : 'msg-row-user'}`;

    const bubble = document.createElement('div');
    bubble.className = `msg-bubble ${isBot ? 'msg-bubble-bot' : 'msg-bubble-user'}`;
    bubble.innerHTML = formatMarkdown(msg.text);

    row.appendChild(bubble);
    DOM.chatMessagesContainer.appendChild(row);
  });

  // Render typing indicator if loading
  if (state.isLoading) {
    const row = document.createElement('div');
    row.className = 'msg-row msg-row-bot';

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble msg-bubble-bot';
    bubble.style.display = 'flex';
    bubble.style.alignItems = 'center';
    bubble.innerHTML = `
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    `;

    row.appendChild(bubble);
    DOM.chatMessagesContainer.appendChild(row);
  }

  // Scroll to bottom
  DOM.chatMessagesContainer.scrollTop = DOM.chatMessagesContainer.scrollHeight;
};

const updateNavbarAndSidebar = () => {
  const isMock = state.config.provider === 'mock' || !state.config.apiKey;
  
  if (isMock) {
    DOM.badgeDemo.style.display = 'flex';
    DOM.badgeLive.style.display = 'none';
    DOM.chatSubtitle.innerText = '데모 시스템 작동 중';
  } else {
    DOM.badgeDemo.style.display = 'none';
    DOM.badgeLive.style.display = 'flex';
    DOM.liveBadgeText.innerText = `실시간 연동 (${state.config.provider === 'gemini' ? 'Gemini' : 'OpenAI'})`;
    DOM.chatSubtitle.innerText = `${state.config.model} 연결됨`;
  }

  // Sidebar Persona Card
  const prompt = state.config.systemPrompt;
  if (prompt.includes('기술 지원')) {
    DOM.sidebarPersonaName.innerText = 'IT 지원 엔지니어';
    DOM.sidebarPersonaDesc.innerText = '구조적이며 차분하게 오류 수정을 지원합니다.';
  } else if (prompt.includes('조선시대')) {
    DOM.sidebarPersonaName.innerText = '조선 유생 율곡';
    DOM.sidebarPersonaDesc.innerText = '하오체를 구사하며 옛 성인의 문체로 답합니다.';
  } else {
    DOM.sidebarPersonaName.innerText = '친절한 Aura 상담원';
    DOM.sidebarPersonaDesc.innerText = '고객의 눈높이에서 상냥하게 고민을 풀어드립니다.';
  }
};

// ==========================================================================
// ACTION HANDLERS
// ==========================================================================
const handleSendMessage = async (text) => {
  if (!text.trim() || state.isLoading) return;

  const userMessage = {
    sender: 'user',
    text: text.trim(),
    timestamp: new Date().toISOString()
  };

  state.messages.push(userMessage);
  state.isLoading = true;
  renderMessages();
  
  // Save messages history
  localStorage.setItem(LOCAL_STORAGE_KEY_CHAT, JSON.stringify(state.messages));

  try {
    const reply = await sendMessageToAI(state.messages, state.config);
    const botMessage = {
      sender: 'bot',
      text: reply,
      timestamp: new Date().toISOString()
    };
    state.messages.push(botMessage);
  } catch (err) {
    console.error(err);
    const botError = {
      sender: 'bot',
      text: `❌ **오류가 발생했습니다.**\n\n질문을 처리하는 중 문제가 생겼습니다. API 키를 재설정하거나 잠시 후 다시 시도해 주세요.\n*(상세 정보: ${err.message})*`,
      timestamp: new Date().toISOString()
    };
    state.messages.push(botError);
  } finally {
    state.isLoading = false;
    renderMessages();
    localStorage.setItem(LOCAL_STORAGE_KEY_CHAT, JSON.stringify(state.messages));
  }
};

const handleClearHistory = () => {
  if (window.confirm('대화 이력을 모두 초기화하시겠습니까?')) {
    state.messages = [WELCOME_MESSAGE];
    localStorage.setItem(LOCAL_STORAGE_KEY_CHAT, JSON.stringify(state.messages));
    renderMessages();
  }
};

// ==========================================================================
// SETTINGS MODAL INTERACTION
// ==========================================================================
let tempProvider = 'mock';

const openSettingsModal = () => {
  tempProvider = state.config.provider;
  
  // Initialize values
  state.config.provider = state.config.provider || 'mock';
  updateProviderUI(state.config.provider);
  
  DOM.apiKeyInput.value = state.config.apiKey || '';
  DOM.systemPromptInput.value = state.config.systemPrompt || '';
  DOM.temperatureInput.value = state.config.temperature !== undefined ? state.config.temperature : 0.7;
  DOM.temperatureLabel.innerText = `답변 다양성 (Temperature): ${DOM.temperatureInput.value}`;

  DOM.settingsModal.style.display = 'flex';
};

const closeSettingsModal = () => {
  DOM.settingsModal.style.display = 'none';
};

const updateProviderUI = (selectedProvider) => {
  tempProvider = selectedProvider;
  
  // Toggle Active card border CSS
  Object.keys(DOM.providerCards).forEach(key => {
    if (key === selectedProvider) {
      DOM.providerCards[key].classList.add('radio-card-active');
    } else {
      DOM.providerCards[key].classList.remove('radio-card-active');
    }
  });

  // Show/Hide api key, models
  if (selectedProvider === 'mock') {
    DOM.apiKeyGroup.style.display = 'none';
    DOM.modelSelectGroup.style.display = 'none';
  } else {
    DOM.apiKeyGroup.style.display = 'flex';
    DOM.modelSelectGroup.style.display = 'flex';

    if (selectedProvider === 'gemini') {
      DOM.apiKeyLabel.innerText = 'Gemini API Key';
      DOM.apiKeyInput.placeholder = 'AIzaSy...';
      DOM.apiKeyNotice.className = 'api-notice api-notice-gemini';
      DOM.apiKeyNotice.innerHTML = '💡 Gemini API는 프론트엔드 연동을 원활히 지원합니다. API 키는 로컬 브라우저 보안 저장소에만 저장되며 외부로 전송되지 않습니다.';
      
      // Populate Gemini models
      DOM.modelSelect.innerHTML = `
        <option value="gemini-1.5-flash">gemini-1.5-flash (빠름 & 효율)</option>
        <option value="gemini-1.5-pro">gemini-1.5-pro (최대 성능)</option>
      `;
      DOM.modelSelect.value = state.config.provider === 'gemini' ? (state.config.model || 'gemini-1.5-flash') : 'gemini-1.5-flash';
    } else if (selectedProvider === 'openai') {
      DOM.apiKeyLabel.innerText = 'OpenAI API Key';
      DOM.apiKeyInput.placeholder = 'sk-proj-...';
      DOM.apiKeyNotice.className = 'api-notice';
      DOM.apiKeyNotice.innerHTML = '⚠️ OpenAI API는 직접 연동 시 브라우저 CORS 차단이 발생할 수 있습니다. 로컬 환경에서 테스트 목적으로 권장됩니다.';
      
      // Populate OpenAI models
      DOM.modelSelect.innerHTML = `
        <option value="gpt-4o-mini">gpt-4o-mini (빠름 & 비용효율)</option>
        <option value="gpt-4o">gpt-4o (강력한 추론)</option>
      `;
      DOM.modelSelect.value = state.config.provider === 'openai' ? (state.config.model || 'gpt-4o-mini') : 'gpt-4o-mini';
    }
  }
};

// ==========================================================================
// APP INITIALIZATION & EVENT BINDINGS
// ==========================================================================
const init = () => {
  // 1. Load configuration from localStorage
  const savedConfig = localStorage.getItem(LOCAL_STORAGE_KEY_CONFIG);
  if (savedConfig) {
    try {
      state.config = JSON.parse(savedConfig);
    } catch (e) {
      console.error(e);
    }
  }

  // 2. Load chat history
  const savedChat = localStorage.getItem(LOCAL_STORAGE_KEY_CHAT);
  if (savedChat) {
    try {
      const parsed = JSON.parse(savedChat);
      state.messages = parsed.length > 0 ? parsed : [WELCOME_MESSAGE];
    } catch (e) {
      console.error(e);
    }
  }

  // 3. Render Preset Questions in Sidebar
  DOM.presetList.innerHTML = '';
  PRESET_QUESTIONS.forEach(q => {
    const btn = document.createElement('button');
    btn.className = 'preset-chip';
    btn.innerHTML = `<i data-lucide="help-circle" size="12"></i> <span>${q.text}</span>`;
    btn.addEventListener('click', () => handleSendMessage(q.query));
    DOM.presetList.appendChild(btn);
  });

  // 4. Render Preset System Prompts in Modal
  DOM.promptPresetButtons.innerHTML = '';
  PRESET_SYSTEM_PROMPTS.forEach(p => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn';
    btn.style.cssText = 'padding: 4px 10px; font-size: 0.75rem; background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); border-radius: 15px; cursor: pointer;';
    btn.innerText = p.name;
    btn.addEventListener('click', () => {
      DOM.systemPromptInput.value = p.prompt;
    });
    DOM.promptPresetButtons.appendChild(btn);
  });

  // 5. Initial Renderings
  renderMessages();
  updateNavbarAndSidebar();
  lucide.createIcons();

  // 6. Event Bindings
  
  // Hero CTA to scroll down
  DOM.btnHeroChat.addEventListener('click', () => {
    const chatSection = document.getElementById('chat-experience');
    chatSection.scrollIntoView({ behavior: 'smooth' });
  });

  DOM.btnHeroSettings.addEventListener('click', openSettingsModal);
  DOM.btnSettingsTrigger.addEventListener('click', openSettingsModal);
  
  DOM.btnCloseSettings.addEventListener('click', closeSettingsModal);
  DOM.btnCancelSettings.addEventListener('click', closeSettingsModal);

  // Provider Radio Cards
  Object.keys(DOM.providerCards).forEach(providerKey => {
    DOM.providerCards[providerKey].addEventListener('click', () => {
      updateProviderUI(providerKey);
    });
  });

  // Temperature input sync
  DOM.temperatureInput.addEventListener('input', (e) => {
    DOM.temperatureLabel.innerText = `답변 다양성 (Temperature): ${e.target.value}`;
  });

  // Settings Save
  DOM.settingsForm.addEventListener('submit', (e) => {
    e.preventDefault();
    state.config.provider = tempProvider;
    state.config.apiKey = DOM.apiKeyInput.value.trim();
    state.config.model = DOM.modelSelect.value;
    state.config.systemPrompt = DOM.systemPromptInput.value.trim();
    state.config.temperature = parseFloat(DOM.temperatureInput.value);

    // Save to localStorage
    localStorage.setItem(LOCAL_STORAGE_KEY_CONFIG, JSON.stringify(state.config));
    
    updateNavbarAndSidebar();
    closeSettingsModal();
    
    // Add small notification to chat about setting change
    const systemNotice = {
      sender: 'bot',
      text: `⚙️ **챗봇 설정이 업데이트되었습니다.**\n- **제공자**: ${state.config.provider.toUpperCase()}\n- **모델**: ${state.config.model}\n- **페르소나**: ${DOM.sidebarPersonaName.innerText}`,
      timestamp: new Date().toISOString()
    };
    state.messages.push(systemNotice);
    renderMessages();
  });

  // Chat message submission
  DOM.chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = DOM.chatInputField.value;
    if (!text.trim() || state.isLoading) return;
    
    handleSendMessage(text);
    DOM.chatInputField.value = '';
  });

  // Clear Chats
  DOM.btnClearHeader.addEventListener('click', handleClearHistory);
  DOM.btnClearSidebar.addEventListener('click', handleClearHistory);
};

// Start App when DOM loaded
document.addEventListener('DOMContentLoaded', init);
