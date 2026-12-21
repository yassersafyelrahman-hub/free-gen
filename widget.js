/*
 * Art bot chat widget — one <script> tag, no dependencies.
 * Lives in a Shadow DOM so the store theme's CSS cannot break it (and it cannot break the theme).
 */
(function () {
  'use strict';
  if (window.__artBotLoaded) return;
  window.__artBotLoaded = true;

  var cs = document.currentScript || document.querySelector('script[src*="widget.js"]');
  var API = cs && cs.src ? new URL(cs.src, location.href).origin : '';
  var SKEY = 'artbot.history.v1', LKEY = 'artbot.lang';

  function get(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } }
  function set(store, k, v) { try { window[store].setItem(k, v); } catch (e) {} }

  var T = {
    ar: {
      title: 'مساعد اللوحات', ai: 'ذكاء اصطناعي',
      hello: 'أهلًا بيك! أنا مساعد ذكاء اصطناعي في موقع الفنان {a}. قولّي مقاس الحيطة أو الألوان اللي بتحبها أو ميزانيتك، وأرشحلك أنسب الأعمال. وتقدر تسألني أي سؤال عن الكويلينج أو الباترونات المجانية أو الكورسات.',
      ph: 'اكتب سؤالك هنا…', send: 'إرسال', close: 'إغلاق', open: 'اسأل مساعد اللوحات',
      note: 'مساعد آلي وممكن يغلط، فراجع التفاصيل في صفحة العمل. ما تكتبش بيانات شخصية.',
      view: 'عرض', soldout: 'نفدت', was: 'بدل',
      chips: ['عايز لوحة بمقاس معين', 'بحب الفن الفرعوني', 'ميزانيتي محدودة', 'هدية لحد عزيز', 'باترونات كويلينج مجانية'],
      read: 'اقرأ', pdf: 'PDF مجاني',
      'err.RATE': 'بعتّ رسائل كتير. جرّب بعد شوية.',
      'err.DAILY_CAP': 'المساعد وصل للحد اليومي. جرّب بكرة أو تصفّح الأعمال بنفسك.',
      'err.BOT_DISABLED': 'المساعد غير متاح حاليًا.',
      'err.CATALOG_UNAVAILABLE': 'بحمّل قايمة الأعمال. جرّب تاني بعد لحظات.',
      'err.AI_QUOTA': 'المساعد مشغول دلوقتي. جرّب بعد دقيقة.',
      'err.AI_TIMEOUT': 'الرد أخد وقت طويل. جرّب تاني.',
      'err.AI_CONFIG': 'المساعد غير متاح حاليًا بسبب إعدادات الخدمة. جرّب لاحقًا.',
      'err.AI_ERROR': 'خدمة الذكاء الاصطناعي مش متاحة دلوقتي. جرّب بعد شوية.',
      'err.AI_BLOCKED': 'ما قدرتش أطلّع رد على السؤال ده. جرّب تصيغه بشكل تاني.',
      'err.GENERIC': 'حصل خطأ. جرّب تاني.'
    },
    en: {
      title: 'Art assistant', ai: 'AI',
      hello: 'Hi! I\'m an AI assistant on {a}\'s website. Tell me your wall size, the colors you like or your budget, and I\'ll suggest the best-fitting artworks. You can also ask me anything about quilling, free patterns or the courses.',
      ph: 'Type your question…', send: 'Send', close: 'Close', open: 'Ask the art assistant',
      note: 'Automated assistant, it can make mistakes, so check details on the product page. Please don\'t share personal data.',
      view: 'View', soldout: 'Sold out', was: 'was',
      chips: ['I need a specific size', 'I love Pharaonic art', 'I have a small budget', 'A gift for someone', 'Free quilling patterns'],
      read: 'Read', pdf: 'Free PDF',
      'err.RATE': 'You\'ve sent a lot of messages. Please try again later.',
      'err.DAILY_CAP': 'The assistant reached its daily limit. Try again tomorrow or browse the artworks yourself.',
      'err.BOT_DISABLED': 'The assistant is unavailable right now.',
      'err.CATALOG_UNAVAILABLE': 'Loading the artwork list. Please try again in a moment.',
      'err.AI_QUOTA': 'The assistant is busy right now. Try again in a minute.',
      'err.AI_TIMEOUT': 'That took too long. Please try again.',
      'err.AI_CONFIG': 'The assistant is unavailable right now because of a service setting. Please try later.',
      'err.AI_ERROR': 'The AI service is unavailable right now. Please try again shortly.',
      'err.AI_BLOCKED': 'I couldn\'t come up with an answer to that. Try rephrasing it.',
      'err.GENERIC': 'Something went wrong. Please try again.'
    },
    "fr": {"title": "Assistant d'art", "ai": "IA", "hello": "Bonjour ! Je suis un assistant IA sur le site de {a}. Dites-moi la taille de votre mur, vos couleurs préférées ou votre budget, et je vous proposerai les œuvres les plus adaptées. Vous pouvez aussi me poser toute question sur le quilling, les modèles gratuits ou les cours.", "ph": "Écrivez votre question…", "send": "Envoyer", "close": "Fermer", "open": "Demander à l'assistant d'art", "note": "Assistant automatique, il peut se tromper : vérifiez les détails sur la page de l'œuvre. Ne partagez pas de données personnelles.", "view": "Voir", "soldout": "Vendu", "was": "au lieu de", "chips": ["Je cherche une taille précise", "J'aime l'art pharaonique", "Petit budget", "Un cadeau", "Modèles de quilling gratuits"], "read": "Lire", "pdf": "PDF gratuit", "err.RATE": "Vous avez envoyé beaucoup de messages. Réessayez plus tard.", "err.DAILY_CAP": "L'assistant a atteint sa limite du jour. Réessayez demain ou parcourez les œuvres.", "err.BOT_DISABLED": "L'assistant n'est pas disponible pour le moment.", "err.CATALOG_UNAVAILABLE": "Chargement des œuvres. Réessayez dans un instant.", "err.AI_QUOTA": "L'assistant est occupé. Réessayez dans une minute.", "err.AI_TIMEOUT": "La réponse a pris trop de temps. Réessayez.", "err.AI_CONFIG": "L'assistant n'est pas disponible pour le moment. Réessayez plus tard.", "err.AI_ERROR": "Le service d'IA n'est pas disponible pour le moment. Réessayez bientôt.", "err.AI_BLOCKED": "Je n'ai pas pu répondre à cela. Essayez de reformuler.", "err.GENERIC": "Une erreur est survenue. Réessayez."},
    "de": {"title": "Kunst-Assistent", "ai": "KI", "hello": "Hallo! Ich bin ein KI-Assistent auf der Website von {a}. Nennen Sie mir Ihre Wandgröße, Ihre Lieblingsfarben oder Ihr Budget, und ich schlage passende Kunstwerke vor. Sie können mich auch alles über Quilling, kostenlose Vorlagen oder die Kurse fragen.", "ph": "Ihre Frage…", "send": "Senden", "close": "Schließen", "open": "Den Kunst-Assistenten fragen", "note": "Automatischer Assistent, er kann sich irren. Prüfen Sie die Details auf der Seite des Werks. Bitte keine persönlichen Daten teilen.", "view": "Ansehen", "soldout": "Verkauft", "was": "statt", "chips": ["Ich brauche eine bestimmte Größe", "Ich liebe ägyptische Kunst", "Kleines Budget", "Ein Geschenk", "Kostenlose Quilling-Vorlagen"], "read": "Lesen", "pdf": "Gratis-PDF", "err.RATE": "Sie haben viele Nachrichten gesendet. Bitte später erneut versuchen.", "err.DAILY_CAP": "Das Tageslimit ist erreicht. Morgen wieder versuchen oder die Werke selbst ansehen.", "err.BOT_DISABLED": "Der Assistent ist gerade nicht verfügbar.", "err.CATALOG_UNAVAILABLE": "Die Werke werden geladen. Gleich noch einmal versuchen.", "err.AI_QUOTA": "Der Assistent ist gerade ausgelastet. In einer Minute erneut versuchen.", "err.AI_TIMEOUT": "Das hat zu lange gedauert. Bitte erneut versuchen.", "err.AI_CONFIG": "Der Assistent ist gerade nicht verfügbar. Bitte später versuchen.", "err.AI_ERROR": "Der KI-Dienst ist gerade nicht erreichbar. Bitte gleich erneut versuchen.", "err.AI_BLOCKED": "Darauf konnte ich nicht antworten. Bitte anders formulieren.", "err.GENERIC": "Etwas ist schiefgelaufen. Bitte erneut versuchen."},
    "es": {"title": "Asistente de arte", "ai": "IA", "hello": "¡Hola! Soy un asistente de IA en la web de {a}. Dime el tamaño de tu pared, los colores que te gustan o tu presupuesto, y te sugeriré las obras que mejor encajan. También puedes preguntarme cualquier cosa sobre quilling, patrones gratis o los cursos.", "ph": "Escribe tu pregunta…", "send": "Enviar", "close": "Cerrar", "open": "Preguntar al asistente de arte", "note": "Asistente automático, puede equivocarse: revisa los detalles en la página de la obra. No compartas datos personales.", "view": "Ver", "soldout": "Vendida", "was": "antes", "chips": ["Busco un tamaño concreto", "Me encanta el arte faraónico", "Presupuesto pequeño", "Un regalo", "Patrones de quilling gratis"], "read": "Leer", "pdf": "PDF gratis", "err.RATE": "Has enviado muchos mensajes. Inténtalo más tarde.", "err.DAILY_CAP": "El asistente llegó a su límite diario. Vuelve mañana o explora las obras.", "err.BOT_DISABLED": "El asistente no está disponible ahora.", "err.CATALOG_UNAVAILABLE": "Cargando las obras. Inténtalo en un momento.", "err.AI_QUOTA": "El asistente está ocupado. Inténtalo en un minuto.", "err.AI_TIMEOUT": "La respuesta tardó demasiado. Inténtalo de nuevo.", "err.AI_CONFIG": "El asistente no está disponible ahora. Inténtalo más tarde.", "err.AI_ERROR": "El servicio de IA no está disponible ahora. Inténtalo pronto.", "err.AI_BLOCKED": "No pude responder a eso. Prueba a decirlo de otra forma.", "err.GENERIC": "Algo salió mal. Inténtalo de nuevo."},
    "it": {"title": "Assistente d'arte", "ai": "IA", "hello": "Ciao! Sono un assistente IA sul sito di {a}. Dimmi la misura della parete, i colori che ami o il tuo budget e ti suggerirò le opere più adatte. Puoi anche chiedermi qualsiasi cosa sul quilling, sugli schemi gratuiti o sui corsi.", "ph": "Scrivi la tua domanda…", "send": "Invia", "close": "Chiudi", "open": "Chiedi all'assistente d'arte", "note": "Assistente automatico, può sbagliare: controlla i dettagli nella pagina dell'opera. Non condividere dati personali.", "view": "Vedi", "soldout": "Venduta", "was": "invece di", "chips": ["Cerco una misura precisa", "Amo l'arte egizia", "Budget ridotto", "Un regalo", "Schemi di quilling gratis"], "read": "Leggi", "pdf": "PDF gratis", "err.RATE": "Hai inviato molti messaggi. Riprova più tardi.", "err.DAILY_CAP": "L'assistente ha raggiunto il limite giornaliero. Riprova domani o sfoglia le opere.", "err.BOT_DISABLED": "L'assistente non è disponibile al momento.", "err.CATALOG_UNAVAILABLE": "Sto caricando le opere. Riprova tra un attimo.", "err.AI_QUOTA": "L'assistente è occupato. Riprova tra un minuto.", "err.AI_TIMEOUT": "Ci è voluto troppo tempo. Riprova.", "err.AI_CONFIG": "L'assistente non è disponibile al momento. Riprova più tardi.", "err.AI_ERROR": "Il servizio IA non è disponibile ora. Riprova a breve.", "err.AI_BLOCKED": "Non sono riuscito a rispondere. Prova a riformulare.", "err.GENERIC": "Qualcosa è andato storto. Riprova."},
    "pt-br": {"title": "Assistente de arte", "ai": "IA", "hello": "Olá! Sou um assistente de IA no site de {a}. Diga o tamanho da sua parede, as cores que você gosta ou o seu orçamento, e eu sugiro as obras que mais combinam. Você também pode me perguntar qualquer coisa sobre quilling, moldes grátis ou os cursos.", "ph": "Digite sua pergunta…", "send": "Enviar", "close": "Fechar", "open": "Perguntar ao assistente de arte", "note": "Assistente automático, pode errar: confira os detalhes na página da obra. Não compartilhe dados pessoais.", "view": "Ver", "soldout": "Vendida", "was": "antes", "chips": ["Preciso de um tamanho específico", "Adoro arte faraônica", "Orçamento pequeno", "Um presente", "Moldes de quilling grátis"], "read": "Ler", "pdf": "PDF grátis", "err.RATE": "Você enviou muitas mensagens. Tente mais tarde.", "err.DAILY_CAP": "O assistente atingiu o limite diário. Tente amanhã ou veja as obras.", "err.BOT_DISABLED": "O assistente não está disponível agora.", "err.CATALOG_UNAVAILABLE": "Carregando as obras. Tente de novo em instantes.", "err.AI_QUOTA": "O assistente está ocupado. Tente em um minuto.", "err.AI_TIMEOUT": "A resposta demorou demais. Tente de novo.", "err.AI_CONFIG": "O assistente não está disponível agora. Tente mais tarde.", "err.AI_ERROR": "O serviço de IA não está disponível agora. Tente em breve.", "err.AI_BLOCKED": "Não consegui responder a isso. Tente com outras palavras.", "err.GENERIC": "Algo deu errado. Tente de novo."},
    "ru": {"title": "Арт-ассистент", "ai": "ИИ", "hello": "Здравствуйте! Я ИИ-ассистент на сайте {a}. Назовите размер стены, любимые цвета или бюджет, и я подберу подходящие работы. Также можно спросить меня о квиллинге, бесплатных схемах или курсах.", "ph": "Ваш вопрос…", "send": "Отправить", "close": "Закрыть", "open": "Спросить арт-ассистента", "note": "Автоматический ассистент может ошибаться, проверяйте детали на странице работы. Не делитесь личными данными.", "view": "Смотреть", "soldout": "Продано", "was": "было", "chips": ["Нужен определённый размер", "Люблю египетское искусство", "Небольшой бюджет", "Подарок", "Бесплатные схемы квиллинга"], "read": "Читать", "pdf": "PDF бесплатно", "err.RATE": "Слишком много сообщений. Попробуйте позже.", "err.DAILY_CAP": "Дневной лимит исчерпан. Попробуйте завтра или посмотрите работы сами.", "err.BOT_DISABLED": "Ассистент сейчас недоступен.", "err.CATALOG_UNAVAILABLE": "Загружаю список работ. Попробуйте через мгновение.", "err.AI_QUOTA": "Ассистент занят. Попробуйте через минуту.", "err.AI_TIMEOUT": "Ответ занял слишком много времени. Попробуйте ещё раз.", "err.AI_CONFIG": "Ассистент сейчас недоступен. Попробуйте позже.", "err.AI_ERROR": "Сервис ИИ сейчас недоступен. Попробуйте чуть позже.", "err.AI_BLOCKED": "Не удалось ответить. Попробуйте переформулировать.", "err.GENERIC": "Что-то пошло не так. Попробуйте ещё раз."},
    "tr": {"title": "Sanat asistanı", "ai": "YZ", "hello": "Merhaba! {a} sitesinde bir yapay zekâ asistanıyım. Duvarınızın ölçüsünü, sevdiğiniz renkleri ya da bütçenizi söyleyin, size en uygun eserleri önereyim. Quilling, ücretsiz desenler veya kurslar hakkında da her şeyi sorabilirsiniz.", "ph": "Sorunuzu yazın…", "send": "Gönder", "close": "Kapat", "open": "Sanat asistanına sor", "note": "Otomatik asistan hata yapabilir, ayrıntıları eser sayfasından kontrol edin. Kişisel bilgi paylaşmayın.", "view": "Gör", "soldout": "Satıldı", "was": "yerine", "chips": ["Belirli bir ölçü arıyorum", "Firavun sanatını seviyorum", "Bütçem kısıtlı", "Bir hediye", "Ücretsiz quilling desenleri"], "read": "Oku", "pdf": "Ücretsiz PDF", "err.RATE": "Çok fazla mesaj gönderdiniz. Daha sonra tekrar deneyin.", "err.DAILY_CAP": "Asistan günlük sınırına ulaştı. Yarın deneyin ya da eserlere göz atın.", "err.BOT_DISABLED": "Asistan şu anda kullanılamıyor.", "err.CATALOG_UNAVAILABLE": "Eserler yükleniyor. Birazdan tekrar deneyin.", "err.AI_QUOTA": "Asistan şu anda meşgul. Bir dakika sonra deneyin.", "err.AI_TIMEOUT": "Yanıt çok uzun sürdü. Tekrar deneyin.", "err.AI_CONFIG": "Asistan şu anda kullanılamıyor. Daha sonra deneyin.", "err.AI_ERROR": "Yapay zekâ hizmetine şu anda ulaşılamıyor. Birazdan deneyin.", "err.AI_BLOCKED": "Buna yanıt veremedim. Farklı şekilde sormayı deneyin.", "err.GENERIC": "Bir hata oluştu. Tekrar deneyin."},
    "zh-cn": {"title": "艺术助手", "ai": "AI", "hello": "你好！我是 {a} 网站上的 AI 助手。告诉我你的墙面尺寸、喜欢的颜色或预算，我会推荐最合适的作品。你也可以问我任何关于衍纸、免费图纸或课程的问题。", "ph": "请输入你的问题…", "send": "发送", "close": "关闭", "open": "询问艺术助手", "note": "自动助手可能出错，请在作品页面核对详情。请勿分享个人信息。", "view": "查看", "soldout": "已售出", "was": "原价", "chips": ["我需要特定尺寸", "我喜欢古埃及艺术", "预算有限", "送礼", "免费衍纸图纸"], "read": "阅读", "pdf": "免费 PDF", "err.RATE": "你发送的消息太多，请稍后再试。", "err.DAILY_CAP": "助手已达到今日上限，请明天再试或自行浏览作品。", "err.BOT_DISABLED": "助手暂时不可用。", "err.CATALOG_UNAVAILABLE": "正在加载作品，请稍后再试。", "err.AI_QUOTA": "助手正忙，请一分钟后再试。", "err.AI_TIMEOUT": "响应时间过长，请重试。", "err.AI_CONFIG": "助手暂时不可用，请稍后再试。", "err.AI_ERROR": "AI 服务暂时不可用，请稍后再试。", "err.AI_BLOCKED": "我无法回答这个问题，请换种说法。", "err.GENERIC": "出错了，请重试。"},
    "ja": {"title": "アートアシスタント", "ai": "AI", "hello": "こんにちは！{a} のサイトの AI アシスタントです。壁のサイズ、お好きな色、ご予算を教えていただければ、ぴったりの作品をご提案します。ペーパークイリング、無料図案、講座についても何でも聞いてください。", "ph": "ご質問を入力…", "send": "送信", "close": "閉じる", "open": "アートアシスタントに聞く", "note": "自動アシスタントのため誤ることがあります。詳細は作品ページでご確認ください。個人情報は入力しないでください。", "view": "見る", "soldout": "売約済み", "was": "通常", "chips": ["決まったサイズを探しています", "古代エジプトのアートが好き", "予算が少なめ", "プレゼント用", "無料のクイリング図案"], "read": "読む", "pdf": "無料PDF", "err.RATE": "メッセージが多すぎます。しばらくしてからお試しください。", "err.DAILY_CAP": "本日の上限に達しました。明日お試しいただくか、作品をご覧ください。", "err.BOT_DISABLED": "アシスタントは現在ご利用いただけません。", "err.CATALOG_UNAVAILABLE": "作品を読み込み中です。少し後にお試しください。", "err.AI_QUOTA": "アシスタントが混み合っています。1分後にお試しください。", "err.AI_TIMEOUT": "時間がかかりすぎました。もう一度お試しください。", "err.AI_CONFIG": "アシスタントは現在ご利用いただけません。後ほどお試しください。", "err.AI_ERROR": "AIサービスが現在利用できません。少し後にお試しください。", "err.AI_BLOCKED": "うまく答えられませんでした。言い方を変えてお試しください。", "err.GENERIC": "エラーが発生しました。もう一度お試しください。"},
    "ko": {"title": "아트 어시스턴트", "ai": "AI", "hello": "안녕하세요! {a} 웹사이트의 AI 어시스턴트입니다. 벽 크기, 좋아하는 색이나 예산을 알려주시면 가장 잘 맞는 작품을 추천해 드릴게요. 페이퍼 퀼링, 무료 도안, 강좌에 대해서도 무엇이든 물어보세요.", "ph": "질문을 입력하세요…", "send": "보내기", "close": "닫기", "open": "아트 어시스턴트에게 묻기", "note": "자동 어시스턴트라 틀릴 수 있으니 작품 페이지에서 세부 정보를 확인하세요. 개인 정보는 공유하지 마세요.", "view": "보기", "soldout": "판매 완료", "was": "정가", "chips": ["특정 크기가 필요해요", "이집트 미술을 좋아해요", "예산이 적어요", "선물용", "무료 퀼링 도안"], "read": "읽기", "pdf": "무료 PDF", "err.RATE": "메시지를 너무 많이 보냈어요. 나중에 다시 시도하세요.", "err.DAILY_CAP": "오늘의 한도에 도달했어요. 내일 다시 시도하거나 작품을 둘러보세요.", "err.BOT_DISABLED": "지금은 어시스턴트를 사용할 수 없어요.", "err.CATALOG_UNAVAILABLE": "작품 목록을 불러오는 중이에요. 잠시 후 다시 시도하세요.", "err.AI_QUOTA": "어시스턴트가 바빠요. 1분 후에 다시 시도하세요.", "err.AI_TIMEOUT": "응답이 너무 오래 걸렸어요. 다시 시도하세요.", "err.AI_CONFIG": "지금은 어시스턴트를 사용할 수 없어요. 나중에 시도하세요.", "err.AI_ERROR": "지금은 AI 서비스를 사용할 수 없어요. 곧 다시 시도하세요.", "err.AI_BLOCKED": "답변하지 못했어요. 다르게 물어봐 주세요.", "err.GENERIC": "문제가 생겼어요. 다시 시도하세요."},
    "nl": {"title": "Kunstassistent", "ai": "AI", "hello": "Hallo! Ik ben een AI-assistent op de website van {a}. Vertel me de maat van je muur, je favoriete kleuren of je budget, en ik stel de best passende kunstwerken voor. Je kunt me ook alles vragen over quilling, gratis patronen of de cursussen.", "ph": "Typ je vraag…", "send": "Verstuur", "close": "Sluiten", "open": "Vraag het de kunstassistent", "note": "Automatische assistent, kan fouten maken: controleer details op de pagina van het werk. Deel geen persoonlijke gegevens.", "view": "Bekijk", "soldout": "Verkocht", "was": "was", "chips": ["Ik zoek een bepaalde maat", "Ik hou van Egyptische kunst", "Klein budget", "Een cadeau", "Gratis quillingpatronen"], "read": "Lees", "pdf": "Gratis pdf", "err.RATE": "Je hebt veel berichten gestuurd. Probeer het later opnieuw.", "err.DAILY_CAP": "De dagelijkse limiet is bereikt. Probeer het morgen of bekijk de werken zelf.", "err.BOT_DISABLED": "De assistent is nu niet beschikbaar.", "err.CATALOG_UNAVAILABLE": "De werken worden geladen. Probeer het zo opnieuw.", "err.AI_QUOTA": "De assistent is druk. Probeer het over een minuut.", "err.AI_TIMEOUT": "Dat duurde te lang. Probeer het opnieuw.", "err.AI_CONFIG": "De assistent is nu niet beschikbaar. Probeer het later.", "err.AI_ERROR": "De AI-dienst is nu niet beschikbaar. Probeer het zo opnieuw.", "err.AI_BLOCKED": "Daar kon ik geen antwoord op geven. Probeer het anders te vragen.", "err.GENERIC": "Er ging iets mis. Probeer het opnieuw."},
    "hi": {"title": "आर्ट असिस्टेंट", "ai": "AI", "hello": "नमस्ते! मैं {a} की वेबसाइट पर AI असिस्टेंट हूँ। अपनी दीवार का साइज़, पसंदीदा रंग या बजट बताइए, मैं आपके लिए सबसे सही कलाकृतियाँ सुझाऊँगा। आप मुझसे क्विलिंग, मुफ़्त पैटर्न या कोर्स के बारे में कुछ भी पूछ सकते हैं।", "ph": "अपना सवाल लिखें…", "send": "भेजें", "close": "बंद करें", "open": "आर्ट असिस्टेंट से पूछें", "note": "स्वचालित असिस्टेंट गलती कर सकता है, इसलिए कलाकृति के पेज पर विवरण जाँच लें। निजी जानकारी साझा न करें।", "view": "देखें", "soldout": "बिक गई", "was": "पहले", "chips": ["मुझे खास साइज़ चाहिए", "मुझे मिस्र की कला पसंद है", "बजट कम है", "तोहफ़े के लिए", "मुफ़्त क्विलिंग पैटर्न"], "read": "पढ़ें", "pdf": "मुफ़्त PDF", "err.RATE": "आपने बहुत संदेश भेजे हैं। बाद में फिर कोशिश करें।", "err.DAILY_CAP": "असिस्टेंट की आज की सीमा पूरी हो गई। कल कोशिश करें या कलाकृतियाँ खुद देखें।", "err.BOT_DISABLED": "असिस्टेंट अभी उपलब्ध नहीं है।", "err.CATALOG_UNAVAILABLE": "कलाकृतियाँ लोड हो रही हैं। थोड़ी देर में फिर कोशिश करें।", "err.AI_QUOTA": "असिस्टेंट अभी व्यस्त है। एक मिनट बाद कोशिश करें।", "err.AI_TIMEOUT": "जवाब में बहुत समय लगा। फिर कोशिश करें।", "err.AI_CONFIG": "असिस्टेंट अभी उपलब्ध नहीं है। बाद में कोशिश करें।", "err.AI_ERROR": "AI सेवा अभी उपलब्ध नहीं है। थोड़ी देर में कोशिश करें।", "err.AI_BLOCKED": "मैं इसका जवाब नहीं दे पाया। अलग तरह से पूछें।", "err.GENERIC": "कुछ गड़बड़ हुई। फिर कोशिश करें।"},
    "fa": {"title": "دستیار هنری", "ai": "هوش مصنوعی", "hello": "سلام! من دستیار هوش مصنوعی در سایت {a} هستم. اندازه دیوار، رنگ‌های مورد علاقه یا بودجه‌تان را بگویید تا مناسب‌ترین آثار را پیشنهاد کنم. هر سؤالی درباره ملیله‌کاری کاغذی (کوئیلینگ)، الگوهای رایگان یا دوره‌ها هم دارید بپرسید.", "ph": "سؤال خود را بنویسید…", "send": "ارسال", "close": "بستن", "open": "از دستیار هنری بپرسید", "note": "دستیار خودکار ممکن است اشتباه کند؛ جزئیات را در صفحه اثر بررسی کنید. اطلاعات شخصی وارد نکنید.", "view": "مشاهده", "soldout": "فروخته شد", "was": "قبلاً", "chips": ["اندازه مشخصی می‌خواهم", "عاشق هنر مصر باستانم", "بودجه‌ام کم است", "برای هدیه", "الگوهای رایگان کوئیلینگ"], "read": "بخوانید", "pdf": "PDF رایگان", "err.RATE": "پیام‌های زیادی فرستادید. بعداً دوباره امتحان کنید.", "err.DAILY_CAP": "دستیار به سقف روزانه رسید. فردا امتحان کنید یا آثار را خودتان ببینید.", "err.BOT_DISABLED": "دستیار در حال حاضر در دسترس نیست.", "err.CATALOG_UNAVAILABLE": "در حال بارگذاری آثار. کمی بعد امتحان کنید.", "err.AI_QUOTA": "دستیار مشغول است. یک دقیقه بعد امتحان کنید.", "err.AI_TIMEOUT": "پاسخ خیلی طول کشید. دوباره امتحان کنید.", "err.AI_CONFIG": "دستیار در حال حاضر در دسترس نیست. بعداً امتحان کنید.", "err.AI_ERROR": "سرویس هوش مصنوعی فعلاً در دسترس نیست. کمی بعد امتحان کنید.", "err.AI_BLOCKED": "نتوانستم پاسخ بدهم. سؤال را جور دیگری بپرسید.", "err.GENERIC": "مشکلی پیش آمد. دوباره امتحان کنید."}
  };
  var NAMES = {"fr": "Français", "de": "Deutsch", "es": "Español", "it": "Italiano", "pt-br": "Português", "ru": "Русский", "tr": "Türkçe", "zh-cn": "中文", "ja": "日本語", "ko": "한국어", "nl": "Nederlands", "hi": "हिंदी", "fa": "فارسی", "ar": "عربي", "en": "EN"};

  // The chat follows the language the visitor picked on the site (all store languages).
  function pick(code) {
    code = String(code || '').toLowerCase();
    if (T[code]) return code;
    var base = code.split('-')[0];
    if (base === 'pt') return 'pt-br';
    if (base === 'zh') return 'zh-cn';
    return T[base] ? base : '';
  }
  var siteLang = pick(document.documentElement.lang) || pick(navigator.language) || 'en';
  var alt = siteLang === 'en' ? 'ar' : 'en';          // the language-switch button toggles between these two
  LKEY = LKEY + '.' + siteLang;
  var lang = get('localStorage', LKEY);
  if (lang !== siteLang && lang !== alt) lang = siteLang;
  var RTL = { ar: 1, fa: 1 };
  var artist = '';
  var msgs = [];
  try { msgs = JSON.parse(get('sessionStorage', SKEY) || '[]'); if (!Array.isArray(msgs)) msgs = []; } catch (e) { msgs = []; }
  var busy = false;

  function t(k) { return (T[lang][k] != null ? T[lang][k] : T.en[k]); }
  function errText(code) { var k = 'err.' + code; return T[lang][k] || T[lang]['err.GENERIC']; }

  /* ---------- DOM ---------- */
  var host = document.createElement('div');
  host.style.cssText = 'all:initial;position:fixed;z-index:2147483000;right:16px;bottom:16px;';
  var root = host.attachShadow({ mode: 'open' });
  root.innerHTML =
    '<style>' +
    ':host{all:initial}*{box-sizing:border-box;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,Arial,sans-serif}' +
    '.fab{width:58px;height:58px;border-radius:50%;border:0;background:#d9a441;color:#1a1204;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 6px 20px rgba(0,0,0,.35)}' +
    '.fab:focus-visible,button:focus-visible,textarea:focus-visible,a:focus-visible{outline:2px solid #f0c46a;outline-offset:2px}' +
    '.panel{display:none;flex-direction:column;position:fixed;right:16px;bottom:88px;width:380px;max-width:calc(100vw - 24px);height:min(600px,calc(100vh - 110px));background:#15110c;color:#f3ead9;border:1px solid #33291c;border-radius:16px;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.45)}' +
    '.panel.open{display:flex}' +
    '.head{display:flex;align-items:center;gap:8px;padding:12px 14px;background:#1d1812;border-bottom:1px solid #33291c}' +
    '.head b{flex:1;font-size:15px;color:#f0c46a}.badge{font-size:11px;border:1px solid #6b5522;color:#f0c46a;border-radius:999px;padding:1px 8px}' +
    '.hbtn{background:none;border:1px solid #33291c;color:#f3ead9;border-radius:8px;padding:4px 10px;font-size:12px;cursor:pointer}' +
    '.x{border:0;font-size:20px;line-height:1;padding:2px 8px}' +
    '.list{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}' +
    '.list>*{flex-shrink:0}' +
    '.m{max-width:88%;padding:9px 12px;border-radius:14px;font-size:14px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere}' +
    '.m.u{align-self:flex-end;background:#d9a441;color:#1a1204;border-end-end-radius:4px}' +
    '.m.b{align-self:flex-start;background:#241d14;border:1px solid #33291c;border-end-start-radius:4px}' +
    '.m.e{align-self:flex-start;background:#3a1a16;color:#ffb3a8;border:1px solid #6b2a22}' +
    '.cards{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 8px;align-self:stretch;scroll-snap-type:x proximity}' +
    '.card{flex:0 0 160px;scroll-snap-align:start;background:#1d1812;border:1px solid #33291c;border-radius:12px;overflow:hidden;text-decoration:none;color:inherit;display:flex;flex-direction:column}' +
    '.card img{width:100%;aspect-ratio:1/1;object-fit:cover;background:#000;display:block}' +
    '.card .c{padding:8px 9px;display:flex;flex-direction:column;gap:3px;flex:1}' +
    '.card .t{font-size:12.5px;line-height:1.35;font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    '.card .p{font-size:13px;color:#f0c46a;font-weight:700}.card .p s{color:#a89a82;font-weight:400;font-size:11.5px;margin-inline-start:4px}' +
    '.card .d{font-size:11.5px;color:#a89a82}.card .so{font-size:11.5px;color:#ffb3a8}' +
    '.card .go{margin-top:auto;font-size:12px;color:#1a1204;background:#d9a441;border-radius:8px;text-align:center;padding:5px;font-weight:700}' +
    '.links{display:flex;flex-direction:column;gap:6px;align-self:stretch}' +
    '.lnk{display:flex;align-items:center;gap:8px;background:#1d1812;border:1px solid #33291c;border-radius:12px;padding:8px 10px}' +
    '.lnk .t{flex:1;font-size:12.5px;line-height:1.35;font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    '.lnk a{flex:none;font-size:12px;color:#1a1204;background:#d9a441;border-radius:8px;padding:5px 9px;font-weight:700;text-decoration:none}' +
    '.lnk a.o{background:none;color:#f0c46a;border:1px solid #6b5522}' +
    '.chips{display:flex;flex-wrap:wrap;gap:6px}.chip{background:#1d1812;border:1px solid #4a3a20;color:#f3ead9;border-radius:999px;padding:6px 12px;font-size:12.5px;cursor:pointer}' +
    '.dots{align-self:flex-start;display:flex;gap:4px;padding:10px 12px;background:#241d14;border:1px solid #33291c;border-radius:14px}' +
    '.dots i{width:6px;height:6px;border-radius:50%;background:#a89a82;animation:b 1.2s infinite}.dots i:nth-child(2){animation-delay:.15s}.dots i:nth-child(3){animation-delay:.3s}' +
    '@keyframes b{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}' +
    '.note{font-size:11px;color:#a89a82;padding:0 14px 6px;line-height:1.4}' +
    '.row{display:flex;gap:8px;padding:10px 12px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #33291c;background:#1d1812}' +
    'textarea{flex:1;resize:none;max-height:96px;min-height:40px;background:#120f0b;color:#f3ead9;border:1px solid #33291c;border-radius:10px;padding:9px 10px;font-size:16px;line-height:1.4}' +
    '.send{flex:none;background:#d9a441;color:#1a1204;border:0;border-radius:10px;padding:0 16px;font-weight:700;font-size:14px;cursor:pointer}.send:disabled{opacity:.5;cursor:wait}' +
    '@media(max-width:520px){.panel{right:8px;left:8px;bottom:84px;width:auto;max-width:none;height:min(78vh,640px)}}' +
    '@media(prefers-reduced-motion:reduce){.list{scroll-behavior:auto}.dots i{animation:none;opacity:.7}}' +
    '</style>' +
    '<button class="fab" id="fab" type="button"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></button>' +
    '<section class="panel" id="panel" role="dialog" aria-modal="false">' +
    '<div class="head"><b id="title"></b><span class="badge" id="badge"></span><button class="hbtn" id="lang" type="button"></button><button class="hbtn x" id="close" type="button">×</button></div>' +
    '<div class="list" id="list" aria-live="polite"></div>' +
    '<div class="note" id="note"></div>' +
    '<form class="row" id="form"><textarea id="input" rows="1" maxlength="600"></textarea><button class="send" id="send" type="submit"></button></form>' +
    '</section>';
  document.body.appendChild(host);

  var $ = function (id) { return root.getElementById(id); };
  var panel = $('panel'), list = $('list'), input = $('input'), sendBtn = $('send');

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function cardEl(p) {
    var a = el('a', 'card');
    if (typeof p.url === 'string' && /^https?:\/\//.test(p.url)) a.href = localize(p.url);
    if (p.image && /^https?:\/\//.test(p.image)) { var im = el('img'); im.src = p.image; im.alt = p.title; im.loading = 'lazy'; a.appendChild(im); }
    var c = el('div', 'c');
    c.appendChild(el('div', 't', p.title));
    if (p.price) {
      var pr = el('div', 'p', p.price);
      if (p.was) pr.appendChild(el('s', '', p.was));
      c.appendChild(pr);
    }
    if (p.dims) c.appendChild(el('div', 'd', p.dims));
    if (!p.available) c.appendChild(el('div', 'so', t('soldout')));
    c.appendChild(el('div', 'go', t('view')));
    a.appendChild(c);
    return a;
  }

  // Keep the visitor in their site language: /ar/..., /fr/... (links from the bot are in English paths).
  var LOC = (location.pathname.match(/^\/(ar|fr|de|es|ja|it|pt-br|ru|tr|zh-cn|ko|nl|hi|fa)(?=\/|$)/i) || [])[1] || '';
  function localize(u) {
    try { var x = new URL(u); if (LOC && x.origin === location.origin && x.pathname.indexOf('/' + LOC + '/') !== 0) { x.pathname = '/' + LOC + x.pathname; } return x.href; } catch (e) { return u; }
  }

  function linkEl(l) {
    var row = el('div', 'lnk');
    row.appendChild(el('div', 't', l.title));
    var ok = function (u) { return typeof u === 'string' && /^https:\/\//.test(u); };
    if (ok(l.url)) { var a = el('a', 'o', t('read')); a.href = localize(l.url); row.appendChild(a); }
    if (ok(l.pdf)) { var b = el('a', '', t('pdf')); b.href = l.pdf; b.target = '_blank'; b.rel = 'noopener'; row.appendChild(b); }
    return row;
  }

  function render() {
    root.host.dir = RTL[lang] ? 'rtl' : 'ltr';
    panel.dir = RTL[lang] ? 'rtl' : 'ltr';
    panel.lang = lang;
    $('title').textContent = t('title');
    $('badge').textContent = t('ai');
    $('lang').textContent = NAMES[lang === siteLang ? alt : siteLang] || 'EN';
    $('close').setAttribute('aria-label', t('close'));
    $('fab').setAttribute('aria-label', t('open'));
    $('note').textContent = t('note');
    input.placeholder = t('ph');
    sendBtn.textContent = t('send');
    list.textContent = '';
    list.appendChild(el('div', 'm b', t('hello').replace('{a}', (RTL[lang] ? 'ياسر صفي' : artist) || '')));
    if (!msgs.length) {
      var chips = el('div', 'chips');
      t('chips').forEach(function (c) {
        var b = el('button', 'chip', c); b.type = 'button';
        b.addEventListener('click', function () { send(c); });
        chips.appendChild(b);
      });
      list.appendChild(chips);
    }
    msgs.forEach(function (m) {
      if (m.err) { list.appendChild(el('div', 'm e', errText(m.err))); return; }
      var bub = el('div', 'm ' + (m.role === 'user' ? 'u' : 'b'), m.content);
      bub.dir = 'auto';
      list.appendChild(bub);
      if (m.products && m.products.length) {
        var wrap = el('div', 'cards');
        m.products.forEach(function (p) { wrap.appendChild(cardEl(p)); });
        list.appendChild(wrap);
      }
      if (m.links && m.links.length) {
        var lw = el('div', 'links');
        m.links.forEach(function (l) { lw.appendChild(linkEl(l)); });
        list.appendChild(lw);
      }
    });
    if (busy) { var d = el('div', 'dots'); d.appendChild(el('i')); d.appendChild(el('i')); d.appendChild(el('i')); list.appendChild(d); }
    list.scrollTop = list.scrollHeight;
  }
  function persist() { set('sessionStorage', SKEY, JSON.stringify(msgs.slice(-30))); }

  async function send(text) {
    text = (text || '').trim();
    if (!text || busy) return;
    msgs.push({ role: 'user', content: text });
    busy = true; sendBtn.disabled = true; input.value = ''; autosize(); render(); persist();
    try {
      var history = msgs.filter(function (m) { return !m.err; }).slice(-10).map(function (m) { return { role: m.role, content: m.content }; });
      var r = await fetch(API + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history, lang: lang }) });
      var data = await r.json().catch(function () { return {}; });
      if (!r.ok) throw { code: data.error || 'GENERIC' };
      msgs.push({ role: 'assistant', content: data.reply || '', products: data.products || [], links: data.links || [] });
    } catch (e) {
      msgs.push({ role: 'assistant', content: '', err: (e && e.code) || 'GENERIC' });
    } finally {
      busy = false; sendBtn.disabled = false; render(); persist();
      if (panel.classList.contains('open')) input.focus();
    }
  }

  function autosize() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 96) + 'px'; }
  function toggle(open) {
    panel.classList.toggle('open', open);
    if (open) { render(); input.focus(); }
  }

  $('fab').addEventListener('click', function () { toggle(!panel.classList.contains('open')); });
  $('close').addEventListener('click', function () { toggle(false); $('fab').focus(); });
  $('lang').addEventListener('click', function () { lang = lang === siteLang ? alt : siteLang; set('localStorage', LKEY, lang); render(); });
  $('form').addEventListener('submit', function (e) { e.preventDefault(); send(input.value); });
  input.addEventListener('input', autosize);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(input.value); }
  });
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { toggle(false); $('fab').focus(); } });

  render();
  fetch(API + '/api/config').then(function (r) { return r.json(); }).then(function (c) { artist = c.artistName || ''; render(); }).catch(function () {});
})();
