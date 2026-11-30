export type FindingLocale = "es" | "pt-BR" | "ar";
type Trio = Record<FindingLocale, string>;

export const FINDING_TITLES: Record<string, Trio> = {
  "seo.http_status": {
    "es": "Estado HTTP",
    "pt-BR": "Status HTTP",
    "ar": "حالة HTTP"
  },
  "seo.server_error": {
    "es": "Errores del servidor",
    "pt-BR": "Erros do servidor",
    "ar": "أخطاء الخادم"
  },
  "seo.redirect_chain": {
    "es": "Cadenas de redirección",
    "pt-BR": "Cadeias de redirecionamento",
    "ar": "سلاسل إعادة التوجيه"
  },
  "seo.https": {
    "es": "HTTPS",
    "pt-BR": "HTTPS",
    "ar": "HTTPS"
  },
  "seo.www_conflict": {
    "es": "WWW y sin WWW",
    "pt-BR": "WWW e sem WWW",
    "ar": "WWW ومن دون WWW"
  },
  "seo.robots_txt": {
    "es": "robots.txt",
    "pt-BR": "robots.txt",
    "ar": "robots.txt"
  },
  "seo.noindex": {
    "es": "Noindex",
    "pt-BR": "Noindex",
    "ar": "Noindex"
  },
  "seo.index_actual": {
    "es": "Indexación real",
    "pt-BR": "Indexação real",
    "ar": "الفهرسة الفعلية"
  },
  "seo.canonical": {
    "es": "Canonical",
    "pt-BR": "Canonical",
    "ar": "Canonical"
  },
  "seo.sitemap": {
    "es": "Sitemap",
    "pt-BR": "Sitemap",
    "ar": "Sitemap"
  },
  "seo.orphan_pages": {
    "es": "Páginas sin un enlace interno",
    "pt-BR": "Páginas sem um link interno",
    "ar": "صفحات بلا رابط داخلي"
  },
  "seo.crawl_depth": {
    "es": "Profundidad de clics",
    "pt-BR": "Profundidade de cliques",
    "ar": "عمق النقر"
  },
  "seo.duplicate_urls": {
    "es": "URLs duplicadas",
    "pt-BR": "URLs duplicados",
    "ar": "عناوين مكررة"
  },
  "seo.broken_internal": {
    "es": "Enlaces internos rotos",
    "pt-BR": "Links internos quebrados",
    "ar": "روابط داخلية معطلة"
  },
  "seo.empty_anchor": {
    "es": "Enlaces sin texto",
    "pt-BR": "Links sem texto",
    "ar": "روابط بلا نص"
  },
  "seo.title": {
    "es": "Título de la página",
    "pt-BR": "Título da página",
    "ar": "عنوان الصفحة"
  },
  "seo.title_relevance": {
    "es": "El título coincide con la página",
    "pt-BR": "O título corresponde à página",
    "ar": "العنوان يطابق الصفحة"
  },
  "seo.meta_description": {
    "es": "Descripción meta",
    "pt-BR": "Meta description",
    "ar": "الوصف التعريفي"
  },
  "seo.h1": {
    "es": "H1",
    "pt-BR": "H1",
    "ar": "H1"
  },
  "seo.heading_order": {
    "es": "Orden de los encabezados",
    "pt-BR": "Ordem dos títulos",
    "ar": "ترتيب العناوين"
  },
  "seo.thin_content": {
    "es": "Contenido escaso",
    "pt-BR": "Conteúdo escasso",
    "ar": "محتوى ضئيل"
  },
  "seo.duplicate_content": {
    "es": "Contenido duplicado",
    "pt-BR": "Conteúdo duplicado",
    "ar": "محتوى مكرر"
  },
  "seo.image_alt": {
    "es": "Texto alternativo de las imágenes",
    "pt-BR": "Texto alternativo das imagens",
    "ar": "النص البديل للصور"
  },
  "seo.url_clarity": {
    "es": "Claridad de la URL",
    "pt-BR": "Clareza do URL",
    "ar": "وضوح العنوان"
  },
  "seo.language": {
    "es": "Idioma de la página",
    "pt-BR": "Idioma da página",
    "ar": "لغة الصفحة"
  },
  "seo.viewport": {
    "es": "Viewport móvil",
    "pt-BR": "Viewport móvel",
    "ar": "عرض الجوال"
  },
  "seo.hreflang": {
    "es": "Idiomas alternativos",
    "pt-BR": "Idiomas alternativos",
    "ar": "اللغات البديلة"
  },
  "seo.js_only": {
    "es": "Contenido que depende de JavaScript",
    "pt-BR": "Conteúdo que depende de JavaScript",
    "ar": "محتوى يعتمد على JavaScript"
  },
  "seo.platform": {
    "es": "Tecnología del sitio",
    "pt-BR": "Tecnologia do site",
    "ar": "تقنية الموقع"
  },
  "seo.html_weight": {
    "es": "Peso del HTML",
    "pt-BR": "Peso do HTML",
    "ar": "حجم HTML"
  },
  "seo.core_web_vitals": {
    "es": "Core Web Vitals",
    "pt-BR": "Core Web Vitals",
    "ar": "Core Web Vitals"
  },
  "seo.jsonld_syntax": {
    "es": "Sintaxis de los datos estructurados",
    "pt-BR": "Sintaxe dos dados estruturados",
    "ar": "تركيب البيانات المنظمة"
  },
  "seo.jsonld_fields": {
    "es": "Campos obligatorios del esquema",
    "pt-BR": "Campos obrigatórios do schema",
    "ar": "الحقول المطلوبة في المخطط"
  },
  "seo.jsonld_visible": {
    "es": "Coincide con el contenido visible",
    "pt-BR": "Corresponde ao conteúdo visível",
    "ar": "يطابق المحتوى الظاهر"
  },
  "geo.search_crawlers": {
    "es": "Acceso de los rastreadores de búsqueda",
    "pt-BR": "Acesso dos rastreadores de busca",
    "ar": "وصول برامج زحف البحث"
  },
  "geo.training_crawlers": {
    "es": "Rastreadores de entrenamiento",
    "pt-BR": "Rastreadores de treinamento",
    "ar": "برامج زحف التدريب"
  },
  "geo.cdn_block": {
    "es": "Bloqueo en la CDN",
    "pt-BR": "Bloqueio na CDN",
    "ar": "حظر شبكة CDN"
  },
  "geo.image_only_facts": {
    "es": "Datos que quizá existen solo en una imagen",
    "pt-BR": "Dados que talvez existam só numa imagem",
    "ar": "بيانات قد تكون موجودة في صورة فقط"
  },
  "geo.entity_who": {
    "es": "Quién está detrás del sitio",
    "pt-BR": "Quem está por trás do site",
    "ar": "من يقف خلف الموقع"
  },
  "geo.entity_offer": {
    "es": "Qué ofrece el negocio",
    "pt-BR": "O que o negócio oferece",
    "ar": "ما الذي يقدّمه النشاط"
  },
  "geo.contact": {
    "es": "Datos de contacto",
    "pt-BR": "Dados de contato",
    "ar": "بيانات الاتصال"
  },
  "geo.name_consistency": {
    "es": "Coherencia del nombre",
    "pt-BR": "Consistência do nome",
    "ar": "ثبات الاسم"
  },
  "geo.contradictions": {
    "es": "Contradicciones entre páginas",
    "pt-BR": "Contradições entre páginas",
    "ar": "تناقض بين الصفحات"
  },
  "geo.citability": {
    "es": "Preparación para ser citado",
    "pt-BR": "Prontidão para citação",
    "ar": "الجاهزية للاقتباس"
  },
  "geo.llms_txt": {
    "es": "llms.txt",
    "pt-BR": "llms.txt",
    "ar": "llms.txt"
  },
  "geo.external_signals": {
    "es": "Menciones externas",
    "pt-BR": "Menções externas",
    "ar": "إشارات خارجية"
  },
  "geo.audience": {
    "es": "El público en el texto",
    "pt-BR": "O público no texto",
    "ar": "الجمهور في النص"
  },
  "geo.market": {
    "es": "El mercado o la región en el texto",
    "pt-BR": "O mercado ou a região no texto",
    "ar": "السوق أو المنطقة في النص"
  },
  "aeo.questions": {
    "es": "Preguntas y respuestas",
    "pt-BR": "Perguntas e respostas",
    "ar": "أسئلة وأجوبة"
  },
  "aeo.direct_answers": {
    "es": "La respuesta junto a la pregunta",
    "pt-BR": "A resposta ao lado da pergunta",
    "ar": "الإجابة بجانب السؤال"
  },
  "aeo.answer_quality": {
    "es": "Calidad de la respuesta",
    "pt-BR": "Qualidade da resposta",
    "ar": "جودة الإجابة"
  },
  "seo.page_intent": {
    "es": "Ajuste al tipo de página",
    "pt-BR": "Adequação ao tipo de página",
    "ar": "ملاءمة نوع الصفحة"
  },
  "aeo.pricing_context": {
    "es": "Contexto de la página de precios",
    "pt-BR": "Contexto da página de preços",
    "ar": "سياق صفحة الأسعار"
  },
  "aeo.service_explanation": {
    "es": "Explicación de la página de servicio",
    "pt-BR": "Explicação da página de serviço",
    "ar": "شرح صفحة الخدمة"
  },
  "aeo.suggested_questions": {
    "es": "Preguntas a partir del contenido",
    "pt-BR": "Perguntas a partir do conteúdo",
    "ar": "أسئلة مستمدة من المحتوى"
  },
  "aeo.useful_copy": {
    "es": "Texto útil",
    "pt-BR": "Texto útil",
    "ar": "نص مفيد"
  }
};

export const FINDING_PHRASES: Record<string, Trio> = {
  "Some fetched URLs returned 404 or 410.": {
    "es": "Algunas URLs leídas devolvieron 404 o 410.",
    "pt-BR": "Alguns URLs lidos devolveram 404 ou 410.",
    "ar": "بعض العناوين التي قُرئت أعادت 404 أو 410."
  },
  "Pages that were read returned a usable status.": {
    "es": "Las páginas que se leyeron devolvieron un estado utilizable.",
    "pt-BR": "As páginas que foram lidas devolveram um status utilizável.",
    "ar": "الصفحات التي قُرئت أعادت حالة قابلة للاستخدام."
  },
  "Fix or remove links to removed URLs. Redirect only when a real destination exists.": {
    "es": "Corrijan o quiten los enlaces a URLs eliminadas. Redirijan solo cuando exista un destino real.",
    "pt-BR": "Corrijam ou removam links para URLs removidos. Redirecionem só quando houver um destino real.",
    "ar": "صحّحوا الروابط إلى العناوين المحذوفة أو أزيلوها. أعيدوا التوجيه فقط عندما يوجد مقصد حقيقي."
  },
  "Some URLs returned a server error.": {
    "es": "Algunas URLs devolvieron un error del servidor.",
    "pt-BR": "Alguns URLs devolveram um erro do servidor.",
    "ar": "بعض العناوين أعادت خطأ من الخادم."
  },
  "No 5xx status was seen on fetched pages.": {
    "es": "No se vio un estado 5xx en las páginas leídas.",
    "pt-BR": "Não foi visto um status 5xx nas páginas lidas.",
    "ar": "لم تظهر حالة 5xx في الصفحات التي قُرئت."
  },
  "Check the URLs that failed before drawing conclusions about their content.": {
    "es": "Revisen las URLs que fallaron antes de sacar conclusiones sobre su contenido.",
    "pt-BR": "Verifiquem os URLs que falharam antes de concluir sobre o conteúdo deles.",
    "ar": "راجعوا العناوين التي فشلت قبل استنتاج شيء عن محتواها."
  },
  "Some URLs redirect more than once.": {
    "es": "Algunas URLs redirigen más de una vez.",
    "pt-BR": "Alguns URLs redirecionam mais de uma vez.",
    "ar": "بعض العناوين تعيد التوجيه أكثر من مرة."
  },
  "No chain longer than one redirect was seen.": {
    "es": "No se vio una cadena de más de una redirección.",
    "pt-BR": "Não foi vista uma cadeia com mais de um redirecionamento.",
    "ar": "لم تظهر سلسلة أطول من إعادة توجيه واحدة."
  },
  "Redirect straight to the final URL.": {
    "es": "Redirijan directamente a la URL final.",
    "pt-BR": "Redirecionem direto para o URL final.",
    "ar": "أعيدوا التوجيه مباشرة إلى العنوان النهائي."
  },
  "Some pages stayed on HTTP.": {
    "es": "Algunas páginas siguieron en HTTP.",
    "pt-BR": "Algumas páginas continuaram em HTTP.",
    "ar": "بعض الصفحات بقيت على HTTP."
  },
  "Fetched pages opened over HTTPS.": {
    "es": "Las páginas leídas se abrieron por HTTPS.",
    "pt-BR": "As páginas lidas abriram por HTTPS.",
    "ar": "الصفحات التي قُرئت فُتحت عبر HTTPS."
  },
  "Redirect the HTTP version to HTTPS.": {
    "es": "Redirijan la versión HTTP a HTTPS.",
    "pt-BR": "Redirecionem a versão HTTP para HTTPS.",
    "ar": "أعيدوا توجيه نسخة HTTP إلى HTTPS."
  },
  "Both the www and non-www hosts returned a page without settling on one host.": {
    "es": "Los hosts con www y sin www devolvieron una página sin quedarse en un solo host.",
    "pt-BR": "Os hosts com www e sem www devolveram uma página sem se fixarem num só host.",
    "ar": "المضيفان مع www ومن دونه أعادا صفحة من دون الاستقرار على مضيف واحد."
  },
  "The probe did not find two live hosts.": {
    "es": "La prueba no encontró dos hosts activos.",
    "pt-BR": "A sondagem não encontrou dois hosts ativos.",
    "ar": "لم يجد الفحص مضيفين نشطين."
  },
  "Choose one host and redirect the other to it.": {
    "es": "Elijan un host y redirijan el otro hacia él.",
    "pt-BR": "Escolham um host e redirecionem o outro para ele.",
    "ar": "اختاروا مضيفًا واحدًا وأعيدوا توجيه الآخر إليه."
  },
  "A robots.txt file was read.": {
    "es": "Se leyó un archivo robots.txt.",
    "pt-BR": "Um arquivo robots.txt foi lido.",
    "ar": "قُرئ ملف robots.txt."
  },
  "No robots rules were read. The default is to allow crawling. That is not proof that a search engine crawls the site.": {
    "es": "No se leyeron reglas de robots. Lo predeterminado es permitir el rastreo. Eso no demuestra que un buscador rastree el sitio.",
    "pt-BR": "Não foram lidas regras de robots. O padrão é permitir o rastreamento. Isso não prova que um buscador rastreie o site.",
    "ar": "لم تُقرأ قواعد robots. الوضع الافتراضي هو السماح بالزحف. هذا لا يثبت أن محرك بحث يزحف إلى الموقع."
  },
  "If some areas should not be crawled, publish a clear robots.txt.": {
    "es": "Si algunas zonas no deben rastrearse, publiquen un robots.txt claro.",
    "pt-BR": "Se algumas áreas não devem ser rastreadas, publiquem um robots.txt claro.",
    "ar": "إذا كانت هناك مناطق لا ينبغي زحفها، انشروا robots.txt واضحًا."
  },
  "Some pages send noindex. They do not look eligible for indexing. This does not say whether they are indexed.": {
    "es": "Algunas páginas envían noindex. No parecen aptas para indexarse. Esto no dice si están indexadas.",
    "pt-BR": "Algumas páginas enviam noindex. Elas não parecem elegíveis para indexação. Isso não diz se estão indexadas.",
    "ar": "بعض الصفحات ترسل noindex. لا تبدو مؤهلة للفهرسة. هذا لا يقول إن كانت مفهرسة."
  },
  "No noindex directive was found on checked pages.": {
    "es": "No se encontró una directiva noindex en las páginas revisadas.",
    "pt-BR": "Não foi encontrada uma diretiva noindex nas páginas verificadas.",
    "ar": "لم يُعثر على توجيه noindex في الصفحات التي فُحصت."
  },
  "Keep noindex only on pages that should stay out of search.": {
    "es": "Dejen noindex solo en las páginas que deben quedar fuera de la búsqueda.",
    "pt-BR": "Mantenham noindex só nas páginas que devem ficar fora da busca.",
    "ar": "أبقوا noindex فقط على الصفحات التي يجب أن تبقى خارج البحث."
  },
  "The scan separates a readable page from a page that looks indexable. It does not know whether Google indexed it without Search Console.": {
    "es": "El análisis separa una página legible de una que parece indexable. No sabe si Google la indexó sin Search Console.",
    "pt-BR": "A varredura separa uma página legível de uma que parece indexável. Ela não sabe se o Google a indexou sem o Search Console.",
    "ar": "يفصل الفحص صفحة مقروءة عن صفحة تبدو قابلة للفهرسة. لا يعرف إن كان Google قد فهرسها من دون Search Console."
  },
  "Connect Search Console when index, impression, and click data is needed.": {
    "es": "Conecten Search Console cuando hagan falta datos de índice, impresiones y clics.",
    "pt-BR": "Conectem o Search Console quando forem necessários dados de índice, impressões e cliques.",
    "ar": "صلوا Search Console عندما تحتاجون بيانات الفهرس ومرات الظهور والنقرات."
  },
  "Point at one valid URL on the same site, or omit the tag when it is not needed.": {
    "es": "Apunten a una URL válida del mismo sitio, u omitan la etiqueta cuando no haga falta.",
    "pt-BR": "Aponhem para um URL válido do mesmo site, ou omitam a tag quando ela não for necessária.",
    "ar": "أشروا إلى عنوان صالح في الموقع نفسه، أو احذفوا الوسم عندما لا تكون هناك حاجة إليه."
  },
  "No readable sitemap was found. The site can still be crawled from links.": {
    "es": "No se encontró un sitemap legible. El sitio aún puede rastrearse desde los enlaces.",
    "pt-BR": "Não foi encontrado um sitemap legível. O site ainda pode ser rastreado pelos links.",
    "ar": "لم يُعثر على sitemap قابل للقراءة. ما زال يمكن زحف الموقع من الروابط."
  },
  "Publish a sitemap for pages that should be found, without blocked or broken URLs.": {
    "es": "Publiquen un sitemap de las páginas que deben encontrarse, sin URLs bloqueadas o rotas.",
    "pt-BR": "Publiquem um sitemap das páginas que devem ser encontradas, sem URLs bloqueados ou quebrados.",
    "ar": "انشروا sitemap للصفحات التي ينبغي العثور عليها، من دون عناوين محظورة أو معطلة."
  },
  "Sitemap URLs had no internal link in this crawl.": {
    "es": "Había URLs del sitemap sin un enlace interno en este rastreo.",
    "pt-BR": "Havia URLs do sitemap sem um link interno neste rastreamento.",
    "ar": "كانت عناوين في sitemap بلا رابط داخلي في هذا الزحف."
  },
  "No sitemap URL was left without an internal link.": {
    "es": "Ninguna URL del sitemap quedó sin un enlace interno.",
    "pt-BR": "Nenhum URL do sitemap ficou sem um link interno.",
    "ar": "لم يبقَ عنوان في sitemap بلا رابط داخلي."
  },
  "Link important pages from navigation or from a relevant page.": {
    "es": "Enlacen las páginas importantes desde la navegación o desde una página relacionada.",
    "pt-BR": "Liguem as páginas importantes a partir da navegação ou de uma página relacionada.",
    "ar": "اربطوا الصفحات المهمة من التنقل أو من صفحة ذات صلة."
  },
  "Some pages were found four or more clicks deep.": {
    "es": "Algunas páginas se encontraron a cuatro clics o más.",
    "pt-BR": "Algumas páginas foram encontradas a quatro cliques ou mais.",
    "ar": "وُجدت بعض الصفحات على عمق أربع نقرات أو أكثر."
  },
  "Fetched pages were close to the start URL.": {
    "es": "Las páginas leídas estaban cerca de la URL inicial.",
    "pt-BR": "As páginas lidas estavam perto do URL inicial.",
    "ar": "الصفحات التي قُرئت كانت قريبة من عنوان البداية."
  },
  "Bring important pages closer to the main navigation.": {
    "es": "Acerquen las páginas importantes a la navegación principal.",
    "pt-BR": "Aproximem as páginas importantes da navegação principal.",
    "ar": "قرّبوا الصفحات المهمة من التنقل الرئيسي."
  },
  "Several URLs collapsed to the same target after tracking parameters were removed.": {
    "es": "Varias URLs coincidieron en el mismo destino al quitar los parámetros de seguimiento.",
    "pt-BR": "Vários URLs coincidiram no mesmo destino depois de remover os parâmetros de rastreamento.",
    "ar": "تطابقت عدة عناوين على المقصد نفسه بعد إزالة معلمات التتبع."
  },
  "No duplicate URLs remained after tracking parameters were removed.": {
    "es": "No quedaron URLs duplicadas al quitar los parámetros de seguimiento.",
    "pt-BR": "Não restaram URLs duplicados depois de remover os parâmetros de rastreamento.",
    "ar": "لم تبقَ عناوين مكررة بعد إزالة معلمات التتبع."
  },
  "Redirect parameter variants to the stable URL, or set a canonical.": {
    "es": "Redirijan las variantes con parámetros a la URL estable, o definan un canonical.",
    "pt-BR": "Redirecionem as variantes com parâmetros para o URL estável, ou definam um canonical.",
    "ar": "أعيدوا توجيه نسخ المعلمات إلى العنوان الثابت، أو عيّنوا canonical."
  },
  "Internal links point at a URL that returned 404 or 410.": {
    "es": "Hay enlaces internos que apuntan a una URL que devolvió 404 o 410.",
    "pt-BR": "Links internos apontam para um URL que devolveu 404 ou 410.",
    "ar": "روابط داخلية تشير إلى عنوان أعاد 404 أو 410."
  },
  "No internal link pointed at a broken fetched URL.": {
    "es": "Ningún enlace interno apuntaba a una URL leída que estuviera rota.",
    "pt-BR": "Nenhum link interno apontava para um URL lido que estivesse quebrado.",
    "ar": "لم يشر رابط داخلي إلى عنوان مقروء ومعطل."
  },
  "Update the link or restore the page.": {
    "es": "Actualicen el enlace o restauren la página.",
    "pt-BR": "Atualizem o link ou restaurem a página.",
    "ar": "حدّثوا الرابط أو أعيدوا الصفحة."
  },
  "Some internal links have no visible text.": {
    "es": "Algunos enlaces internos no tienen texto visible.",
    "pt-BR": "Alguns links internos não têm texto visível.",
    "ar": "بعض الروابط الداخلية بلا نص ظاهر."
  },
  "Checked internal links have text.": {
    "es": "Los enlaces internos revisados tienen texto.",
    "pt-BR": "Os links internos verificados têm texto.",
    "ar": "الروابط الداخلية التي فُحصت لها نص."
  },
  "Give each link text that describes the destination.": {
    "es": "Den a cada enlace un texto que describa el destino.",
    "pt-BR": "Deem a cada link um texto que descreva o destino.",
    "ar": "أعطوا كل رابط نصًا يصف المقصد."
  },
  "A page has no title tag.": {
    "es": "Una página no tiene etiqueta title.",
    "pt-BR": "Uma página não tem a tag title.",
    "ar": "صفحة بلا وسم title."
  },
  "Several pages share one title.": {
    "es": "Varias páginas comparten un mismo título.",
    "pt-BR": "Várias páginas compartilham um mesmo título.",
    "ar": "عدة صفحات تشترك في عنوان واحد."
  },
  "Checked pages have a title, with no duplicate observed.": {
    "es": "Las páginas revisadas tienen título y no se observó un duplicado.",
    "pt-BR": "As páginas verificadas têm título e não foi observado um duplicado.",
    "ar": "الصفحات التي فُحصت لها عنوان، ولم يُلاحظ تكرار."
  },
  "Write a title that describes that page. There is no fixed character limit in this check.": {
    "es": "Escriban un título que describa esa página. Esta prueba no fija un límite de caracteres.",
    "pt-BR": "Escrevam um título que descreva essa página. Esta verificação não fixa um limite de caracteres.",
    "ar": "اكتبوا عنوانًا يصف تلك الصفحة. هذا الفحص لا يفرض حدًا لعدد الأحرف."
  },
  "The title shares no meaningful word with the H1. That is a signal, not proof the title is wrong.": {
    "es": "El título no comparte ninguna palabra significativa con el H1. Es una señal, no una prueba de que el título esté mal.",
    "pt-BR": "O título não compartilha nenhuma palavra significativa com o H1. É um sinal, não uma prova de que o título esteja errado.",
    "ar": "العنوان لا يشارك H1 أي كلمة ذات معنى. هذه إشارة، وليست دليلًا على أن العنوان خاطئ."
  },
  "No clear gap between title and H1 was found.": {
    "es": "No se encontró una brecha clara entre el título y el H1.",
    "pt-BR": "Não foi encontrada uma lacuna clara entre o título e o H1.",
    "ar": "لم يُعثر على فجوة واضحة بين العنوان وH1."
  },
  "Make sure the title describes the same subject as the page.": {
    "es": "Asegúrense de que el título describa el mismo tema que la página.",
    "pt-BR": "Garantam que o título descreva o mesmo assunto da página.",
    "ar": "تأكدوا أن العنوان يصف الموضوع نفسه الذي تصفه الصفحة."
  },
  "Some pages have no meta description.": {
    "es": "Algunas páginas no tienen meta description.",
    "pt-BR": "Algumas páginas não têm meta description.",
    "ar": "بعض الصفحات بلا meta description."
  },
  "Several pages share one description.": {
    "es": "Varias páginas comparten una misma descripción.",
    "pt-BR": "Várias páginas compartilham uma mesma descrição.",
    "ar": "عدة صفحات تشترك في وصف واحد."
  },
  "Checked pages have their own description.": {
    "es": "Las páginas revisadas tienen su propia descripción.",
    "pt-BR": "As páginas verificadas têm a própria descrição.",
    "ar": "الصفحات التي فُحصت لها وصفها الخاص."
  },
  "Write a short description of the page. A search engine may choose different text.": {
    "es": "Escriban una descripción breve de la página. Un buscador puede elegir otro texto.",
    "pt-BR": "Escrevam uma descrição curta da página. Um buscador pode escolher outro texto.",
    "ar": "اكتبوا وصفًا قصيرًا للصفحة. قد يختار محرك البحث نصًا آخر."
  },
  "A page has no H1.": {
    "es": "Una página no tiene H1.",
    "pt-BR": "Uma página não tem H1.",
    "ar": "صفحة بلا H1."
  },
  "A page has more than one H1. That is not an automatic failure and depends on the page.": {
    "es": "Una página tiene más de un H1. Eso no es un fallo automático y depende de la página.",
    "pt-BR": "Uma página tem mais de um H1. Isso não é uma falha automática e depende da página.",
    "ar": "صفحة فيها أكثر من H1. هذا ليس إخفاقًا تلقائيًا ويعتمد على الصفحة."
  },
  "Checked pages have an H1.": {
    "es": "Las páginas revisadas tienen un H1.",
    "pt-BR": "As páginas verificadas têm um H1.",
    "ar": "الصفحات التي فُحصت لها H1."
  },
  "Give the page a clear main heading. More than one H1 needs judgment, not an automatic fix.": {
    "es": "Den a la página un encabezado principal claro. Más de un H1 exige criterio, no una corrección automática.",
    "pt-BR": "Deem à página um título principal claro. Mais de um H1 pede critério, não uma correção automática.",
    "ar": "أعطوا الصفحة عنوانًا رئيسيًا واضحًا. أكثر من H1 يحتاج تقديرًا، لا إصلاحًا تلقائيًا."
  },
  "A heading level is skipped, for example H1 to H3.": {
    "es": "Se salta un nivel de encabezado, por ejemplo de H1 a H3.",
    "pt-BR": "Um nível de título é pulado, por exemplo de H1 para H3.",
    "ar": "يُتخطى مستوى عنوان، مثل الانتقال من H1 إلى H3."
  },
  "No skipped heading level was found.": {
    "es": "No se encontró un nivel de encabezado saltado.",
    "pt-BR": "Não foi encontrado um nível de título pulado.",
    "ar": "لم يُعثر على مستوى عنوان متخطى."
  },
  "Keep levels in sequence when that matches the content.": {
    "es": "Mantengan los niveles en secuencia cuando eso coincida con el contenido.",
    "pt-BR": "Mantenham os níveis em sequência quando isso corresponder ao conteúdo.",
    "ar": "أبقوا المستويات متسلسلة عندما يطابق ذلك المحتوى."
  },
  "A page has fewer than 80 visible words. That is not a full quality score.": {
    "es": "Una página tiene menos de 80 palabras visibles. Eso no es una puntuación completa de calidad.",
    "pt-BR": "Uma página tem menos de 80 palavras visíveis. Isso não é uma pontuação completa de qualidade.",
    "ar": "صفحة فيها أقل من 80 كلمة ظاهرة. هذه ليست درجة جودة كاملة."
  },
  "The raw HTML is short and the page looks JavaScript-dependent. Rendering did not finish, so the page was not marked thin.": {
    "es": "El HTML en bruto es corto y la página parece depender de JavaScript. El renderizado no terminó, así que la página no se marcó como escasa.",
    "pt-BR": "O HTML bruto é curto e a página parece depender de JavaScript. A renderização não terminou, então a página não foi marcada como escassa.",
    "ar": "HTML الخام قصير والصفحة تبدو معتمدة على JavaScript. لم يكتمل العرض، لذلك لم تُعلَّم الصفحة كمحتوى ضئيل."
  },
  "Checked pages have more than the thin-content threshold.": {
    "es": "Las páginas revisadas superan el umbral de contenido escaso.",
    "pt-BR": "As páginas verificadas passam do limite de conteúdo escasso.",
    "ar": "الصفحات التي فُحصت تتجاوز عتبة المحتوى الضئيل."
  },
  "Add a real explanation of what the page offers, only where information is missing.": {
    "es": "Añadan una explicación real de lo que ofrece la página, solo donde falte información.",
    "pt-BR": "Acrescentem uma explicação real do que a página oferece, só onde faltar informação.",
    "ar": "أضيفوا شرحًا حقيقيًا لما تقدمه الصفحة، فقط حيث تنقص المعلومة."
  },
  "The opening text is the same on more than one page.": {
    "es": "El texto inicial es el mismo en más de una página.",
    "pt-BR": "O texto inicial é o mesmo em mais de uma página.",
    "ar": "النص الافتتاحي هو نفسه في أكثر من صفحة."
  },
  "No identical opening text was found.": {
    "es": "No se encontró un texto inicial idéntico.",
    "pt-BR": "Não foi encontrado um texto inicial idêntico.",
    "ar": "لم يُعثر على نص افتتاحي متطابق."
  },
  "Give each page its own explanation, or consolidate duplicate URLs.": {
    "es": "Den a cada página su propia explicación, o unifiquen las URLs duplicadas.",
    "pt-BR": "Deem a cada página a própria explicação, ou unifiquem os URLs duplicados.",
    "ar": "أعطوا كل صفحة شرحها، أو ادمجوا العناوين المكررة."
  },
  "Some images have no alt. Images marked decorative are not counted.": {
    "es": "Algunas imágenes no tienen alt. Las marcadas como decorativas no se cuentan.",
    "pt-BR": "Algumas imagens não têm alt. As marcadas como decorativas não entram na conta.",
    "ar": "بعض الصور بلا alt. الصور المعلَّمة للزخرفة لا تُحتسب."
  },
  "Checked images have alt text or are marked decorative.": {
    "es": "Las imágenes revisadas tienen texto alt o están marcadas como decorativas.",
    "pt-BR": "As imagens verificadas têm texto alt ou estão marcadas como decorativas.",
    "ar": "الصور التي فُحصت لها نص alt أو معلَّمة للزخرفة."
  },
  "Describe an image that carries information. Leave alt empty only for decoration.": {
    "es": "Describan una imagen que aporte información. Dejen alt vacío solo si es decoración.",
    "pt-BR": "Descrevam uma imagem que traz informação. Deixem alt vazio só para decoração.",
    "ar": "صفوا الصورة التي تحمل معلومة. اتركوا alt فارغًا للزخرفة فقط."
  },
  "A URL has a long query or only a numeric id.": {
    "es": "Una URL tiene una consulta larga o solo un id numérico.",
    "pt-BR": "Um URL tem uma consulta longa ou apenas um id numérico.",
    "ar": "عنوان فيه استعلام طويل أو معرّف رقمي فقط."
  },
  "Checked URLs are readable.": {
    "es": "Las URLs revisadas se pueden leer.",
    "pt-BR": "Os URLs verificados são legíveis.",
    "ar": "العناوين التي فُحصت مقروءة."
  },
  "Prefer a path that describes the page. Do not change a live URL without a redirect.": {
    "es": "Prefieran una ruta que describa la página. No cambien una URL activa sin una redirección.",
    "pt-BR": "Prefiram um caminho que descreva a página. Não mudem um URL ativo sem um redirecionamento.",
    "ar": "فضّلوا مسارًا يصف الصفحة. لا تغيّروا عنوانًا منشورًا من دون إعادة توجيه."
  },
  "The html language is missing, or it does not match the visible script.": {
    "es": "Falta el idioma del html, o no coincide con el alfabeto visible.",
    "pt-BR": "O idioma do html está ausente, ou não corresponde à escrita visível.",
    "ar": "لغة html ناقصة، أو لا تطابق الكتابة الظاهرة."
  },
  "The html language matches the script that was checked.": {
    "es": "El idioma del html coincide con el alfabeto que se revisó.",
    "pt-BR": "O idioma do html corresponde à escrita que foi verificada.",
    "ar": "لغة html تطابق الكتابة التي فُحصت."
  },
  "Set lang to the language of the page.": {
    "es": "Definan lang con el idioma de la página.",
    "pt-BR": "Definam lang com o idioma da página.",
    "ar": "عيّنوا lang على لغة الصفحة."
  },
  "A viewport tag is missing. This checks the tag, not a real device render.": {
    "es": "Falta una etiqueta viewport. Esto revisa la etiqueta, no un renderizado real del dispositivo.",
    "pt-BR": "Falta uma tag viewport. Isto verifica a tag, não uma renderização real do dispositivo.",
    "ar": "وسم viewport ناقص. هذا يفحص الوسم، لا عرضًا حقيقيًا على الجهاز."
  },
  "A viewport tag was found.": {
    "es": "Se encontró una etiqueta viewport.",
    "pt-BR": "Foi encontrada uma tag viewport.",
    "ar": "وُجد وسم viewport."
  },
  "Add a viewport tag so the page can fit the screen width.": {
    "es": "Añadan una etiqueta viewport para que la página pueda ajustarse al ancho de la pantalla.",
    "pt-BR": "Acrescentem uma tag viewport para a página poder caber na largura da tela.",
    "ar": "أضيفوا وسم viewport حتى تلائم الصفحة عرض الشاشة."
  },
  "hreflang tags were found.": {
    "es": "Se encontraron etiquetas hreflang.",
    "pt-BR": "Foram encontradas tags hreflang.",
    "ar": "وُجدت وسوم hreflang."
  },
  "No alternate language tags were found, so the check does not apply.": {
    "es": "No se encontraron etiquetas de idioma alternativo, así que la prueba no aplica.",
    "pt-BR": "Não foram encontradas tags de idioma alternativo, então a verificação não se aplica.",
    "ar": "لم تُوجد وسوم لغة بديلة، لذلك لا ينطبق الفحص."
  },
  "Make sure each version points back to itself and to the other languages.": {
    "es": "Asegúrense de que cada versión apunte a sí misma y a los otros idiomas.",
    "pt-BR": "Garantam que cada versão aponte para si mesma e para os outros idiomas.",
    "ar": "تأكدوا أن كل نسخة تشير إلى نفسها وإلى اللغات الأخرى."
  },
  "Rendering ran and the text is still missing.": {
    "es": "El renderizado se ejecutó y el texto sigue faltando.",
    "pt-BR": "A renderização rodou e o texto continua ausente.",
    "ar": "تم العرض وما زال النص ناقصًا."
  },
  "The raw HTML does not represent the content. The status is render required, with no score penalty.": {
    "es": "El HTML en bruto no representa el contenido. El estado es que hace falta renderizar, sin penalización de puntuación.",
    "pt-BR": "O HTML bruto não representa o conteúdo. O status é que a renderização é necessária, sem penalidade de pontuação.",
    "ar": "HTML الخام لا يمثّل المحتوى. الحالة أن العرض مطلوب، من دون خصم من الدرجة."
  },
  "Visible text was present in the HTML that was read.": {
    "es": "El texto visible estaba en el HTML que se leyó.",
    "pt-BR": "O texto visível estava no HTML que foi lido.",
    "ar": "كان النص الظاهر موجودًا في HTML الذي قُرئ."
  },
  "Put the main content in the initial HTML as well.": {
    "es": "Pongan también el contenido principal en el HTML inicial.",
    "pt-BR": "Coloquem também o conteúdo principal no HTML inicial.",
    "ar": "ضعوا المحتوى الرئيسي أيضًا في HTML الأولي."
  },
  "Detection uses a sign in the HTML. It does not need source access or an account.": {
    "es": "La detección usa una señal del HTML. No necesita acceso al código ni una cuenta.",
    "pt-BR": "A detecção usa um sinal no HTML. Ela não precisa de acesso ao código nem de uma conta.",
    "ar": "يعتمد الاكتشاف على إشارة في HTML. لا يحتاج إلى الوصول إلى الشيفرة أو إلى حساب."
  },
  "No reliable platform sign was found. The scan continues on the public content.": {
    "es": "No se encontró una señal fiable de la plataforma. El análisis sigue con el contenido público.",
    "pt-BR": "Não foi encontrado um sinal confiável da plataforma. A varredura segue com o conteúdo público.",
    "ar": "لم تُوجد إشارة موثوقة للمنصة. يتابع الفحص على المحتوى العام."
  },
  "The HTML file itself is large. External images and scripts were not measured.": {
    "es": "El archivo HTML en sí es grande. No se midieron las imágenes ni los scripts externos.",
    "pt-BR": "O próprio arquivo HTML é grande. Imagens e scripts externos não foram medidos.",
    "ar": "ملف HTML نفسه كبير. لم تُقاس الصور والسكربتات الخارجية."
  },
  "Reduce bloated HTML. Do not treat this as an LCP score.": {
    "es": "Reduzcan el HTML inflado. No traten esto como una puntuación de LCP.",
    "pt-BR": "Reduzam o HTML inflado. Não tratem isto como uma pontuação de LCP.",
    "ar": "قلّلوا HTML المتضخّم. لا تعاملوا هذا كدرجة LCP."
  },
  "Supplied figures are lab or external data, not an official Google score.": {
    "es": "Las cifras aportadas son de laboratorio o de una fuente externa, no una puntuación oficial de Google.",
    "pt-BR": "Os números fornecidos são de laboratório ou de uma fonte externa, não uma pontuação oficial do Google.",
    "ar": "الأرقام المعطاة مخبرية أو من مصدر خارجي، وليست درجة Google الرسمية."
  },
  "LCP, INP and CLS were not measured. They are unavailable, not zero.": {
    "es": "No se midieron LCP, INP ni CLS. Están no disponibles, no en cero.",
    "pt-BR": "LCP, INP e CLS não foram medidos. Estão indisponíveis, não em zero.",
    "ar": "لم تُقاس LCP وINP وCLS. هي غير متاحة، وليست صفرًا."
  },
  "Measure in a browser or in CrUX before concluding about user experience.": {
    "es": "Midan en un navegador o en CrUX antes de concluir sobre la experiencia de uso.",
    "pt-BR": "Meçam num navegador ou no CrUX antes de concluir sobre a experiência de uso.",
    "ar": "قيسوا في متصفح أو في CrUX قبل الاستنتاج عن تجربة الاستخدام."
  },
  "A JSON-LD block did not parse.": {
    "es": "Un bloque JSON-LD no se pudo interpretar.",
    "pt-BR": "Um bloco JSON-LD não pôde ser interpretado.",
    "ar": "تعذّر تفسير كتلة JSON-LD."
  },
  "No syntax error was found in the JSON-LD that was read.": {
    "es": "No se encontró un error de sintaxis en el JSON-LD que se leyó.",
    "pt-BR": "Não foi encontrado um erro de sintaxe no JSON-LD que foi lido.",
    "ar": "لم يُعثر على خطأ تركيب في JSON-LD الذي قُرئ."
  },
  "Fix the JSON. Do not add a schema only to chase a rich result.": {
    "es": "Corrijan el JSON. No añadan un esquema solo para perseguir un resultado enriquecido.",
    "pt-BR": "Corrijam o JSON. Não acrescentem um schema só para buscar um resultado enriquecido.",
    "ar": "صحّحوا JSON. لا تضيفوا مخططًا فقط لملاحقة نتيجة غنية."
  },
  "No recognized schema was available for a field check.": {
    "es": "No había un esquema reconocido para comprobar campos.",
    "pt-BR": "Não havia um schema reconhecido para verificar campos.",
    "ar": "لم يتوفر مخطط معروف لفحص الحقول."
  },
  "Basic fields are missing. This does not promise or deny a rich result.": {
    "es": "Faltan campos básicos. Esto no promete ni niega un resultado enriquecido.",
    "pt-BR": "Faltam campos básicos. Isto não promete nem nega um resultado enriquecido.",
    "ar": "حقول أساسية ناقصة. هذا لا يعد بنتيجة غنية ولا ينفيها."
  },
  "The basic fields that were checked are present.": {
    "es": "Los campos básicos que se revisaron están presentes.",
    "pt-BR": "Os campos básicos que foram verificados estão presentes.",
    "ar": "الحقول الأساسية التي فُحصت موجودة."
  },
  "Add a missing field only when the schema matches the page.": {
    "es": "Añadan un campo que falte solo cuando el esquema coincida con la página.",
    "pt-BR": "Acrescentem um campo ausente só quando o schema corresponder à página.",
    "ar": "أضيفوا حقلًا ناقصًا فقط عندما يطابق المخطط الصفحة."
  },
  "The Organization name in JSON-LD is not in the visible text of that page.": {
    "es": "El nombre de Organization en el JSON-LD no está en el texto visible de esa página.",
    "pt-BR": "O nome de Organization no JSON-LD não está no texto visível dessa página.",
    "ar": "اسم Organization في JSON-LD غير موجود في النص الظاهر لتلك الصفحة."
  },
  "No clash was found between the structured organization name and the text.": {
    "es": "No se encontró un choque entre el nombre estructurado de la organización y el texto.",
    "pt-BR": "Não foi encontrado um conflito entre o nome estruturado da organização e o texto.",
    "ar": "لم يُعثر على تعارض بين اسم المؤسسة المنظم والنص."
  },
  "Structured data should repeat a fact that is visible, not add a hidden one.": {
    "es": "Los datos estructurados deben repetir un hecho visible, no añadir uno oculto.",
    "pt-BR": "Os dados estruturados devem repetir um fato visível, não acrescentar um fato oculto.",
    "ar": "يجب أن تكرر البيانات المنظمة حقيقة ظاهرة، لا أن تضيف حقيقة مخفية."
  },
  "Separate search crawlers from training crawlers before blocking.": {
    "es": "Sepárense los rastreadores de búsqueda de los de entrenamiento antes de bloquear.",
    "pt-BR": "Separem os rastreadores de busca dos de treinamento antes de bloquear.",
    "ar": "افصلوا برامج زحف البحث عن برامج زحف التدريب قبل الحظر."
  },
  "Do not infer OAI-SearchBot access from GPTBot.": {
    "es": "No deduzcan el acceso de OAI-SearchBot a partir de GPTBot.",
    "pt-BR": "Não deduzam o acesso do OAI-SearchBot a partir do GPTBot.",
    "ar": "لا تستنتجوا وصول OAI-SearchBot من GPTBot."
  },
  "The scan does not impersonate an AI vendor bot, so it cannot verify a CDN block of GPTBot or another crawler.": {
    "es": "El análisis no se hace pasar por el bot de un proveedor de IA, así que no puede verificar un bloqueo de CDN de GPTBot u otro rastreador.",
    "pt-BR": "A varredura não se passa pelo bot de um fornecedor de IA, então não pode verificar um bloqueio de CDN do GPTBot ou de outro rastreador.",
    "ar": "لا ينتحل الفحص صفة بوت مزوّد ذكاء اصطناعي، لذلك لا يستطيع التحقق من حظر CDN لـ GPTBot أو لبرنامج زحف آخر."
  },
  "Check CDN logs when a specific crawler must be confirmed.": {
    "es": "Revisen los registros de la CDN cuando haya que confirmar un rastreador concreto.",
    "pt-BR": "Verifiquem os registros da CDN quando um rastreador específico precisar ser confirmado.",
    "ar": "راجعوا سجلات CDN عندما يلزم تأكيد برنامج زحف معيّن."
  },
  "A contact image is hinted without a phone number in the text.": {
    "es": "Se insinúa una imagen de contacto sin un teléfono en el texto.",
    "pt-BR": "Há uma imagem de contato sugerida sem um telefone no texto.",
    "ar": "هناك إشارة إلى صورة اتصال من دون رقم هاتف في النص."
  },
  "No sign that contact details exist only in an image.": {
    "es": "No hay señal de que los datos de contacto existan solo en una imagen.",
    "pt-BR": "Não há sinal de que os dados de contato existam só numa imagem.",
    "ar": "لا توجد إشارة إلى أن بيانات الاتصال موجودة في صورة فقط."
  },
  "Write the phone, address and name as text too.": {
    "es": "Escriban también el teléfono, la dirección y el nombre como texto.",
    "pt-BR": "Escrevam também o telefone, o endereço e o nome como texto.",
    "ar": "اكتبوا الهاتف والعنوان والاسم كنص أيضًا."
  },
  "A phrase or page explains who the organization is.": {
    "es": "Una frase o una página explica quién es la organización.",
    "pt-BR": "Uma frase ou uma página explica quem é a organização.",
    "ar": "جملة أو صفحة تشرح من هي المؤسسة."
  },
  "No clear explanation of who operates the site was found.": {
    "es": "No se encontró una explicación clara de quién opera el sitio.",
    "pt-BR": "Não foi encontrada uma explicação clara de quem opera o site.",
    "ar": "لم يُعثر على شرح واضح لمن يشغّل الموقع."
  },
  "Explain on an about page who the company is and what it does.": {
    "es": "Expliquen en una página acerca de quién es la empresa y qué hace.",
    "pt-BR": "Expliquem numa página sobre quem é a empresa e o que ela faz.",
    "ar": "اشرحوا في صفحة تعريف من هي الشركة وماذا تفعل."
  },
  "The text mentions a service, product, or system.": {
    "es": "El texto menciona un servicio, un producto o un sistema.",
    "pt-BR": "O texto menciona um serviço, um produto ou um sistema.",
    "ar": "يذكر النص خدمة أو منتجًا أو نظامًا."
  },
  "No description of what is sold or provided was found.": {
    "es": "No se encontró una descripción de lo que se vende o se ofrece.",
    "pt-BR": "Não foi encontrada uma descrição do que é vendido ou oferecido.",
    "ar": "لم يُعثر على وصف لما يُباع أو يُقدَّم."
  },
  "Write what the service includes and who it is for, on the page itself.": {
    "es": "Escriban qué incluye el servicio y para quién es, en la propia página.",
    "pt-BR": "Escrevam o que o serviço inclui e para quem é, na própria página.",
    "ar": "اكتبوا ما تشمله الخدمة ولمن هي، في الصفحة نفسها."
  },
  "Contact details or a contact page were found.": {
    "es": "Se encontraron datos de contacto o una página de contacto.",
    "pt-BR": "Foram encontrados dados de contato ou uma página de contato.",
    "ar": "وُجدت بيانات اتصال أو صفحة اتصال."
  },
  "No phone, email, or contact page was found.": {
    "es": "No se encontró un teléfono, un correo o una página de contacto.",
    "pt-BR": "Não foi encontrado um telefone, um e-mail ou uma página de contato.",
    "ar": "لم يُعثر على هاتف أو بريد أو صفحة اتصال."
  },
  "Publish a way to make contact as text.": {
    "es": "Publiquen una forma de contacto como texto.",
    "pt-BR": "Publiquem uma forma de contato como texto.",
    "ar": "انشروا وسيلة اتصال كنص."
  },
  "The leading part of the title changes between pages.": {
    "es": "La parte inicial del título cambia entre páginas.",
    "pt-BR": "A parte inicial do título muda entre páginas.",
    "ar": "الجزء الأول من العنوان يتغيّر بين الصفحات."
  },
  "No more than two leading title names were found.": {
    "es": "No se encontraron más de dos nombres iniciales en los títulos.",
    "pt-BR": "Não foram encontrados mais de dois nomes iniciais nos títulos.",
    "ar": "لم يُعثر على أكثر من اسمين في بداية العناوين."
  },
  "Use the same trade name when you mean the same entity.": {
    "es": "Usen el mismo nombre comercial cuando se refieran a la misma entidad.",
    "pt-BR": "Usem o mesmo nome comercial quando se referirem à mesma entidade.",
    "ar": "استخدموا الاسم التجاري نفسه عندما تقصدون الكيان نفسه."
  },
  "Different phone numbers were found. They may all be valid, so this is a warning rather than a claim that the site is wrong.": {
    "es": "Se encontraron teléfonos distintos. Pueden ser todos válidos, así que esto es un aviso y no una afirmación de que el sitio esté mal.",
    "pt-BR": "Foram encontrados telefones diferentes. Todos podem ser válidos, então isto é um aviso e não uma afirmação de que o site esteja errado.",
    "ar": "وُجدت أرقام هاتف مختلفة. قد تكون كلها صحيحة، لذلك هذا تنبيه وليس ادعاءً بأن الموقع خاطئ."
  },
  "No conflicting phone numbers were found.": {
    "es": "No se encontraron teléfonos en conflicto.",
    "pt-BR": "Não foram encontrados telefones em conflito.",
    "ar": "لم تُوجد أرقام هاتف متعارضة."
  },
  "If the numbers belong to different branches, write that context next to each number.": {
    "es": "Si los números pertenecen a sucursales distintas, escriban ese contexto junto a cada número.",
    "pt-BR": "Se os números pertencem a filiais diferentes, escrevam esse contexto ao lado de cada número.",
    "ar": "إذا كانت الأرقام لفروع مختلفة، اكتبوا هذا السياق بجانب كل رقم."
  },
  "The check counts sentences that contain a number and looks for a source in that same sentence. It is not a language-model estimate.": {
    "es": "La prueba cuenta frases que contienen un número y busca una fuente en esa misma frase. No es una estimación de un modelo de lenguaje.",
    "pt-BR": "A verificação conta frases que contêm um número e procura uma fonte nessa mesma frase. Não é uma estimativa de um modelo de linguagem.",
    "ar": "يعدّ الفحص الجمل التي تحتوي رقمًا ويبحث عن مصدر في الجملة نفسها. ليس تقديرًا لنموذج لغوي."
  },
  "Attach a number or claim to a source, date, or context on the same page.": {
    "es": "Asocien un número o una afirmación a una fuente, una fecha o un contexto en la misma página.",
    "pt-BR": "Associem um número ou uma afirmação a uma fonte, uma data ou um contexto na mesma página.",
    "ar": "اربطوا رقمًا أو ادعاءً بمصدر أو تاريخ أو سياق في الصفحة نفسها."
  },
  "Mentions, reviews and competitors need a licensed data source. None were invented.": {
    "es": "Las menciones, las reseñas y los competidores necesitan una fuente de datos con licencia. No se inventó ninguna.",
    "pt-BR": "Menções, avaliações e concorrentes precisam de uma fonte de dados licenciada. Nenhuma foi inventada.",
    "ar": "الإشارات والمراجعات والمنافسون يحتاجون مصدر بيانات مرخّصًا. لم يُختلق شيء."
  },
  "Connect an approved source before showing visibility outside the site.": {
    "es": "Conecten una fuente aprobada antes de mostrar visibilidad fuera del sitio.",
    "pt-BR": "Conectem uma fonte aprovada antes de mostrar visibilidade fora do site.",
    "ar": "صلوا مصدرًا معتمدًا قبل عرض الظهور خارج الموقع."
  },
  "A sentence identifying the audience was found.": {
    "es": "Se encontró una frase que identifica al público.",
    "pt-BR": "Foi encontrada uma frase que identifica o público.",
    "ar": "وُجدت جملة تحدد الجمهور."
  },
  "No sentence identifying the audience was found in the fetched text.": {
    "es": "No se encontró en el texto leído una frase que identifique al público.",
    "pt-BR": "Não foi encontrada no texto lido uma frase que identifique o público.",
    "ar": "لم تُوجد في النص المقروء جملة تحدد الجمهور."
  },
  "Write who the service is for, in one sentence next to the business description.": {
    "es": "Escriban para quién es el servicio, en una frase junto a la descripción del negocio.",
    "pt-BR": "Escrevam para quem é o serviço, numa frase ao lado da descrição do negócio.",
    "ar": "اكتبوا لمن الخدمة، في جملة بجانب وصف النشاط."
  },
  "A region or market was found in the fetched text.": {
    "es": "Se encontró una región o un mercado en el texto leído.",
    "pt-BR": "Foi encontrada uma região ou um mercado no texto lido.",
    "ar": "وُجدت منطقة أو سوق في النص المقروء."
  },
  "No region or market was found in the fetched text.": {
    "es": "No se encontró una región o un mercado en el texto leído.",
    "pt-BR": "Não foi encontrada uma região ou um mercado no texto lido.",
    "ar": "لم تُوجد منطقة أو سوق في النص المقروء."
  },
  "State the region you serve when it is part of the offer.": {
    "es": "Indiquen la región a la que sirven cuando forme parte de la oferta.",
    "pt-BR": "Indiquem a região que vocês atendem quando ela fizer parte da oferta.",
    "ar": "اذكروا المنطقة التي تخدمونها عندما تكون جزءًا من العرض."
  },
  "Questions were found in headings or in FAQ schema.": {
    "es": "Se encontraron preguntas en encabezados o en el esquema FAQ.",
    "pt-BR": "Foram encontradas perguntas em títulos ou no schema de FAQ.",
    "ar": "وُجدت أسئلة في العناوين أو في مخطط FAQ."
  },
  "No questions were found in headings. No single structure guarantees an answer-engine result.": {
    "es": "No se encontraron preguntas en los encabezados. Ninguna estructura garantiza por sí sola un resultado en un motor de respuestas.",
    "pt-BR": "Não foram encontradas perguntas nos títulos. Nenhuma estrutura garante sozinha um resultado num motor de respostas.",
    "ar": "لم تُوجد أسئلة في العناوين. لا بنية واحدة تضمن نتيجة في محرك إجابات."
  },
  "Answer questions a customer actually asks, next to the service itself.": {
    "es": "Respondan las preguntas que un cliente hace de verdad, junto al propio servicio.",
    "pt-BR": "Respondam às perguntas que um cliente realmente faz, ao lado do próprio serviço.",
    "ar": "أجيبوا عن الأسئلة التي يطرحها العميل فعلًا، بجانب الخدمة نفسها."
  },
  "Write the answer in the paragraph immediately after the question.": {
    "es": "Escriban la respuesta en el párrafo inmediatamente posterior a la pregunta.",
    "pt-BR": "Escrevam a resposta no parágrafo imediatamente depois da pergunta.",
    "ar": "اكتبوا الإجابة في الفقرة التي تلي السؤال مباشرة."
  },
  "The scan can see whether a paragraph follows a question. It cannot judge whether the answer is good, complete, or matched to search intent without a content model. This check is not scored.": {
    "es": "El análisis puede ver si un párrafo sigue a una pregunta. No puede juzgar si la respuesta es buena, completa o acorde a la intención de búsqueda sin un modelo de contenido. Esta prueba no se puntúa.",
    "pt-BR": "A varredura consegue ver se um parágrafo segue uma pergunta. Ela não consegue julgar se a resposta é boa, completa ou adequada à intenção de busca sem um modelo de conteúdo. Esta verificação não entra na pontuação.",
    "ar": "يستطيع الفحص أن يرى إن كانت فقرة تلي سؤالًا. لا يستطيع الحكم إن كانت الإجابة جيدة أو كاملة أو مطابقة لقصد البحث من دون نموذج محتوى. هذا الفحص بلا درجة."
  },
  "On the page itself, supply what the URL promises.": {
    "es": "En la propia página, aporten lo que la URL promete.",
    "pt-BR": "Na própria página, forneçam o que o URL promete.",
    "ar": "في الصفحة نفسها، قدّموا ما يعد به العنوان."
  },
  "No pricing page was identified, so the check does not apply.": {
    "es": "No se identificó una página de precios, así que la prueba no aplica.",
    "pt-BR": "Não foi identificada uma página de preços, então a verificação não se aplica.",
    "ar": "لم تُحدَّد صفحة أسعار، لذلك لا ينطبق الفحص."
  },
  "A page that looks like pricing has little explanation.": {
    "es": "Una página que parece de precios tiene poca explicación.",
    "pt-BR": "Uma página que parece de preços tem pouca explicação.",
    "ar": "صفحة تبدو كأسعار فيها شرح قليل."
  },
  "Pricing pages that were found include an explanation.": {
    "es": "Las páginas de precios que se encontraron incluyen una explicación.",
    "pt-BR": "As páginas de preços encontradas incluem uma explicação.",
    "ar": "صفحات الأسعار التي وُجدت تتضمن شرحًا."
  },
  "Write what the price includes and who it is for, not only a number.": {
    "es": "Escriban qué incluye el precio y para quién es, no solo un número.",
    "pt-BR": "Escrevam o que o preço inclui e para quem é, não só um número.",
    "ar": "اكتبوا ما يشمله السعر ولمن هو، لا رقمًا فقط."
  },
  "No service page was identified from the URL or title.": {
    "es": "No se identificó una página de servicio a partir de la URL o del título.",
    "pt-BR": "Não foi identificada uma página de serviço a partir do URL ou do título.",
    "ar": "لم تُحدَّد صفحة خدمة من العنوان أو من عنوان الصفحة."
  },
  "A service page does not explain enough of what is included.": {
    "es": "Una página de servicio no explica bastante qué está incluido.",
    "pt-BR": "Uma página de serviço não explica o bastante o que está incluído.",
    "ar": "صفحة خدمة لا تشرح بما يكفي ما هو مشمول."
  },
  "Service pages include an explanation.": {
    "es": "Las páginas de servicio incluyen una explicación.",
    "pt-BR": "As páginas de serviço incluem uma explicação.",
    "ar": "صفحات الخدمة تتضمن شرحًا."
  },
  "Explain how the service works, what is included, and who it is for.": {
    "es": "Expliquen cómo funciona el servicio, qué incluye y para quién es.",
    "pt-BR": "Expliquem como o serviço funciona, o que inclui e para quem é.",
    "ar": "اشرحوا كيف تعمل الخدمة وماذا تشمل ولمن هي."
  },
  "Questions were derived from headings that were found. They are suggestions, not a claim that customers asked them.": {
    "es": "Las preguntas se derivaron de encabezados que se encontraron. Son sugerencias, no una afirmación de que los clientes las hayan hecho.",
    "pt-BR": "As perguntas foram derivadas de títulos que foram encontrados. São sugestões, não uma afirmação de que os clientes as tenham feito.",
    "ar": "اشتُقت الأسئلة من عناوين وُجدت. هي اقتراحات، وليست ادعاءً بأن العملاء سألوها."
  },
  "There are not enough headings to suggest relevant questions.": {
    "es": "No hay suficientes encabezados para sugerir preguntas pertinentes.",
    "pt-BR": "Não há títulos suficientes para sugerir perguntas pertinentes.",
    "ar": "لا توجد عناوين كافية لاقتراح أسئلة مناسبة."
  },
  "Answer only a question the page actually covers.": {
    "es": "Respondan solo una pregunta que la página cubra de verdad.",
    "pt-BR": "Respondam só a uma pergunta que a página realmente cubra.",
    "ar": "أجيبوا فقط عن سؤال تغطيه الصفحة فعلًا."
  },
  "A page has many exclamation marks and no number. Confidence is low.": {
    "es": "Una página tiene muchos signos de exclamación y ningún número. La confianza es baja.",
    "pt-BR": "Uma página tem muitos pontos de exclamação e nenhum número. A confiança é baixa.",
    "ar": "صفحة فيها علامات تعجب كثيرة ومن دون رقم. الثقة منخفضة."
  },
  "No pattern of promotional text without facts was found.": {
    "es": "No se encontró un patrón de texto promocional sin hechos.",
    "pt-BR": "Não foi encontrado um padrão de texto promocional sem fatos.",
    "ar": "لم يُعثر على نمط نص ترويجي بلا وقائع."
  },
  "Replace a slogan with an explanation a reader can check.": {
    "es": "Sustituyan un eslogan por una explicación que el lector pueda comprobar.",
    "pt-BR": "Substituam um slogan por uma explicação que o leitor possa conferir.",
    "ar": "استبدلوا الشعار بشرح يستطيع القارئ التحقق منه."
  },
  "A canonical points at another host or at a URL that looked broken.": {
    "es": "Un canonical apunta a otro host o a una URL que parecía rota.",
    "pt-BR": "Um canonical aponta para outro host ou para um URL que parecia quebrado.",
    "ar": "canonical يشير إلى مضيف آخر أو إلى عنوان بدا معطلًا."
  },
  "A page declares more than one canonical.": {
    "es": "Una página declara más de un canonical.",
    "pt-BR": "Uma página declara mais de um canonical.",
    "ar": "صفحة تصرّح بأكثر من canonical واحد."
  },
  "Some pages have no canonical. That is not an automatic failure, but it leaves the URL choice to the search engine.": {
    "es": "Algunas páginas no tienen canonical. Eso no es un fallo automático, pero deja al buscador elegir la URL.",
    "pt-BR": "Algumas páginas não têm canonical. Isso não é uma falha automática, mas deixa o buscador escolher o URL.",
    "ar": "بعض الصفحات بلا canonical. هذا ليس إخفاقًا تلقائيًا، لكنه يترك لمحرك البحث اختيار العنوان."
  },
  "The canonicals that were found point inside the site.": {
    "es": "Los canonical que se encontraron apuntan dentro del sitio.",
    "pt-BR": "Os canonical encontrados apontam para dentro do site.",
    "ar": "عناوين canonical التي وُجدت تشير إلى داخل الموقع."
  },
  "robots.txt blocks a crawler associated with search. That is file policy, not proof the vendor did or did not crawl.": {
    "es": "robots.txt bloquea un rastreador asociado a la búsqueda. Es la política del archivo, no una prueba de que el proveedor haya rastreado o no.",
    "pt-BR": "robots.txt bloqueia um rastreador associado à busca. É a política do arquivo, não uma prova de que o fornecedor rastreou ou não.",
    "ar": "robots.txt يحظر برنامج زحف مرتبطًا بالبحث. هذه سياسة الملف، وليست دليلًا على أن المزوّد زحف أو لم يزحف."
  },
  "No robots block was found for the search crawlers that were checked. That does not prove they visited.": {
    "es": "No se encontró un bloqueo de robots para los rastreadores de búsqueda que se revisaron. Eso no demuestra que hayan visitado el sitio.",
    "pt-BR": "Não foi encontrado um bloqueio de robots para os rastreadores de busca que foram verificados. Isso não prova que eles tenham visitado o site.",
    "ar": "لم يُعثر على حظر robots لبرامج زحف البحث التي فُحصت. هذا لا يثبت أنها زارت الموقع."
  },
  "Training crawlers are blocked. Blocking GPTBot alone does not prove ChatGPT search results are blocked.": {
    "es": "Los rastreadores de entrenamiento están bloqueados. Bloquear solo GPTBot no demuestra que los resultados de búsqueda de ChatGPT estén bloqueados.",
    "pt-BR": "Os rastreadores de treinamento estão bloqueados. Bloquear só o GPTBot não prova que os resultados de busca do ChatGPT estejam bloqueados.",
    "ar": "برامج زحف التدريب محظورة. حظر GPTBot وحده لا يثبت أن نتائج بحث ChatGPT محظورة."
  },
  "No training-crawler block was found. That is not a visibility score.": {
    "es": "No se encontró un bloqueo de rastreadores de entrenamiento. Eso no es una puntuación de visibilidad.",
    "pt-BR": "Não foi encontrado um bloqueio de rastreadores de treinamento. Isso não é uma pontuação de visibilidade.",
    "ar": "لم يُعثر على حظر لبرامج زحف التدريب. هذه ليست درجة ظهور."
  },
  "The file exists and was read. It has no score weight. It is not a documented Google or OpenAI requirement in this scanner.": {
    "es": "El archivo existe y se leyó. No tiene peso en la puntuación. No es un requisito documentado de Google ni de OpenAI en este escáner.",
    "pt-BR": "O arquivo existe e foi lido. Ele não tem peso na pontuação. Não é um requisito documentado do Google nem da OpenAI neste scanner.",
    "ar": "الملف موجود وقُرئ. ليس له وزن في الدرجة. ليس متطلبًا موثّقًا من Google أو OpenAI في هذا الفاحص."
  },
  "The file was not found. Its absence does not lower the score and is not an official requirement.": {
    "es": "No se encontró el archivo. Su ausencia no baja la puntuación y no es un requisito oficial.",
    "pt-BR": "O arquivo não foi encontrado. A ausência dele não reduz a pontuação e não é um requisito oficial.",
    "ar": "لم يُعثر على الملف. غيابه لا يخفض الدرجة وليس متطلبًا رسميًا."
  },
  "No question heading was found, so the check does not apply.": {
    "es": "No se encontró un encabezado de pregunta, así que la prueba no aplica.",
    "pt-BR": "Não foi encontrado um título de pergunta, então a verificação não se aplica.",
    "ar": "لم يُعثر على عنوان سؤال، لذلك لا ينطبق الفحص."
  },
  "Some questions are not followed by a paragraph that answers them.": {
    "es": "Algunas preguntas no van seguidas de un párrafo que las responda.",
    "pt-BR": "Algumas perguntas não são seguidas de um parágrafo que as responda.",
    "ar": "بعض الأسئلة لا تليها فقرة تجيب عنها."
  },
  "Questions were found on a page whose HTML does not represent the content. Rendering did not finish, so no warning was scored.": {
    "es": "Se encontraron preguntas en una página cuyo HTML no representa el contenido. El renderizado no terminó, así que no se puntuó una advertencia.",
    "pt-BR": "Foram encontradas perguntas numa página cujo HTML não representa o conteúdo. A renderização não terminou, então nenhum aviso entrou na pontuação.",
    "ar": "وُجدت أسئلة في صفحة لا يمثّل HTML فيها المحتوى. لم يكتمل العرض، لذلك لم تُسجَّل درجة للتنبيه."
  },
  "Every question heading that was found is followed by explanatory text.": {
    "es": "Cada encabezado de pregunta que se encontró va seguido de un texto explicativo.",
    "pt-BR": "Cada título de pergunta encontrado é seguido de um texto explicativo.",
    "ar": "كل عنوان سؤال وُجد يليه نص شارح."
  },
  "No page type was identified from the URL, so intent fit was not checked.": {
    "es": "No se identificó un tipo de página a partir de la URL, así que no se comprobó el ajuste a la intención.",
    "pt-BR": "Não foi identificado um tipo de página a partir do URL, então a adequação à intenção não foi verificada.",
    "ar": "لم يُحدَّد نوع الصفحة من العنوان، لذلك لم تُفحص ملاءمة القصد."
  },
  "A pricing, about, contact, or guide URL has little visible text.": {
    "es": "Una URL de precios, acerca de, contacto o guía tiene poco texto visible.",
    "pt-BR": "Um URL de preços, sobre, contato ou guia tem pouco texto visível.",
    "ar": "عنوان لأسعار أو تعريف أو اتصال أو دليل فيه نص ظاهر قليل."
  },
  "The page type was identified, but the raw text is not enough. Rendering is required before a score.": {
    "es": "Se identificó el tipo de página, pero el texto en bruto no basta. Hace falta renderizar antes de una puntuación.",
    "pt-BR": "O tipo de página foi identificado, mas o texto bruto não basta. A renderização é necessária antes de uma pontuação.",
    "ar": "حُدّد نوع الصفحة، لكن النص الخام لا يكفي. العرض مطلوب قبل الدرجة."
  },
  "Pages whose type was identified from the URL have text above the threshold.": {
    "es": "Las páginas cuyo tipo se identificó por la URL tienen texto por encima del umbral.",
    "pt-BR": "As páginas cujo tipo foi identificado pelo URL têm texto acima do limite.",
    "ar": "الصفحات التي حُدّد نوعها من العنوان فيها نص فوق العتبة."
  },
  "A title is missing, or there is more than one title.": {
    "es": "Falta un título, o hay más de un título.",
    "pt-BR": "Falta um título, ou há mais de um título.",
    "ar": "العنوان ناقص، أو يوجد أكثر من عنوان."
  },
  "Write one clear title for the page.": {
    "es": "Escriban un título claro para la página.",
    "pt-BR": "Escrevam um título claro para a página.",
    "ar": "اكتبوا عنوانًا واضحًا للصفحة."
  },
  "A title is missing or duplicated.": {
    "es": "Falta un título o está duplicado.",
    "pt-BR": "Falta um título ou ele está duplicado.",
    "ar": "العنوان ناقص أو مكرر."
  },
  "Missing title": {
    "es": "Falta el título.",
    "pt-BR": "Título ausente.",
    "ar": "العنوان ناقص."
  },
  "Add a title": {
    "es": "Añadan un título.",
    "pt-BR": "Acrescentem um título.",
    "ar": "أضيفوا عنوانًا."
  },
  "The page has no clear title.": {
    "es": "La página no tiene un título claro.",
    "pt-BR": "A página não tem um título claro.",
    "ar": "الصفحة بلا عنوان واضح."
  }
};

export function titleFor(ruleId: string | undefined, locale: FindingLocale) {
  if (!ruleId) return "";
  return FINDING_TITLES[ruleId]?.[locale] || "";
}

const PHRASE_PATTERNS: Array<{ pattern: RegExp; text: Trio }> = [
  {
    pattern: /^Found (\d+) URLs in sitemaps\.$/,
    text: {
      es: "Se encontraron {n} URLs en los sitemaps.",
      "pt-BR": "Foram encontrados {n} URLs nos sitemaps.",
      ar: "وُجدت {n} عناوين في ملفات sitemap.",
    },
  },
  {
    pattern: /^HTML weight was measured\. Largest seen: (\d+) bytes\.$/,
    text: {
      es: "Se midió el peso del HTML. El mayor observado: {n} bytes.",
      "pt-BR": "O peso do HTML foi medido. O maior observado: {n} bytes.",
      ar: "قِيس حجم HTML. الأكبر الذي ظهر: {n} بايت.",
    },
  },
];

export function phraseFor(english: string | undefined, locale: FindingLocale) {
  if (!english) return "";
  const exact = FINDING_PHRASES[english]?.[locale] || "";
  if (exact) return exact;
  for (const row of PHRASE_PATTERNS) {
    const match = english.match(row.pattern);
    if (match) return row.text[locale].replace("{n}", match[1]);
  }
  return "";
}
