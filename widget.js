/*
 * Art bot chat widget — one <script> tag, no dependencies.
 * Lives in a Shadow DOM so the store theme's CSS cannot break it (and it cannot break the theme).
 */
(function () {
  'use strict';
  if (window.__artBotLoaded) return;
  window.__artBotLoaded = true;

  var cs = document.currentScript || document.querySelector('script[src*="widget.js"]');
  // The API lives next to this script (on the server itself, or behind the Supabase relay).
  var API = cs && cs.src ? new URL(cs.src, location.href).href.split('?')[0].replace(/\/widget\.js$/, '') : '';
  var SKEY = 'artbot.history.v1';

  function get(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } }
  function set(store, k, v) { try { window[store].setItem(k, v); } catch (e) {} }

  var T = {
    ar: {
      title: 'كويلو', ai: 'ذكاء اصطناعي',
      hello: 'أهلًا بيك! أنا كويلو، مساعد ذكاء اصطناعي في موقع الفنان {a}. قولّي مقاس الحيطة أو الألوان اللي بتحبها أو ميزانيتك، وأرشحلك أنسب الأعمال. وتقدر تسألني أي سؤال عن الكويلينج أو الباترونات المجانية أو الكورسات.',
      ph: 'اكتب سؤالك هنا…', send: 'إرسال', close: 'إغلاق', open: 'اسأل كويلو',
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
      title: 'Quilloo', ai: 'AI',
      hello: 'Hi! I\'m Quilloo, the AI assistant on {a}\'s website. Tell me your wall size, the colors you like or your budget, and I\'ll suggest the best-fitting artworks. You can also ask me anything about quilling, free patterns or the courses.',
      ph: 'Type your question…', send: 'Send', close: 'Close', open: 'Ask Quilloo',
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
    "fr": {"title": "Quilloo", "ai": "IA", "hello": "Bonjour ! Je suis Quilloo, l'assistant IA du site de {a}. Dites-moi la taille de votre mur, vos couleurs préférées ou votre budget, et je vous proposerai les œuvres les plus adaptées. Vous pouvez aussi me poser toute question sur le quilling, les modèles gratuits ou les cours.", "ph": "Écrivez votre question…", "send": "Envoyer", "close": "Fermer", "open": "Demander à Quilloo", "note": "Assistant automatique, il peut se tromper : vérifiez les détails sur la page de l'œuvre. Ne partagez pas de données personnelles.", "view": "Voir", "soldout": "Vendu", "was": "au lieu de", "chips": ["Je cherche une taille précise", "J'aime l'art pharaonique", "Petit budget", "Un cadeau", "Modèles de quilling gratuits"], "read": "Lire", "pdf": "PDF gratuit", "err.RATE": "Vous avez envoyé beaucoup de messages. Réessayez plus tard.", "err.DAILY_CAP": "L'assistant a atteint sa limite du jour. Réessayez demain ou parcourez les œuvres.", "err.BOT_DISABLED": "L'assistant n'est pas disponible pour le moment.", "err.CATALOG_UNAVAILABLE": "Chargement des œuvres. Réessayez dans un instant.", "err.AI_QUOTA": "L'assistant est occupé. Réessayez dans une minute.", "err.AI_TIMEOUT": "La réponse a pris trop de temps. Réessayez.", "err.AI_CONFIG": "L'assistant n'est pas disponible pour le moment. Réessayez plus tard.", "err.AI_ERROR": "Le service d'IA n'est pas disponible pour le moment. Réessayez bientôt.", "err.AI_BLOCKED": "Je n'ai pas pu répondre à cela. Essayez de reformuler.", "err.GENERIC": "Une erreur est survenue. Réessayez."},
    "de": {"title": "Quilloo", "ai": "KI", "hello": "Hallo! Ich bin Quilloo, der KI-Assistent auf der Website von {a}. Nennen Sie mir Ihre Wandgröße, Ihre Lieblingsfarben oder Ihr Budget, und ich schlage passende Kunstwerke vor. Sie können mich auch alles über Quilling, kostenlose Vorlagen oder die Kurse fragen.", "ph": "Ihre Frage…", "send": "Senden", "close": "Schließen", "open": "Quilloo fragen", "note": "Automatischer Assistent, er kann sich irren. Prüfen Sie die Details auf der Seite des Werks. Bitte keine persönlichen Daten teilen.", "view": "Ansehen", "soldout": "Verkauft", "was": "statt", "chips": ["Ich brauche eine bestimmte Größe", "Ich liebe ägyptische Kunst", "Kleines Budget", "Ein Geschenk", "Kostenlose Quilling-Vorlagen"], "read": "Lesen", "pdf": "Gratis-PDF", "err.RATE": "Sie haben viele Nachrichten gesendet. Bitte später erneut versuchen.", "err.DAILY_CAP": "Das Tageslimit ist erreicht. Morgen wieder versuchen oder die Werke selbst ansehen.", "err.BOT_DISABLED": "Der Assistent ist gerade nicht verfügbar.", "err.CATALOG_UNAVAILABLE": "Die Werke werden geladen. Gleich noch einmal versuchen.", "err.AI_QUOTA": "Der Assistent ist gerade ausgelastet. In einer Minute erneut versuchen.", "err.AI_TIMEOUT": "Das hat zu lange gedauert. Bitte erneut versuchen.", "err.AI_CONFIG": "Der Assistent ist gerade nicht verfügbar. Bitte später versuchen.", "err.AI_ERROR": "Der KI-Dienst ist gerade nicht erreichbar. Bitte gleich erneut versuchen.", "err.AI_BLOCKED": "Darauf konnte ich nicht antworten. Bitte anders formulieren.", "err.GENERIC": "Etwas ist schiefgelaufen. Bitte erneut versuchen."},
    "es": {"title": "Quilloo", "ai": "IA", "hello": "¡Hola! Soy Quilloo, el asistente de IA de la web de {a}. Dime el tamaño de tu pared, los colores que te gustan o tu presupuesto, y te sugeriré las obras que mejor encajan. También puedes preguntarme cualquier cosa sobre quilling, patrones gratis o los cursos.", "ph": "Escribe tu pregunta…", "send": "Enviar", "close": "Cerrar", "open": "Preguntar a Quilloo", "note": "Asistente automático, puede equivocarse: revisa los detalles en la página de la obra. No compartas datos personales.", "view": "Ver", "soldout": "Vendida", "was": "antes", "chips": ["Busco un tamaño concreto", "Me encanta el arte faraónico", "Presupuesto pequeño", "Un regalo", "Patrones de quilling gratis"], "read": "Leer", "pdf": "PDF gratis", "err.RATE": "Has enviado muchos mensajes. Inténtalo más tarde.", "err.DAILY_CAP": "El asistente llegó a su límite diario. Vuelve mañana o explora las obras.", "err.BOT_DISABLED": "El asistente no está disponible ahora.", "err.CATALOG_UNAVAILABLE": "Cargando las obras. Inténtalo en un momento.", "err.AI_QUOTA": "El asistente está ocupado. Inténtalo en un minuto.", "err.AI_TIMEOUT": "La respuesta tardó demasiado. Inténtalo de nuevo.", "err.AI_CONFIG": "El asistente no está disponible ahora. Inténtalo más tarde.", "err.AI_ERROR": "El servicio de IA no está disponible ahora. Inténtalo pronto.", "err.AI_BLOCKED": "No pude responder a eso. Prueba a decirlo de otra forma.", "err.GENERIC": "Algo salió mal. Inténtalo de nuevo."},
    "it": {"title": "Quilloo", "ai": "IA", "hello": "Ciao! Sono Quilloo, l'assistente IA del sito di {a}. Dimmi la misura della parete, i colori che ami o il tuo budget e ti suggerirò le opere più adatte. Puoi anche chiedermi qualsiasi cosa sul quilling, sugli schemi gratuiti o sui corsi.", "ph": "Scrivi la tua domanda…", "send": "Invia", "close": "Chiudi", "open": "Chiedi a Quilloo", "note": "Assistente automatico, può sbagliare: controlla i dettagli nella pagina dell'opera. Non condividere dati personali.", "view": "Vedi", "soldout": "Venduta", "was": "invece di", "chips": ["Cerco una misura precisa", "Amo l'arte egizia", "Budget ridotto", "Un regalo", "Schemi di quilling gratis"], "read": "Leggi", "pdf": "PDF gratis", "err.RATE": "Hai inviato molti messaggi. Riprova più tardi.", "err.DAILY_CAP": "L'assistente ha raggiunto il limite giornaliero. Riprova domani o sfoglia le opere.", "err.BOT_DISABLED": "L'assistente non è disponibile al momento.", "err.CATALOG_UNAVAILABLE": "Sto caricando le opere. Riprova tra un attimo.", "err.AI_QUOTA": "L'assistente è occupato. Riprova tra un minuto.", "err.AI_TIMEOUT": "Ci è voluto troppo tempo. Riprova.", "err.AI_CONFIG": "L'assistente non è disponibile al momento. Riprova più tardi.", "err.AI_ERROR": "Il servizio IA non è disponibile ora. Riprova a breve.", "err.AI_BLOCKED": "Non sono riuscito a rispondere. Prova a riformulare.", "err.GENERIC": "Qualcosa è andato storto. Riprova."},
    "pt-br": {"title": "Quilloo", "ai": "IA", "hello": "Olá! Sou o Quilloo, o assistente de IA do site de {a}. Diga o tamanho da sua parede, as cores que você gosta ou o seu orçamento, e eu sugiro as obras que mais combinam. Você também pode me perguntar qualquer coisa sobre quilling, moldes grátis ou os cursos.", "ph": "Digite sua pergunta…", "send": "Enviar", "close": "Fechar", "open": "Perguntar ao Quilloo", "note": "Assistente automático, pode errar: confira os detalhes na página da obra. Não compartilhe dados pessoais.", "view": "Ver", "soldout": "Vendida", "was": "antes", "chips": ["Preciso de um tamanho específico", "Adoro arte faraônica", "Orçamento pequeno", "Um presente", "Moldes de quilling grátis"], "read": "Ler", "pdf": "PDF grátis", "err.RATE": "Você enviou muitas mensagens. Tente mais tarde.", "err.DAILY_CAP": "O assistente atingiu o limite diário. Tente amanhã ou veja as obras.", "err.BOT_DISABLED": "O assistente não está disponível agora.", "err.CATALOG_UNAVAILABLE": "Carregando as obras. Tente de novo em instantes.", "err.AI_QUOTA": "O assistente está ocupado. Tente em um minuto.", "err.AI_TIMEOUT": "A resposta demorou demais. Tente de novo.", "err.AI_CONFIG": "O assistente não está disponível agora. Tente mais tarde.", "err.AI_ERROR": "O serviço de IA não está disponível agora. Tente em breve.", "err.AI_BLOCKED": "Não consegui responder a isso. Tente com outras palavras.", "err.GENERIC": "Algo deu errado. Tente de novo."},
    "ru": {"title": "Quilloo", "ai": "ИИ", "hello": "Здравствуйте! Я Quilloo, ИИ-ассистент на сайте {a}. Назовите размер стены, любимые цвета или бюджет, и я подберу подходящие работы. Также можно спросить меня о квиллинге, бесплатных схемах или курсах.", "ph": "Ваш вопрос…", "send": "Отправить", "close": "Закрыть", "open": "Спросить Quilloo", "note": "Автоматический ассистент может ошибаться, проверяйте детали на странице работы. Не делитесь личными данными.", "view": "Смотреть", "soldout": "Продано", "was": "было", "chips": ["Нужен определённый размер", "Люблю египетское искусство", "Небольшой бюджет", "Подарок", "Бесплатные схемы квиллинга"], "read": "Читать", "pdf": "PDF бесплатно", "err.RATE": "Слишком много сообщений. Попробуйте позже.", "err.DAILY_CAP": "Дневной лимит исчерпан. Попробуйте завтра или посмотрите работы сами.", "err.BOT_DISABLED": "Ассистент сейчас недоступен.", "err.CATALOG_UNAVAILABLE": "Загружаю список работ. Попробуйте через мгновение.", "err.AI_QUOTA": "Ассистент занят. Попробуйте через минуту.", "err.AI_TIMEOUT": "Ответ занял слишком много времени. Попробуйте ещё раз.", "err.AI_CONFIG": "Ассистент сейчас недоступен. Попробуйте позже.", "err.AI_ERROR": "Сервис ИИ сейчас недоступен. Попробуйте чуть позже.", "err.AI_BLOCKED": "Не удалось ответить. Попробуйте переформулировать.", "err.GENERIC": "Что-то пошло не так. Попробуйте ещё раз."},
    "tr": {"title": "Quilloo", "ai": "YZ", "hello": "Merhaba! Ben Quilloo, {a} sitesinin yapay zekâ asistanıyım. Duvarınızın ölçüsünü, sevdiğiniz renkleri ya da bütçenizi söyleyin, size en uygun eserleri önereyim. Quilling, ücretsiz desenler veya kurslar hakkında da her şeyi sorabilirsiniz.", "ph": "Sorunuzu yazın…", "send": "Gönder", "close": "Kapat", "open": "Quilloo'ya sor", "note": "Otomatik asistan hata yapabilir, ayrıntıları eser sayfasından kontrol edin. Kişisel bilgi paylaşmayın.", "view": "Gör", "soldout": "Satıldı", "was": "yerine", "chips": ["Belirli bir ölçü arıyorum", "Firavun sanatını seviyorum", "Bütçem kısıtlı", "Bir hediye", "Ücretsiz quilling desenleri"], "read": "Oku", "pdf": "Ücretsiz PDF", "err.RATE": "Çok fazla mesaj gönderdiniz. Daha sonra tekrar deneyin.", "err.DAILY_CAP": "Asistan günlük sınırına ulaştı. Yarın deneyin ya da eserlere göz atın.", "err.BOT_DISABLED": "Asistan şu anda kullanılamıyor.", "err.CATALOG_UNAVAILABLE": "Eserler yükleniyor. Birazdan tekrar deneyin.", "err.AI_QUOTA": "Asistan şu anda meşgul. Bir dakika sonra deneyin.", "err.AI_TIMEOUT": "Yanıt çok uzun sürdü. Tekrar deneyin.", "err.AI_CONFIG": "Asistan şu anda kullanılamıyor. Daha sonra deneyin.", "err.AI_ERROR": "Yapay zekâ hizmetine şu anda ulaşılamıyor. Birazdan deneyin.", "err.AI_BLOCKED": "Buna yanıt veremedim. Farklı şekilde sormayı deneyin.", "err.GENERIC": "Bir hata oluştu. Tekrar deneyin."},
    "zh-cn": {"title": "Quilloo", "ai": "AI", "hello": "你好！我是 Quilloo，{a} 网站上的 AI 助手。告诉我你的墙面尺寸、喜欢的颜色或预算，我会推荐最合适的作品。你也可以问我任何关于衍纸、免费图纸或课程的问题。", "ph": "请输入你的问题…", "send": "发送", "close": "关闭", "open": "询问 Quilloo", "note": "自动助手可能出错，请在作品页面核对详情。请勿分享个人信息。", "view": "查看", "soldout": "已售出", "was": "原价", "chips": ["我需要特定尺寸", "我喜欢古埃及艺术", "预算有限", "送礼", "免费衍纸图纸"], "read": "阅读", "pdf": "免费 PDF", "err.RATE": "你发送的消息太多，请稍后再试。", "err.DAILY_CAP": "助手已达到今日上限，请明天再试或自行浏览作品。", "err.BOT_DISABLED": "助手暂时不可用。", "err.CATALOG_UNAVAILABLE": "正在加载作品，请稍后再试。", "err.AI_QUOTA": "助手正忙，请一分钟后再试。", "err.AI_TIMEOUT": "响应时间过长，请重试。", "err.AI_CONFIG": "助手暂时不可用，请稍后再试。", "err.AI_ERROR": "AI 服务暂时不可用，请稍后再试。", "err.AI_BLOCKED": "我无法回答这个问题，请换种说法。", "err.GENERIC": "出错了，请重试。"},
    "ja": {"title": "Quilloo", "ai": "AI", "hello": "こんにちは！{a} のサイトの AI アシスタント、Quilloo です。壁のサイズ、お好きな色、ご予算を教えていただければ、ぴったりの作品をご提案します。ペーパークイリング、無料図案、講座についても何でも聞いてください。", "ph": "ご質問を入力…", "send": "送信", "close": "閉じる", "open": "Quilloo に聞く", "note": "自動アシスタントのため誤ることがあります。詳細は作品ページでご確認ください。個人情報は入力しないでください。", "view": "見る", "soldout": "売約済み", "was": "通常", "chips": ["決まったサイズを探しています", "古代エジプトのアートが好き", "予算が少なめ", "プレゼント用", "無料のクイリング図案"], "read": "読む", "pdf": "無料PDF", "err.RATE": "メッセージが多すぎます。しばらくしてからお試しください。", "err.DAILY_CAP": "本日の上限に達しました。明日お試しいただくか、作品をご覧ください。", "err.BOT_DISABLED": "アシスタントは現在ご利用いただけません。", "err.CATALOG_UNAVAILABLE": "作品を読み込み中です。少し後にお試しください。", "err.AI_QUOTA": "アシスタントが混み合っています。1分後にお試しください。", "err.AI_TIMEOUT": "時間がかかりすぎました。もう一度お試しください。", "err.AI_CONFIG": "アシスタントは現在ご利用いただけません。後ほどお試しください。", "err.AI_ERROR": "AIサービスが現在利用できません。少し後にお試しください。", "err.AI_BLOCKED": "うまく答えられませんでした。言い方を変えてお試しください。", "err.GENERIC": "エラーが発生しました。もう一度お試しください。"},
    "ko": {"title": "Quilloo", "ai": "AI", "hello": "안녕하세요! {a} 웹사이트의 AI 어시스턴트 Quilloo입니다. 벽 크기, 좋아하는 색이나 예산을 알려주시면 가장 잘 맞는 작품을 추천해 드릴게요. 페이퍼 퀼링, 무료 도안, 강좌에 대해서도 무엇이든 물어보세요.", "ph": "질문을 입력하세요…", "send": "보내기", "close": "닫기", "open": "Quilloo에게 묻기", "note": "자동 어시스턴트라 틀릴 수 있으니 작품 페이지에서 세부 정보를 확인하세요. 개인 정보는 공유하지 마세요.", "view": "보기", "soldout": "판매 완료", "was": "정가", "chips": ["특정 크기가 필요해요", "이집트 미술을 좋아해요", "예산이 적어요", "선물용", "무료 퀼링 도안"], "read": "읽기", "pdf": "무료 PDF", "err.RATE": "메시지를 너무 많이 보냈어요. 나중에 다시 시도하세요.", "err.DAILY_CAP": "오늘의 한도에 도달했어요. 내일 다시 시도하거나 작품을 둘러보세요.", "err.BOT_DISABLED": "지금은 어시스턴트를 사용할 수 없어요.", "err.CATALOG_UNAVAILABLE": "작품 목록을 불러오는 중이에요. 잠시 후 다시 시도하세요.", "err.AI_QUOTA": "어시스턴트가 바빠요. 1분 후에 다시 시도하세요.", "err.AI_TIMEOUT": "응답이 너무 오래 걸렸어요. 다시 시도하세요.", "err.AI_CONFIG": "지금은 어시스턴트를 사용할 수 없어요. 나중에 시도하세요.", "err.AI_ERROR": "지금은 AI 서비스를 사용할 수 없어요. 곧 다시 시도하세요.", "err.AI_BLOCKED": "답변하지 못했어요. 다르게 물어봐 주세요.", "err.GENERIC": "문제가 생겼어요. 다시 시도하세요."},
    "nl": {"title": "Quilloo", "ai": "AI", "hello": "Hallo! Ik ben Quilloo, de AI-assistent op de website van {a}. Vertel me de maat van je muur, je favoriete kleuren of je budget, en ik stel de best passende kunstwerken voor. Je kunt me ook alles vragen over quilling, gratis patronen of de cursussen.", "ph": "Typ je vraag…", "send": "Verstuur", "close": "Sluiten", "open": "Vraag het Quilloo", "note": "Automatische assistent, kan fouten maken: controleer details op de pagina van het werk. Deel geen persoonlijke gegevens.", "view": "Bekijk", "soldout": "Verkocht", "was": "was", "chips": ["Ik zoek een bepaalde maat", "Ik hou van Egyptische kunst", "Klein budget", "Een cadeau", "Gratis quillingpatronen"], "read": "Lees", "pdf": "Gratis pdf", "err.RATE": "Je hebt veel berichten gestuurd. Probeer het later opnieuw.", "err.DAILY_CAP": "De dagelijkse limiet is bereikt. Probeer het morgen of bekijk de werken zelf.", "err.BOT_DISABLED": "De assistent is nu niet beschikbaar.", "err.CATALOG_UNAVAILABLE": "De werken worden geladen. Probeer het zo opnieuw.", "err.AI_QUOTA": "De assistent is druk. Probeer het over een minuut.", "err.AI_TIMEOUT": "Dat duurde te lang. Probeer het opnieuw.", "err.AI_CONFIG": "De assistent is nu niet beschikbaar. Probeer het later.", "err.AI_ERROR": "De AI-dienst is nu niet beschikbaar. Probeer het zo opnieuw.", "err.AI_BLOCKED": "Daar kon ik geen antwoord op geven. Probeer het anders te vragen.", "err.GENERIC": "Er ging iets mis. Probeer het opnieuw."},
    "hi": {"title": "Quilloo", "ai": "AI", "hello": "नमस्ते! मैं Quilloo हूँ, {a} की वेबसाइट का AI असिस्टेंट। अपनी दीवार का साइज़, पसंदीदा रंग या बजट बताइए, मैं आपके लिए सबसे सही कलाकृतियाँ सुझाऊँगा। आप मुझसे क्विलिंग, मुफ़्त पैटर्न या कोर्स के बारे में कुछ भी पूछ सकते हैं।", "ph": "अपना सवाल लिखें…", "send": "भेजें", "close": "बंद करें", "open": "Quilloo से पूछें", "note": "स्वचालित असिस्टेंट गलती कर सकता है, इसलिए कलाकृति के पेज पर विवरण जाँच लें। निजी जानकारी साझा न करें।", "view": "देखें", "soldout": "बिक गई", "was": "पहले", "chips": ["मुझे खास साइज़ चाहिए", "मुझे मिस्र की कला पसंद है", "बजट कम है", "तोहफ़े के लिए", "मुफ़्त क्विलिंग पैटर्न"], "read": "पढ़ें", "pdf": "मुफ़्त PDF", "err.RATE": "आपने बहुत संदेश भेजे हैं। बाद में फिर कोशिश करें।", "err.DAILY_CAP": "असिस्टेंट की आज की सीमा पूरी हो गई। कल कोशिश करें या कलाकृतियाँ खुद देखें।", "err.BOT_DISABLED": "असिस्टेंट अभी उपलब्ध नहीं है।", "err.CATALOG_UNAVAILABLE": "कलाकृतियाँ लोड हो रही हैं। थोड़ी देर में फिर कोशिश करें।", "err.AI_QUOTA": "असिस्टेंट अभी व्यस्त है। एक मिनट बाद कोशिश करें।", "err.AI_TIMEOUT": "जवाब में बहुत समय लगा। फिर कोशिश करें।", "err.AI_CONFIG": "असिस्टेंट अभी उपलब्ध नहीं है। बाद में कोशिश करें।", "err.AI_ERROR": "AI सेवा अभी उपलब्ध नहीं है। थोड़ी देर में कोशिश करें।", "err.AI_BLOCKED": "मैं इसका जवाब नहीं दे पाया। अलग तरह से पूछें।", "err.GENERIC": "कुछ गड़बड़ हुई। फिर कोशिश करें।"},
    "fa": {"title": "Quilloo", "ai": "هوش مصنوعی", "hello": "سلام! من Quilloo هستم، دستیار هوش مصنوعی سایت {a}. اندازه دیوار، رنگ‌های مورد علاقه یا بودجه‌تان را بگویید تا مناسب‌ترین آثار را پیشنهاد کنم. هر سؤالی درباره ملیله‌کاری کاغذی (کوئیلینگ)، الگوهای رایگان یا دوره‌ها هم دارید بپرسید.", "ph": "سؤال خود را بنویسید…", "send": "ارسال", "close": "بستن", "open": "از Quilloo بپرسید", "note": "دستیار خودکار ممکن است اشتباه کند؛ جزئیات را در صفحه اثر بررسی کنید. اطلاعات شخصی وارد نکنید.", "view": "مشاهده", "soldout": "فروخته شد", "was": "قبلاً", "chips": ["اندازه مشخصی می‌خواهم", "عاشق هنر مصر باستانم", "بودجه‌ام کم است", "برای هدیه", "الگوهای رایگان کوئیلینگ"], "read": "بخوانید", "pdf": "PDF رایگان", "err.RATE": "پیام‌های زیادی فرستادید. بعداً دوباره امتحان کنید.", "err.DAILY_CAP": "دستیار به سقف روزانه رسید. فردا امتحان کنید یا آثار را خودتان ببینید.", "err.BOT_DISABLED": "دستیار در حال حاضر در دسترس نیست.", "err.CATALOG_UNAVAILABLE": "در حال بارگذاری آثار. کمی بعد امتحان کنید.", "err.AI_QUOTA": "دستیار مشغول است. یک دقیقه بعد امتحان کنید.", "err.AI_TIMEOUT": "پاسخ خیلی طول کشید. دوباره امتحان کنید.", "err.AI_CONFIG": "دستیار در حال حاضر در دسترس نیست. بعداً امتحان کنید.", "err.AI_ERROR": "سرویس هوش مصنوعی فعلاً در دسترس نیست. کمی بعد امتحان کنید.", "err.AI_BLOCKED": "نتوانستم پاسخ بدهم. سؤال را جور دیگری بپرسید.", "err.GENERIC": "مشکلی پیش آمد. دوباره امتحان کنید."}, "id": {"title":"Quilloo","ai":"AI","hello":"Halo! Saya Quilloo, asisten AI di situs web {a}. Beri tahu saya ukuran dinding, warna favorit, atau anggaran Anda, dan saya akan menyarankan karya seni yang paling cocok. Anda juga bisa bertanya apa saja tentang quilling, pola gratis, atau kursus.","ph":"Tulis pertanyaan Anda…","send":"Kirim","close":"Tutup","open":"Tanya Quilloo","note":"Asisten otomatis ini bisa keliru, jadi periksa detailnya di halaman produk. Mohon jangan membagikan data pribadi.","view":"Lihat","soldout":"Terjual","was":"sebelumnya","chips":["Saya butuh ukuran tertentu","Saya suka seni Firaun","Anggaran saya terbatas","Hadiah untuk seseorang","Pola quilling gratis"],"read":"Baca","pdf":"PDF gratis","err.RATE":"Anda sudah mengirim banyak pesan. Silakan coba lagi nanti.","err.DAILY_CAP":"Asisten telah mencapai batas hariannya. Coba lagi besok atau jelajahi karya seni sendiri.","err.BOT_DISABLED":"Asisten sedang tidak tersedia.","err.CATALOG_UNAVAILABLE":"Daftar karya seni sedang dimuat. Silakan coba lagi sebentar lagi.","err.AI_QUOTA":"Asisten sedang sibuk. Coba lagi dalam satu menit.","err.AI_TIMEOUT":"Terlalu lama. Silakan coba lagi.","err.AI_CONFIG":"Asisten sedang tidak tersedia karena pengaturan layanan. Silakan coba nanti.","err.AI_ERROR":"Layanan AI sedang tidak tersedia. Silakan coba lagi sebentar lagi.","err.AI_BLOCKED":"Saya belum bisa menjawab itu. Coba ubah kata-katanya.","err.GENERIC":"Terjadi kesalahan. Silakan coba lagi."}, "pl": {"title": "Quilloo", "ai": "AI", "hello": "Cześć! Jestem Quilloo, asystent AI na stronie artysty {a}. Podaj wymiary swojej ściany, ulubione kolory lub budżet, a zaproponuję najlepiej dopasowane dzieła. Możesz też zapytać mnie o wszystko na temat quillingu, darmowych wzorów czy kursów.", "ph": "Wpisz swoje pytanie…", "send": "Wyślij", "close": "Zamknij", "open": "Zapytaj Quilloo", "note": "Automatyczny asystent może się mylić, więc sprawdź szczegóły na stronie produktu. Nie podawaj danych osobowych.", "view": "Zobacz", "soldout": "Sprzedane", "was": "wcześniej", "chips": ["Szukam konkretnego rozmiaru", "Kocham sztukę faraonów", "Mam niewielki budżet", "Prezent dla kogoś", "Darmowe wzory do quillingu"], "read": "Czytaj", "pdf": "Darmowy PDF", "err.RATE": "Wysłano już dużo wiadomości. Spróbuj ponownie później.", "err.DAILY_CAP": "Asystent osiągnął dzienny limit. Spróbuj jutro lub przejrzyj dzieła samodzielnie.", "err.BOT_DISABLED": "Asystent jest teraz niedostępny.", "err.CATALOG_UNAVAILABLE": "Wczytuję listę dzieł. Spróbuj ponownie za chwilę.", "err.AI_QUOTA": "Asystent jest teraz zajęty. Spróbuj za minutę.", "err.AI_TIMEOUT": "To trwało zbyt długo. Spróbuj ponownie.", "err.AI_CONFIG": "Asystent jest teraz niedostępny z powodu ustawień usługi. Spróbuj później.", "err.AI_ERROR": "Usługa AI jest teraz niedostępna. Spróbuj ponownie za chwilę.", "err.AI_BLOCKED": "Nie udało mi się na to odpowiedzieć. Spróbuj zapytać inaczej.", "err.GENERIC": "Coś poszło nie tak. Spróbuj ponownie."}, "vi": {"title":"Quilloo","ai":"AI","hello":"Xin chào! Mình là Quilloo, trợ lý AI trên trang web của {a}. Hãy cho mình biết kích thước bức tường, màu sắc bạn yêu thích hoặc ngân sách của bạn, mình sẽ gợi ý những tác phẩm phù hợp nhất. Bạn cũng có thể hỏi mình bất cứ điều gì về nghệ thuật cuộn giấy (quilling), mẫu miễn phí hay các khóa học.","ph":"Nhập câu hỏi của bạn…","send":"Gửi","close":"Đóng","open":"Hỏi Quilloo","note":"Trợ lý tự động có thể mắc lỗi, vì vậy hãy kiểm tra thông tin chi tiết trên trang sản phẩm. Vui lòng không chia sẻ dữ liệu cá nhân.","view":"Xem","soldout":"Đã bán","was":"giá cũ","chips":["Tôi cần một kích thước cụ thể","Tôi yêu nghệ thuật Pharaoh","Ngân sách của tôi có hạn","Quà tặng cho ai đó","Mẫu quilling miễn phí"],"read":"Đọc","pdf":"PDF miễn phí","err.RATE":"Bạn đã gửi khá nhiều tin nhắn. Vui lòng thử lại sau.","err.DAILY_CAP":"Trợ lý đã đạt giới hạn trong ngày. Hãy thử lại vào ngày mai hoặc tự xem các tác phẩm.","err.BOT_DISABLED":"Trợ lý hiện không khả dụng.","err.CATALOG_UNAVAILABLE":"Đang tải danh sách tác phẩm. Vui lòng thử lại sau giây lát.","err.AI_QUOTA":"Trợ lý đang bận. Hãy thử lại sau một phút.","err.AI_TIMEOUT":"Phản hồi mất quá nhiều thời gian. Vui lòng thử lại.","err.AI_CONFIG":"Trợ lý hiện không khả dụng do cài đặt dịch vụ. Vui lòng thử lại sau.","err.AI_ERROR":"Dịch vụ AI hiện không khả dụng. Vui lòng thử lại sau ít phút.","err.AI_BLOCKED":"Mình chưa thể trả lời câu này. Hãy thử hỏi theo cách khác.","err.GENERIC":"Đã xảy ra lỗi. Vui lòng thử lại."}
  };

  // Photo feedback and pattern requests
  var T2 = {"ar": {"photo": "أضف صورة", "photoAsk": "إيه رأيك في شغلي ده؟ وإيه اللي ممكن أحسّنه؟", "reqTitle": "اطلب الباترون ده", "reqSubject": "الباترون اللي عايزه", "reqEmail": "إيميلك (اختياري، عشان نبلغك لما ينزل)", "reqSend": "ابعت الطلب", "reqDone": "طلبك وصل لياسر صفي. لو اتعمل الباترون هينزل مجانًا على الموقع.", "err.IMAGE_LIMIT": "وصلت لحد الصور النهارده (3 صور). جرّب بكرة.", "err.IMAGE_BAD": "ما قدرتش أقرا الصورة دي. جرّب صورة JPG أو PNG تانية.", "err.BAD_EMAIL": "الإيميل مش مكتوب صح."}, "en": {"photo": "Add a photo", "photoAsk": "What do you think of my work? What could I improve?", "reqTitle": "Request this pattern", "reqSubject": "The pattern you want", "reqEmail": "Your email (optional, to hear when it’s out)", "reqSend": "Send request", "reqDone": "Your request reached Yasser Safy. If the pattern is made, it will be published free on the site.", "err.IMAGE_LIMIT": "You’ve reached today’s photo limit (3 photos). Try again tomorrow.", "err.IMAGE_BAD": "I couldn’t read that photo. Try another JPG or PNG.", "err.BAD_EMAIL": "That email doesn’t look right."}, "fr": {"photo": "Ajouter une photo", "photoAsk": "Que pensez-vous de mon travail ? Que puis-je améliorer ?", "reqTitle": "Demander ce modèle", "reqSubject": "Le modèle souhaité", "reqEmail": "Votre e-mail (facultatif, pour être prévenu)", "reqSend": "Envoyer la demande", "reqDone": "Votre demande est arrivée à Yasser Safy. Si le modèle est réalisé, il sera publié gratuitement sur le site.", "err.IMAGE_LIMIT": "Limite de photos du jour atteinte (3). Réessayez demain.", "err.IMAGE_BAD": "Impossible de lire cette photo. Essayez un autre JPG ou PNG.", "err.BAD_EMAIL": "Cet e-mail ne semble pas valide."}, "de": {"photo": "Foto hinzufügen", "photoAsk": "Was halten Sie von meiner Arbeit? Was kann ich verbessern?", "reqTitle": "Diese Vorlage anfragen", "reqSubject": "Gewünschte Vorlage", "reqEmail": "Ihre E-Mail (optional, für eine Nachricht bei Erscheinen)", "reqSend": "Anfrage senden", "reqDone": "Ihre Anfrage ist bei Yasser Safy angekommen. Wird die Vorlage erstellt, erscheint sie kostenlos auf der Website.", "err.IMAGE_LIMIT": "Das Fotolimit für heute ist erreicht (3). Bitte morgen erneut versuchen.", "err.IMAGE_BAD": "Das Foto konnte nicht gelesen werden. Bitte ein anderes JPG oder PNG versuchen.", "err.BAD_EMAIL": "Diese E-Mail-Adresse sieht nicht richtig aus."}, "es": {"photo": "Añadir una foto", "photoAsk": "¿Qué opinas de mi trabajo? ¿Qué puedo mejorar?", "reqTitle": "Pedir este patrón", "reqSubject": "El patrón que quieres", "reqEmail": "Tu correo (opcional, para avisarte)", "reqSend": "Enviar petición", "reqDone": "Tu petición llegó a Yasser Safy. Si se hace el patrón, se publicará gratis en la web.", "err.IMAGE_LIMIT": "Llegaste al límite de fotos de hoy (3). Inténtalo mañana.", "err.IMAGE_BAD": "No pude leer esa foto. Prueba con otro JPG o PNG.", "err.BAD_EMAIL": "Ese correo no parece correcto."}, "it": {"photo": "Aggiungi una foto", "photoAsk": "Cosa ne pensi del mio lavoro? Cosa posso migliorare?", "reqTitle": "Richiedi questo schema", "reqSubject": "Lo schema che vuoi", "reqEmail": "La tua e-mail (facoltativa, per avvisarti)", "reqSend": "Invia richiesta", "reqDone": "La tua richiesta è arrivata a Yasser Safy. Se lo schema verrà realizzato, sarà pubblicato gratis sul sito.", "err.IMAGE_LIMIT": "Hai raggiunto il limite di foto di oggi (3). Riprova domani.", "err.IMAGE_BAD": "Non riesco a leggere questa foto. Prova un altro JPG o PNG.", "err.BAD_EMAIL": "Questa e-mail non sembra corretta."}, "pt-br": {"photo": "Adicionar foto", "photoAsk": "O que você acha do meu trabalho? O que posso melhorar?", "reqTitle": "Pedir este molde", "reqSubject": "O molde que você quer", "reqEmail": "Seu e-mail (opcional, para avisarmos)", "reqSend": "Enviar pedido", "reqDone": "Seu pedido chegou ao Yasser Safy. Se o molde for feito, será publicado grátis no site.", "err.IMAGE_LIMIT": "Você atingiu o limite de fotos de hoje (3). Tente amanhã.", "err.IMAGE_BAD": "Não consegui ler essa foto. Tente outro JPG ou PNG.", "err.BAD_EMAIL": "Esse e-mail não parece correto."}, "ru": {"photo": "Добавить фото", "photoAsk": "Что скажете о моей работе? Что можно улучшить?", "reqTitle": "Запросить эту схему", "reqSubject": "Какая схема нужна", "reqEmail": "Ваш e-mail (необязательно, чтобы сообщить о выходе)", "reqSend": "Отправить запрос", "reqDone": "Ваш запрос получил Yasser Safy. Если схема будет сделана, её бесплатно опубликуют на сайте.", "err.IMAGE_LIMIT": "Дневной лимит фото исчерпан (3). Попробуйте завтра.", "err.IMAGE_BAD": "Не удалось прочитать фото. Попробуйте другой JPG или PNG.", "err.BAD_EMAIL": "Похоже, e-mail указан неверно."}, "tr": {"photo": "Fotoğraf ekle", "photoAsk": "Çalışmam hakkında ne düşünüyorsun? Neyi geliştirebilirim?", "reqTitle": "Bu deseni iste", "reqSubject": "İstediğiniz desen", "reqEmail": "E-postanız (isteğe bağlı, yayınlanınca haber verelim)", "reqSend": "İsteği gönder", "reqDone": "İsteğiniz Yasser Safy’ye ulaştı. Desen hazırlanırsa sitede ücretsiz yayınlanacak.", "err.IMAGE_LIMIT": "Bugünkü fotoğraf sınırına ulaştınız (3). Yarın tekrar deneyin.", "err.IMAGE_BAD": "Bu fotoğraf okunamadı. Başka bir JPG veya PNG deneyin.", "err.BAD_EMAIL": "Bu e-posta doğru görünmüyor."}, "zh-cn": {"photo": "添加照片", "photoAsk": "你觉得我的作品怎么样？哪里可以改进？", "reqTitle": "申请这个图纸", "reqSubject": "你想要的图纸", "reqEmail": "你的邮箱（选填，发布时通知你）", "reqSend": "发送申请", "reqDone": "你的申请已送达 Yasser Safy。如果制作了这个图纸，会免费发布在网站上。", "err.IMAGE_LIMIT": "今天的照片数量已达上限（3 张），请明天再试。", "err.IMAGE_BAD": "无法读取这张照片，请换一张 JPG 或 PNG。", "err.BAD_EMAIL": "邮箱格式似乎不正确。"}, "ja": {"photo": "写真を追加", "photoAsk": "私の作品はどうですか？改善できる点は？", "reqTitle": "この図案をリクエスト", "reqSubject": "ほしい図案", "reqEmail": "メールアドレス（任意・公開時にお知らせ）", "reqSend": "リクエストを送る", "reqDone": "リクエストは Yasser Safy に届きました。図案が作られた場合、サイトで無料公開されます。", "err.IMAGE_LIMIT": "本日の写真の上限（3枚）に達しました。明日お試しください。", "err.IMAGE_BAD": "写真を読み込めませんでした。別の JPG か PNG をお試しください。", "err.BAD_EMAIL": "メールアドレスが正しくないようです。"}, "ko": {"photo": "사진 추가", "photoAsk": "제 작품 어떤가요? 무엇을 개선하면 좋을까요?", "reqTitle": "이 도안 요청하기", "reqSubject": "원하는 도안", "reqEmail": "이메일 (선택, 공개되면 알려드려요)", "reqSend": "요청 보내기", "reqDone": "요청이 Yasser Safy에게 전달됐어요. 도안이 만들어지면 사이트에 무료로 공개돼요.", "err.IMAGE_LIMIT": "오늘의 사진 한도(3장)에 도달했어요. 내일 다시 시도하세요.", "err.IMAGE_BAD": "사진을 읽을 수 없어요. 다른 JPG나 PNG를 시도하세요.", "err.BAD_EMAIL": "이메일 형식이 올바르지 않아요."}, "nl": {"photo": "Foto toevoegen", "photoAsk": "Wat vind je van mijn werk? Wat kan ik verbeteren?", "reqTitle": "Dit patroon aanvragen", "reqSubject": "Het patroon dat je wilt", "reqEmail": "Je e-mail (optioneel, om je te laten weten wanneer het er is)", "reqSend": "Aanvraag versturen", "reqDone": "Je aanvraag is bij Yasser Safy aangekomen. Als het patroon gemaakt wordt, verschijnt het gratis op de site.", "err.IMAGE_LIMIT": "Je hebt de fotolimiet van vandaag bereikt (3). Probeer het morgen.", "err.IMAGE_BAD": "Die foto kon ik niet lezen. Probeer een andere JPG of PNG.", "err.BAD_EMAIL": "Dat e-mailadres lijkt niet te kloppen."}, "hi": {"photo": "फ़ोटो जोड़ें", "photoAsk": "मेरे काम के बारे में आपकी क्या राय है? मैं क्या सुधार सकता हूँ?", "reqTitle": "यह पैटर्न माँगें", "reqSubject": "आपको कौन-सा पैटर्न चाहिए", "reqEmail": "आपका ईमेल (वैकल्पिक, प्रकाशित होने पर सूचना के लिए)", "reqSend": "अनुरोध भेजें", "reqDone": "आपका अनुरोध Yasser Safy तक पहुँच गया। अगर पैटर्न बना, तो साइट पर मुफ़्त प्रकाशित होगा।", "err.IMAGE_LIMIT": "आज की फ़ोटो सीमा (3) पूरी हो गई। कल फिर कोशिश करें।", "err.IMAGE_BAD": "यह फ़ोटो पढ़ी नहीं जा सकी। कोई दूसरी JPG या PNG आज़माएँ।", "err.BAD_EMAIL": "यह ईमेल सही नहीं लग रहा।"}, "fa": {"photo": "افزودن عکس", "photoAsk": "نظرت درباره کارم چیست؟ چه چیزی را می‌توانم بهتر کنم؟", "reqTitle": "درخواست این الگو", "reqSubject": "الگوی مورد نظر", "reqEmail": "ایمیل شما (اختیاری، برای اطلاع از انتشار)", "reqSend": "ارسال درخواست", "reqDone": "درخواست شما به Yasser Safy رسید. اگر الگو ساخته شود، رایگان در سایت منتشر می‌شود.", "err.IMAGE_LIMIT": "به سقف عکس امروز رسیدید (۳ عکس). فردا دوباره امتحان کنید.", "err.IMAGE_BAD": "این عکس خوانده نشد. یک JPG یا PNG دیگر امتحان کنید.", "err.BAD_EMAIL": "این ایمیل درست به نظر نمی‌رسد."}, "id": {"photo":"Tambahkan foto","photoAsk":"Bagaimana pendapat Anda tentang karya saya? Apa yang bisa saya perbaiki?","reqTitle":"Minta pola ini","reqSubject":"Pola yang Anda inginkan","reqEmail":"Email Anda (opsional, agar diberi tahu saat terbit)","reqSend":"Kirim permintaan","reqDone":"Permintaan Anda sudah diterima Yasser Safy. Jika polanya dibuat, pola itu akan diterbitkan gratis di situs.","err.IMAGE_LIMIT":"Anda sudah mencapai batas foto hari ini (3 foto). Coba lagi besok.","err.IMAGE_BAD":"Saya tidak bisa membaca foto itu. Coba file JPG atau PNG lain.","err.BAD_EMAIL":"Email itu sepertinya tidak benar."}, "pl": {"photo": "Dodaj zdjęcie", "photoAsk": "Co myślisz o mojej pracy? Co mogę poprawić?", "reqTitle": "Poproś o ten wzór", "reqSubject": "Wzór, którego szukasz", "reqEmail": "Twój e-mail (opcjonalnie, damy znać, gdy wzór się pojawi)", "reqSend": "Wyślij prośbę", "reqDone": "Yasser Safy otrzymał Twoją prośbę. Jeśli wzór powstanie, zostanie bezpłatnie opublikowany na stronie.", "err.IMAGE_LIMIT": "Osiągnięto dzisiejszy limit zdjęć (3 zdjęcia). Spróbuj jutro.", "err.IMAGE_BAD": "Nie mogę odczytać tego zdjęcia. Spróbuj z innym plikiem JPG lub PNG.", "err.BAD_EMAIL": "Ten adres e-mail wygląda na nieprawidłowy."}, "vi": {"photo":"Thêm ảnh","photoAsk":"Bạn thấy tác phẩm của tôi thế nào? Tôi có thể cải thiện điều gì?","reqTitle":"Yêu cầu mẫu này","reqSubject":"Mẫu bạn muốn","reqEmail":"Email của bạn (không bắt buộc, để nhận thông báo khi mẫu ra mắt)","reqSend":"Gửi yêu cầu","reqDone":"Yêu cầu của bạn đã đến tay Yasser Safy. Nếu mẫu được thực hiện, nó sẽ được đăng miễn phí trên trang web.","err.IMAGE_LIMIT":"Bạn đã đạt giới hạn ảnh hôm nay (3 ảnh). Hãy thử lại vào ngày mai.","err.IMAGE_BAD":"Mình không đọc được ảnh này. Hãy thử một ảnh JPG hoặc PNG khác.","err.BAD_EMAIL":"Email này có vẻ chưa đúng."}};
  for (var lk in T2) { if (T[lk]) for (var sk in T2[lk]) T[lk][sk] = T2[lk][sk]; }
  // Page awareness, custom commissions, wall preview
  var T3 = {"ar": {"chipPage": "احكيلي عن اللوحة دي", "comTitle": "اطلب عمل خاص", "comIdea": "فكرتك", "comSize": "المقاس (اختياري)", "comBudget": "الميزانية (اختياري)", "comName": "اسمك (اختياري)", "comEmail": "إيميلك عشان ياسر يرد عليك", "comSend": "ابعت الطلب", "comDone": "طلبك وصل لياسر صفي، وهيرد عليك على الإيميل.", "wallBtn": "جرّبها على حيطتك", "wallPick": "اختار صورة لحيطتك", "wallHint": "اسحب اللوحة عشان تحركها، وغيّر حجمها من الشريط.", "wallWidth": "عرض الحيطة في الصورة بالسنتيمتر (اختياري، عشان المقاس يبقى حقيقي)", "wallSave": "احفظ الصورة", "wallPrivacy": "صورتك بتفضل على جهازك ومش بتتبعت لأي حد.", "wallClose": "رجوع", "err.EMAIL_NEEDED": "اكتب إيميل صحيح عشان ياسر يقدر يرد عليك."}, "en": {"chipPage": "Tell me about this piece", "comTitle": "Request a custom piece", "comIdea": "Your idea", "comSize": "Size (optional)", "comBudget": "Budget (optional)", "comName": "Your name (optional)", "comEmail": "Your email, so Yasser can reply", "comSend": "Send request", "comDone": "Your request reached Yasser Safy. He will reply by email.", "wallBtn": "See it on your wall", "wallPick": "Choose a photo of your wall", "wallHint": "Drag the artwork to move it and use the slider to resize it.", "wallWidth": "Wall width in the photo, in cm (optional, for true scale)", "wallSave": "Save image", "wallPrivacy": "Your photo stays on your device and is not sent anywhere.", "wallClose": "Back", "err.EMAIL_NEEDED": "Please enter a valid email so Yasser can reply."}, "fr": {"chipPage": "Parlez-moi de cette œuvre", "comTitle": "Demander une œuvre sur mesure", "comIdea": "Votre idée", "comSize": "Taille (facultatif)", "comBudget": "Budget (facultatif)", "comName": "Votre nom (facultatif)", "comEmail": "Votre e-mail, pour que Yasser vous réponde", "comSend": "Envoyer la demande", "comDone": "Votre demande est arrivée à Yasser Safy. Il vous répondra par e-mail.", "wallBtn": "Voir sur votre mur", "wallPick": "Choisir une photo de votre mur", "wallHint": "Faites glisser l’œuvre pour la déplacer et utilisez le curseur pour la taille.", "wallWidth": "Largeur du mur sur la photo, en cm (facultatif, pour l’échelle réelle)", "wallSave": "Enregistrer l’image", "wallPrivacy": "Votre photo reste sur votre appareil et n’est envoyée nulle part.", "wallClose": "Retour", "err.EMAIL_NEEDED": "Indiquez un e-mail valide pour que Yasser puisse répondre."}, "de": {"chipPage": "Erzähl mir von diesem Werk", "comTitle": "Auftragswerk anfragen", "comIdea": "Ihre Idee", "comSize": "Größe (optional)", "comBudget": "Budget (optional)", "comName": "Ihr Name (optional)", "comEmail": "Ihre E-Mail, damit Yasser antworten kann", "comSend": "Anfrage senden", "comDone": "Ihre Anfrage ist bei Yasser Safy angekommen. Er antwortet per E-Mail.", "wallBtn": "An Ihrer Wand ansehen", "wallPick": "Foto Ihrer Wand wählen", "wallHint": "Ziehen Sie das Werk, um es zu verschieben, und ändern Sie die Größe mit dem Regler.", "wallWidth": "Wandbreite auf dem Foto in cm (optional, für echte Größe)", "wallSave": "Bild speichern", "wallPrivacy": "Ihr Foto bleibt auf Ihrem Gerät und wird nicht gesendet.", "wallClose": "Zurück", "err.EMAIL_NEEDED": "Bitte eine gültige E-Mail angeben, damit Yasser antworten kann."}, "es": {"chipPage": "Háblame de esta obra", "comTitle": "Pedir una obra por encargo", "comIdea": "Tu idea", "comSize": "Tamaño (opcional)", "comBudget": "Presupuesto (opcional)", "comName": "Tu nombre (opcional)", "comEmail": "Tu correo, para que Yasser te responda", "comSend": "Enviar petición", "comDone": "Tu petición llegó a Yasser Safy. Te responderá por correo.", "wallBtn": "Verla en tu pared", "wallPick": "Elige una foto de tu pared", "wallHint": "Arrastra la obra para moverla y usa el control para cambiar el tamaño.", "wallWidth": "Ancho de la pared en la foto, en cm (opcional, para escala real)", "wallSave": "Guardar imagen", "wallPrivacy": "Tu foto se queda en tu dispositivo y no se envía.", "wallClose": "Volver", "err.EMAIL_NEEDED": "Escribe un correo válido para que Yasser pueda responder."}, "it": {"chipPage": "Parlami di quest’opera", "comTitle": "Richiedi un’opera su misura", "comIdea": "La tua idea", "comSize": "Misura (facoltativa)", "comBudget": "Budget (facoltativo)", "comName": "Il tuo nome (facoltativo)", "comEmail": "La tua e-mail, per la risposta di Yasser", "comSend": "Invia richiesta", "comDone": "La tua richiesta è arrivata a Yasser Safy. Ti risponderà via e-mail.", "wallBtn": "Vedila sulla tua parete", "wallPick": "Scegli una foto della parete", "wallHint": "Trascina l’opera per spostarla e usa il cursore per la misura.", "wallWidth": "Larghezza della parete nella foto, in cm (facoltativa, per la scala reale)", "wallSave": "Salva immagine", "wallPrivacy": "La foto resta sul tuo dispositivo e non viene inviata.", "wallClose": "Indietro", "err.EMAIL_NEEDED": "Inserisci un’e-mail valida perché Yasser possa rispondere."}, "pt-br": {"chipPage": "Fale sobre esta obra", "comTitle": "Pedir uma obra sob encomenda", "comIdea": "Sua ideia", "comSize": "Tamanho (opcional)", "comBudget": "Orçamento (opcional)", "comName": "Seu nome (opcional)", "comEmail": "Seu e-mail, para o Yasser responder", "comSend": "Enviar pedido", "comDone": "Seu pedido chegou ao Yasser Safy. Ele vai responder por e-mail.", "wallBtn": "Ver na sua parede", "wallPick": "Escolha uma foto da sua parede", "wallHint": "Arraste a obra para mover e use o controle para mudar o tamanho.", "wallWidth": "Largura da parede na foto, em cm (opcional, para escala real)", "wallSave": "Salvar imagem", "wallPrivacy": "Sua foto fica no seu aparelho e não é enviada.", "wallClose": "Voltar", "err.EMAIL_NEEDED": "Digite um e-mail válido para o Yasser responder."}, "ru": {"chipPage": "Расскажите об этой работе", "comTitle": "Заказать работу", "comIdea": "Ваша идея", "comSize": "Размер (необязательно)", "comBudget": "Бюджет (необязательно)", "comName": "Ваше имя (необязательно)", "comEmail": "Ваш e-mail для ответа Ясера", "comSend": "Отправить запрос", "comDone": "Ваш запрос получил Yasser Safy. Он ответит по e-mail.", "wallBtn": "Примерить на стене", "wallPick": "Выберите фото стены", "wallHint": "Перетащите работу, чтобы передвинуть, и меняйте размер ползунком.", "wallWidth": "Ширина стены на фото, см (необязательно, для точного масштаба)", "wallSave": "Сохранить изображение", "wallPrivacy": "Фото остаётся на вашем устройстве и никуда не отправляется.", "wallClose": "Назад", "err.EMAIL_NEEDED": "Укажите верный e-mail, чтобы Ясер мог ответить."}, "tr": {"chipPage": "Bu eseri anlat", "comTitle": "Özel eser iste", "comIdea": "Fikriniz", "comSize": "Ölçü (isteğe bağlı)", "comBudget": "Bütçe (isteğe bağlı)", "comName": "Adınız (isteğe bağlı)", "comEmail": "Yasser’in yanıtlaması için e-postanız", "comSend": "İsteği gönder", "comDone": "İsteğiniz Yasser Safy’ye ulaştı. Size e-postayla dönecek.", "wallBtn": "Duvarınızda görün", "wallPick": "Duvarınızın fotoğrafını seçin", "wallHint": "Taşımak için eseri sürükleyin, boyut için kaydırıcıyı kullanın.", "wallWidth": "Fotoğraftaki duvar genişliği, cm (isteğe bağlı, gerçek ölçü için)", "wallSave": "Resmi kaydet", "wallPrivacy": "Fotoğrafınız cihazınızda kalır, hiçbir yere gönderilmez.", "wallClose": "Geri", "err.EMAIL_NEEDED": "Yasser’in yanıtlayabilmesi için geçerli bir e-posta yazın."}, "zh-cn": {"chipPage": "介绍一下这件作品", "comTitle": "定制作品", "comIdea": "你的想法", "comSize": "尺寸（选填）", "comBudget": "预算（选填）", "comName": "你的名字（选填）", "comEmail": "你的邮箱，方便 Yasser 回复", "comSend": "发送申请", "comDone": "你的申请已送达 Yasser Safy，他会通过邮件回复你。", "wallBtn": "挂在你的墙上看看", "wallPick": "选择一张墙面照片", "wallHint": "拖动作品来移动，用滑块调整大小。", "wallWidth": "照片中墙面的宽度（厘米，选填，用于真实比例）", "wallSave": "保存图片", "wallPrivacy": "你的照片只留在你的设备上，不会上传。", "wallClose": "返回", "err.EMAIL_NEEDED": "请填写有效邮箱，方便 Yasser 回复。"}, "ja": {"chipPage": "この作品について教えて", "comTitle": "オーダー作品を依頼", "comIdea": "アイデア", "comSize": "サイズ（任意）", "comBudget": "ご予算（任意）", "comName": "お名前（任意）", "comEmail": "Yasser からの返信用メールアドレス", "comSend": "依頼を送る", "comDone": "ご依頼は Yasser Safy に届きました。メールでお返事します。", "wallBtn": "お部屋の壁で見る", "wallPick": "壁の写真を選ぶ", "wallHint": "作品をドラッグして移動し、スライダーで大きさを変えられます。", "wallWidth": "写真の壁の幅（cm・任意、実寸表示用）", "wallSave": "画像を保存", "wallPrivacy": "写真はお使いの端末内だけで使われ、送信されません。", "wallClose": "戻る", "err.EMAIL_NEEDED": "Yasser が返信できるよう、正しいメールアドレスを入力してください。"}, "ko": {"chipPage": "이 작품에 대해 알려줘", "comTitle": "맞춤 작품 요청", "comIdea": "아이디어", "comSize": "크기 (선택)", "comBudget": "예산 (선택)", "comName": "이름 (선택)", "comEmail": "Yasser가 답장할 이메일", "comSend": "요청 보내기", "comDone": "요청이 Yasser Safy에게 전달됐어요. 이메일로 답장할 거예요.", "wallBtn": "내 벽에 걸어 보기", "wallPick": "벽 사진 선택", "wallHint": "작품을 끌어서 옮기고 슬라이더로 크기를 바꾸세요.", "wallWidth": "사진 속 벽 너비(cm, 선택, 실제 크기용)", "wallSave": "이미지 저장", "wallPrivacy": "사진은 기기에만 남고 어디에도 전송되지 않아요.", "wallClose": "뒤로", "err.EMAIL_NEEDED": "Yasser가 답장할 수 있도록 올바른 이메일을 입력하세요."}, "nl": {"chipPage": "Vertel me over dit werk", "comTitle": "Werk op maat aanvragen", "comIdea": "Je idee", "comSize": "Maat (optioneel)", "comBudget": "Budget (optioneel)", "comName": "Je naam (optioneel)", "comEmail": "Je e-mail, zodat Yasser kan antwoorden", "comSend": "Aanvraag versturen", "comDone": "Je aanvraag is bij Yasser Safy aangekomen. Hij antwoordt per e-mail.", "wallBtn": "Bekijk op je muur", "wallPick": "Kies een foto van je muur", "wallHint": "Sleep het werk om het te verplaatsen en gebruik de schuif voor de grootte.", "wallWidth": "Breedte van de muur op de foto in cm (optioneel, voor echte maat)", "wallSave": "Afbeelding opslaan", "wallPrivacy": "Je foto blijft op je apparaat en wordt nergens heen gestuurd.", "wallClose": "Terug", "err.EMAIL_NEEDED": "Vul een geldig e-mailadres in zodat Yasser kan antwoorden."}, "hi": {"chipPage": "इस कलाकृति के बारे में बताइए", "comTitle": "खास कलाकृति बनवाएँ", "comIdea": "आपका आइडिया", "comSize": "साइज़ (वैकल्पिक)", "comBudget": "बजट (वैकल्पिक)", "comName": "आपका नाम (वैकल्पिक)", "comEmail": "आपका ईमेल, ताकि Yasser जवाब दे सकें", "comSend": "अनुरोध भेजें", "comDone": "आपका अनुरोध Yasser Safy तक पहुँच गया। वे ईमेल से जवाब देंगे।", "wallBtn": "अपनी दीवार पर देखें", "wallPick": "अपनी दीवार की फ़ोटो चुनें", "wallHint": "कलाकृति को खिसकाने के लिए खींचें और साइज़ के लिए स्लाइडर इस्तेमाल करें।", "wallWidth": "फ़ोटो में दीवार की चौड़ाई, सेमी (वैकल्पिक, असली साइज़ के लिए)", "wallSave": "इमेज सेव करें", "wallPrivacy": "आपकी फ़ोटो आपके डिवाइस पर ही रहती है, कहीं भेजी नहीं जाती।", "wallClose": "वापस", "err.EMAIL_NEEDED": "सही ईमेल लिखें ताकि Yasser जवाब दे सकें।"}, "fa": {"chipPage": "درباره این اثر بگو", "comTitle": "سفارش اثر اختصاصی", "comIdea": "ایده شما", "comSize": "اندازه (اختیاری)", "comBudget": "بودجه (اختیاری)", "comName": "نام شما (اختیاری)", "comEmail": "ایمیل شما برای پاسخ یاسر", "comSend": "ارسال درخواست", "comDone": "درخواست شما به Yasser Safy رسید. با ایمیل پاسخ می‌دهد.", "wallBtn": "روی دیوار خودتان ببینید", "wallPick": "عکسی از دیوارتان انتخاب کنید", "wallHint": "اثر را بکشید تا جابه‌جا شود و با نوار اندازه‌اش را تغییر دهید.", "wallWidth": "عرض دیوار در عکس به سانتی‌متر (اختیاری، برای اندازه واقعی)", "wallSave": "ذخیره تصویر", "wallPrivacy": "عکس شما فقط روی دستگاه خودتان می‌ماند و ارسال نمی‌شود.", "wallClose": "بازگشت", "err.EMAIL_NEEDED": "یک ایمیل درست بنویسید تا یاسر بتواند پاسخ دهد."}, "id": {"chipPage":"Ceritakan tentang karya ini","comTitle":"Minta karya pesanan khusus","comIdea":"Ide Anda","comSize":"Ukuran (opsional)","comBudget":"Anggaran (opsional)","comName":"Nama Anda (opsional)","comEmail":"Email Anda, agar Yasser bisa membalas","comSend":"Kirim permintaan","comDone":"Permintaan Anda sudah diterima Yasser Safy. Ia akan membalas lewat email.","wallBtn":"Lihat di dinding Anda","wallPick":"Pilih foto dinding Anda","wallHint":"Seret karya seni untuk memindahkannya dan gunakan penggeser untuk mengubah ukurannya.","wallWidth":"Lebar dinding di foto, dalam cm (opsional, untuk skala sebenarnya)","wallSave":"Simpan gambar","wallPrivacy":"Foto Anda tetap di perangkat Anda dan tidak dikirim ke mana pun.","wallClose":"Kembali","err.EMAIL_NEEDED":"Masukkan email yang valid agar Yasser bisa membalas."}, "pl": {"chipPage": "Opowiedz mi o tym dziele", "comTitle": "Zamów indywidualne dzieło", "comIdea": "Twój pomysł", "comSize": "Rozmiar (opcjonalnie)", "comBudget": "Budżet (opcjonalnie)", "comName": "Twoje imię (opcjonalnie)", "comEmail": "Twój e-mail, aby Yasser mógł odpowiedzieć", "comSend": "Wyślij prośbę", "comDone": "Yasser Safy otrzymał Twoją prośbę. Odpowie e-mailem.", "wallBtn": "Zobacz na swojej ścianie", "wallPick": "Wybierz zdjęcie swojej ściany", "wallHint": "Przeciągnij dzieło, aby je przesunąć, a suwakiem zmień jego rozmiar.", "wallWidth": "Szerokość ściany na zdjęciu w cm (opcjonalnie, dla prawdziwej skali)", "wallSave": "Zapisz obraz", "wallPrivacy": "Twoje zdjęcie zostaje na Twoim urządzeniu i nie jest nigdzie wysyłane.", "wallClose": "Wróć", "err.EMAIL_NEEDED": "Podaj prawidłowy adres e-mail, aby Yasser mógł odpowiedzieć."}, "vi": {"chipPage":"Kể cho tôi nghe về tác phẩm này","comTitle":"Đặt làm tác phẩm riêng","comIdea":"Ý tưởng của bạn","comSize":"Kích thước (không bắt buộc)","comBudget":"Ngân sách (không bắt buộc)","comName":"Tên của bạn (không bắt buộc)","comEmail":"Email của bạn, để Yasser có thể trả lời","comSend":"Gửi yêu cầu","comDone":"Yêu cầu của bạn đã đến tay Yasser Safy. Yasser sẽ trả lời bạn qua email.","wallBtn":"Xem trên tường nhà bạn","wallPick":"Chọn ảnh bức tường của bạn","wallHint":"Kéo tác phẩm để di chuyển và dùng thanh trượt để thay đổi kích thước.","wallWidth":"Chiều rộng bức tường trong ảnh, tính bằng cm (không bắt buộc, để đúng tỷ lệ thực)","wallSave":"Lưu ảnh","wallPrivacy":"Ảnh của bạn chỉ nằm trên thiết bị của bạn và không được gửi đi đâu cả.","wallClose":"Quay lại","err.EMAIL_NEEDED":"Vui lòng nhập email hợp lệ để Yasser có thể trả lời."}};
  for (var lk3 in T3) { if (T[lk3]) for (var sk3 in T3[lk3]) T[lk3][sk3] = T3[lk3][sk3]; }
  // WhatsApp hand-off, voice input, current offer
  var T4 = {"ar": {"wa": "كمّل مع ياسر على واتساب", "waMsg": "أهلًا ياسر، أنا جاي من موقعك.", "waAbout": "بخصوص: {t}", "mic": "اتكلم", "micOn": "بسمعك…", "micErr": "ما سمعتكش كويس. جرّب تاني أو اكتب سؤالك.", "promo": "خصم {p}% بكود {c}"}, "en": {"wa": "Continue with Yasser on WhatsApp", "waMsg": "Hi Yasser, I found you on your website.", "waAbout": "About: {t}", "mic": "Speak", "micOn": "Listening…", "micErr": "I couldn't hear you. Try again or type your question.", "promo": "{p}% off with code {c}"}, "fr": {"wa": "Continuer avec Yasser sur WhatsApp", "waMsg": "Bonjour Yasser, je vous écris depuis votre site.", "waAbout": "Au sujet de : {t}", "mic": "Parler", "micOn": "J’écoute…", "micErr": "Je ne vous ai pas entendu. Réessayez ou écrivez votre question.", "promo": "-{p}% avec le code {c}"}, "de": {"wa": "Mit Yasser auf WhatsApp weiterschreiben", "waMsg": "Hallo Yasser, ich komme von Ihrer Website.", "waAbout": "Es geht um: {t}", "mic": "Sprechen", "micOn": "Ich höre zu…", "micErr": "Ich konnte Sie nicht verstehen. Versuchen Sie es noch einmal oder schreiben Sie Ihre Frage.", "promo": "{p}% Rabatt mit Code {c}"}, "es": {"wa": "Seguir con Yasser por WhatsApp", "waMsg": "Hola Yasser, te escribo desde tu web.", "waAbout": "Sobre: {t}", "mic": "Hablar", "micOn": "Te escucho…", "micErr": "No te he oído bien. Inténtalo de nuevo o escribe tu pregunta.", "promo": "{p}% de descuento con el código {c}"}, "it": {"wa": "Continua con Yasser su WhatsApp", "waMsg": "Ciao Yasser, ti scrivo dal tuo sito.", "waAbout": "Riguardo a: {t}", "mic": "Parla", "micOn": "Ti ascolto…", "micErr": "Non ti ho sentito bene. Riprova o scrivi la tua domanda.", "promo": "-{p}% con il codice {c}"}, "pt-br": {"wa": "Continuar com o Yasser no WhatsApp", "waMsg": "Olá Yasser, estou vindo do seu site.", "waAbout": "Sobre: {t}", "mic": "Falar", "micOn": "Ouvindo…", "micErr": "Não consegui ouvir. Tente de novo ou digite sua pergunta.", "promo": "{p}% de desconto com o código {c}"}, "ru": {"wa": "Продолжить с Ясером в WhatsApp", "waMsg": "Здравствуйте, Ясер! Пишу с вашего сайта.", "waAbout": "По поводу: {t}", "mic": "Сказать", "micOn": "Слушаю…", "micErr": "Не расслышал. Попробуйте ещё раз или напишите вопрос.", "promo": "Скидка {p}% по коду {c}"}, "tr": {"wa": "Yasser ile WhatsApp’ta devam et", "waMsg": "Merhaba Yasser, sitenizden yazıyorum.", "waAbout": "Konu: {t}", "mic": "Konuş", "micOn": "Dinliyorum…", "micErr": "Sizi duyamadım. Tekrar deneyin ya da sorunuzu yazın.", "promo": "{c} koduyla %{p} indirim"}, "zh-cn": {"wa": "在 WhatsApp 上联系 Yasser", "waMsg": "你好 Yasser，我是从你的网站过来的。", "waAbout": "关于：{t}", "mic": "说话", "micOn": "正在听…", "micErr": "没有听清，请再试一次或输入你的问题。", "promo": "使用代码 {c} 立减 {p}%"}, "ja": {"wa": "WhatsApp で Yasser と続ける", "waMsg": "こんにちは Yasser さん、サイトから連絡しています。", "waAbout": "件名：{t}", "mic": "話す", "micOn": "聞いています…", "micErr": "うまく聞き取れませんでした。もう一度話すか、質問を入力してください。", "promo": "コード {c} で {p}% オフ"}, "ko": {"wa": "WhatsApp으로 Yasser와 이어서 대화", "waMsg": "안녕하세요 Yasser님, 웹사이트를 보고 연락드려요.", "waAbout": "문의: {t}", "mic": "말하기", "micOn": "듣고 있어요…", "micErr": "잘 듣지 못했어요. 다시 말하거나 질문을 입력하세요.", "promo": "코드 {c}로 {p}% 할인"}, "nl": {"wa": "Verder met Yasser op WhatsApp", "waMsg": "Hallo Yasser, ik kom via je website.", "waAbout": "Over: {t}", "mic": "Spreek", "micOn": "Ik luister…", "micErr": "Ik kon je niet verstaan. Probeer het opnieuw of typ je vraag.", "promo": "{p}% korting met code {c}"}, "hi": {"wa": "WhatsApp पर यासर से बात जारी रखें", "waMsg": "नमस्ते यासर, मैं आपकी वेबसाइट से आया हूँ।", "waAbout": "विषय: {t}", "mic": "बोलें", "micOn": "सुन रहा हूँ…", "micErr": "मैं ठीक से सुन नहीं पाया। फिर से कोशिश करें या अपना सवाल लिखें।", "promo": "कोड {c} से {p}% छूट"}, "fa": {"wa": "ادامه با یاسر در واتس‌اپ", "waMsg": "سلام یاسر، از سایت شما پیام می‌دهم.", "waAbout": "درباره: {t}", "mic": "صحبت کنید", "micOn": "در حال گوش دادن…", "micErr": "صدایتان را نشنیدم. دوباره امتحان کنید یا سؤالتان را بنویسید.", "promo": "{p}٪ تخفیف با کد {c}"}, "id": {"wa": "Lanjutkan dengan Yasser di WhatsApp", "waMsg": "Halo Yasser, saya datang dari situs web Anda.", "waAbout": "Tentang: {t}", "mic": "Bicara", "micOn": "Mendengarkan…", "micErr": "Saya tidak bisa mendengar Anda. Coba lagi atau ketik pertanyaan Anda.", "promo": "Diskon {p}% dengan kode {c}"}, "pl": {"wa": "Kontynuuj rozmowę z Yasserem na WhatsAppie", "waMsg": "Cześć Yasser, piszę z Twojej strony internetowej.", "waAbout": "Dotyczy: {t}", "mic": "Mów", "micOn": "Słucham…", "micErr": "Nie usłyszałem Cię. Spróbuj ponownie lub wpisz pytanie.", "promo": "{p}% zniżki z kodem {c}"}, "vi": {"wa":"Tiếp tục trò chuyện với Yasser trên WhatsApp","waMsg":"Xin chào Yasser, tôi biết đến bạn qua trang web của bạn.","waAbout":"Về: {t}","mic":"Nói","micOn":"Đang nghe…","micErr":"Mình không nghe rõ. Hãy thử lại hoặc nhập câu hỏi của bạn.","promo":"Giảm {p}% với mã {c}"}};
  for (var lk4 in T4) { if (T[lk4]) { for (var sk4 in T4[lk4]) T[lk4][sk4] = T4[lk4][sk4]; T[lk4]['err.MIC'] = T4[lk4].micErr; } }
  var T5 = {"ar": {"waShort": "واتساب", "mic": "سجّل رسالة صوتية", "rec": "بسجّل… {s} • دوس تاني علشان تبعت", "recX": "إلغاء التسجيل", "voiceMsg": "رسالة صوتية", "voicePrep": "بسجّل الرد بصوتي…", "play": "تشغيل", "pause": "إيقاف", "err.MICPERM": "محتاج إذن المايك علشان أسجّل. اسمح بيه من إعدادات المتصفح وجرّب تاني.", "err.VOICE_LIMIT": "وصلت لحد الرسائل الصوتية النهارده. اكتب سؤالك أو جرّب بكرة.", "err.VOICE_BAD": "ما قدرتش أشغّل التسجيل ده. جرّب تاني أو اكتب سؤالك."}, "en": {"waShort": "WhatsApp", "mic": "Record a voice message", "rec": "Recording… {s} • tap again to send", "recX": "Cancel recording", "voiceMsg": "Voice message", "voicePrep": "Recording my voice reply…", "play": "Play", "pause": "Pause", "err.MICPERM": "I need microphone access to record. Allow it in your browser settings and try again.", "err.VOICE_LIMIT": "You’ve reached today’s voice message limit. Type your question or try again tomorrow.", "err.VOICE_BAD": "I couldn’t play that recording. Try again or type your question."}, "fr": {"waShort": "WhatsApp", "mic": "Enregistrer un message vocal", "rec": "Enregistrement… {s} • touchez à nouveau pour envoyer", "recX": "Annuler l’enregistrement", "voiceMsg": "Message vocal", "voicePrep": "J’enregistre ma réponse vocale…", "play": "Lire", "pause": "Pause", "err.MICPERM": "J’ai besoin du micro pour enregistrer. Autorisez-le dans les réglages du navigateur et réessayez.", "err.VOICE_LIMIT": "Limite de messages vocaux atteinte pour aujourd’hui. Écrivez votre question ou réessayez demain.", "err.VOICE_BAD": "Je n’ai pas pu lire cet enregistrement. Réessayez ou écrivez votre question."}, "de": {"waShort": "WhatsApp", "mic": "Sprachnachricht aufnehmen", "rec": "Aufnahme… {s} • erneut tippen zum Senden", "recX": "Aufnahme abbrechen", "voiceMsg": "Sprachnachricht", "voicePrep": "Ich nehme meine Sprachantwort auf…", "play": "Abspielen", "pause": "Pause", "err.MICPERM": "Ich brauche Mikrofonzugriff zum Aufnehmen. Erlauben Sie ihn in den Browsereinstellungen und versuchen Sie es erneut.", "err.VOICE_LIMIT": "Das heutige Limit für Sprachnachrichten ist erreicht. Schreiben Sie Ihre Frage oder versuchen Sie es morgen.", "err.VOICE_BAD": "Diese Aufnahme konnte ich nicht abspielen. Versuchen Sie es erneut oder schreiben Sie Ihre Frage."}, "es": {"waShort": "WhatsApp", "mic": "Grabar un mensaje de voz", "rec": "Grabando… {s} • toca de nuevo para enviar", "recX": "Cancelar grabación", "voiceMsg": "Mensaje de voz", "voicePrep": "Grabando mi respuesta de voz…", "play": "Reproducir", "pause": "Pausa", "err.MICPERM": "Necesito acceso al micrófono para grabar. Permítelo en los ajustes del navegador e inténtalo de nuevo.", "err.VOICE_LIMIT": "Llegaste al límite de mensajes de voz de hoy. Escribe tu pregunta o inténtalo mañana.", "err.VOICE_BAD": "No pude reproducir esa grabación. Inténtalo de nuevo o escribe tu pregunta."}, "it": {"waShort": "WhatsApp", "mic": "Registra un messaggio vocale", "rec": "Registrazione… {s} • tocca di nuovo per inviare", "recX": "Annulla registrazione", "voiceMsg": "Messaggio vocale", "voicePrep": "Registro la mia risposta vocale…", "play": "Riproduci", "pause": "Pausa", "err.MICPERM": "Mi serve il microfono per registrare. Consentilo nelle impostazioni del browser e riprova.", "err.VOICE_LIMIT": "Hai raggiunto il limite di messaggi vocali di oggi. Scrivi la tua domanda o riprova domani.", "err.VOICE_BAD": "Non sono riuscito a riprodurre la registrazione. Riprova o scrivi la tua domanda."}, "pt-br": {"waShort": "WhatsApp", "mic": "Gravar mensagem de voz", "rec": "Gravando… {s} • toque de novo para enviar", "recX": "Cancelar gravação", "voiceMsg": "Mensagem de voz", "voicePrep": "Gravando minha resposta em áudio…", "play": "Reproduzir", "pause": "Pausar", "err.MICPERM": "Preciso do microfone para gravar. Permita nas configurações do navegador e tente de novo.", "err.VOICE_LIMIT": "Você atingiu o limite de mensagens de voz de hoje. Escreva sua pergunta ou tente amanhã.", "err.VOICE_BAD": "Não consegui reproduzir essa gravação. Tente de novo ou escreva sua pergunta."}, "ru": {"waShort": "WhatsApp", "mic": "Записать голосовое сообщение", "rec": "Запись… {s} • нажмите ещё раз, чтобы отправить", "recX": "Отменить запись", "voiceMsg": "Голосовое сообщение", "voicePrep": "Записываю голосовой ответ…", "play": "Воспроизвести", "pause": "Пауза", "err.MICPERM": "Для записи нужен доступ к микрофону. Разрешите его в настройках браузера и попробуйте снова.", "err.VOICE_LIMIT": "Достигнут дневной лимит голосовых сообщений. Напишите вопрос или попробуйте завтра.", "err.VOICE_BAD": "Не удалось воспроизвести запись. Попробуйте снова или напишите вопрос."}, "tr": {"waShort": "WhatsApp", "mic": "Sesli mesaj kaydet", "rec": "Kaydediliyor… {s} • göndermek için tekrar dokunun", "recX": "Kaydı iptal et", "voiceMsg": "Sesli mesaj", "voicePrep": "Sesli yanıtımı kaydediyorum…", "play": "Oynat", "pause": "Duraklat", "err.MICPERM": "Kayıt için mikrofon izni gerekiyor. Tarayıcı ayarlarından izin verip tekrar deneyin.", "err.VOICE_LIMIT": "Bugünkü sesli mesaj sınırına ulaştınız. Sorunuzu yazın veya yarın tekrar deneyin.", "err.VOICE_BAD": "Bu kaydı oynatamadım. Tekrar deneyin veya sorunuzu yazın."}, "zh-cn": {"waShort": "WhatsApp", "mic": "录制语音消息", "rec": "录音中… {s} • 再点一次发送", "recX": "取消录音", "voiceMsg": "语音消息", "voicePrep": "正在录制语音回复…", "play": "播放", "pause": "暂停", "err.MICPERM": "录音需要麦克风权限。请在浏览器设置中允许后重试。", "err.VOICE_LIMIT": "今天的语音消息次数已用完。请输入您的问题或明天再试。", "err.VOICE_BAD": "无法播放这段录音。请重试或输入您的问题。"}, "ja": {"waShort": "WhatsApp", "mic": "音声メッセージを録音", "rec": "録音中… {s} • もう一度タップで送信", "recX": "録音をキャンセル", "voiceMsg": "音声メッセージ", "voicePrep": "音声で返信を録音しています…", "play": "再生", "pause": "一時停止", "err.MICPERM": "録音にはマイクの許可が必要です。ブラウザの設定で許可して、もう一度お試しください。", "err.VOICE_LIMIT": "本日の音声メッセージの上限に達しました。質問を入力するか、明日もう一度お試しください。", "err.VOICE_BAD": "この録音を再生できませんでした。もう一度試すか、質問を入力してください。"}, "ko": {"waShort": "WhatsApp", "mic": "음성 메시지 녹음", "rec": "녹음 중… {s} • 다시 누르면 전송", "recX": "녹음 취소", "voiceMsg": "음성 메시지", "voicePrep": "음성 답변을 녹음하고 있어요…", "play": "재생", "pause": "일시정지", "err.MICPERM": "녹음하려면 마이크 권한이 필요해요. 브라우저 설정에서 허용한 뒤 다시 시도해 주세요.", "err.VOICE_LIMIT": "오늘의 음성 메시지 한도에 도달했어요. 질문을 입력하거나 내일 다시 시도해 주세요.", "err.VOICE_BAD": "녹음을 재생할 수 없었어요. 다시 시도하거나 질문을 입력해 주세요."}, "nl": {"waShort": "WhatsApp", "mic": "Spraakbericht opnemen", "rec": "Opnemen… {s} • tik nogmaals om te versturen", "recX": "Opname annuleren", "voiceMsg": "Spraakbericht", "voicePrep": "Ik neem mijn gesproken antwoord op…", "play": "Afspelen", "pause": "Pauzeren", "err.MICPERM": "Ik heb toegang tot de microfoon nodig om op te nemen. Sta het toe in de browserinstellingen en probeer opnieuw.", "err.VOICE_LIMIT": "Je hebt de limiet voor spraakberichten van vandaag bereikt. Typ je vraag of probeer het morgen.", "err.VOICE_BAD": "Ik kon die opname niet afspelen. Probeer opnieuw of typ je vraag."}, "hi": {"waShort": "WhatsApp", "mic": "वॉइस मैसेज रिकॉर्ड करें", "rec": "रिकॉर्ड हो रहा है… {s} • भेजने के लिए फिर टैप करें", "recX": "रिकॉर्डिंग रद्द करें", "voiceMsg": "वॉइस मैसेज", "voicePrep": "मैं अपना जवाब आवाज़ में रिकॉर्ड कर रहा हूँ…", "play": "चलाएँ", "pause": "रोकें", "err.MICPERM": "रिकॉर्ड करने के लिए माइक्रोफ़ोन की अनुमति चाहिए। ब्राउज़र सेटिंग में अनुमति दें और फिर कोशिश करें।", "err.VOICE_LIMIT": "आज की वॉइस मैसेज सीमा पूरी हो गई। अपना सवाल लिखें या कल फिर कोशिश करें।", "err.VOICE_BAD": "यह रिकॉर्डिंग नहीं चल सकी। फिर कोशिश करें या अपना सवाल लिखें।"}, "fa": {"waShort": "واتساپ", "mic": "ضبط پیام صوتی", "rec": "در حال ضبط… {s} • برای ارسال دوباره بزنید", "recX": "لغو ضبط", "voiceMsg": "پیام صوتی", "voicePrep": "دارم پاسخم را صوتی ضبط می‌کنم…", "play": "پخش", "pause": "توقف", "err.MICPERM": "برای ضبط به اجازهٔ میکروفون نیاز دارم. آن را در تنظیمات مرورگر فعال کنید و دوباره امتحان کنید.", "err.VOICE_LIMIT": "به سقف پیام‌های صوتی امروز رسیدید. سؤالتان را بنویسید یا فردا امتحان کنید.", "err.VOICE_BAD": "نتوانستم این ضبط را پخش کنم. دوباره امتحان کنید یا سؤالتان را بنویسید."}, "id": {"waShort": "WhatsApp", "mic": "Rekam pesan suara", "rec": "Merekam… {s} • ketuk lagi untuk mengirim", "recX": "Batalkan rekaman", "voiceMsg": "Pesan suara", "voicePrep": "Saya sedang merekam balasan suara…", "play": "Putar", "pause": "Jeda", "err.MICPERM": "Saya perlu akses mikrofon untuk merekam. Izinkan di pengaturan browser lalu coba lagi.", "err.VOICE_LIMIT": "Batas pesan suara hari ini sudah tercapai. Ketik pertanyaan Anda atau coba lagi besok.", "err.VOICE_BAD": "Rekaman itu tidak bisa diputar. Coba lagi atau ketik pertanyaan Anda."}, "pl": {"waShort": "WhatsApp", "mic": "Nagraj wiadomość głosową", "rec": "Nagrywanie… {s} • dotknij ponownie, aby wysłać", "recX": "Anuluj nagrywanie", "voiceMsg": "Wiadomość głosowa", "voicePrep": "Nagrywam odpowiedź głosową…", "play": "Odtwórz", "pause": "Pauza", "err.MICPERM": "Do nagrywania potrzebuję dostępu do mikrofonu. Zezwól na niego w ustawieniach przeglądarki i spróbuj ponownie.", "err.VOICE_LIMIT": "Osiągnięto dzisiejszy limit wiadomości głosowych. Wpisz pytanie lub spróbuj jutro.", "err.VOICE_BAD": "Nie mogę odtworzyć tego nagrania. Spróbuj ponownie lub wpisz pytanie."}, "vi": {"waShort":"WhatsApp","mic":"Ghi âm tin nhắn thoại","rec":"Đang ghi âm… {s} • chạm lần nữa để gửi","recX":"Hủy ghi âm","voiceMsg":"Tin nhắn thoại","voicePrep":"Đang ghi âm câu trả lời bằng giọng nói…","play":"Phát","pause":"Tạm dừng","err.MICPERM":"Mình cần quyền truy cập micrô để ghi âm. Hãy cho phép trong cài đặt trình duyệt và thử lại.","err.VOICE_LIMIT":"Bạn đã đạt giới hạn tin nhắn thoại hôm nay. Hãy nhập câu hỏi hoặc thử lại vào ngày mai.","err.VOICE_BAD":"Mình không phát được bản ghi âm này. Hãy thử lại hoặc nhập câu hỏi của bạn."}};
  for (var lk5 in T5) { if (T[lk5]) { for (var sk5 in T5[lk5]) T[lk5][sk5] = T5[lk5][sk5]; } }
  // ---------- Pattern PDF: the server designs the pattern, the browser draws it and builds the PDF ----------
  var T6 = {
    ar: { genBtn: 'اعمل الباترون PDF دلوقتي', genWait: 'برسم الباترون بتاعك… ممكن ياخد لحد دقيقة.', genReady: 'الباترون بتاعك جاهز.', genDownload: 'نزّل الـ PDF', 'err.PATTERN_LIMIT': 'وصلت لحد الباترونات الجديدة النهارده (3). جرّب بكرة.', 'err.PATTERN_FAIL': 'ما قدرتش أرسم الباترون ده دلوقتي. جرّب تاني بعد دقيقة.' },
    en: { genBtn: 'Make the PDF pattern now', genWait: 'Drawing your pattern… this can take up to a minute.', genReady: 'Your pattern is ready.', genDownload: 'Download PDF', 'err.PATTERN_LIMIT': 'You’ve reached today’s limit for new patterns (3). Try again tomorrow.', 'err.PATTERN_FAIL': 'I couldn’t draw this pattern right now. Try again in a minute.' },
    fr: { genBtn: 'Créer le modèle PDF maintenant', genWait: 'Je dessine votre modèle… cela peut prendre jusqu’à une minute.', genReady: 'Votre modèle est prêt.', genDownload: 'Télécharger le PDF', 'err.PATTERN_LIMIT': 'Limite de nouveaux modèles atteinte pour aujourd’hui (3). Réessayez demain.', 'err.PATTERN_FAIL': 'Je n’ai pas pu dessiner ce modèle pour l’instant. Réessayez dans une minute.' },
    de: { genBtn: 'PDF-Vorlage jetzt erstellen', genWait: 'Ich zeichne Ihre Vorlage… das kann bis zu einer Minute dauern.', genReady: 'Ihre Vorlage ist fertig.', genDownload: 'PDF herunterladen', 'err.PATTERN_LIMIT': 'Das Tageslimit für neue Vorlagen ist erreicht (3). Bitte morgen erneut versuchen.', 'err.PATTERN_FAIL': 'Diese Vorlage konnte gerade nicht gezeichnet werden. Bitte in einer Minute erneut versuchen.' },
    es: { genBtn: 'Crear el patrón en PDF ahora', genWait: 'Estoy dibujando tu patrón… puede tardar hasta un minuto.', genReady: 'Tu patrón está listo.', genDownload: 'Descargar PDF', 'err.PATTERN_LIMIT': 'Llegaste al límite de patrones nuevos de hoy (3). Inténtalo mañana.', 'err.PATTERN_FAIL': 'No pude dibujar este patrón ahora. Inténtalo en un minuto.' },
    it: { genBtn: 'Crea ora lo schema in PDF', genWait: 'Sto disegnando il tuo schema… può volerci fino a un minuto.', genReady: 'Il tuo schema è pronto.', genDownload: 'Scarica il PDF', 'err.PATTERN_LIMIT': 'Hai raggiunto il limite di nuovi schemi di oggi (3). Riprova domani.', 'err.PATTERN_FAIL': 'Non sono riuscito a disegnare questo schema ora. Riprova tra un minuto.' },
    'pt-br': { genBtn: 'Criar o molde em PDF agora', genWait: 'Estou desenhando seu molde… pode levar até um minuto.', genReady: 'Seu molde está pronto.', genDownload: 'Baixar PDF', 'err.PATTERN_LIMIT': 'Você atingiu o limite de moldes novos de hoje (3). Tente amanhã.', 'err.PATTERN_FAIL': 'Não consegui desenhar este molde agora. Tente de novo em um minuto.' },
    ru: { genBtn: 'Сделать схему в PDF сейчас', genWait: 'Рисую вашу схему… это может занять до минуты.', genReady: 'Ваша схема готова.', genDownload: 'Скачать PDF', 'err.PATTERN_LIMIT': 'Дневной лимит новых схем исчерпан (3). Попробуйте завтра.', 'err.PATTERN_FAIL': 'Не удалось нарисовать схему сейчас. Попробуйте через минуту.' },
    tr: { genBtn: 'PDF deseni şimdi oluştur', genWait: 'Deseninizi çiziyorum… bir dakika kadar sürebilir.', genReady: 'Deseniniz hazır.', genDownload: 'PDF’i indir', 'err.PATTERN_LIMIT': 'Bugünkü yeni desen sınırına ulaştınız (3). Yarın tekrar deneyin.', 'err.PATTERN_FAIL': 'Bu deseni şu anda çizemedim. Bir dakika sonra tekrar deneyin.' },
    'zh-cn': { genBtn: '立即生成 PDF 图纸', genWait: '正在绘制你的图纸……最多需要一分钟。', genReady: '你的图纸已经准备好了。', genDownload: '下载 PDF', 'err.PATTERN_LIMIT': '今天的新图纸数量已达上限（3 个），请明天再试。', 'err.PATTERN_FAIL': '暂时无法绘制这个图纸，请一分钟后再试。' },
    ja: { genBtn: '今すぐ PDF 図案を作る', genWait: '図案を描いています…最大1分ほどかかります。', genReady: '図案ができました。', genDownload: 'PDFをダウンロード', 'err.PATTERN_LIMIT': '本日の新しい図案の上限（3件）に達しました。明日お試しください。', 'err.PATTERN_FAIL': '今はこの図案を描けませんでした。1分後にお試しください。' },
    ko: { genBtn: '지금 PDF 도안 만들기', genWait: '도안을 그리는 중이에요… 최대 1분 정도 걸려요.', genReady: '도안이 준비됐어요.', genDownload: 'PDF 다운로드', 'err.PATTERN_LIMIT': '오늘 새 도안 한도(3개)에 도달했어요. 내일 다시 시도하세요.', 'err.PATTERN_FAIL': '지금은 이 도안을 그릴 수 없어요. 1분 후에 다시 시도하세요.' },
    nl: { genBtn: 'Maak nu het pdf-patroon', genWait: 'Ik teken je patroon… dit kan tot een minuut duren.', genReady: 'Je patroon is klaar.', genDownload: 'Pdf downloaden', 'err.PATTERN_LIMIT': 'Je hebt de limiet voor nieuwe patronen van vandaag bereikt (3). Probeer het morgen.', 'err.PATTERN_FAIL': 'Ik kon dit patroon nu niet tekenen. Probeer het over een minuut.' },
    hi: { genBtn: 'अभी PDF पैटर्न बनाएँ', genWait: 'आपका पैटर्न बना रहा हूँ… इसमें एक मिनट तक लग सकता है।', genReady: 'आपका पैटर्न तैयार है।', genDownload: 'PDF डाउनलोड करें', 'err.PATTERN_LIMIT': 'आज के नए पैटर्न की सीमा (3) पूरी हो गई। कल फिर कोशिश करें।', 'err.PATTERN_FAIL': 'यह पैटर्न अभी नहीं बन सका। एक मिनट बाद फिर कोशिश करें।' },
    fa: { genBtn: 'همین حالا الگوی PDF را بساز', genWait: 'دارم الگوی شما را می‌کشم… ممکن است تا یک دقیقه طول بکشد.', genReady: 'الگوی شما آماده است.', genDownload: 'دانلود PDF', 'err.PATTERN_LIMIT': 'به سقف الگوهای جدید امروز رسیدید (۳). فردا دوباره امتحان کنید.', 'err.PATTERN_FAIL': 'الان نتوانستم این الگو را بکشم. یک دقیقه بعد دوباره امتحان کنید.' },
    id: { genBtn: 'Buat pola PDF sekarang', genWait: 'Sedang menggambar pola Anda… bisa sampai satu menit.', genReady: 'Pola Anda sudah siap.', genDownload: 'Unduh PDF', 'err.PATTERN_LIMIT': 'Anda sudah mencapai batas pola baru hari ini (3). Coba lagi besok.', 'err.PATTERN_FAIL': 'Saya belum bisa menggambar pola ini sekarang. Coba lagi dalam satu menit.' },
    pl: { genBtn: 'Utwórz teraz wzór w PDF', genWait: 'Rysuję Twój wzór… może to potrwać do minuty.', genReady: 'Twój wzór jest gotowy.', genDownload: 'Pobierz PDF', 'err.PATTERN_LIMIT': 'Osiągnięto dzisiejszy limit nowych wzorów (3). Spróbuj jutro.', 'err.PATTERN_FAIL': 'Nie udało mi się teraz narysować tego wzoru. Spróbuj za minutę.' },
    vi: { genBtn: 'Tạo mẫu PDF ngay', genWait: 'Mình đang vẽ mẫu của bạn… có thể mất đến một phút.', genReady: 'Mẫu của bạn đã sẵn sàng.', genDownload: 'Tải PDF', 'err.PATTERN_LIMIT': 'Bạn đã đạt giới hạn mẫu mới hôm nay (3). Hãy thử lại vào ngày mai.', 'err.PATTERN_FAIL': 'Mình chưa vẽ được mẫu này lúc này. Hãy thử lại sau một phút.' }
  };
  for (var lk6 in T6) { if (T[lk6]) for (var sk6 in T6[lk6]) T[lk6][sk6] = T6[lk6][sk6]; }

  var PX = 150 / 25.4;                 // pixels per mm at 150 dpi
  var PW = 1240, PH = 1754;            // A4 at 150 dpi
  var FONT = '"Segoe UI", Roboto, "Noto Sans", "Noto Sans Arabic", Tahoma, Arial, sans-serif';
  var genStore = {};                   // message key -> { url, preview }

  function tint(hex, k) {             // k>0 lighter, k<0 darker
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function f(c) { return Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k)); }
    return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
  }
  function shapePts(s, w, h) {        // outline points, centred, long axis along x
    var p = [], i, t, N = 48;
    if (s === 'tight' || s === 'loose') { for (i = 0; i < N; i++) { t = i / N * 2 * Math.PI; p.push([w / 2 * Math.cos(t), h / 2 * Math.sin(t)]); } }
    else if (s === 'teardrop') { for (i = 0; i < N; i++) { t = i / N * 2 * Math.PI; p.push([w / 2 * Math.cos(t), h / 2 / 0.77 * Math.sin(t) * Math.sin(t / 2)]); } }
    else if (s === 'marquise') { for (i = 0; i < N; i++) { t = i / N * 2 * Math.PI; var st = Math.sin(t); p.push([w / 2 * Math.cos(t), h / 2 * (st < 0 ? -1 : 1) * Math.pow(Math.abs(st), 1.6)]); } }
    else if (s === 'square' || s === 'rectangle') { var r = Math.min(w, h) * 0.14, x = w / 2, y = h / 2; for (i = 0; i < 4; i++) { var cx = (i === 0 || i === 3) ? x - r : -x + r, cy = (i < 2) ? y - r : -y + r; for (var j = 0; j <= 6; j++) { t = (i * 90 + j * 15) * Math.PI / 180; p.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } } }
    else if (s === 'triangle') { var a = [[w / 2, 0], [-w / 2, h / 2], [-w / 2, -h / 2]]; for (i = 0; i < 3; i++) { var A = a[i], B = a[(i + 1) % 3]; for (j = 0; j < 8; j++) p.push([A[0] + (B[0] - A[0]) * j / 8, A[1] + (B[1] - A[1]) * j / 8]); } }
    else if (s === 'halfcircle') { for (i = 0; i <= 24; i++) { t = Math.PI + i / 24 * Math.PI; p.push([w / 2 * Math.cos(t), h / 2 + h * Math.sin(t)]); } p.push([w / 2, h / 2]); }
    else if (s === 'crescent') { for (i = 0; i <= 24; i++) { t = Math.PI - i / 24 * Math.PI; p.push([w / 2 * Math.cos(t), h / 2 - h * Math.sin(t)]); } for (i = 0; i <= 24; i++) { t = i / 24 * Math.PI; p.push([w / 2 * Math.cos(t), h / 2 - h * 0.45 * Math.sin(t)]); } }
    else if (s === 'heart') { for (i = 0; i < N; i++) { t = i / N * 2 * Math.PI; var hx = 16 * Math.pow(Math.sin(t), 3), hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); p.push([hy / 32 * w, hx / 34 * h]); } }
    else { for (i = 0; i < N; i++) { t = i / N * 2 * Math.PI; p.push([w / 2 * Math.cos(t), h / 2 * Math.sin(t)]); } }
    return p;
  }
  function coilCentre(s, w, h) { return s === 'teardrop' ? [-w * 0.18, 0] : s === 'triangle' ? [-w * 0.15, 0] : s === 'crescent' ? [0, h * 0.25] : s === 'halfcircle' ? [0, h * 0.2] : [0, 0]; }
  function drawPart(c, pt, k, ox, oy) {
    c.save();
    c.translate(ox + pt.x * k, oy + pt.y * k);
    c.rotate((pt.angle || 0) * Math.PI / 180);
    var pts = shapePts(pt.shape, pt.w * k, pt.h * k), cc = coilCentre(pt.shape, pt.w * k, pt.h * k);
    function path(sc) { c.beginPath(); pts.forEach(function (q, i) { var x = cc[0] + (q[0] - cc[0]) * sc, y = cc[1] + (q[1] - cc[1]) * sc; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); }
    path(1); c.fillStyle = pt.shape === 'tight' ? tint(pt.color, 0.1) : tint(pt.color, 0.38); c.fill();
    var rings = pt.shape === 'tight' ? Math.max(3, Math.round(pt.w / 0.7)) : Math.max(3, Math.min(8, Math.round(Math.min(pt.w, pt.h) / 1.6)));
    c.lineWidth = Math.max(1, 0.16 * k); c.strokeStyle = tint(pt.color, pt.shape === 'tight' ? -0.35 : -0.3);
    for (var r = 1; r < rings; r++) { path(1 - r / rings); c.stroke(); }
    path(1); c.lineWidth = Math.max(1.4, 0.32 * k); c.strokeStyle = tint(pt.color, -0.45); c.stroke();
    c.restore();
  }
  function drawLine(c, l, k, ox, oy) {
    c.beginPath();
    l.points.forEach(function (q, i) { i ? c.lineTo(ox + q.x * k, oy + q.y * k) : c.moveTo(ox + q.x * k, oy + q.y * k); });
    if (l.closed) c.closePath();
    c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = tint(l.color, -0.4); c.lineWidth = 1.25 * k; c.stroke();
    c.strokeStyle = l.color; c.lineWidth = 0.75 * k; c.stroke();
  }
  function drawTemplate(c, d, k, ox, oy, letters) {
    d.lines.forEach(function (l) { drawLine(c, l, k, ox, oy); });
    d.parts.forEach(function (pt) { drawPart(c, pt, k, ox, oy); });
    if (!letters) return;
    var seen = {};
    d.parts.forEach(function (pt) {
      if (seen[pt.key]) return; seen[pt.key] = 1;
      var x = ox + pt.x * k, y = oy + pt.y * k, r = 2.1 * k;
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = 'rgba(255,255,255,.92)'; c.fill(); c.lineWidth = 0.25 * k; c.strokeStyle = '#222'; c.stroke();
      c.fillStyle = '#111'; c.font = '700 ' + Math.round(2.6 * k) + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'ltr'; c.fillText(pt.key, x, y + 0.2 * k);
    });
  }
  function newPage() { var cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; var c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, PW, PH); return { cv: cv, c: c }; }
  function buildPages(d) {
    var rtl = !!RTL[d.lang || lang], M = 15 * PX, pages = [], pg, c, y;
    function start() { pg = newPage(); c = pg.c; pages.push(pg); y = M; c.direction = rtl ? 'rtl' : 'ltr'; }
    function X(mmFromStart) { return rtl ? PW - M - mmFromStart * PX : M + mmFromStart * PX; }
    function text(s, px, weight, color, x, maxW) {
      c.font = (weight || 400) + ' ' + px + 'px ' + FONT; c.fillStyle = color || '#222'; c.textBaseline = 'top'; c.textAlign = rtl ? 'right' : 'left';
      var words = String(s || '').split(/\s+/), line = '', lines = [], mw = maxW || (PW - 2 * M);
      words.forEach(function (w) { var tst = line ? line + ' ' + w : w; if (c.measureText(tst).width > mw && line) { lines.push(line); line = w; } else line = tst; });
      if (line) lines.push(line);
      return { lines: lines, h: lines.length * px * 1.35, draw: function (yy) { lines.forEach(function (ln, i) { c.fillText(ln, x == null ? X(0) : x, yy + i * px * 1.35); }); } };
    }
    function put(s, px, weight, color, gap) { var tb = text(s, px, weight, color); if (y + tb.h > PH - M - 10 * PX) { start(); } tb.draw(y); y += tb.h + (gap || 0); }
    function foot() { pages.forEach(function (p, i) { var cc = p.c; cc.direction = rtl ? 'rtl' : 'ltr'; cc.font = '400 18px ' + FONT; cc.fillStyle = '#8a7f72'; cc.textBaseline = 'alphabetic'; cc.textAlign = rtl ? 'right' : 'left'; cc.fillText('yassersafy.com  ·  ' + (d.labels.footer || ''), rtl ? PW - M : M, PH - M / 2, PW - 2 * M - 60); cc.textAlign = rtl ? 'left' : 'right'; cc.fillText((i + 1) + ' / ' + pages.length, rtl ? M : PW - M, PH - M / 2); }); }
    // page 1: title and the template at actual size
    start();
    put('YASSER SAFY  ·  QUILLOO  ·  ' + (d.labels.level || d.level), 22, 700, '#c8102e', 10);
    put(d.title || d.subject, 52, 700, '#141414', 10);
    if (d.intro) put(d.intro, 24, 400, '#444', 18);
    put(d.labels.template, 26, 700, '#141414', 12);
    var bw = d.widthMm * PX, bh = d.heightMm * PX, room = PH - y - M - 26 * PX, k = PX;
    if (bh > room) { k = PX * room / bh; bw *= room / bh; bh = room; }      // only if the page can't hold it at 100%
    var bx = (PW - bw) / 2;
    c.fillStyle = '#fbf6ee'; c.fillRect(bx - 4 * PX, y, bw + 8 * PX, bh + 8 * PX);
    drawTemplate(c, d, k, bx, y + 4 * PX, true);
    y += bh + 8 * PX + 6 * PX;
    c.fillStyle = '#222'; var sx = rtl ? PW - M - 10 * PX : M; c.fillRect(sx, y, 10 * PX * (k / PX), 1.6 * PX);
    var sl = text(d.labels.scale, 20, 400, '#444', rtl ? PW - M - 13 * PX : M + 13 * PX); sl.draw(y - 4);
    // page 2: parts, outline strips, steps, tip
    start();
    put(d.labels.parts, 30, 700, '#141414', 10);
    var cols = [0, 16, 82, 132, 150];                // mm from the start edge: key, shape, strip, qty, colour
    function row(cells, bold, sw) {
      if (y + 9 * PX > PH - M - 12 * PX) start();
      c.font = (bold ? 700 : 400) + ' 21px ' + FONT; c.fillStyle = bold ? '#c8102e' : '#222'; c.textBaseline = 'top'; c.textAlign = rtl ? 'right' : 'left';
      cells.forEach(function (s, i) {
        var x = X(cols[i]);
        if (i === 4 && sw) { c.fillStyle = sw; c.fillRect(rtl ? x - 5 * PX : x, y + 1, 5 * PX, 5 * PX); c.strokeStyle = '#999'; c.lineWidth = 1; c.strokeRect(rtl ? x - 5 * PX : x, y + 1, 5 * PX, 5 * PX); c.fillStyle = '#222'; x = rtl ? x - 7 * PX : x + 7 * PX; }
        var ltrCell = rtl && i === 2 && !bold;   // '3 mm × 12 cm' keeps its order on Arabic and Persian pages
        if (ltrCell) c.direction = 'ltr';
        c.fillText(String(s), x, y, (i === 4 ? 30 : (cols[i + 1] || 180) - cols[i] - 3) * PX);
        if (ltrCell) c.direction = 'rtl';
      });
      y += 8 * PX;
    }
    row([d.labels.key, d.labels.shape, d.labels.strip, d.labels.qty, d.labels.colour], true);
    d.table.forEach(function (r) { row([r.key, (d.shapeNames[r.shape] || r.shape) + ', ' + r.size + ' mm', '3 mm × ' + r.stripCm + ' cm', r.qty, r.colorName], false, r.color); });
    if (d.outlineRows) d.outlineRows.forEach(function (r) { row(['—', d.labels.outline, '3 mm × ' + r.cm + ' cm', r.qty, r.colorName], false, r.color); });
    else d.lines.forEach(function (l, i) { row(['—', d.labels.outline, '3 mm × ' + (d.outlineCm[i] || '') + ' cm', 1, l.colorName], false, l.color); });
    y += 8 * PX;
    put(d.labels.how, 30, 700, '#141414', 10);
    d.steps.forEach(function (s, i) { put((i + 1) + '. ' + s, 23, 400, '#222', 8); });
    if (d.tip) { y += 6 * PX; put(d.labels.tipTitle, 26, 700, '#141414', 6); put(d.tip, 23, 400, '#222', 6); }
    foot();
    return pages;
  }
  function pdfFromPages(pages) {      // a small PDF writer: one JPEG per A4 page
    var enc = new TextEncoder(), chunks = [], off = 0, xref = [];
    function add(x) { var b = typeof x === 'string' ? enc.encode(x) : x; chunks.push(b); off += b.length; }
    function obj(n, body) { xref[n] = off; add(n + ' 0 obj\n'); body.forEach(add); add('\nendobj\n'); }
    add('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    var n = pages.length, kids = [];
    for (var i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');
    obj(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
    obj(2, ['<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + n + ' >>']);
    pages.forEach(function (p, i) {
      var b64 = p.cv.toDataURL('image/jpeg', 0.9).split(',')[1], bin = atob(b64), img = new Uint8Array(bin.length);
      for (var j = 0; j < bin.length; j++) img[j] = bin.charCodeAt(j);
      var pn = 3 + i * 3, cn = pn + 1, inn = pn + 2, cs = 'q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
      obj(pn, ['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ' + inn + ' 0 R >> >> /Contents ' + cn + ' 0 R >>']);
      obj(cn, ['<< /Length ' + cs.length + ' >>\nstream\n' + cs + '\nendstream']);
      obj(inn, ['<< /Type /XObject /Subtype /Image /Width ' + PW + ' /Height ' + PH + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + img.length + ' >>\nstream\n', img, '\nendstream']);
    });
    var total = 3 + n * 3, x = off, s = 'xref\n0 ' + total + '\n0000000000 65535 f \n';
    for (var k = 1; k < total; k++) s += String(xref[k]).padStart(10, '0') + ' 00000 n \n';
    add(s + 'trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + x + '\n%%EOF');
    return new Blob(chunks, { type: 'application/pdf' });
  }
  function previewOf(d) {
    var k = Math.min(520 / d.widthMm, 520 / d.heightMm), cv = document.createElement('canvas');
    cv.width = Math.round(d.widthMm * k + 20); cv.height = Math.round(d.heightMm * k + 20);
    var c = cv.getContext('2d'); c.fillStyle = '#fbf6ee'; c.fillRect(0, 0, cv.width, cv.height);
    drawTemplate(c, d, k, 10, 10, false);
    return cv.toDataURL('image/jpeg', 0.85);
  }
  function fileName(d) { return 'quilloo-' + (String(d.subject || 'pattern').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'pattern') + '.pdf'; }
  function saveBlob(url, name) { var a = document.createElement('a'); a.href = url; a.download = name; a.rel = 'noopener'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 1000); }

  function genEl(m, key) {
    var box = el('div', 'req gen');
    var g = genStore[key];
    if (g && g.url) {
      box.appendChild(el('div', 'ok', t('genReady')));
      var im = el('img'); im.src = g.preview; im.alt = m.pattern.subject; im.style.cssText = 'width:100%;border-radius:10px;margin:6px 0;background:#fbf6ee';
      box.appendChild(im);
      var a = el('a', 'genDl', t('genDownload')); a.href = g.url; a.download = g.name; box.appendChild(a);
      return box;
    }
    var b = el('button', '', t('genBtn')); b.type = 'button';
    var note = el('div', 'bad');
    if (g && g.busy) { b.disabled = true; note.className = 'wait'; note.textContent = t('genWait'); }
    if (g && g.err) note.textContent = errText(g.err);
    b.addEventListener('click', async function () {
      genStore[key] = { busy: true }; render();
      try {
        var r = await fetch(API + '/api/pattern', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subject: m.pattern.subject, level: m.pattern.level, lang: lang }) });
        var d = await r.json().catch(function () { return {}; });
        if (!r.ok || !d.parts) throw { code: d.error || 'PATTERN_FAIL' };
        var url = URL.createObjectURL(pdfFromPages(buildPages(d))), name = fileName(d);
        genStore[key] = { url: url, name: name, preview: previewOf(d) };
        render(); saveBlob(url, name);
      } catch (er) { genStore[key] = { err: (er && er.code) || 'PATTERN_FAIL' }; render(); }
    });
    box.appendChild(b); box.appendChild(note);
    return box;
  }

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
  var lang = siteLang;                                 // the chat always follows the site language
  var RTL = { ar: 1, fa: 1 };
  var artist = '';
  var msgs = [];
  try { msgs = JSON.parse(get('sessionStorage', SKEY) || '[]'); if (!Array.isArray(msgs)) msgs = []; } catch (e) { msgs = []; }
  msgs.forEach(function (m) { if (m) delete m.speaking; });
  var live = {};      // voice-note audio made on this page (blob addresses die on reload)
  var waNum = '';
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
    '.panel{display:none;flex-direction:column;position:fixed;isolation:isolate;right:16px;bottom:88px;width:380px;max-width:calc(100vw - 24px);height:min(600px,calc(100vh - 110px));background:#15110c;color:#f3ead9;border:1px solid #33291c;border-radius:16px;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.45)}' +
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
    '.card .d{font-size:11.5px;color:#a89a82}.card .so{font-size:11.5px;color:#ffb3a8}.card .pm{display:inline-block;margin-top:3px;font-size:11px;font-weight:600;color:#1a1204;background:#f0c46a;border-radius:6px;padding:1px 6px}' +
    '.wa{display:flex;align-items:center;justify-content:center;gap:8px;margin:4px 0 2px;padding:10px 14px;border-radius:12px;background:#1f8f4e;color:#fff!important;font-weight:600;font-size:14px;text-decoration:none}.wa:hover{background:#1a7a43}' +
    '.hwa{display:inline-flex;align-items:center;gap:5px;background:#1f8f4e;color:#fff!important;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:600;text-decoration:none;white-space:nowrap}.hwa:hover{background:#1a7a43}.hwa[hidden]{display:none}' +
    '.vn{display:flex;align-items:center;gap:9px;min-width:190px;padding:2px 0}.vn .vb{flex:none;width:34px;height:34px;border-radius:50%;border:0;cursor:pointer;display:flex;align-items:center;justify-content:center;background:#d9a441;color:#1a1204}' +
    '.vn .vbar{flex:1;height:4px;border-radius:2px;background:#3d3224;overflow:hidden}.vn .vbar i{display:block;height:100%;width:0;background:#f0c46a}.vn .vt{flex:none;font-size:11.5px;color:#a89a82;font-variant-numeric:tabular-nums}' +
    '.m.u .vn .vb{background:#1a1204;color:#f0c46a}.m.u .vn .vbar{background:rgba(26,18,4,.25)}.m.u .vn .vbar i{background:#1a1204}.m.u .vn .vt{color:#3a2a0c}.m.b .vn{margin-bottom:6px}' +
    '.vlbl{font-style:italic;opacity:.85}.vp{align-self:flex-start;font-size:12px;color:#a89a82;padding:0 4px;animation:qpulse 1.2s infinite}' +
    '.mic{flex:none;width:40px;background:#120f0b;color:#f0c46a;border:1px solid #33291c;border-radius:10px;cursor:pointer;display:flex;align-items:center;justify-content:center}.mic[hidden]{display:none}.mic.on{background:#d9a441;color:#1a1204;animation:qpulse 1.2s infinite}@keyframes qpulse{50%{opacity:.6}}' +
    '.card .go{margin-top:auto;font-size:12px;color:#1a1204;background:#d9a441;border-radius:8px;text-align:center;padding:5px;font-weight:700}' +
    '.links{display:flex;flex-direction:column;gap:6px;align-self:stretch}' +
    '.lnk{display:flex;align-items:center;gap:8px;background:#1d1812;border:1px solid #33291c;border-radius:12px;padding:8px 10px}' +
    '.lnk .t{flex:1;font-size:12.5px;line-height:1.35;font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
    '.lnk a{flex:none;font-size:12px;color:#1a1204;background:#d9a441;border-radius:8px;padding:5px 9px;font-weight:700;text-decoration:none}' +
    '.lnk a.o{background:none;color:#f0c46a;border:1px solid #6b5522}' +
    '.att{flex:none;width:40px;background:#120f0b;color:#f0c46a;border:1px solid #33291c;border-radius:10px;cursor:pointer;display:flex;align-items:center;justify-content:center}' +
    '.prev{display:none;align-items:center;gap:8px;padding:8px 12px 0;background:#1d1812;border-top:1px solid #33291c}.prev.on{display:flex}' +
    '.prev img{width:44px;height:44px;object-fit:cover;border-radius:8px;border:1px solid #4a3a20}.prev button{background:none;border:0;color:#a89a82;font-size:18px;cursor:pointer}' +
    '.m .ph{display:block;max-width:180px;max-height:180px;border-radius:10px;margin-bottom:6px}' +
    '.req{align-self:stretch;background:#1d1812;border:1px solid #4a3a20;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:7px}' +
    '.req b{font-size:13px;color:#f0c46a}.req label{font-size:11.5px;color:#a89a82}' +
    '.req input{background:#120f0b;color:#f3ead9;border:1px solid #33291c;border-radius:8px;padding:8px;font-size:16px;width:100%}' +
    '.req button{background:#d9a441;color:#1a1204;border:0;border-radius:8px;padding:8px;font-weight:700;font-size:13px;cursor:pointer}.req button:disabled{opacity:.5;cursor:wait}' +
    '.req .ok{font-size:12.5px;color:#cfe8c0;line-height:1.5}.req .bad{font-size:12px;color:#ffb3a8}' +
    '.gen .wait{font-size:12px;color:#e8d9b8;line-height:1.5}.gen .genDl{display:block;text-align:center;background:#d9a441;color:#1a1204;border-radius:8px;padding:9px;font-weight:700;font-size:13px;text-decoration:none}' +
    '.cw{flex:0 0 160px;scroll-snap-align:start;display:flex;flex-direction:column;gap:5px}.cw .card{flex:1 1 auto}' +
    '.wb{background:none;border:1px solid #6b5522;color:#f0c46a;border-radius:8px;padding:5px;font-size:12px;font-weight:700;cursor:pointer}' +
    '.req textarea{background:#120f0b;color:#f3ead9;border:1px solid #33291c;border-radius:8px;padding:8px;font-size:16px;width:100%;min-height:60px;max-height:none;resize:vertical}' +
    '.wall{display:none;position:absolute;inset:0;background:#15110c;z-index:5;flex-direction:column}.wall.on{display:flex}' +
    '.wall .wh{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid #33291c;background:#1d1812}.wall .wh b{flex:1;font-size:13.5px;color:#f0c46a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.wall .wb2{flex:1;overflow-y:auto;overflow-x:hidden;min-width:0;padding:12px;display:flex;flex-direction:column;gap:9px}' +
    '.stage{position:relative;width:100%;background:#d8cfc0;border-radius:10px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}' +
    '.stage .wi{display:block;width:100%;height:auto;min-height:220px;object-fit:cover}' +
    '.stage .ai{position:absolute;cursor:grab;box-shadow:0 8px 22px rgba(0,0,0,.45);border:3px solid #1a1410;touch-action:none}' +
    '.wall label{font-size:11.5px;color:#a89a82}.wall input[type=range]{width:100%}' +
    '.wall input[type=number]{background:#120f0b;color:#f3ead9;border:1px solid #33291c;border-radius:8px;padding:7px;font-size:16px;width:100%}' +
    '.wall .pk,.wall .sv{background:#d9a441;color:#1a1204;border:0;border-radius:8px;padding:9px;font-weight:700;font-size:13px;cursor:pointer}.wall .sv{background:none;color:#f0c46a;border:1px solid #6b5522}' +
    '.wall .pv{font-size:11px;color:#a89a82}' +
    '.chips{display:flex;flex-wrap:wrap;gap:6px}.chip{background:#1d1812;border:1px solid #4a3a20;color:#f3ead9;border-radius:999px;padding:6px 12px;font-size:12.5px;cursor:pointer}' +
    '.dots{align-self:flex-start;display:flex;gap:4px;padding:10px 12px;background:#241d14;border:1px solid #33291c;border-radius:14px}' +
    '.dots i{width:6px;height:6px;border-radius:50%;background:#a89a82;animation:b 1.2s infinite}.dots i:nth-child(2){animation-delay:.15s}.dots i:nth-child(3){animation-delay:.3s}' +
    '@keyframes b{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}' +
    '.note{font-size:11px;color:#a89a82;padding:0 14px 6px;line-height:1.4}' +
    '.row{display:flex;gap:8px;padding:10px 12px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #33291c;background:#1d1812}' +
    'textarea{flex:1;resize:none;max-height:96px;min-height:40px;background:#120f0b;color:#f3ead9;border:1px solid #33291c;border-radius:10px;padding:9px 10px;font-size:16px;line-height:1.4}' +
    '.send{flex:none;background:#d9a441;color:#1a1204;border:0;border-radius:10px;padding:0 16px;font-weight:700;font-size:14px;cursor:pointer}.send:disabled{opacity:.5;cursor:wait}' +
    '@media(max-width:520px){.panel{position:fixed!important;inset:0!important;top:0!important;right:0!important;bottom:0!important;left:0!important;width:100vw!important;max-width:none!important;height:100%;height:100dvh!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:0 0 0 100vmax #15110c!important;padding-top:env(safe-area-inset-top);touch-action:auto}.fab.hid{display:none!important}.list{overscroll-behavior:contain}}' +
    '@media(prefers-reduced-motion:reduce){.list{scroll-behavior:auto}.dots i{animation:none;opacity:.7}}' +
    '</style>' +
    '<button class="fab" id="fab" type="button"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></button>' +
    '<section class="panel" id="panel" role="dialog" aria-modal="false">' +
    '<div class="head"><b id="title"></b><span class="badge" id="badge"></span><a class="hwa" id="hwa" target="_blank" rel="noopener" hidden><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3z"/></svg><span id="hwat"></span></a><button class="hbtn x" id="close" type="button">×</button></div>' +
    '<div class="list" id="list" aria-live="polite"></div>' +
    '<div class="wall" id="wall"><div class="wh"><button class="hbtn" id="wback" type="button"></button><b id="wtitle"></b></div>' +
    '<div class="wb2"><button class="pk" id="wpick" type="button"></button><input type="file" id="wfile" accept="image/*" hidden>' +
    '<div class="stage" id="stage"><img class="wi" id="wimg" alt=""><img class="ai" id="aimg" alt="" draggable="false"></div>' +
    '<div class="pv" id="whint"></div><input type="range" id="wsize" min="4" max="90" value="35">' +
    '<label id="wwl" for="wwidth"></label><input type="number" id="wwidth" min="30" max="3000" inputmode="numeric">' +
    '<button class="sv" id="wsave" type="button"></button><div class="pv" id="wpriv"></div></div></div>' +
    '<div class="note" id="note"></div>' +
    '<div class="prev" id="prev"><img id="previmg" alt=""><button type="button" id="prevx">×</button></div>' +
    '<form class="row" id="form"><button class="att" id="att" type="button"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg></button><button class="mic" id="micx" type="button" hidden><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><button class="mic" id="mic" type="button" hidden><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v4"/></svg></button><input type="file" id="file" accept="image/*" hidden><textarea id="input" rows="1" maxlength="600"></textarea><button class="send" id="send" type="submit"></button></form>' +
    '</section>';
  document.body.appendChild(host);
  // The theme shows a placeholder button right away; take its place, and open if it was tapped while loading.
  var stubEl = document.getElementById('quilloo-stub');
  if (stubEl) stubEl.parentNode.removeChild(stubEl);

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
      var pr = el('div', 'p'); var pb = el('bdi', '', p.price); pb.dir = 'ltr'; pr.appendChild(pb);
      if (p.was) { var ws = el('s'); var wb = el('bdi', '', p.was); wb.dir = 'ltr'; ws.appendChild(wb); pr.appendChild(ws); }
      c.appendChild(pr);
    }
    if (p.dims) c.appendChild(el('div', 'd', p.dims));
    if (p.promo && p.promo.code) { var pm = el('bdi', 'pm', t('promo').replace('{p}', p.promo.percent).replace('{c}', p.promo.code)); c.appendChild(pm); }
    if (!p.available) c.appendChild(el('div', 'so', t('soldout')));
    c.appendChild(el('div', 'go', t('view')));
    a.appendChild(c);
    if (!p.art || !p.image) return a;
    var w = el('div', 'cw'); w.appendChild(a);
    var wb = el('button', 'wb', t('wallBtn')); wb.type = 'button';
    wb.addEventListener('click', function () { openWall(p); });
    w.appendChild(wb);
    return w;
  }

  // Keep the visitor in their site language: /ar/..., /fr/... (links from the bot are in English paths).
  // Shopify gives the current language folder (/ar/, /pt/, /zh/...); fall back to reading the address.
  var ROOT = (window.Shopify && window.Shopify.routes && window.Shopify.routes.root) || '';
  var LOC = (ROOT.replace(/^\/|\/$/g, '') || (location.pathname.match(/^\/(ar|fr|de|es|ja|it|pt|pt-br|ru|tr|zh|zh-cn|ko|nl|hi|fa|id|pl|vi)(?=\/|$)/i) || [])[1] || '');
  var PROD = (location.pathname.match(/\/products\/([a-z0-9-]+)/i) || [])[1] || '';
  var pageArt = null;
  if (PROD) fetch(API + '/api/product?handle=' + encodeURIComponent(PROD)).then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) { if (d && d.image) { pageArt = { title: (document.querySelector('h1') || {}).textContent || d.title, image: d.image, dims: d.dims, art: true }; pageArt.title = String(pageArt.title).trim().slice(0, 120); if (panel.classList.contains('open')) render(); } }).catch(function () {});
  function localize(u) {
    try { var x = new URL(u); if (LOC && x.origin === location.origin && x.pathname.indexOf('/' + LOC + '/') !== 0) { x.pathname = '/' + LOC + x.pathname; } return x.href; } catch (e) { return u; }
  }

  function waEl(m) {
    var num = String(m.whatsapp || '').replace(/\D/g, '');
    var titles = (m.products || []).slice(0, 2).map(function (p) { return p.title; }).filter(Boolean);
    var txt = t('waMsg') + (titles.length ? '\n' + t('waAbout').replace('{t}', titles.join(' / ')) : '') + '\n' + location.href.split('#')[0];
    var a = el('a', 'wa');
    a.href = 'https://wa.me/' + num + '?text=' + encodeURIComponent(txt);
    a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>';
    a.appendChild(document.createTextNode(t('wa')));
    return a;
  }
  function linkEl(l) {
    var row = el('div', 'lnk');
    row.appendChild(el('div', 't', l.title));
    var ok = function (u) { return typeof u === 'string' && /^https:\/\//.test(u); };
    if (ok(l.url)) { var a = el('a', 'o', t('read')); a.href = localize(l.url); row.appendChild(a); }
    if (ok(l.pdf)) { var b = el('a', '', t('pdf')); b.href = l.pdf; b.target = '_blank'; b.rel = 'noopener'; row.appendChild(b); }
    return row;
  }

  function reqEl(m) {
    var box = el('form', 'req');
    if (m.reqSent) { box.appendChild(el('div', 'ok', t('reqDone'))); return box; }
    box.appendChild(el('b', '', t('reqTitle')));
    var l1 = el('label', '', t('reqSubject')), i1 = el('input'); i1.value = m.reqSubject || m.pattern.subject; i1.maxLength = 200; i1.required = true;
    var l2 = el('label', '', t('reqEmail')), i2 = el('input'); i2.type = 'email'; i2.maxLength = 200; i2.value = m.reqEmail || ''; i2.autocomplete = 'email';
    i1.addEventListener('input', function () { m.reqSubject = i1.value; persist(); });
    i2.addEventListener('input', function () { m.reqEmail = i2.value; persist(); });
    var b = el('button', '', t('reqSend')); b.type = 'submit';
    var bad = el('div', 'bad');
    box.appendChild(l1); box.appendChild(i1); box.appendChild(l2); box.appendChild(i2); box.appendChild(b); box.appendChild(bad);
    box.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (b.disabled) return;
      b.disabled = true; bad.textContent = '';
      try {
        var r = await fetch(API + '/api/pattern-request', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subject: i1.value, email: i2.value, level: m.pattern.level, lang: lang, page: location.href }) });
        var d = await r.json().catch(function () { return {}; });
        if (!r.ok) throw { code: d.error || 'GENERIC' };
        m.reqSent = true; persist(); render();
      } catch (er) { bad.textContent = errText((er && er.code) || 'GENERIC'); b.disabled = false; }
    });
    return box;
  }

  function comEl(m) {
    var box = el('form', 'req');
    if (m.comSent) { box.appendChild(el('div', 'ok', t('comDone'))); return box; }
    box.appendChild(el('b', '', t('comTitle')));
    var f = m.comForm || (m.comForm = { idea: m.commission, size: '', budget: '', name: '', email: '' });
    function field(key, label, tag, type) {
      box.appendChild(el('label', '', t(label)));
      var i = el(tag); if (type) i.type = type; i.value = f[key] || ''; i.maxLength = key === 'idea' ? 1000 : 200;
      i.addEventListener('input', function () { f[key] = i.value; persist(); });
      box.appendChild(i); return i;
    }
    field('idea', 'comIdea', 'textarea'); field('size', 'comSize', 'input'); field('budget', 'comBudget', 'input');
    field('name', 'comName', 'input'); var em = field('email', 'comEmail', 'input', 'email'); em.required = true; em.autocomplete = 'email';
    var b = el('button', '', t('comSend')); b.type = 'submit'; var bad = el('div', 'bad');
    box.appendChild(b); box.appendChild(bad);
    box.addEventListener('submit', async function (e) {
      e.preventDefault(); if (b.disabled) return;
      b.disabled = true; bad.textContent = '';
      try {
        var r = await fetch(API + '/api/commission-request', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idea: f.idea, size: f.size, budget: f.budget, name: f.name, email: f.email, lang: lang, page: location.href }) });
        var d = await r.json().catch(function () { return {}; });
        if (!r.ok) throw { code: d.error || 'GENERIC' };
        m.comSent = true; persist(); render();
      } catch (er) { bad.textContent = errText((er && er.code) || 'GENERIC'); b.disabled = false; }
    });
    return box;
  }

  // Wall preview: everything happens in the visitor's browser; the wall photo is never uploaded.
  var wallArt = null, wallUrl = '', pos = { x: 0.5, y: 0.42, w: 0.35 };
  function artCm(d) { var m = /(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)/.exec(d || ''); if (!m) return 0; var v = parseFloat(m[1]); if (/in/.test(d)) v *= 2.54; if (/mm/.test(d)) v /= 10; return v; }
  function placeArt() {
    var st = $('stage'), ai = $('aimg'), W = st.clientWidth, H = st.clientHeight;
    if (!W || !H || !ai.naturalWidth) return;
    var aw = pos.w * W, ah = aw * ai.naturalHeight / ai.naturalWidth;
    ai.style.width = aw + 'px'; ai.style.height = ah + 'px';
    ai.style.left = Math.max(-aw / 2, Math.min(W - aw / 2, pos.x * W - aw / 2)) + 'px';
    ai.style.top = Math.max(-ah / 2, Math.min(H - ah / 2, pos.y * H - ah / 2)) + 'px';
  }
  function openWall(p) {
    wallArt = p; pos = { x: 0.5, y: 0.42, w: 0.35 };
    $('wtitle').textContent = p.title; $('wback').textContent = t('wallClose'); $('wpick').textContent = t('wallPick');
    $('whint').textContent = t('wallHint'); $('wwl').textContent = t('wallWidth'); $('wsave').textContent = t('wallSave'); $('wpriv').textContent = t('wallPrivacy');
    $('wwidth').value = ''; $('wsize').value = 35; $('wsave').style.display = wallUrl ? '' : 'none';
    var ai = $('aimg'); ai.crossOrigin = 'anonymous'; ai.onload = placeArt; ai.src = p.image;
    if (!wallUrl) { $('wimg').removeAttribute('src'); $('wimg').style.height = '260px'; }
    $('wall').classList.add('on'); placeArt();
  }
  function closeWall() { $('wall').classList.remove('on'); }
  function setWall(file) {
    if (!file || !/^image\//.test(file.type)) return;
    if (wallUrl) URL.revokeObjectURL(wallUrl);
    wallUrl = URL.createObjectURL(file);
    var wi = $('wimg'); wi.style.height = ''; wi.onload = function () { placeArt(); fitScale(); }; wi.src = wallUrl;
    $('wsave').style.display = '';
  }
  function fitScale() {
    var wcm = parseFloat($('wwidth').value), acm = artCm(wallArt && wallArt.dims);
    if (wcm > 0 && acm > 0) { pos.w = Math.max(0.02, Math.min(0.95, acm / wcm)); $('wsize').value = Math.round(pos.w * 100); placeArt(); }
  }
  function saveWall() {
    var wi = $('wimg'), ai = $('aimg'), st = $('stage');
    if (!wi.naturalWidth || !ai.naturalWidth) return;
    try {
      var k = wi.naturalWidth / st.clientWidth, c = document.createElement('canvas');
      c.width = wi.naturalWidth; c.height = Math.round(st.clientHeight * k);
      var x = c.getContext('2d'); x.drawImage(wi, 0, 0, c.width, c.height);
      var l = parseFloat(ai.style.left) * k, tp = parseFloat(ai.style.top) * k, w = parseFloat(ai.style.width) * k, h = parseFloat(ai.style.height) * k;
      x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 22 * k; x.shadowOffsetY = 8 * k; x.fillStyle = '#1a1410'; x.fillRect(l, tp, w, h);
      x.shadowColor = 'transparent'; x.drawImage(ai, l + 3 * k, tp + 3 * k, w - 6 * k, h - 6 * k);
      var a = document.createElement('a'); a.download = 'yassersafy-on-my-wall.jpg'; a.href = c.toDataURL('image/jpeg', 0.9); a.click();
    } catch (e) { $('wsave').style.display = 'none'; }
  }

  // Photo: shrink on the visitor's device before sending (max 1024 px, JPEG).
  var pending = null;
  function shrink(file, max, q) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', q));
      };
      im.onerror = function () { URL.revokeObjectURL(u); rej(); };
      im.src = u;
    });
  }
  async function pickPhoto(file) {
    if (!file || !/^image\//.test(file.type)) return;
    try {
      var big = await shrink(file, 1024, 0.82), small = await shrink(file, 240, 0.7);
      pending = { mime: 'image/jpeg', data: big.split(',')[1], thumb: small };
      $('previmg').src = small; $('prev').classList.add('on');
      input.focus();
    } catch (e) { msgs.push({ role: 'assistant', content: '', err: 'IMAGE_BAD' }); render(); }
  }
  function clearPhoto() { pending = null; $('prev').classList.remove('on'); $('previmg').removeAttribute('src'); $('file').value = ''; }

  function render() {
    root.host.dir = RTL[lang] ? 'rtl' : 'ltr';
    panel.dir = RTL[lang] ? 'rtl' : 'ltr';
    panel.lang = lang;
    $('title').textContent = t('title');
    $('badge').textContent = t('ai');
    $('close').setAttribute('aria-label', t('close'));
    $('att').setAttribute('aria-label', t('photo')); $('att').title = t('photo');
    $('mic').setAttribute('aria-label', t('mic')); $('mic').title = t('mic');
    $('micx').setAttribute('aria-label', t('recX')); $('micx').title = t('recX');
    if (waNum) {
      $('hwa').hidden = false; $('hwat').textContent = t('waShort'); $('hwa').setAttribute('aria-label', t('wa'));
      $('hwa').href = 'https://wa.me/' + waNum + '?text=' + encodeURIComponent(t('waMsg') + (pageArt ? '\n' + t('waAbout').replace('{t}', pageArt.title) : '') + '\n' + location.href.split('#')[0]);
    }
    $('fab').setAttribute('aria-label', t('open'));
    $('note').textContent = t('note');
    if (!recState) input.placeholder = t('ph');
    sendBtn.textContent = t('send');
    list.textContent = '';
    vnByUrl = {};
    list.appendChild(el('div', 'm b', t('hello').replace('{a}', (RTL[lang] ? 'ياسر صفي' : artist) || '')));
    if (!msgs.length) {
      var chips = el('div', 'chips');
      if (pageArt) { var pw = el('button', 'chip', t('wallBtn')); pw.type = 'button'; pw.addEventListener('click', function () { openWall(pageArt); }); chips.appendChild(pw); }
      (PROD ? [t('chipPage')] : []).concat(t('chips')).forEach(function (c) {
        var b = el('button', 'chip', c); b.type = 'button';
        b.addEventListener('click', function () { send(c); });
        chips.appendChild(b);
      });
      list.appendChild(chips);
    }
    msgs.forEach(function (m, mi) {
      if (m.err) { list.appendChild(el('div', 'm e', errText(m.err))); return; }
      var bub = el('div', 'm ' + (m.role === 'user' ? 'u' : 'b'));
      if (m.thumb && /^data:image\/jpeg;base64,/.test(m.thumb)) { var ti = el('img', 'ph'); ti.src = m.thumb; ti.alt = ''; bub.appendChild(ti); }
      if (m.voice) {
        if (m.voice.url && live[m.voice.url]) bub.appendChild(vnEl(m.voice.url, m.voice.dur));
        else bub.appendChild(el('span', 'vlbl', '\uD83C\uDFA4 ' + t('voiceMsg')));
      } else {
        if (m.audio && live[m.audio.url]) bub.appendChild(vnEl(m.audio.url, m.audio.dur));
        else if (m.synth && window.speechSynthesis) bub.appendChild(synthEl(m));
        bub.appendChild(document.createTextNode(m.content));
      }
      bub.dir = 'auto';
      list.appendChild(bub);
      if (m.speaking) list.appendChild(el('div', 'vp', '\uD83C\uDF99 ' + t('voicePrep')));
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
      if (m.pattern && m.pattern.subject && m.role === 'assistant') { try { list.appendChild(genEl(m, 'g' + mi + ':' + m.pattern.subject)); } catch (ge) { console.warn('quilloo pattern', ge); } }
      if (m.commission) list.appendChild(comEl(m));
      if (m.whatsapp) list.appendChild(waEl(m));
    });
    if (busy) { var d = el('div', 'dots'); d.appendChild(el('i')); d.appendChild(el('i')); d.appendChild(el('i')); list.appendChild(d); }
    list.scrollTop = list.scrollHeight;
  }
  function persist() { set('sessionStorage', SKEY, JSON.stringify(msgs.slice(-30))); }

  async function send(text, voice) {
    text = (text || '').trim();
    var photo = voice ? null : pending;
    if (!text && photo) text = t('photoAsk');
    if (voice) text = '[voice message]';
    if (!text || busy) return;
    var um = voice ? { role: 'user', content: text, voice: { url: voice.url, dur: voice.dur } } : (photo ? { role: 'user', content: text, thumb: photo.thumb } : { role: 'user', content: text });
    msgs.push(um);
    if (!voice) clearPhoto();
    busy = true; sendBtn.disabled = true; if (!voice) input.value = ''; autosize(); render(); persist();
    var am = null;
    try {
      var history = msgs.filter(function (m) { return !m.err; }).slice(-10).map(function (m) { return { role: m.role, content: m.content }; });
      var body = { messages: history, lang: lang, path: location.pathname };
      if (photo) body.image = { mime: photo.mime, data: photo.data };
      if (voice) body.audio = { mime: voice.mime, data: voice.data };
      var r = await fetch(API + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      var data = await r.json().catch(function () { return {}; });
      if (!r.ok) throw { code: data.error || 'GENERIC' };
      if (voice && data.heard) um.content = String(data.heard).slice(0, 600);
      am = { role: 'assistant', content: data.reply || '', products: data.products || [], links: data.links || [], pattern: data.pattern || null, commission: data.commission || '', whatsapp: /^\d{8,15}$/.test(String(data.whatsapp || '')) ? String(data.whatsapp) : '' };
      if (voice && am.content) { am.speaking = true; am.say = String(data.speech || '').slice(0, 1500); }
      msgs.push(am);
    } catch (e) {
      msgs.push({ role: 'assistant', content: '', err: (e && e.code) || 'GENERIC' });
    } finally {
      busy = false; sendBtn.disabled = false; render(); persist();
      if (panel.classList.contains('open') && !voice) input.focus();
    }
    if (am && am.speaking) speak(am);
  }

  // Quilloo answers a voice message with a voice note (Gemini voice on the server; the phone's own voice if that fails).
  async function speak(m) {
    try {
      var r = await fetch(API + '/api/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: m.say || m.content, lang: lang }) });
      var d = await r.json().catch(function () { return {}; });
      if (!r.ok || !d.data) throw 0;
      var bin = atob(d.data), u8 = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      var mime = /^audio\/[a-z0-9.-]+$/.test(d.mime || '') ? d.mime : 'audio/wav';
      var url = URL.createObjectURL(new Blob([u8], { type: mime }));
      live[url] = 1;
      var dur = 0;
      if (mime === 'audio/wav' && u8.length > 44) { var rate = u8[24] | (u8[25] << 8) | (u8[26] << 16) | (u8[27] << 24); if (rate) dur = (u8.length - 44) / (rate * 2); }
      m.audio = { url: url, dur: dur };
    } catch (e) {
      if (window.speechSynthesis) m.synth = true;
    }
    m.speaking = false; delete m.say; render(); persist();
    if (m.audio && vnByUrl[m.audio.url]) playVN(vnByUrl[m.audio.url], true);
  }

  // A small voice-note player, like a chat app.
  var PLAY = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>';
  var PAUSE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
  var player = null, playingUrl = '', vnByUrl = {};
  function fmt(x) { x = Math.max(0, Math.round(x || 0)); return Math.floor(x / 60) + ':' + ('0' + (x % 60)).slice(-2); }
  function vnEl(url, dur) {
    var w = el('div', 'vn'); w.dir = 'ltr';
    var b = el('button', 'vb'); b.type = 'button';
    var bar = el('div', 'vbar'), f = el('i'); bar.appendChild(f);
    var tm = el('span', 'vt', fmt(dur));
    w.appendChild(b); w.appendChild(bar); w.appendChild(tm);
    w._u = url; w._b = b; w._f = f; w._t = tm; w._d = dur || 0;
    var on = player && playingUrl === url && !player.paused;
    b.innerHTML = on ? PAUSE : PLAY; b.setAttribute('aria-label', on ? t('pause') : t('play'));
    if (on && player.duration) { f.style.width = (player.currentTime / player.duration * 100) + '%'; tm.textContent = fmt(player.currentTime); }
    b.addEventListener('click', function () { playVN(w); });
    bar.addEventListener('click', function (e) {
      if (!player || playingUrl !== url || !player.duration) return;
      var rc = bar.getBoundingClientRect(); player.currentTime = Math.max(0, Math.min(1, (e.clientX - rc.left) / rc.width)) * player.duration;
    });
    vnByUrl[url] = w;
    return w;
  }
  function vnState(on) {
    var w = vnByUrl[playingUrl]; if (!w) return;
    w._b.innerHTML = on ? PAUSE : PLAY; w._b.setAttribute('aria-label', on ? t('pause') : t('play'));
  }
  function playVN(w, auto) {
    if (player && playingUrl === w._u) { if (player.paused) { var pp = player.play(); if (pp && pp.catch) pp.catch(function () {}); } else player.pause(); return; }
    if (player) { player.pause(); vnState(false); }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    player = new Audio(w._u); playingUrl = w._u;
    player.ontimeupdate = function () {
      var x = vnByUrl[playingUrl]; if (!x) return; var d = player.duration && isFinite(player.duration) ? player.duration : (x._d || 1);
      x._f.style.width = Math.min(100, player.currentTime / d * 100) + '%'; x._t.textContent = fmt(player.currentTime);
    };
    player.onplay = function () { vnState(true); };
    player.onpause = function () { vnState(false); };
    player.onended = function () { var x = vnByUrl[playingUrl]; vnState(false); if (x) { x._f.style.width = '0'; x._t.textContent = fmt(x._d || player.duration); } };
    var p = player.play(); if (p && p.catch) p.catch(function () { vnState(false); });
  }
  function synthEl(m) {
    var w = el('div', 'vn'); var b = el('button', 'vb'); b.type = 'button'; b.innerHTML = PLAY; b.setAttribute('aria-label', t('play'));
    w.appendChild(b); w.appendChild(el('span', 'vt', '\uD83D\uDD0A'));
    b.addEventListener('click', function () {
      var ss = window.speechSynthesis; if (player) player.pause();
      if (ss.speaking) { ss.cancel(); return; }
      var u = new SpeechSynthesisUtterance(m.content); u.lang = VLANG[lang] || 'en-US'; ss.speak(u);
    });
    return w;
  }

  function autosize() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 96) + 'px'; }
  // Voice messages: tap the mic to record, tap again to send (up to 45 seconds). The recording is sent as audio;
  // it is turned into a small 16 kHz WAV on the phone so every browser's recording format works.
  var VLANG = { ar: 'ar-EG', en: 'en-US', fr: 'fr-FR', de: 'de-DE', es: 'es-ES', it: 'it-IT', 'pt-br': 'pt-BR', ru: 'ru-RU', tr: 'tr-TR', 'zh-cn': 'zh-CN', ja: 'ja-JP', ko: 'ko-KR', nl: 'nl-NL', hi: 'hi-IN', fa: 'fa-IR', id: 'id-ID', pl: 'pl-PL', vi: 'vi-VN' };
  var recState = null, MAXREC = 45;
  var canRec = !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  function recUI(on) {
    $('mic').classList.toggle('on', on); $('micx').hidden = !on; $('att').hidden = on; input.disabled = on; sendBtn.disabled = on || busy;
    if (!on) input.placeholder = t('ph');
  }
  async function startRec() {
    var stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
    catch (e) { msgs.push({ role: 'assistant', content: '', err: e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? 'MICPERM' : 'MIC' }); render(); persist(); return; }
    var types = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'], mime = '';
    for (var i = 0; i < types.length; i++) { if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(types[i])) { mime = types[i]; break; } }
    var mr;
    try { mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream); }
    catch (e) { stream.getTracks().forEach(function (tr) { tr.stop(); }); msgs.push({ role: 'assistant', content: '', err: 'MIC' }); render(); persist(); return; }
    var st = { mr: mr, stream: stream, chunks: [], t0: Date.now(), cancel: false };
    recState = st;
    mr.ondataavailable = function (e) { if (e.data && e.data.size) st.chunks.push(e.data); };
    mr.onstop = function () { finishRec(st); };
    mr.start(250);
    recUI(true); input.value = ''; autosize();
    var tick = function () { var sec = (Date.now() - st.t0) / 1000; input.placeholder = t('rec').replace('{s}', fmt(sec)); if (sec >= MAXREC) stopRec(false); };
    tick(); st.timer = setInterval(tick, 500);
  }
  function stopRec(cancel) {
    var st = recState; if (!st) return;
    recState = null; st.cancel = cancel; st.dur = (Date.now() - st.t0) / 1000;
    clearInterval(st.timer);
    try { if (st.mr.state !== 'inactive') st.mr.stop(); } catch (e) {}
    st.stream.getTracks().forEach(function (tr) { tr.stop(); });
    recUI(false);
  }
  async function finishRec(st) {
    if (st.cancel) return;
    if (st.dur < 0.8 || !st.chunks.length) { msgs.push({ role: 'assistant', content: '', err: 'MIC' }); render(); persist(); return; }
    var blob = new Blob(st.chunks, { type: (st.mr.mimeType || st.chunks[0].type || 'audio/webm') });
    var wav = null;
    try { wav = await toWav16k(blob); } catch (e) { wav = null; }
    var out = wav || blob;
    var data = await new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { res(String(fr.result).split(',')[1] || ''); }; fr.onerror = function () { res(''); }; fr.readAsDataURL(out); });
    if (!data || data.length > 2400000) { msgs.push({ role: 'assistant', content: '', err: 'VOICE_BAD' }); render(); persist(); return; }
    var url = URL.createObjectURL(out); live[url] = 1;
    send('', { mime: wav ? 'audio/wav' : String(out.type || 'audio/webm').split(';')[0], data: data, url: url, dur: st.dur });
  }
  async function toWav16k(blob) {
    var AC = window.AudioContext || window.webkitAudioContext, OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!AC || !OAC) throw 0;
    var buf = await blob.arrayBuffer();
    var ac = new AC();
    var ab = await new Promise(function (res, rej) { var p = ac.decodeAudioData(buf, res, rej); if (p && p.then) p.then(res, rej); });
    try { ac.close(); } catch (e) {}
    var rate = 16000, len = Math.max(1, Math.ceil(ab.duration * rate));
    var oac = new OAC(1, len, rate), src = oac.createBufferSource();
    src.buffer = ab; src.connect(oac.destination); src.start(0);
    var rb = await new Promise(function (res, rej) { oac.oncomplete = function (e) { res(e.renderedBuffer); }; var p = oac.startRendering(); if (p && p.then) p.then(res, rej); });
    var d = rb.getChannelData(0), n = d.length, ab2 = new ArrayBuffer(44 + n * 2), v = new DataView(ab2);
    var w = function (o, str) { for (var i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    for (var i = 0; i < n; i++) { var x = Math.max(-1, Math.min(1, d[i])); v.setInt16(44 + i * 2, x < 0 ? x * 32768 : x * 32767, true); }
    return new Blob([ab2], { type: 'audio/wav' });
  }
  if (canRec) {
    $('mic').hidden = false;
    $('mic').addEventListener('click', function () { if (recState) stopRec(false); else if (!busy) startRec(); });
    $('micx').addEventListener('click', function () { stopRec(true); });
  }
  var MQ = window.matchMedia ? window.matchMedia('(max-width:520px)') : null;
  var lock = null;
  function lockPage(on) {
    var de = document.documentElement, b = document.body;
    if (on && !lock) {
      lock = { y: window.scrollY || de.scrollTop || 0, h: de.style.cssText, b: b.style.cssText };
      de.style.overflow = 'hidden'; de.style.overscrollBehavior = 'none';
      b.style.overflow = 'hidden'; b.style.position = 'fixed'; b.style.top = (-lock.y) + 'px'; b.style.left = '0'; b.style.right = '0'; b.style.width = '100%';
    } else if (!on && lock) {
      de.style.cssText = lock.h; b.style.cssText = lock.b; window.scrollTo(0, lock.y); lock = null;
    }
  }
  function toggle(open) {
    if (!open && recState) stopRec(true);
    panel.classList.toggle('open', open);
    $('fab').classList.toggle('hid', open);
    host.classList.toggle('qfull', !!(open && MQ && MQ.matches));
    lockPage(!!(open && MQ && MQ.matches));
    if (open) { render(); input.focus(); }
  }

  $('fab').addEventListener('click', function () { toggle(!panel.classList.contains('open')); });
  $('close').addEventListener('click', function () { toggle(false); $('fab').focus(); });
  window.Quilloo = { open: function () { toggle(true); } };
  document.addEventListener('click', function (e) { var b = e.target && e.target.closest && e.target.closest('[data-quilloo-open]'); if (b) { e.preventDefault(); toggle(true); } });
  $('att').addEventListener('click', function () { if (!busy) $('file').click(); });
  $('file').addEventListener('change', function () { pickPhoto(this.files && this.files[0]); });
  $('prevx').addEventListener('click', clearPhoto);
  $('wback').addEventListener('click', closeWall);
  $('wpick').addEventListener('click', function () { $('wfile').click(); });
  $('wfile').addEventListener('change', function () { setWall(this.files && this.files[0]); });
  $('wsize').addEventListener('input', function () { pos.w = this.value / 100; placeArt(); });
  $('wwidth').addEventListener('input', fitScale);
  $('wsave').addEventListener('click', saveWall);
  window.addEventListener('resize', placeArt);
  (function () {
    var ai = $('aimg'), drag = null;
    ai.addEventListener('pointerdown', function (e) { drag = { id: e.pointerId }; ai.setPointerCapture(e.pointerId); ai.style.cursor = 'grabbing'; e.preventDefault(); });
    ai.addEventListener('pointermove', function (e) {
      if (!drag) return; var r = $('stage').getBoundingClientRect();
      pos.x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); pos.y = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)); placeArt();
    });
    function end() { drag = null; ai.style.cursor = 'grab'; }
    ai.addEventListener('pointerup', end); ai.addEventListener('pointercancel', end);
  })();
  $('form').addEventListener('submit', function (e) { e.preventDefault(); send(input.value); });
  input.addEventListener('input', autosize);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(input.value); }
  });
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (recState) { stopRec(true); return; } toggle(false); $('fab').focus(); } });

  render();
  if (window.__quillooWanted) toggle(true);
  fetch(API + '/api/config').then(function (r) { return r.json(); }).then(function (c) { artist = c.artistName || ''; waNum = /^\d{8,15}$/.test(String(c.whatsapp || '')) ? String(c.whatsapp) : ''; render(); }).catch(function () {});
})();
