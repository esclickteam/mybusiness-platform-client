import type { HelpArticleCopy, HelpLocale } from "./types";

export const HELP_ARTICLES: Record<string, Record<HelpLocale, HelpArticleCopy>> = {
  "crm/overview": {
    "he": {
      "title": "היכרות עם מערכת ה־CRM",
      "summary": "מרכז הבקרה העסקי מרכז לידים, לקוחות, פגישות, שירותים ודוחות.",
      "keywords": [
        "crm",
        "לידים",
        "לקוחות"
      ],
      "purpose": "מערכת ה־CRM היא מרכז הבקרה העסקי. ממנה רואים לידים שנכנסו, מעדכנים סטטוס, פותחים כרטיס, עוברים ללקוחות, ובמסלול שכולל תורים קובעים פגישה. הדוחות מציגים את מה שקרה בלידים.",
      "before": [
        "המנוי כולל את מודול מערכת CRM.",
        "למשתמש יש גישה לעסק."
      ],
      "steps": [
        "בסרגל הצד בחרו מערכת CRM.",
        "המסך נפתח על לידים ומופיע CRM פעיל.",
        "בסרגל הפנימי עברו בין לידים, לידים ישנים ולקוחות.",
        "פגישות ושירותים מופיעים רק אם המסלול כולל תורים.",
        "דוחות והגדרות נמצאים באותו סרגל."
      ],
      "settings": [
        "לידים: תצוגת רשימה, טבלה קומפקטית או תצוגת לוח.",
        "לידים ישנים למעקב מאוחר.",
        "לקוחות אחרי המרה.",
        "הגדרות: שם, לוגו, צבעים, פרטי קשר ושעות פעילות."
      ],
      "example": "עסק שירותים מסנן בבוקר סטטוס חדש ומעביר מי שקבע שיחה לסטטוס מעוניין. ביום שישי בודקים בדוחות מאיזה מקור הגיעו הלידים.",
      "tip": "התחילו ממסך הלידים. הכרטיס, הסטטוס והלקוח נפתחים מאותו אדם.",
      "warning": "תשלומים ו־Mini SaaS לא מופיעים בכל מסלול. אם הם חסרים בסרגל, הם לא חלק מהעבודה הזו.",
      "faq": [
        {
          "q": "למה אין פגישות?",
          "a": "פגישות מופיעות רק כשהמסלול כולל תורים."
        },
        {
          "q": "איפה משנים את שם העסק?",
          "a": "בהגדרות של מערכת CRM."
        }
      ],
      "related": [
        "new-lead",
        "search-filter",
        "kanban"
      ]
    },
    "en": {
      "title": "Meet the CRM",
      "summary": "The business workspace keeps leads, clients, meetings, services, and reports together.",
      "keywords": [
        "crm",
        "leads",
        "clients"
      ],
      "purpose": "The CRM is the business control center. You see incoming leads, update a status, open a card, move to clients, and on plans with scheduling you book a meeting. Reports show what happened in the leads.",
      "before": [
        "The plan includes CRM.",
        "Your user can open this business."
      ],
      "steps": [
        "In the sidebar choose CRM.",
        "The screen opens on Leads and shows the CRM is active.",
        "Use the inner bar for Leads, Old leads, and Clients.",
        "Appointments and Services appear only when the plan includes scheduling.",
        "Reports and Settings are on the same bar."
      ],
      "settings": [
        "Leads: list, compact table, or board.",
        "Old leads for a later follow-up.",
        "Clients after conversion.",
        "Settings: name, logo, colors, contact details, and work hours."
      ],
      "example": "A service business filters Status to New each morning and moves a person who booked a call to Interested. On Friday, Reports shows which source sent the leads.",
      "tip": "Start on Leads. The card, the status, and the client record open from that person.",
      "warning": "Payments and Mini SaaS are not on every plan. If they are missing from the bar, they are not part of this workspace.",
      "faq": [
        {
          "q": "Why is Appointments missing?",
          "a": "Appointments appear only when the plan includes scheduling."
        },
        {
          "q": "Where do I rename the business?",
          "a": "In CRM Settings."
        }
      ],
      "related": [
        "new-lead",
        "search-filter",
        "kanban"
      ]
    },
    "es": {
      "title": "Conocer el CRM",
      "summary": "El centro de control reúne leads, clientes, citas, servicios e informes.",
      "keywords": [
        "crm",
        "leads",
        "clientes"
      ],
      "purpose": "El CRM es el centro de control. Ves los leads, cambias el estado, abres la ficha, pasas a clientes y, si el plan incluye agenda, reservas una cita.",
      "before": [
        "El plan incluye CRM.",
        "Tu usuario puede abrir el negocio."
      ],
      "steps": [
        "En la barra lateral elige CRM.",
        "La pantalla se abre en Leads.",
        "Usa Leads, leads antiguos y Clientes.",
        "Citas y Servicios aparecen solo con agenda.",
        "Informes y Ajustes están en la misma barra."
      ],
      "settings": [
        "Leads: lista, tabla compacta o tablero.",
        "Leads antiguos para un seguimiento.",
        "Clientes tras la conversión.",
        "Ajustes: nombre, logo, colores, contacto y horario."
      ],
      "example": "Un negocio filtra el estado Nuevo y pasa a Interesado a quien reservó una llamada.",
      "tip": "Empieza en Leads. La ficha y el cliente salen de ahí.",
      "warning": "Pagos y Mini SaaS no están en todos los planes.",
      "faq": [
        {
          "q": "¿Por qué no veo Citas?",
          "a": "Solo si el plan incluye agenda."
        },
        {
          "q": "¿Dónde cambio el nombre?",
          "a": "En Ajustes del CRM."
        }
      ],
      "related": [
        "new-lead",
        "search-filter",
        "kanban"
      ]
    },
    "pt-BR": {
      "title": "Conhecer o CRM",
      "summary": "O centro de controle reúne leads, clientes, reuniões, serviços e relatórios.",
      "keywords": [
        "crm",
        "leads",
        "clientes"
      ],
      "purpose": "O CRM é o centro de controle. Você vê os leads, muda o status, abre a ficha, passa para clientes e, se o plano inclui agenda, marca uma reunião.",
      "before": [
        "O plano inclui CRM.",
        "Seu usuário abre este negócio."
      ],
      "steps": [
        "Na barra lateral escolha CRM.",
        "A tela abre em Leads.",
        "Use Leads, leads antigos e Clientes.",
        "Reuniões e Serviços aparecem só com agenda.",
        "Relatórios e Configurações ficam na mesma barra."
      ],
      "settings": [
        "Leads: lista, tabela compacta ou quadro.",
        "Leads antigos para um retorno.",
        "Clientes após a conversão.",
        "Configurações: nome, logo, cores, contato e horário."
      ],
      "example": "Uma empresa filtra o status Novo e move para Interessado quem marcou uma ligação.",
      "tip": "Comece em Leads. A ficha e o cliente saem dali.",
      "warning": "Pagamentos e Mini SaaS não estão em todo plano.",
      "faq": [
        {
          "q": "Por que não vejo Reuniões?",
          "a": "Só quando o plano inclui agenda."
        },
        {
          "q": "Onde mudo o nome?",
          "a": "Em Configurações do CRM."
        }
      ],
      "related": [
        "new-lead",
        "search-filter",
        "kanban"
      ]
    },
    "ar": {
      "title": "التعرّف على نظام CRM",
      "summary": "مركز التحكم يجمع العملاء المحتملين والعملاء والمواعيد والخدمات والتقارير.",
      "keywords": [
        "crm",
        "عملاء محتملون"
      ],
      "purpose": "نظام CRM هو مركز التحكم. ترى المحتملين، تغيّر الحالة، تفتح البطاقة، تنتقل إلى العملاء، وإذا شملت الخطة المواعيد تحجز موعدًا.",
      "before": [
        "الخطة تشمل CRM.",
        "لمستخدمك صلاحية فتح العمل."
      ],
      "steps": [
        "من الشريط الجانبي اختر نظام CRM.",
        "تُفتح الشاشة على المحتملين.",
        "استخدم المحتملين والقدامى والعملاء.",
        "المواعيد والخدمات تظهر فقط مع الجدولة.",
        "التقارير والإعدادات في الشريط نفسه."
      ],
      "settings": [
        "المحتملون: قائمة أو جدول مضغوط أو لوحة.",
        "القدامى للمتابعة.",
        "العملاء بعد التحويل.",
        "الإعدادات: الاسم والشعار والألوان والتواصل والساعات."
      ],
      "example": "نشاط يصفّي الحالة جديد وينقل من حجز مكالمة إلى مهتم.",
      "tip": "ابدأ من شاشة المحتملين.",
      "warning": "المدفوعات وMini SaaS ليستا في كل خطة.",
      "faq": [
        {
          "q": "لماذا لا أرى المواعيد؟",
          "a": "تظهر فقط إذا كانت الخطة تشمل الجدولة."
        },
        {
          "q": "أين أغيّر اسم العمل؟",
          "a": "في إعدادات CRM."
        }
      ],
      "related": [
        "new-lead",
        "search-filter",
        "kanban"
      ]
    }
  },
  "crm/new-lead": {
    "he": {
      "title": "איך נכנס ליד חדש",
      "summary": "ליד חדש נכנס מטופס באתר, מקמפיין לידים, מקובץ ייבוא או מחיבור כמו Make. אין כפתור ליד חדש בסרגל הלידים.",
      "keywords": [
        "ייבוא לידים",
        "טופס",
        "מקור"
      ],
      "purpose": "המטרה היא שהפנייה תיכנס לטבלת הלידים בסטטוס חדש, עם שם, טלפון או אימייל, מקור וקמפיין כשיש. אחר כך אפשר לעדכן סטטוס ולפתוח כרטיס.",
      "before": [
        "יש גישה למערכת CRM.",
        "לטופס אתר או לקמפיין לידים או לקובץ CSV או Excel עם עמודות שם וטלפון או אימייל."
      ],
      "steps": [
        "פתחו מערכת CRM ואז לידים.",
        "ליד מטופס באתר או מקמפיין לידים של Meta מופיע בטבלה בלי פעולה ידנית. המקור יהיה website או המקור של המודעה.",
        "כדי להוסיף קובץ לחצו ייבוא לידים ובחרו קובץ CSV או Excel.",
        "אחרי הייבוא רעננו את הטבלה ובדקו שהשורות החדשות בסטטוס חדש.",
        "חיבור לרשת פרסום, בתפריט הייצוא, מחבר מקור מודעות כשהחיבור זמין. Google Ads ו־Meta נתמכים. רשתות אחרות אינן מחוברות מהמסך הזה."
      ],
      "settings": [
        "ייבוא לידים מקבל CSV ו־Excel.",
        "ייצוא זמין ל־CSV ול־Excel מאותו תפריט.",
        "עמודות השם, הטלפון, האימייל, המקור והקמפיין מופיעות בטבלה.",
        "סטטוס הפתיחה של ליד שנכנס הוא חדש, אלא אם הקובץ כלל סטטוס אחר שהמערכת מכירה."
      ],
      "example": "סטודיו מקבל פנייה מטופס יצירת קשר באתר. בלידים מופיעה שורה עם מקור website וסטטוס חדש. בנפרד, מנהלת מייבאת קובץ Excel מיריד, עם שם וטלפון, ורואה את השורות אחרי ייבוא לידים.",
      "tip": "לפני ייבוא גדול בדקו שורת כותרות אחת: שם, טלפון, אימייל. שורה בלי שם ובלי דרך קשר קשה לאיתור אחר כך.",
      "warning": "אין במסך הלידים כפתור להקלדת ליד בודד. הוספה ידנית של אדם אחד אינה זמינה בסרגל. השתמשו בייבוא או בטופס.",
      "faq": [
        {
          "q": "האם Make יוצר ליד?",
          "a": "כן. ליד שהגיע דרך Make מופיע עם המקור make."
        },
        {
          "q": "איפה הכפתור ליד חדש?",
          "a": "הוא לא נמצא בסרגל הנוכחי. השתמשו בייבוא לידים או במקור נכנס."
        }
      ],
      "related": [
        "sources",
        "edit-lead",
        "forms"
      ]
    },
    "en": {
      "title": "How a new lead arrives",
      "summary": "A new lead arrives from a site form, a lead campaign, an import file, or a connection such as Make. The leads toolbar has no New lead button.",
      "keywords": [
        "import leads",
        "form",
        "source"
      ],
      "purpose": "The goal is a row on the leads table with status New, a name, a phone or email, a source, and a campaign when one exists. You then update the status and open the card.",
      "before": [
        "You can open CRM.",
        "You have a site form, a lead campaign, or a CSV or Excel file with name and phone or email."
      ],
      "steps": [
        "Open CRM, then Leads.",
        "A lead from a site form or a Meta lead campaign appears on the table without a manual action. The source shows website or the ad source.",
        "To add a file, choose Import leads and pick a CSV or Excel file.",
        "Refresh the table and check that the new rows use the status New.",
        "Connect ad network, in the export menu, links an ad source when that connection is available. Google Ads and Meta are supported."
      ],
      "settings": [
        "Import leads accepts CSV and Excel.",
        "Export is available to CSV and Excel from the same menu.",
        "Name, phone, email, source, and campaign are columns on the table.",
        "An incoming lead starts as New, unless the file already contains a status the CRM knows."
      ],
      "example": "A studio receives a contact-form inquiry. Leads shows a row with source website and status New. Separately, a manager imports an Excel file from a fair, with name and phone, through Import leads.",
      "tip": "Before a large import, use one header row: name, phone, email. A row with no name and no contact is hard to find later.",
      "warning": "The leads screen has no button for typing a single lead. Add people through import or a form.",
      "faq": [
        {
          "q": "Can Make create a lead?",
          "a": "Yes. A lead that arrived through Make shows the source make."
        },
        {
          "q": "Where is the New lead button?",
          "a": "It is not on the current toolbar. Use Import leads or an incoming source."
        }
      ],
      "related": [
        "sources",
        "edit-lead",
        "forms"
      ]
    },
    "es": {
      "title": "Cómo entra un lead nuevo",
      "summary": "Un lead nuevo llega desde un formulario, una campaña, un archivo o una conexión. No hay un botón de lead nuevo en la barra.",
      "keywords": [
        "importar",
        "formulario"
      ],
      "purpose": "La meta es una fila en Leads con estado Nuevo, nombre y teléfono o correo.",
      "before": [
        "Puedes abrir el CRM.",
        "Tienes un formulario, una campaña o un archivo CSV o Excel."
      ],
      "steps": [
        "Abre CRM y luego Leads.",
        "Un lead de formulario o de campaña aparece solo.",
        "Pulsa Importar leads y elige CSV o Excel.",
        "Actualiza la tabla.",
        "Conectar red publicitaria está en el menú de exportación."
      ],
      "settings": [
        "Importar leads acepta CSV y Excel.",
        "La exportación también está en ese menú.",
        "Nombre, teléfono, correo, origen y campaña son columnas."
      ],
      "example": "Un estudio recibe un formulario y ve el origen website. Luego importa un Excel de una feria.",
      "tip": "Antes de importar, usa una fila de títulos: nombre, teléfono, correo.",
      "warning": "No hay un botón para escribir un lead suelto. Usa importación o un formulario.",
      "faq": [
        {
          "q": "¿Make crea un lead?",
          "a": "Sí. El origen aparece como make."
        },
        {
          "q": "¿Dónde está el botón de lead nuevo?",
          "a": "No está en la barra actual."
        }
      ],
      "related": [
        "sources",
        "edit-lead",
        "forms"
      ]
    },
    "pt-BR": {
      "title": "Como um lead novo entra",
      "summary": "Um lead novo chega de um formulário, de uma campanha, de um arquivo ou de uma conexão. A barra não tem botão de lead novo.",
      "keywords": [
        "importar",
        "formulário"
      ],
      "purpose": "A meta é uma linha em Leads com status Novo, nome e telefone ou e-mail.",
      "before": [
        "Você abre o CRM.",
        "Você tem um formulário, uma campanha ou um arquivo CSV ou Excel."
      ],
      "steps": [
        "Abra CRM e depois Leads.",
        "Um lead de formulário ou campanha aparece sozinho.",
        "Escolha Importar leads e um CSV ou Excel.",
        "Atualize a tabela.",
        "Conectar rede de anúncios fica no menu de exportação."
      ],
      "settings": [
        "Importar leads aceita CSV e Excel.",
        "A exportação fica no mesmo menu.",
        "Nome, telefone, e-mail, origem e campanha são colunas."
      ],
      "example": "Um estúdio recebe um formulário com origem website e importa um Excel de uma feira.",
      "tip": "Antes de importar, use uma linha de títulos: nome, telefone, e-mail.",
      "warning": "Não há botão para digitar um lead avulso. Use importação ou formulário.",
      "faq": [
        {
          "q": "O Make cria um lead?",
          "a": "Sim. A origem aparece como make."
        },
        {
          "q": "Onde está o botão de lead novo?",
          "a": "Não está na barra atual."
        }
      ],
      "related": [
        "sources",
        "edit-lead",
        "forms"
      ]
    },
    "ar": {
      "title": "كيف يصل عميل محتمل جديد",
      "summary": "يصل المحتمل من نموذج أو حملة أو ملف استيراد أو ربط. لا يوجد زر عميل محتمل جديد في الشريط.",
      "keywords": [
        "استيراد",
        "نموذج"
      ],
      "purpose": "الهدف صف في جدول المحتملين بحالة جديد، مع اسم وهاتف أو بريد.",
      "before": [
        "يمكنك فتح CRM.",
        "لديك نموذج أو حملة أو ملف CSV أو Excel."
      ],
      "steps": [
        "افتح CRM ثم المحتملين.",
        "محتمل من نموذج أو حملة يظهر وحده.",
        "اختر استيراد المحتملين وملف CSV أو Excel.",
        "حدّث الجدول.",
        "ربط شبكة الإعلانات داخل قائمة التصدير."
      ],
      "settings": [
        "استيراد المحتملين يقبل CSV وExcel.",
        "التصدير من القائمة نفسها.",
        "الاسم والهاتف والبريد والمصدر والحملة أعمدة."
      ],
      "example": "يستقبل الاستوديو نموذجًا بمصدر website ثم يستورد Excel من معرض.",
      "tip": "قبل الاستيراد استخدم صف عناوين: الاسم، الهاتف، البريد.",
      "warning": "لا يوجد زر لكتابة محتمل واحد. استخدم الاستيراد أو نموذجًا.",
      "faq": [
        {
          "q": "هل ينشئ Make محتملًا؟",
          "a": "نعم. يظهر المصدر make."
        },
        {
          "q": "أين زر المحتمل الجديد؟",
          "a": "ليس في الشريط الحالي."
        }
      ],
      "related": [
        "sources",
        "edit-lead",
        "forms"
      ]
    }
  },
  "crm/edit-lead": {
    "he": {
      "title": "ניהול ועריכת ליד",
      "summary": "פותחים כרטיס, מעדכנים סטטוס ופעילות, ומעבירים ללקוח כשהעסקה הבשילה.",
      "keywords": [
        "כרטיס",
        "סטטוס"
      ],
      "purpose": "הכרטיס שומר פרטי קשר, מקור, סטטוס, הערות ופעילות. שינוי סטטוס מזיז את הליד בצינור.",
      "before": [
        "יש ליד בטבלה.",
        "אפשר לערוך את ה־CRM."
      ],
      "steps": [
        "לחצו על השורה או על השם.",
        "עדכנו טלפון, אימייל או הערה ושמרו.",
        "שנו סטטוס למצב קיים: חדש, נוצר קשר, מעוניין, הצעת מחיר, משא ומתן, בטיפול, הומר, לא רלוונטי או ליד ישן.",
        "הוסיפו פעילות מהכרטיס כשהפעולה מוצגת.",
        "הומר מעביר ללקוחות. ליד ישן עובר למסך לידים ישנים."
      ],
      "settings": [
        "שמירה מעדכנת את הכרטיס.",
        "הסטטוס מזיז את הליד בלוח.",
        "שיוך מופיע כשיש עמודת שיוך."
      ],
      "example": "ליד מאתר בסטטוס חדש. אחרי שיחה: נוצר קשר. אחרי הצעה: הצעת מחיר. אחרי חתימה: הומר, והאדם נמצא בלקוחות.",
      "tip": "כתבו הערה קצרה עם כל שינוי סטטוס.",
      "warning": "אל תמחקו ליד כדי לנקות את הטבלה. העבירו ללא רלוונטי או לליד ישן.",
      "faq": [
        {
          "q": "איפה ההיסטוריה?",
          "a": "בכרטיס, באזור הפעילות."
        },
        {
          "q": "האם כל הסטטוסים מופיעים?",
          "a": "מופיעים הסטטוסים שהצינור של העסק משתמש בהם."
        }
      ],
      "related": [
        "search-filter",
        "kanban",
        "clients-meetings"
      ]
    },
    "en": {
      "title": "Manage and edit a lead",
      "summary": "Open the card, update status and activity, and move the person to Clients when the deal is real.",
      "keywords": [
        "card",
        "status"
      ],
      "purpose": "The card keeps contact details, source, status, notes, and activity. A status change moves the lead along the pipeline.",
      "before": [
        "A lead is on the table.",
        "You can edit the CRM."
      ],
      "steps": [
        "Open the row or the name.",
        "Update phone, email, or a note and save.",
        "Set a status the CRM already uses: New, Contacted, Interested, Quote, Negotiation, In progress, Converted, Lost, or Old.",
        "Add activity from the card when that action is shown.",
        "Converted moves the person to Clients. Old moves them to Old leads."
      ],
      "settings": [
        "Save updates the card.",
        "Status moves the lead on the board.",
        "Assignment shows when that column is visible."
      ],
      "example": "A site lead starts as New. After a call: Contacted. After a proposal: Quote. After a signature: Converted, and the person is under Clients.",
      "tip": "Write a short note with each status change.",
      "warning": "Do not delete a lead to tidy the table. Move it to Lost or Old leads.",
      "faq": [
        {
          "q": "Where is the history?",
          "a": "On the card, in activity."
        },
        {
          "q": "Do I see every status?",
          "a": "You see the statuses this pipeline uses."
        }
      ],
      "related": [
        "search-filter",
        "kanban",
        "clients-meetings"
      ]
    },
    "es": {
      "title": "Gestionar y editar un lead",
      "summary": "Abre la ficha, actualiza el estado y pasa a clientes cuando el trato es real.",
      "keywords": [
        "ficha",
        "estado"
      ],
      "purpose": "La ficha guarda contacto, origen, estado, notas y actividad.",
      "before": [
        "Hay un lead en la tabla.",
        "Puedes editar el CRM."
      ],
      "steps": [
        "Abre la fila o el nombre.",
        "Actualiza teléfono, correo o una nota y guarda.",
        "Elige un estado que el CRM ya usa.",
        "Añade actividad desde la ficha.",
        "Convertido pasa a Clientes. Antiguo pasa a leads antiguos."
      ],
      "settings": [
        "Guardar actualiza la ficha.",
        "El estado mueve el lead en el tablero."
      ],
      "example": "Un lead del sitio pasa de Nuevo a Contactado, luego a propuesta y al final a Convertido.",
      "tip": "Escribe una nota corta en cada cambio de estado.",
      "warning": "No borres un lead para ordenar la tabla.",
      "faq": [
        {
          "q": "¿Dónde está el historial?",
          "a": "En la ficha, en actividad."
        },
        {
          "q": "¿Veo todos los estados?",
          "a": "Ves los estados de tu pipeline."
        }
      ],
      "related": [
        "search-filter",
        "kanban",
        "clients-meetings"
      ]
    },
    "pt-BR": {
      "title": "Gerir e editar um lead",
      "summary": "Abra a ficha, atualize o status e passe para clientes quando o negócio for real.",
      "keywords": [
        "ficha",
        "status"
      ],
      "purpose": "A ficha guarda contato, origem, status, notas e atividade.",
      "before": [
        "Há um lead na tabela.",
        "Você pode editar o CRM."
      ],
      "steps": [
        "Abra a linha ou o nome.",
        "Atualize telefone, e-mail ou uma nota e salve.",
        "Escolha um status que o CRM já usa.",
        "Adicione atividade na ficha.",
        "Convertido vai para Clientes. Antigo vai para leads antigos."
      ],
      "settings": [
        "Salvar atualiza a ficha.",
        "O status move o lead no quadro."
      ],
      "example": "Um lead do site passa de Novo para Contatado, depois proposta e por fim Convertido.",
      "tip": "Escreva uma nota curta em cada mudança de status.",
      "warning": "Não apague um lead só para limpar a tabela.",
      "faq": [
        {
          "q": "Onde está o histórico?",
          "a": "Na ficha, em atividade."
        },
        {
          "q": "Vejo todos os status?",
          "a": "Você vê os status do seu funil."
        }
      ],
      "related": [
        "search-filter",
        "kanban",
        "clients-meetings"
      ]
    },
    "ar": {
      "title": "إدارة عميل محتمل وتعديله",
      "summary": "افتح البطاقة، حدّث الحالة، وانقل الشخص إلى العملاء عندما تنضج الصفقة.",
      "keywords": [
        "بطاقة",
        "حالة"
      ],
      "purpose": "تحفظ البطاقة التواصل والمصدر والحالة والملاحظات والنشاط.",
      "before": [
        "يوجد محتمل في الجدول.",
        "يمكنك تعديل CRM."
      ],
      "steps": [
        "افتح الصف أو الاسم.",
        "حدّث الهاتف أو البريد أو ملاحظة واحفظ.",
        "اختر حالة يستخدمها CRM فعلًا.",
        "أضف نشاطًا من البطاقة.",
        "تم التحويل ينقل إلى العملاء. قديم ينقل إلى المحتملين القدامى."
      ],
      "settings": [
        "الحفظ يحدّث البطاقة.",
        "الحالة تحرّك المحتمل في اللوحة."
      ],
      "example": "محتمل من الموقع يبدأ جديدًا، ثم تم التواصل، ثم عرض، ثم تم التحويل.",
      "tip": "اكتب ملاحظة قصيرة مع كل تغيير حالة.",
      "warning": "لا تحذف محتملًا لتنظيف الجدول.",
      "faq": [
        {
          "q": "أين السجل؟",
          "a": "في البطاقة، ضمن النشاط."
        },
        {
          "q": "هل أرى كل الحالات؟",
          "a": "ترى حالات المسار المستخدم."
        }
      ],
      "related": [
        "search-filter",
        "kanban",
        "clients-meetings"
      ]
    }
  },
  "crm/search-filter": {
    "he": {
      "title": "חיפוש וסינון לידים",
      "summary": "שדה החיפוש מוצא שם, טלפון, אימייל או הודעה. הסינון מצמצם לפי סטטוס, מקור ושדות נוספים.",
      "keywords": [
        "חיפוש",
        "סינון"
      ],
      "purpose": "החיפוש והסינון משאירים על המסך רק את הלידים שצריך לטפל בהם עכשיו.",
      "before": [
        "יש לידים בטבלה."
      ],
      "steps": [
        "פתחו לידים.",
        "בשדה החיפוש הקלידו שם, טלפון, אימייל או מילים מתוך ההודעה.",
        "לחצו סינון ובחרו סטטוס או מקור.",
        "המספר על כפתור הסינון מראה כמה תנאים פעילים.",
        "עמודות בוחרת אילו שדות רואים. הרענון טוען את הטבלה מחדש."
      ],
      "settings": [
        "החיפוש רץ על השדות הגלויים של הליד.",
        "אפשר לשלב חיפוש וסינון.",
        "ניקוי הסינון מחזיר את כל השורות."
      ],
      "example": "מסננים מקור website וסטטוס חדש, ואז מחפשים את מספר הטלפון שחזר מהודעה קולית.",
      "tip": "אם התוצאה ריקה, נקו קודם את הסינון ורק אחר כך חפשו שוב.",
      "warning": "סינון פעיל נשאר גם אחרי רענון. מספר על הכפתור סינון אומר שהרשימה חלקית.",
      "faq": [
        {
          "q": "האם החיפוש מוצא לפי קמפיין?",
          "a": "כן, אם שם הקמפיין מופיע על הליד."
        },
        {
          "q": "איפה מייצאים את מה שסונן?",
          "a": "בתפריט הייצוא: CSV או Excel."
        }
      ],
      "related": [
        "edit-lead",
        "kanban",
        "sources"
      ]
    },
    "en": {
      "title": "Search and filter leads",
      "summary": "Search finds a name, phone, email, or message. Filters narrow by status, source, and other fields.",
      "keywords": [
        "search",
        "filter"
      ],
      "purpose": "Search and filters leave only the leads you need to handle now.",
      "before": [
        "There are leads on the table."
      ],
      "steps": [
        "Open Leads.",
        "In the search field type a name, phone, email, or words from the message.",
        "Choose Filter and pick a status or a source.",
        "The number on Filter shows how many conditions are active.",
        "Columns chooses which fields you see. Refresh reloads the table."
      ],
      "settings": [
        "Search runs on the lead fields.",
        "You can combine search and filters.",
        "Clearing filters brings every row back."
      ],
      "example": "Filter source to website and status to New, then search the phone number from a voicemail.",
      "tip": "If the result is empty, clear the filter before you search again.",
      "warning": "An active filter stays after refresh. A number on Filter means the list is partial.",
      "faq": [
        {
          "q": "Can I search by campaign?",
          "a": "Yes, when the campaign name is stored on the lead."
        },
        {
          "q": "Where do I export the filtered rows?",
          "a": "In the export menu: CSV or Excel."
        }
      ],
      "related": [
        "edit-lead",
        "kanban",
        "sources"
      ]
    },
    "es": {
      "title": "Buscar y filtrar leads",
      "summary": "La búsqueda encuentra nombre, teléfono o correo. Los filtros reducen por estado y origen.",
      "keywords": [
        "buscar",
        "filtro"
      ],
      "purpose": "La búsqueda y los filtros dejan solo los leads de ahora.",
      "before": [
        "Hay leads en la tabla."
      ],
      "steps": [
        "Abre Leads.",
        "Escribe nombre, teléfono, correo o palabras del mensaje.",
        "Pulsa Filtro y elige estado u origen.",
        "El número del filtro muestra cuántas condiciones hay.",
        "Columnas elige los campos. Actualizar recarga la tabla."
      ],
      "settings": [
        "Puedes combinar búsqueda y filtro.",
        "Limpiar el filtro devuelve todas las filas."
      ],
      "example": "Filtra origen website y estado Nuevo, y busca el teléfono.",
      "tip": "Si no hay resultados, limpia el filtro antes de buscar otra vez.",
      "warning": "Un filtro activo sigue tras actualizar.",
      "faq": [
        {
          "q": "¿Busco por campaña?",
          "a": "Sí, si el nombre está en el lead."
        },
        {
          "q": "¿Dónde exporto lo filtrado?",
          "a": "En el menú de exportación: CSV o Excel."
        }
      ],
      "related": [
        "edit-lead",
        "kanban",
        "sources"
      ]
    },
    "pt-BR": {
      "title": "Buscar e filtrar leads",
      "summary": "A busca encontra nome, telefone ou e-mail. Os filtros reduzem por status e origem.",
      "keywords": [
        "busca",
        "filtro"
      ],
      "purpose": "A busca e os filtros deixam só os leads de agora.",
      "before": [
        "Há leads na tabela."
      ],
      "steps": [
        "Abra Leads.",
        "Digite nome, telefone, e-mail ou palavras da mensagem.",
        "Escolha Filtro e um status ou origem.",
        "O número no filtro mostra quantas condições estão ativas.",
        "Colunas escolhe os campos. Atualizar recarrega a tabela."
      ],
      "settings": [
        "Dá para combinar busca e filtro.",
        "Limpar o filtro devolve todas as linhas."
      ],
      "example": "Filtre origem website e status Novo e busque o telefone.",
      "tip": "Se o resultado estiver vazio, limpe o filtro antes de buscar de novo.",
      "warning": "Um filtro ativo continua depois de atualizar.",
      "faq": [
        {
          "q": "Busco por campanha?",
          "a": "Sim, se o nome está no lead."
        },
        {
          "q": "Onde exporto o que foi filtrado?",
          "a": "No menu de exportação: CSV ou Excel."
        }
      ],
      "related": [
        "edit-lead",
        "kanban",
        "sources"
      ]
    },
    "ar": {
      "title": "البحث وتصفية العملاء المحتملين",
      "summary": "يبحث الحقل عن الاسم أو الهاتف أو البريد. التصفية تضيّق حسب الحالة والمصدر.",
      "keywords": [
        "بحث",
        "تصفية"
      ],
      "purpose": "البحث والتصفية يُبقيان المحتملين المطلوب التعامل معهم الآن.",
      "before": [
        "يوجد محتملون في الجدول."
      ],
      "steps": [
        "افتح المحتملين.",
        "اكتب اسمًا أو هاتفًا أو بريدًا أو كلمات من الرسالة.",
        "اضغط تصفية واختر حالة أو مصدرًا.",
        "الرقم على زر التصفية يبيّن عدد الشروط.",
        "الأعمدة تختار الحقول. التحديث يعيد تحميل الجدول."
      ],
      "settings": [
        "يمكن الجمع بين البحث والتصفية.",
        "مسح التصفية يعيد كل الصفوف."
      ],
      "example": "صفِّ المصدر website والحالة جديد ثم ابحث عن الهاتف.",
      "tip": "إذا كانت النتيجة فارغة امسح التصفية قبل البحث من جديد.",
      "warning": "التصفية النشطة تبقى بعد التحديث.",
      "faq": [
        {
          "q": "هل أبحث بالحملة؟",
          "a": "نعم إذا كان اسم الحملة محفوظًا."
        },
        {
          "q": "أين أصدّر الصفوف المصفاة؟",
          "a": "من قائمة التصدير: CSV أو Excel."
        }
      ],
      "related": [
        "edit-lead",
        "kanban",
        "sources"
      ]
    }
  },
  "crm/pipeline": {
    "he": {
      "title": "ניהול משפך המכירה",
      "summary": "המשפך הוא סדר הסטטוסים מהליד החדש ועד הומר, לא רלוונטי או ליד ישן.",
      "keywords": [
        "משפך",
        "סטטוס",
        "צינור"
      ],
      "purpose": "כל ליד נמצא בסטטוס אחד. הסטטוס אומר מה השלב הבא: ליצור קשר, לשלוח הצעה, לסגור או לוותר.",
      "before": [
        "יש לידים.",
        "ברור לעסק מה משמעות כל סטטוס."
      ],
      "steps": [
        "הגדירו לעסק סדר קבוע. ברירת המחדל כוללת חדש, נוצר קשר, מעוניין, הצעת מחיר, משא ומתן, בטיפול, הומר ולא רלוונטי.",
        "על כל ליד פעיל השאירו סטטוס אחד עדכני.",
        "ליד שלא רלוונטי עכשיו אבל אולי יחזור עובר ללידים ישנים, לא נמחק.",
        "ליד שנסגר עובר להומר ומופיע בלקוחות.",
        "בדוחות רואים כמה לידים יושבים בכל שלב."
      ],
      "settings": [
        "שמות הסטטוסים הם השמות שמופיעים בטבלה ובתצוגת הלוח.",
        "הגדרות הצינור נמצאות בהגדרות CRM כשהמסך הזה זמין לעסק."
      ],
      "example": "שבוע טיפוסי: 20 בחדש, 8 בנוצר קשר, 3 בהצעת מחיר, 1 הומר. מי שלא ענה פעמיים עובר ללא רלוונטי עם הערה.",
      "tip": "אל תפתחו סטטוס חדש לכל משפט. מעט שלבים ברורים עדיפים על רשימה ארוכה שאף אחד לא מזיז.",
      "warning": "סטטוס הומר הוא סגירה. אל תשתמשו בו לליד שעדיין מחכה להצעה.",
      "faq": [
        {
          "q": "מה ההבדל בין לא רלוונטי לליד ישן?",
          "a": "לא רלוונטי הוא ויתור. ליד ישן הוא מעקב שאולי ייפתח שוב."
        },
        {
          "q": "האם הדוח משתמש באותם סטטוסים?",
          "a": "כן. הדוח סופר את הסטטוסים שבלידים."
        }
      ],
      "related": [
        "kanban",
        "edit-lead",
        "reports"
      ]
    },
    "en": {
      "title": "Run the sales pipeline",
      "summary": "The pipeline is the status order from a new lead to Converted, Lost, or Old.",
      "keywords": [
        "pipeline",
        "status"
      ],
      "purpose": "Every lead has one status. The status says what is next: call, send a quote, close, or stop.",
      "before": [
        "You have leads.",
        "The team agrees what each status means."
      ],
      "steps": [
        "Agree a fixed order. The default includes New, Contacted, Interested, Quote, Negotiation, In progress, Converted, and Lost.",
        "Keep one current status on each open lead.",
        "A lead that might return later goes to Old leads. Do not delete it.",
        "A closed lead becomes Converted and appears under Clients.",
        "Reports show how many leads sit in each stage."
      ],
      "settings": [
        "Status names are the names on the table and the board.",
        "Pipeline settings live in CRM Settings when that screen is available."
      ],
      "example": "A typical week: 20 New, 8 Contacted, 3 Quote, 1 Converted. Someone who did not answer twice moves to Lost with a note.",
      "tip": "Do not invent a status for every sentence. A few clear stages beat a long list nobody moves.",
      "warning": "Converted is a close. Do not use it for a lead who is still waiting for a quote.",
      "faq": [
        {
          "q": "What is the difference between Lost and Old?",
          "a": "Lost means you stopped. Old means a later follow-up that might reopen."
        },
        {
          "q": "Do reports use the same statuses?",
          "a": "Yes. The report counts the statuses on the leads."
        }
      ],
      "related": [
        "kanban",
        "edit-lead",
        "reports"
      ]
    },
    "es": {
      "title": "Gestionar el embudo de ventas",
      "summary": "El embudo es el orden de estados desde Nuevo hasta Convertido.",
      "keywords": [
        "embudo",
        "estado"
      ],
      "purpose": "Cada lead tiene un estado que indica el siguiente paso.",
      "before": [
        "Hay leads.",
        "El equipo entiende cada estado."
      ],
      "steps": [
        "Acuerda un orden fijo de estados.",
        "Mantén un estado actual en cada lead abierto.",
        "Quien pueda volver va a leads antiguos.",
        "El cerrado pasa a Convertido y a Clientes.",
        "Los informes muestran cuántos hay en cada etapa."
      ],
      "settings": [
        "Los nombres de estado son los de la tabla y el tablero."
      ],
      "example": "Una semana: 20 en Nuevo, 8 contactados, 3 con propuesta, 1 convertido.",
      "tip": "No crees un estado por cada frase.",
      "warning": "Convertido es un cierre. No lo uses si aún falta la propuesta.",
      "faq": [
        {
          "q": "¿Qué diferencia hay entre perdido y antiguo?",
          "a": "Perdido es un cierre. Antiguo es un seguimiento."
        },
        {
          "q": "¿El informe usa los mismos estados?",
          "a": "Sí. El informe cuenta esos estados."
        }
      ],
      "related": [
        "kanban",
        "edit-lead",
        "reports"
      ]
    },
    "pt-BR": {
      "title": "Conduzir o funil de vendas",
      "summary": "O funil é a ordem de status de Novo até Convertido.",
      "keywords": [
        "funil",
        "status"
      ],
      "purpose": "Cada lead tem um status que indica o próximo passo.",
      "before": [
        "Há leads.",
        "A equipe entende cada status."
      ],
      "steps": [
        "Combine uma ordem fixa de status.",
        "Mantenha um status atual em cada lead aberto.",
        "Quem pode voltar vai para leads antigos.",
        "O fechado vira Convertido e aparece em Clientes.",
        "Os relatórios mostram quantos há em cada etapa."
      ],
      "settings": [
        "Os nomes de status são os da tabela e do quadro."
      ],
      "example": "Uma semana: 20 em Novo, 8 contatados, 3 com proposta, 1 convertido.",
      "tip": "Não crie um status para cada frase.",
      "warning": "Convertido é um fechamento. Não use se a proposta ainda está pendente.",
      "faq": [
        {
          "q": "Qual a diferença entre perdido e antigo?",
          "a": "Perdido é desistir. Antigo é um retorno."
        },
        {
          "q": "O relatório usa os mesmos status?",
          "a": "Sim. O relatório conta esses status."
        }
      ],
      "related": [
        "kanban",
        "edit-lead",
        "reports"
      ]
    },
    "ar": {
      "title": "إدارة مسار المبيعات",
      "summary": "المسار هو ترتيب الحالات من جديد حتى تم التحويل.",
      "keywords": [
        "مسار",
        "حالة"
      ],
      "purpose": "لكل محتمل حالة واحدة تبيّن الخطوة التالية.",
      "before": [
        "يوجد محتملون.",
        "الفريق يفهم معنى كل حالة."
      ],
      "steps": [
        "اتفقوا على ترتيب ثابت للحالات.",
        "أبقوا حالة واحدة محدّثة لكل محتمل مفتوح.",
        "من قد يعود ينتقل إلى القدامى ولا يُحذف.",
        "الصفقة المغلقة تصبح تم التحويل وتظهر في العملاء.",
        "التقارير تعرض عدد المحتملين في كل مرحلة."
      ],
      "settings": [
        "أسماء الحالات هي الظاهرة في الجدول واللوحة."
      ],
      "example": "أسبوع نموذجي: 20 جديد، 8 تم التواصل، 3 عرض، 1 تم التحويل.",
      "tip": "لا تنشئ حالة لكل جملة.",
      "warning": "تم التحويل إغلاق. لا تستخدمه لمن ما زال ينتظر عرضًا.",
      "faq": [
        {
          "q": "ما الفرق بين غير ذي صلة وقديم؟",
          "a": "غير ذي صلة إيقاف. قديم متابعة قد تُفتح لاحقًا."
        },
        {
          "q": "هل يستخدم التقرير الحالات نفسها؟",
          "a": "نعم. التقرير يعدّ الحالات الموجودة."
        }
      ],
      "related": [
        "kanban",
        "edit-lead",
        "reports"
      ]
    }
  },
  "crm/kanban": {
    "he": {
      "title": "עבודה עם לוח קנבן",
      "summary": "תצוגת לוח מציגה את הלידים בעמודות לפי סטטוס. גרירה מעדכנת את הסטטוס.",
      "keywords": [
        "תצוגת לוח",
        "קנבן"
      ],
      "purpose": "הלוח מתאים לטיפול יומי: רואים איפה נתקע צינור ומזיזים ליד לשלב הבא בלי לפתוח כל שורה.",
      "before": [
        "יש לידים עם סטטוסים.",
        "אתם במסך לידים."
      ],
      "steps": [
        "בסרגל הכלים לחצו על האייקון של תצוגת לוח. לידו נמצאים תצוגת רשימה וטבלה קומפקטית.",
        "כל עמודה היא סטטוס.",
        "גררו כרטיס לעמודה הבאה כדי לעדכן סטטוס.",
        "לחיצה על כרטיס פותחת את אותו כרטיס ליד כמו מהטבלה.",
        "סינון וחיפוש פועלים גם על הלוח."
      ],
      "settings": [
        "שמות העמודות הם שמות הסטטוסים.",
        "אפשר לחזור לתצוגת רשימה באותו מקום."
      ],
      "example": "ביום שני מעבירים בלוח את כל מי שדיברתם איתו מעמודת חדש לעמודת נוצר קשר, ומשאירים הערה בכרטיס.",
      "tip": "אם עמודה ארוכה מאוד, סננו מקור אחד לפני הגרירה כדי לא לטעות בליד.",
      "warning": "גרירה משנה סטטוס מיד. אין מסך אישור נפרד. אם זז הכרטיס הלא נכון, החזירו אותו לעמודה הקודמת.",
      "faq": [
        {
          "q": "למה אייקון הלוח לא מגיב?",
          "a": "ודאו שאתם במסך לידים ולא במסך לקוחות."
        },
        {
          "q": "האם הגרירה נשמרת?",
          "a": "כן. הסטטוס מתעדכן בליד."
        }
      ],
      "related": [
        "pipeline",
        "edit-lead",
        "search-filter"
      ]
    },
    "en": {
      "title": "Work on the board",
      "summary": "Board view shows leads in columns by status. Dragging updates the status.",
      "keywords": [
        "board",
        "kanban"
      ],
      "purpose": "The board is for daily work: you see where the pipeline is stuck and move a lead without opening every row.",
      "before": [
        "Leads have statuses.",
        "You are on Leads."
      ],
      "steps": [
        "On the toolbar choose the Board view icon. List view and Compact table sit beside it.",
        "Each column is a status.",
        "Drag a card to the next column to update the status.",
        "Opening a card opens the same lead you would open from the table.",
        "Search and filters apply to the board too."
      ],
      "settings": [
        "Column names are the status names.",
        "You can return to list view in the same place."
      ],
      "example": "On Monday you drag everyone you spoke with from New to Contacted, and you leave a note on the card.",
      "tip": "If a column is very long, filter to one source before you drag.",
      "warning": "A drag changes the status immediately. If the wrong card moved, drag it back.",
      "faq": [
        {
          "q": "Why does the board icon do nothing?",
          "a": "Make sure you are on Leads, not Clients."
        },
        {
          "q": "Is the drag saved?",
          "a": "Yes. The status is saved on the lead."
        }
      ],
      "related": [
        "pipeline",
        "edit-lead",
        "search-filter"
      ]
    },
    "es": {
      "title": "Trabajar en el tablero",
      "summary": "La vista de tablero muestra columnas por estado. Arrastrar actualiza el estado.",
      "keywords": [
        "tablero"
      ],
      "purpose": "El tablero sirve para el trabajo diario.",
      "before": [
        "Hay leads con estado.",
        "Estás en Leads."
      ],
      "steps": [
        "En la barra pulsa el icono de tablero. Al lado están la lista y la tabla compacta.",
        "Cada columna es un estado.",
        "Arrastra una tarjeta para cambiar el estado.",
        "Abrir la tarjeta abre el mismo lead.",
        "La búsqueda y el filtro valen también en el tablero."
      ],
      "settings": [
        "Los nombres de columna son los estados."
      ],
      "example": "El lunes arrastras de Nuevo a Contactado a quien ya habló.",
      "tip": "Si una columna es muy larga, filtra un origen antes de arrastrar.",
      "warning": "Arrastrar cambia el estado al momento.",
      "faq": [
        {
          "q": "¿Por qué el icono no responde?",
          "a": "Comprueba que estás en Leads."
        },
        {
          "q": "¿Se guarda el arrastre?",
          "a": "Sí. El estado se guarda."
        }
      ],
      "related": [
        "pipeline",
        "edit-lead",
        "search-filter"
      ]
    },
    "pt-BR": {
      "title": "Trabalhar no quadro",
      "summary": "A vista de quadro mostra colunas por status. Arrastar atualiza o status.",
      "keywords": [
        "quadro"
      ],
      "purpose": "O quadro serve para o trabalho diário.",
      "before": [
        "Há leads com status.",
        "Você está em Leads."
      ],
      "steps": [
        "Na barra escolha o ícone de quadro. Ao lado ficam a lista e a tabela compacta.",
        "Cada coluna é um status.",
        "Arraste um cartão para mudar o status.",
        "Abrir o cartão abre o mesmo lead.",
        "A busca e o filtro valem no quadro."
      ],
      "settings": [
        "Os nomes das colunas são os status."
      ],
      "example": "Na segunda você arrasta de Novo para Contatado quem já falou.",
      "tip": "Se uma coluna estiver longa, filtre uma origem antes de arrastar.",
      "warning": "Arrastar muda o status na hora.",
      "faq": [
        {
          "q": "Por que o ícone não responde?",
          "a": "Confira se você está em Leads."
        },
        {
          "q": "O arraste é salvo?",
          "a": "Sim. O status é salvo."
        }
      ],
      "related": [
        "pipeline",
        "edit-lead",
        "search-filter"
      ]
    },
    "ar": {
      "title": "العمل على لوحة كانبان",
      "summary": "عرض اللوحة يعرض أعمدة حسب الحالة. السحب يحدّث الحالة.",
      "keywords": [
        "لوحة"
      ],
      "purpose": "اللوحة للعمل اليومي: ترى أين توقف المسار.",
      "before": [
        "يوجد محتملون بحالات.",
        "أنت في شاشة المحتملين."
      ],
      "steps": [
        "في الشريط اضغط أيقونة عرض اللوحة. بجانبها عرض القائمة والجدول المضغوط.",
        "كل عمود حالة.",
        "اسحب البطاقة لتحديث الحالة.",
        "فتح البطاقة يفتح المحتمل نفسه.",
        "البحث والتصفية يعملان على اللوحة أيضًا."
      ],
      "settings": [
        "أسماء الأعمدة هي أسماء الحالات."
      ],
      "example": "يوم الإثنين تسحب من جديد إلى تم التواصل كل من تحدثتم معه.",
      "tip": "إذا كان العمود طويلًا صفِّ مصدرًا واحدًا قبل السحب.",
      "warning": "السحب يغيّر الحالة فورًا.",
      "faq": [
        {
          "q": "لماذا لا تستجيب الأيقونة؟",
          "a": "تأكد أنك في المحتملين وليس العملاء."
        },
        {
          "q": "هل يُحفظ السحب؟",
          "a": "نعم. تُحفظ الحالة."
        }
      ],
      "related": [
        "pipeline",
        "edit-lead",
        "search-filter"
      ]
    }
  },
  "crm/clients-meetings": {
    "he": {
      "title": "ניהול לקוחות ופגישות",
      "summary": "לקוח הוא ליד שהומר. פגישות ושירותים מופיעים רק כשהמסלול כולל תורים.",
      "keywords": [
        "לקוחות",
        "פגישות"
      ],
      "purpose": "אחרי הומר עובדים מכרטיס הלקוח. אם יש תורים, קובעים פגישה ביומן ובוחרים שירות.",
      "before": [
        "יש ליד בסטטוס הומר, או לקוח קיים.",
        "פגישות דורשות שהמסלול כולל תורים."
      ],
      "steps": [
        "פתחו לקוחות בסרגל הפנימי של ה־CRM.",
        "לחצו לקוח חדש רק אם המסך מציג את הכפתור, או פתחו לקוח שנוצר מהמרה.",
        "עדכנו שם, טלפון, אימייל וכתובת ושמרו.",
        "אם פגישות מופיעות בסרגל, פתחו פגישות וקבעו מועד ביומן.",
        "שירותים מגדירים שם, מחיר ומשך. שעות פעילות נקבעות בהגדרות."
      ],
      "settings": [
        "כרטיס הלקוח נפרד מכרטיס הליד אבל מקושר אליו אחרי המרה.",
        "בלי מודול תורים לא יופיעו פגישות ושירותים, והמדריך הזה עדיין מכסה את הלקוחות."
      ],
      "example": "ליד שחתם על הצעה מסומן הומר. בלקוחות מעדכנים כתובת. אם יש תורים, קובעים פגישת מדידה ומשייכים שירות.",
      "tip": "אל תפתחו לקוח ידני לאדם שכבר קיים כליד. המירו את הליד כדי לשמור את המקור.",
      "warning": "פגישה בלי שירות ובלי שעות פעילות עלולה להישמר בלי משך ברור. הגדירו שירות ושעות קודם.",
      "faq": [
        {
          "q": "למה אין פגישות בתפריט?",
          "a": "המסלול לא כולל תורים."
        },
        {
          "q": "האם מחיקת לקוח מוחקת את הליד?",
          "a": "אל תמחקו כדי לתקן טעות הקלדה. ערכו את הכרטיס. מחיקה מסירה את הרשומה מהעבודה השוטפת."
        }
      ],
      "related": [
        "edit-lead",
        "pipeline",
        "reports"
      ]
    },
    "en": {
      "title": "Clients and meetings",
      "summary": "A client is a converted lead. Meetings and services appear only when the plan includes scheduling.",
      "keywords": [
        "clients",
        "appointments"
      ],
      "purpose": "After Converted you work from the client card. If scheduling is included, you book a meeting on the calendar and pick a service.",
      "before": [
        "There is a converted lead or an existing client.",
        "Meetings require a plan that includes scheduling."
      ],
      "steps": [
        "Open Clients on the CRM bar.",
        "Use New client only when that button is on the screen, or open a client created from a conversion.",
        "Update name, phone, email, and address, then save.",
        "If Appointments is on the bar, open it and book a time on the calendar.",
        "Services set a name, price, and duration. Work hours are set in Settings."
      ],
      "settings": [
        "The client card is separate from the lead card and is linked after conversion.",
        "Without scheduling, Appointments and Services stay hidden. Clients remain."
      ],
      "example": "A lead who signed is marked Converted. On Clients you add the address. If scheduling is on, you book a measurement and attach a service.",
      "tip": "Do not create a manual client for someone who is already a lead. Convert the lead so the source stays attached.",
      "warning": "A meeting without a service and work hours can be saved without a clear duration. Set those first.",
      "faq": [
        {
          "q": "Why is Appointments missing?",
          "a": "The plan does not include scheduling."
        },
        {
          "q": "Does deleting a client delete the lead?",
          "a": "Edit the card to fix a typo. Deletion removes the record from day-to-day work."
        }
      ],
      "related": [
        "edit-lead",
        "pipeline",
        "reports"
      ]
    },
    "es": {
      "title": "Clientes y citas",
      "summary": "Un cliente es un lead convertido. Las citas aparecen si el plan incluye agenda.",
      "keywords": [
        "clientes",
        "citas"
      ],
      "purpose": "Después de Convertido trabajas desde la ficha del cliente.",
      "before": [
        "Hay un lead convertido o un cliente.",
        "Las citas exigen agenda en el plan."
      ],
      "steps": [
        "Abre Clientes en la barra del CRM.",
        "Usa Nuevo cliente solo si el botón está en pantalla.",
        "Actualiza nombre, teléfono, correo y dirección.",
        "Si Citas está en la barra, reserva en el calendario.",
        "Servicios define nombre, precio y duración."
      ],
      "settings": [
        "Sin agenda no aparecen Citas ni Servicios. Clientes sí."
      ],
      "example": "Un lead firmado pasa a Clientes y, con agenda, reservas una cita.",
      "tip": "No crees un cliente manual si ya existe como lead.",
      "warning": "Configura el servicio y el horario antes de citar.",
      "faq": [
        {
          "q": "¿Por qué no está Citas?",
          "a": "El plan no incluye agenda."
        },
        {
          "q": "¿Borrar el cliente borra el lead?",
          "a": "Edita la ficha para corregir un error."
        }
      ],
      "related": [
        "edit-lead",
        "pipeline",
        "reports"
      ]
    },
    "pt-BR": {
      "title": "Clientes e reuniões",
      "summary": "Um cliente é um lead convertido. Reuniões aparecem se o plano inclui agenda.",
      "keywords": [
        "clientes",
        "reuniões"
      ],
      "purpose": "Depois de Convertido você trabalha na ficha do cliente.",
      "before": [
        "Há um lead convertido ou um cliente.",
        "Reuniões exigem agenda no plano."
      ],
      "steps": [
        "Abra Clientes na barra do CRM.",
        "Use Novo cliente só se o botão estiver na tela.",
        "Atualize nome, telefone, e-mail e endereço.",
        "Se Reuniões estiver na barra, marque no calendário.",
        "Serviços define nome, preço e duração."
      ],
      "settings": [
        "Sem agenda não aparecem Reuniões nem Serviços. Clientes continuam."
      ],
      "example": "Um lead assinado vai para Clientes e, com agenda, você marca uma reunião.",
      "tip": "Não crie um cliente manual se a pessoa já é um lead.",
      "warning": "Configure o serviço e o horário antes de marcar.",
      "faq": [
        {
          "q": "Por que Reuniões não aparece?",
          "a": "O plano não inclui agenda."
        },
        {
          "q": "Apagar o cliente apaga o lead?",
          "a": "Edite a ficha para corrigir um erro."
        }
      ],
      "related": [
        "edit-lead",
        "pipeline",
        "reports"
      ]
    },
    "ar": {
      "title": "العملاء والمواعيد",
      "summary": "العميل محتمل تم تحويله. المواعيد تظهر إذا كانت الخطة تشمل الجدولة.",
      "keywords": [
        "عملاء",
        "مواعيد"
      ],
      "purpose": "بعد التحويل تعمل من بطاقة العميل.",
      "before": [
        "يوجد محتمل تم تحويله أو عميل.",
        "المواعيد تتطلب خطة تشمل الجدولة."
      ],
      "steps": [
        "افتح العملاء من شريط CRM.",
        "استخدم عميلًا جديدًا فقط إذا ظهر الزر.",
        "حدّث الاسم والهاتف والبريد والعنوان.",
        "إذا ظهرت المواعيد في الشريط احجز في التقويم.",
        "الخدمات تحدد الاسم والسعر والمدة."
      ],
      "settings": [
        "بدون الجدولة لا تظهر المواعيد ولا الخدمات. العملاء يبقون."
      ],
      "example": "محتمل وقّع يُعلَّم تم التحويل. في العملاء تُحدَّث العنوان وتُحجز زيارة إذا توفرت المواعيد.",
      "tip": "لا تنشئ عميلًا يدويًا لمن هو محتمل أصلًا. حوّله.",
      "warning": "حدّد الخدمة والساعات قبل حجز الموعد.",
      "faq": [
        {
          "q": "لماذا لا تظهر المواعيد؟",
          "a": "الخطة لا تشمل الجدولة."
        },
        {
          "q": "هل حذف العميل يحذف المحتمل؟",
          "a": "عدّل البطاقة لتصحيح خطأ. الحذف يزيل السجل من العمل اليومي."
        }
      ],
      "related": [
        "edit-lead",
        "pipeline",
        "reports"
      ]
    }
  },
  "crm/sources": {
    "he": {
      "title": "מעקב אחר מקורות הגעה",
      "summary": "עמודת המקור מראה מאיפה הגיע הליד: אתר, Meta, Google Ads, Make או ידני כשהערך נשמר כך.",
      "keywords": [
        "מקור",
        "קמפיין"
      ],
      "purpose": "המקור והקמפיין מאפשרים לדעת איזו פנייה מביאה לידים ואיזו נשארת בסטטוס חדש.",
      "before": [
        "הליד נכנס מטופס, מקמפיין, מייבוא או מחיבור."
      ],
      "steps": [
        "בטבלת הלידים הציגו את עמודות מקור וקמפיין דרך עמודות.",
        "סננו לפי מקור כדי לראות רק אתר, רק מודעות או רק Make.",
        "ליד מטופס באתר מסומן website.",
        "ליד ממודעת לידים של Meta מגיע עם מקור המודעה ועם שם הקמפיין כשהוא נשלח.",
        "חיבור לרשת פרסום בתפריט הייצוא מחבר Google Ads או Meta כשהחשבון זמין."
      ],
      "settings": [
        "המקור נקבע בכניסה. לא משנים אותו כדי לייפות דוח.",
        "שם הקמפיין מופיע רק אם נשמר על הליד."
      ],
      "example": "אחרי שבוע מסננים website מול מקור המודעות. אם האתר מביא לידים בסטטוס חדש והמודעות מביאות מעוניין, התקציב נשאר על המודעות.",
      "tip": "בייבוא הוסיפו עמודת מקור אם הקובץ מייצג יריד או שותף, כדי שלא הכול יישאר בלי מקור.",
      "warning": "לינקדאין וטיקטוק אינם חיבור פעיל במסך הזה. אל תחפשו אותם תחת חיבור לרשת פרסום.",
      "faq": [
        {
          "q": "מה זה מקור manual?",
          "a": "הליד נשמר עם מקור ידני, למשל מייבוא או מחיבור שסימן אותו כך."
        },
        {
          "q": "למה אין שם קמפיין?",
          "a": "המקור לא שלח שם קמפיין. טופס אתר לרוב נשאר בלי שם קמפיין."
        }
      ],
      "related": [
        "new-lead",
        "reports",
        "search-filter"
      ]
    },
    "en": {
      "title": "Track lead sources",
      "summary": "The source column shows where the lead came from: website, Meta, Google Ads, Make, or manual when that value was stored.",
      "keywords": [
        "source",
        "campaign"
      ],
      "purpose": "Source and campaign show which channel brings leads and which leads stay New.",
      "before": [
        "The lead arrived from a form, a campaign, an import, or a connection."
      ],
      "steps": [
        "On the leads table, show Source and Campaign through Columns.",
        "Filter by source to see only the website, only ads, or only Make.",
        "A site form is marked website.",
        "A Meta lead ad arrives with the ad source and the campaign name when Meta sends it.",
        "Connect ad network, in the export menu, links Google Ads or Meta when the account is available."
      ],
      "settings": [
        "The source is set when the lead arrives. Do not edit it to decorate a report.",
        "The campaign name appears only when it was stored on the lead."
      ],
      "example": "After a week, compare website with the ad source. If the site stays New and the ads reach Interested, keep the budget on the ads.",
      "tip": "On import, include a source column for a fair or a partner so the rows are not blank.",
      "warning": "LinkedIn and TikTok are not active connections on this screen.",
      "faq": [
        {
          "q": "What does manual mean?",
          "a": "The lead was stored with a manual source, for example from an import or a connection that set it."
        },
        {
          "q": "Why is the campaign empty?",
          "a": "The source did not send a campaign name. A site form usually has none."
        }
      ],
      "related": [
        "new-lead",
        "reports",
        "search-filter"
      ]
    },
    "es": {
      "title": "Seguir el origen de los leads",
      "summary": "La columna de origen muestra website, Meta, Google Ads, Make o manual.",
      "keywords": [
        "origen",
        "campaña"
      ],
      "purpose": "El origen y la campaña muestran qué canal trae leads.",
      "before": [
        "El lead llegó de un formulario, una campaña o una importación."
      ],
      "steps": [
        "Muestra las columnas Origen y Campaña.",
        "Filtra por origen.",
        "Un formulario del sitio queda como website.",
        "Un lead de Meta trae la campaña cuando Meta la envía.",
        "Conectar red publicitaria está en el menú de exportación."
      ],
      "settings": [
        "El origen se fija al entrar.",
        "La campaña aparece si se guardó."
      ],
      "example": "Compara website con el origen de anuncios.",
      "tip": "En la importación incluye una columna de origen.",
      "warning": "LinkedIn y TikTok no son conexiones activas aquí.",
      "faq": [
        {
          "q": "¿Qué significa manual?",
          "a": "El lead se guardó con origen manual."
        },
        {
          "q": "¿Por qué no hay campaña?",
          "a": "El origen no envió el nombre."
        }
      ],
      "related": [
        "new-lead",
        "reports",
        "search-filter"
      ]
    },
    "pt-BR": {
      "title": "Acompanhar a origem dos leads",
      "summary": "A coluna de origem mostra website, Meta, Google Ads, Make ou manual.",
      "keywords": [
        "origem",
        "campanha"
      ],
      "purpose": "A origem e a campanha mostram qual canal traz leads.",
      "before": [
        "O lead chegou de um formulário, uma campanha ou uma importação."
      ],
      "steps": [
        "Mostre as colunas Origem e Campanha.",
        "Filtre por origem.",
        "Um formulário do site fica como website.",
        "Um lead da Meta traz a campanha quando a Meta envia.",
        "Conectar rede de anúncios fica no menu de exportação."
      ],
      "settings": [
        "A origem é definida na entrada.",
        "A campanha aparece se foi salva."
      ],
      "example": "Compare website com a origem dos anúncios.",
      "tip": "Na importação inclua uma coluna de origem.",
      "warning": "LinkedIn e TikTok não são conexões ativas aqui.",
      "faq": [
        {
          "q": "O que significa manual?",
          "a": "O lead foi salvo com origem manual."
        },
        {
          "q": "Por que a campanha está vazia?",
          "a": "A origem não enviou o nome."
        }
      ],
      "related": [
        "new-lead",
        "reports",
        "search-filter"
      ]
    },
    "ar": {
      "title": "تتبّع مصادر الوصول",
      "summary": "عمود المصدر يبيّن الموقع أو Meta أو Google Ads أو Make أو يدوي.",
      "keywords": [
        "مصدر",
        "حملة"
      ],
      "purpose": "المصدر والحملة يبيّنان أي قناة تجلب محتملين.",
      "before": [
        "وصل المحتمل من نموذج أو حملة أو استيراد."
      ],
      "steps": [
        "أظهر عمودي المصدر والحملة من الأعمدة.",
        "صفِّ حسب المصدر.",
        "نموذج الموقع يُعلَّم website.",
        "محتمل إعلان Meta يصل مع الحملة عندما ترسلها Meta.",
        "ربط شبكة الإعلانات من قائمة التصدير."
      ],
      "settings": [
        "يُحدَّد المصدر عند الدخول.",
        "اسم الحملة يظهر إذا حُفظ."
      ],
      "example": "قارن website بمصدر الإعلانات.",
      "tip": "في الاستيراد أضف عمود مصدر.",
      "warning": "لينكدإن وتيك توك ليسا ربطًا نشطًا في هذه الشاشة.",
      "faq": [
        {
          "q": "ماذا يعني manual؟",
          "a": "حُفظ المحتمل بمصدر يدوي."
        },
        {
          "q": "لماذا الحملة فارغة؟",
          "a": "المصدر لم يرسل اسم الحملة."
        }
      ],
      "related": [
        "new-lead",
        "reports",
        "search-filter"
      ]
    }
  },
  "crm/reports": {
    "he": {
      "title": "דוחות וניתוח ביצועים",
      "summary": "מסך הדוחות סופר לידים לפי סטטוס ומקור מתוך הנתונים שכבר נשמרו.",
      "keywords": [
        "דוחות",
        "מקור",
        "סטטוס"
      ],
      "purpose": "הדוח עונה איפה מצטברים הלידים ואיזה מקור מביא אותם. הוא לא מחליף את ניהול הקמפיין ב־Meta.",
      "before": [
        "יש לידים בטווח שרוצים לבדוק.",
        "יש גישה לדוחות בסרגל ה־CRM."
      ],
      "steps": [
        "פתחו מערכת CRM ואז דוחות.",
        "בחרו את הטווח אם המסך מציג בחירת תאריכים.",
        "קראו את החלוקה לפי סטטוס: כמה חדשים, כמה בטיפול, כמה הומרו.",
        "קראו את החלוקה לפי מקור.",
        "חזרו ללידים עם סינון כדי לפתוח את האנשים שמאחורי המספר."
      ],
      "settings": [
        "הדוח משתמש בסטטוס ובמקור השמורים על הליד.",
        "ליד בלי מקור ייספר בנפרד או בלי תווית."
      ],
      "example": "הדוח מראה 40 לידים מ־website ורק 4 הומרו, מול 15 ממודעות ו־6 הומרו. בודקים את הטופס לפני שמגדילים תקציב לאתר.",
      "tip": "השוו תקופות זהות, למשל שני שבועות מלאים, לא יום בודד מול חודש.",
      "warning": "מספר הלידים בדוח CRM אינו מספר החשיפות או ההוצאה של הקמפיין. את אלה רואים ב־Meta Campaigns.",
      "faq": [
        {
          "q": "למה המספר לא משתנה אחרי עדכון סטטוס?",
          "a": "רעננו את הדוח. הספירה עוברת מהסטטוס הישן לחדש."
        },
        {
          "q": "האם אפשר לייצא את הדוח?",
          "a": "את רשימת הלידים מייצאים ממסך הלידים ל־CSV או Excel, אחרי הסינון הרצוי."
        }
      ],
      "related": [
        "pipeline",
        "sources",
        "troubleshooting"
      ]
    },
    "en": {
      "title": "Reports and performance",
      "summary": "Reports count leads by status and source from the data already saved.",
      "keywords": [
        "reports",
        "source"
      ],
      "purpose": "The report shows where leads pile up and which source brings them. It does not replace Meta campaign reporting.",
      "before": [
        "There are leads in the period you want.",
        "Reports is on the CRM bar."
      ],
      "steps": [
        "Open CRM, then Reports.",
        "Pick the range when the screen shows dates.",
        "Read the split by status: how many are New, in progress, or Converted.",
        "Read the split by source.",
        "Return to Leads and filter to open the people behind a number."
      ],
      "settings": [
        "The report uses the status and source stored on the lead.",
        "A lead with no source is counted without that label."
      ],
      "example": "The report shows 40 website leads and 4 converted, against 15 ad leads and 6 converted. Check the form before you add budget to the site.",
      "tip": "Compare equal periods, such as two full weeks, not one day against a month.",
      "warning": "A CRM lead count is not impressions or spend. Those live in Meta Campaigns.",
      "faq": [
        {
          "q": "Why did the number not change after a status update?",
          "a": "Refresh the report. The count moves from the old status to the new one."
        },
        {
          "q": "Can I export the report?",
          "a": "Export the lead list from Leads to CSV or Excel after you filter."
        }
      ],
      "related": [
        "pipeline",
        "sources",
        "troubleshooting"
      ]
    },
    "es": {
      "title": "Informes y rendimiento",
      "summary": "Informes cuenta leads por estado y origen.",
      "keywords": [
        "informes"
      ],
      "purpose": "El informe no sustituye los datos de Meta.",
      "before": [
        "Hay leads en el periodo.",
        "Informes está en la barra."
      ],
      "steps": [
        "Abre CRM y luego Informes.",
        "Elige el rango si hay fechas.",
        "Lee el reparto por estado y por origen.",
        "Vuelve a Leads y filtra para abrir a las personas."
      ],
      "settings": [
        "El informe usa el estado y el origen guardados."
      ],
      "example": "40 leads del sitio y 4 convertidos frente a 15 de anuncios y 6 convertidos.",
      "tip": "Compara periodos iguales.",
      "warning": "El conteo del CRM no es el gasto del anuncio.",
      "faq": [
        {
          "q": "¿Por qué no cambia el número?",
          "a": "Actualiza el informe."
        },
        {
          "q": "¿Puedo exportar el informe?",
          "a": "Exporta la lista desde Leads."
        }
      ],
      "related": [
        "pipeline",
        "sources",
        "troubleshooting"
      ]
    },
    "pt-BR": {
      "title": "Relatórios e desempenho",
      "summary": "Relatórios contam leads por status e origem.",
      "keywords": [
        "relatórios"
      ],
      "purpose": "O relatório não substitui os dados da Meta.",
      "before": [
        "Há leads no período.",
        "Relatórios está na barra."
      ],
      "steps": [
        "Abra CRM e depois Relatórios.",
        "Escolha o intervalo se houver datas.",
        "Leia a divisão por status e por origem.",
        "Volte a Leads e filtre para abrir as pessoas."
      ],
      "settings": [
        "O relatório usa o status e a origem salvos."
      ],
      "example": "40 leads do site e 4 convertidos contra 15 de anúncios e 6 convertidos.",
      "tip": "Compare períodos iguais.",
      "warning": "A contagem do CRM não é o gasto do anúncio.",
      "faq": [
        {
          "q": "Por que o número não mudou?",
          "a": "Atualize o relatório."
        },
        {
          "q": "Posso exportar o relatório?",
          "a": "Exporte a lista em Leads."
        }
      ],
      "related": [
        "pipeline",
        "sources",
        "troubleshooting"
      ]
    },
    "ar": {
      "title": "التقارير وتحليل الأداء",
      "summary": "التقارير تعدّ المحتملين حسب الحالة والمصدر.",
      "keywords": [
        "تقارير"
      ],
      "purpose": "التقرير لا يستبدل تقارير Meta.",
      "before": [
        "يوجد محتملون في الفترة.",
        "التقارير في شريط CRM."
      ],
      "steps": [
        "افتح CRM ثم التقارير.",
        "اختر النطاق إذا ظهرت التواريخ.",
        "اقرأ التقسيم حسب الحالة وحسب المصدر.",
        "ارجع إلى المحتملين وصفِّ لفتح الأشخاص."
      ],
      "settings": [
        "يستخدم التقرير الحالة والمصدر المحفوظين."
      ],
      "example": "40 من الموقع و4 تم تحويلهم مقابل 15 من الإعلانات و6 تم تحويلهم.",
      "tip": "قارن فترات متساوية.",
      "warning": "عدد CRM ليس مرات الظهور أو الإنفاق.",
      "faq": [
        {
          "q": "لماذا لم يتغير الرقم؟",
          "a": "حدّث التقرير."
        },
        {
          "q": "هل أصدّر التقرير؟",
          "a": "صدّر القائمة من شاشة المحتملين."
        }
      ],
      "related": [
        "pipeline",
        "sources",
        "troubleshooting"
      ]
    }
  },
  "crm/troubleshooting": {
    "he": {
      "title": "פתרון תקלות נפוצות ב־CRM",
      "summary": "ליד חסר, סינון שנשאר דלוק, סטטוס שלא זז או מסך פגישות שלא מופיע.",
      "keywords": [
        "תקלה",
        "לא מופיע",
        "סינון"
      ],
      "purpose": "רוב הפניות על CRM נפתרות בבדיקת הרשאה, סינון, מקור או סטטוס, בלי לפנות לתמיכה.",
      "before": [
        "נסו לרענן את המסך.",
        "ודאו שאתם בעסק הנכון."
      ],
      "steps": [
        "אם מערכת CRM חסרה בסרגל, המסלול לא כולל את המודול.",
        "אם ליד לא בטבלה, נקו את הסינון ואת החיפוש.",
        "אם הליד היה צריך להגיע מטופס, בדקו שהטופס מחובר לאתר המפורסם של העסק.",
        "אם סטטוס לא השתנה, פתחו את הכרטיס ושמרו שוב.",
        "אם פגישות חסרות, בדקו שהמסלול כולל תורים."
      ],
      "settings": [
        "ייצוא CSV עוזר לבדוק אם הליד קיים גם כשהמסך מסונן.",
        "הכרטיס הוא המקום שמראה את הערך השמור."
      ],
      "example": "ליד מטופס לא נראה. הסינון היה על מקור make. אחרי ניקוי הסינון השורה עם מקור website מופיעה.",
      "tip": "לפני פנייה לתמיכה רשמו את שם הליד, המקור והסטטוס שאתם רואים בכרטיס.",
      "warning": "אל תייבאו את אותו קובץ פעם שנייה לפני שבדקתם כפילויות. ייבוא חוזר יוצר שורות נוספות.",
      "faq": [
        {
          "q": "הטבלה ריקה אחרי ייבוא.",
          "a": "נקו חיפוש וסינון ורעננו. ודאו שהקובץ כלל שם וטלפון או אימייל."
        },
        {
          "q": "אני רואה לידים של עסק אחר.",
          "a": "החליפו עסק מהבורר. כל עסק רואה רק את הלידים שלו."
        }
      ],
      "related": [
        "new-lead",
        "search-filter",
        "sources"
      ]
    },
    "en": {
      "title": "Fix common CRM problems",
      "summary": "A missing lead, a filter left on, a status that did not move, or a meetings screen that is not there.",
      "keywords": [
        "missing",
        "filter"
      ],
      "purpose": "Most CRM questions are solved by checking access, a filter, the source, or the status.",
      "before": [
        "Refresh the screen.",
        "Confirm you are in the right business."
      ],
      "steps": [
        "If CRM is missing from the sidebar, the plan does not include the module.",
        "If a lead is not on the table, clear the filter and the search.",
        "If the lead should have come from a form, check that the form is on the published site.",
        "If a status did not change, open the card and save again.",
        "If Appointments is missing, check that the plan includes scheduling."
      ],
      "settings": [
        "A CSV export shows whether the lead exists when the screen is filtered.",
        "The card shows the saved value."
      ],
      "example": "A form lead seems missing. The filter was set to source make. After clearing it, the website row appears.",
      "tip": "Before you contact support, note the name, source, and status on the card.",
      "warning": "Do not import the same file again before you check duplicates. A second import creates more rows.",
      "faq": [
        {
          "q": "The table is empty after import.",
          "a": "Clear search and filters, then refresh. Check that the file had a name and a phone or email."
        },
        {
          "q": "I see another business's leads.",
          "a": "Switch business in the switcher. Each business sees only its own leads."
        }
      ],
      "related": [
        "new-lead",
        "search-filter",
        "sources"
      ]
    },
    "es": {
      "title": "Resolver problemas frecuentes del CRM",
      "summary": "Un lead que falta, un filtro activo o un estado que no cambia.",
      "keywords": [
        "falta",
        "filtro"
      ],
      "purpose": "La mayoría se resuelve con acceso, filtro, origen o estado.",
      "before": [
        "Actualiza y comprueba el negocio."
      ],
      "steps": [
        "Si falta CRM en la barra, el plan no incluye el módulo.",
        "Si falta un lead, limpia filtro y búsqueda.",
        "Si debía llegar de un formulario, revisa el sitio publicado.",
        "Si el estado no cambió, abre la ficha y guarda.",
        "Si faltan Citas, el plan no incluye agenda."
      ],
      "settings": [
        "La exportación CSV muestra si el lead existe."
      ],
      "example": "El filtro estaba en make. Al limpiarlo aparece el lead del sitio.",
      "tip": "Anota nombre, origen y estado antes de escribir a soporte.",
      "warning": "No vuelvas a importar el mismo archivo sin mirar duplicados.",
      "faq": [
        {
          "q": "La tabla está vacía tras importar.",
          "a": "Limpia búsqueda y filtro. Revisa nombre y teléfono o correo."
        },
        {
          "q": "Veo leads de otro negocio.",
          "a": "Cambia de negocio. Cada uno ve solo los suyos."
        }
      ],
      "related": [
        "new-lead",
        "search-filter",
        "sources"
      ]
    },
    "pt-BR": {
      "title": "Resolver problemas comuns do CRM",
      "summary": "Um lead ausente, um filtro ativo ou um status que não muda.",
      "keywords": [
        "ausente",
        "filtro"
      ],
      "purpose": "A maioria se resolve com acesso, filtro, origem ou status.",
      "before": [
        "Atualize e confira o negócio."
      ],
      "steps": [
        "Se o CRM não está na barra, o plano não inclui o módulo.",
        "Se um lead falta, limpe filtro e busca.",
        "Se deveria vir de um formulário, confira o site publicado.",
        "Se o status não mudou, abra a ficha e salve.",
        "Se faltam Reuniões, o plano não inclui agenda."
      ],
      "settings": [
        "A exportação CSV mostra se o lead existe."
      ],
      "example": "O filtro estava em make. Ao limpar, o lead do site aparece.",
      "tip": "Anote nome, origem e status antes de falar com o suporte.",
      "warning": "Não importe o mesmo arquivo de novo sem olhar duplicados.",
      "faq": [
        {
          "q": "A tabela ficou vazia após importar.",
          "a": "Limpe busca e filtro. Confira nome e telefone ou e-mail."
        },
        {
          "q": "Vejo leads de outro negócio.",
          "a": "Troque o negócio. Cada um vê só os seus."
        }
      ],
      "related": [
        "new-lead",
        "search-filter",
        "sources"
      ]
    },
    "ar": {
      "title": "حل مشكلات CRM الشائعة",
      "summary": "محتمل مفقود أو تصفية بقيت مفعّلة أو حالة لم تتغير.",
      "keywords": [
        "مفقود",
        "تصفية"
      ],
      "purpose": "أغلب الأسئلة تُحل بفحص الصلاحية أو التصفية أو المصدر أو الحالة.",
      "before": [
        "حدّث وتأكد من العمل الصحيح."
      ],
      "steps": [
        "إذا غاب CRM عن الشريط فالخطة لا تشمل الوحدة.",
        "إذا غاب محتمل امسح التصفية والبحث.",
        "إذا كان يجب أن يأتي من نموذج تحقق من الموقع المنشور.",
        "إذا لم تتغير الحالة افتح البطاقة واحفظ.",
        "إذا غابت المواعيد فالخطة لا تشمل الجدولة."
      ],
      "settings": [
        "تصدير CSV يبيّن إن كان المحتمل موجودًا."
      ],
      "example": "كانت التصفية على make. بعد المسح يظهر محتمل الموقع.",
      "tip": "دوّن الاسم والمصدر والحالة قبل التواصل مع الدعم.",
      "warning": "لا تستورد الملف نفسه مرة ثانية قبل فحص التكرار.",
      "faq": [
        {
          "q": "الجدول فارغ بعد الاستيراد.",
          "a": "امسح البحث والتصفية. تأكد من الاسم والهاتف أو البريد."
        },
        {
          "q": "أرى محتملين لعمل آخر.",
          "a": "بدّل العمل. كل عمل يرى محتمليه فقط."
        }
      ],
      "related": [
        "new-lead",
        "search-filter",
        "sources"
      ]
    }
  },
  "automations/overview": {
    "he": {
      "title": "מהן אוטומציות ואיך הן עובדות",
      "summary": "אוטומציה היא תהליך: טריגר, ואחריו שלבים של תנאי או פעולה. היא רצה על אירועים בעסק.",
      "keywords": [
        "אוטומציה",
        "טריגר"
      ],
      "purpose": "המסך חוסך פעולות שחוזרות על עצמן, למשל לעדכן סטטוס, להוסיף תגית או לשלוח הודעה אחרי אירוע.",
      "before": [
        "המסלול כולל אוטומציות.",
        "יש מכסת פעולות פעילה לפני שמפעילים תהליך."
      ],
      "steps": [
        "פתחו אוטומציות בסרגל.",
        "במסך הראשי רואים כמה תהליכים יש, כמה פעילים, הרצות ב־30 יום וכמה נכשלו.",
        "חפשו לפי שם וסננו: הכל, פעילות, טיוטות, מושהות או שגיאות.",
        "אוטומציה חדשה פותחת תהליך ריק. תבניות פותחות תהליך מוכן.",
        "פרסם מפעיל. שמור שומר טיוטה. בדיקה מריצה ניסיון בלי להפעיל לכולם."
      ],
      "settings": [
        "טיוטה לא רצה על לידים אמיתיים.",
        "תהליך פעיל נעצר כשמשהים אותו.",
        "מכסת פעולות חודשית חוסמת פעולות מחויבות כשהיא נגמרת."
      ],
      "example": "כשסטטוס ליד משתנה למעוניין, התהליך מוסיף תגית ומעדכן את כרטיס הלקוח. זה בדיוק המבנה שרואים בעורך: טריגר ואז פעולות.",
      "tip": "השאירו תהליך בטיוטה עד שבדיקה הסתיימה בלי שגיאה.",
      "warning": "אוטומציה מריצה רק את השלבים שהגדרתם בעורך. היא לא בונה קמפיין מודעות.",
      "faq": [
        {
          "q": "איפה רואים הרצות?",
          "a": "במסך ההרצות של אוטומציות, ובכרטיס הבדיקה בעורך."
        },
        {
          "q": "למה אי אפשר להפעיל?",
          "a": "חסרה חבילת פעולות, המכסה נגמרה, או שפעולת WhatsApp דורשת חיוב וחיבור."
        }
      ],
      "related": [
        "from-scratch",
        "templates",
        "publish"
      ]
    },
    "en": {
      "title": "What automations do",
      "summary": "An automation is a flow: a trigger, then conditions or actions. It runs on events in the business.",
      "keywords": [
        "automation",
        "trigger"
      ],
      "purpose": "The module saves repeated work, such as a status change, a tag, or a message after an event.",
      "before": [
        "The plan includes automations.",
        "An actions allowance is active before you turn a flow on."
      ],
      "steps": [
        "Open Automations in the sidebar.",
        "The home screen shows how many flows exist, how many are active, runs in 30 days, and how many failed.",
        "Search by name and filter: All, Active, Drafts, Paused, or Errors.",
        "New automation opens an empty flow. Templates opens a ready-made flow.",
        "Publish turns it on. Save keeps a draft. Test runs a trial."
      ],
      "settings": [
        "A draft does not run on real leads.",
        "An active flow stops when you pause it.",
        "A used-up monthly allowance blocks billed actions."
      ],
      "example": "When a lead status becomes Interested, the flow adds a tag and updates the client card. That is the shape you see in the editor: a trigger, then actions.",
      "tip": "Keep the flow as a draft until Test finishes without an error.",
      "warning": "An automation runs only the steps you placed in the editor. It does not build an ad campaign.",
      "faq": [
        {
          "q": "Where are the runs?",
          "a": "On the runs screen, and on the test card in the editor."
        },
        {
          "q": "Why can I not turn it on?",
          "a": "The actions plan is missing, the allowance is used up, or a WhatsApp action needs billing and a connection."
        }
      ],
      "related": [
        "from-scratch",
        "templates",
        "publish"
      ]
    },
    "es": {
      "title": "Qué hacen las automatizaciones",
      "summary": "Una automatización es un flujo: disparador y luego condiciones o acciones.",
      "keywords": [
        "automatización"
      ],
      "purpose": "Ahorra trabajo repetido, como un estado, una etiqueta o un mensaje.",
      "before": [
        "El plan incluye automatizaciones.",
        "Hay cupo de acciones."
      ],
      "steps": [
        "Abre Automatizaciones.",
        "La portada muestra totales, activas, ejecuciones y fallos.",
        "Filtra: todas, activas, borradores, pausadas o errores.",
        "Nueva abre un flujo vacío. Plantillas abre uno listo.",
        "Publicar activa. Guardar deja un borrador. Prueba hace un ensayo."
      ],
      "settings": [
        "Un borrador no corre sobre leads reales.",
        "Pausar detiene el flujo."
      ],
      "example": "Cuando el estado pasa a interesado, el flujo añade una etiqueta.",
      "tip": "Déjalo en borrador hasta que la prueba termine sin error.",
      "warning": "No crea campañas. Ejecuta los pasos del editor.",
      "faq": [
        {
          "q": "¿Dónde están las ejecuciones?",
          "a": "En ejecuciones y en la tarjeta de prueba."
        },
        {
          "q": "¿Por qué no se activa?",
          "a": "Falta el plan de acciones o la conexión de WhatsApp."
        }
      ],
      "related": [
        "from-scratch",
        "templates",
        "publish"
      ]
    },
    "pt-BR": {
      "title": "O que as automações fazem",
      "summary": "Uma automação é um fluxo: gatilho e depois condições ou ações.",
      "keywords": [
        "automação"
      ],
      "purpose": "Economiza trabalho repetido, como status, etiqueta ou mensagem.",
      "before": [
        "O plano inclui automações.",
        "Há cota de ações."
      ],
      "steps": [
        "Abra Automações.",
        "A tela inicial mostra totais, ativas, execuções e falhas.",
        "Filtre: todas, ativas, rascunhos, pausadas ou erros.",
        "Nova abre um fluxo vazio. Modelos abre um pronto.",
        "Publicar ativa. Salvar deixa rascunho. Teste faz um ensaio."
      ],
      "settings": [
        "Um rascunho não roda em leads reais.",
        "Pausar interrompe o fluxo."
      ],
      "example": "Quando o status vira interessado, o fluxo adiciona uma etiqueta.",
      "tip": "Deixe em rascunho até o teste terminar sem erro.",
      "warning": "Não cria campanhas. Executa os passos do editor.",
      "faq": [
        {
          "q": "Onde estão as execuções?",
          "a": "Em execuções e no cartão de teste."
        },
        {
          "q": "Por que não ativa?",
          "a": "Falta o plano de ações ou a conexão de WhatsApp."
        }
      ],
      "related": [
        "from-scratch",
        "templates",
        "publish"
      ]
    },
    "ar": {
      "title": "ما هي الأتمتة وكيف تعمل",
      "summary": "الأتمتة مسار: مشغّل ثم شروط أو إجراءات.",
      "keywords": [
        "أتمتة"
      ],
      "purpose": "يوفر العمل المتكرر مثل تغيير حالة أو وسم أو رسالة.",
      "before": [
        "الخطة تشمل الأتمتة.",
        "توجد حصة إجراءات."
      ],
      "steps": [
        "افتح الأتمتة.",
        "الشاشة الرئيسية تعرض العدد والنشطة والتشغيلات والإخفاقات.",
        "صفِّ: الكل، النشطة، المسودات، المتوقفة أو الأخطاء.",
        "أتمتة جديدة تفتح مسارًا فارغًا. القوالب تفتح مسارًا جاهزًا.",
        "نشر يفعّل. حفظ يبقي مسودة. اختبار يجري تجربة."
      ],
      "settings": [
        "المسودة لا تعمل على محتملين حقيقيين.",
        "الإيقاف يوقف المسار."
      ],
      "example": "عندما تصبح الحالة مهتمًا يضيف المسار وسمًا.",
      "tip": "أبقه مسودة حتى ينجح الاختبار.",
      "warning": "لا تنشئ حملة. تنفّذ الخطوات التي وضعتها في المحرر.",
      "faq": [
        {
          "q": "أين التشغيلات؟",
          "a": "في شاشة التشغيلات وفي بطاقة الاختبار."
        },
        {
          "q": "لماذا لا تُفعَّل؟",
          "a": "تنقص حزمة الإجراءات أو ربط واتساب."
        }
      ],
      "related": [
        "from-scratch",
        "templates",
        "publish"
      ]
    }
  },
  "automations/from-scratch": {
    "he": {
      "title": "יצירת אוטומציה מאפס",
      "summary": "אוטומציה חדשה פותחת עורך. מוסיפים טריגר, שלבים, שומרים ובודקים לפני פרסום.",
      "keywords": [
        "אוטומציה חדשה",
        "הוסף שלב"
      ],
      "purpose": "תהליך מאפס מתאים כשאין תבנית שמתאימה לאירוע של העסק.",
      "before": [
        "יש גישה לאוטומציות."
      ],
      "steps": [
        "לחצו אוטומציה חדשה.",
        "תנו שם במקום שם ברירת המחדל.",
        "הוסף שלב אחרי הטריגר. חברו את השלבים בקו.",
        "שמור כדי לא לאבד את הטיוטה.",
        "בדיקה מריצה את המסלול על נתוני ניסיון. פרסם רק אחרי הצלחה."
      ],
      "settings": [
        "פרסם מפעיל את התהליך.",
        "שמור משאיר טיוטה.",
        "הוסף שלב מוסיף פעולה או תנאי."
      ],
      "example": "שם: ליד מעוניין. טריגר: שינוי סטטוס ליד למעוניין. שלב: הוספת תגית. שלב: עדכון בכרטיס.",
      "tip": "שם ברור חוסך בלבול כשיש כמה תהליכים על אותו סטטוס.",
      "warning": "פרסום בלי בדיקה עלול לעדכן לידים אמיתיים מיד.",
      "faq": [
        {
          "q": "איפה משנים שם?",
          "a": "בכותרת שבראש העורך, ואז שמור."
        },
        {
          "q": "האם טיוטה רצה?",
          "a": "לא על אירועים אמיתיים. רק בדיקה מריצה ניסיון."
        }
      ],
      "related": [
        "triggers",
        "publish",
        "templates"
      ]
    },
    "en": {
      "title": "Create an automation from scratch",
      "summary": "New automation opens the editor. Add a trigger and steps, save, test, then publish.",
      "keywords": [
        "new automation"
      ],
      "purpose": "A blank flow fits when no template matches the event you care about.",
      "before": [
        "You can open Automations."
      ],
      "steps": [
        "Choose New automation.",
        "Replace the default name.",
        "Add step after the trigger and connect the steps.",
        "Save so the draft is kept.",
        "Test runs the path on trial data. Publish only after it succeeds."
      ],
      "settings": [
        "Publish turns the flow on.",
        "Save keeps a draft.",
        "Add step adds an action or a condition."
      ],
      "example": "Name: Interested lead. Trigger: lead status changes to Interested. Step: add a tag. Step: update the card.",
      "tip": "A clear name helps when several flows listen to the same status.",
      "warning": "Publishing without a test can update real leads immediately.",
      "faq": [
        {
          "q": "Where do I rename it?",
          "a": "In the title at the top of the editor, then Save."
        },
        {
          "q": "Does a draft run?",
          "a": "Not on real events. Only Test runs a trial."
        }
      ],
      "related": [
        "triggers",
        "publish",
        "templates"
      ]
    },
    "es": {
      "title": "Crear una automatización desde cero",
      "summary": "Nueva abre el editor. Añade un disparador y pasos, guarda, prueba y publica.",
      "keywords": [
        "nueva"
      ],
      "purpose": "Un flujo vacío sirve cuando ninguna plantilla encaja.",
      "before": [
        "Puedes abrir Automatizaciones."
      ],
      "steps": [
        "Pulsa Nueva.",
        "Cambia el nombre.",
        "Añadir paso después del disparador.",
        "Guardar.",
        "Prueba y solo entonces Publicar."
      ],
      "settings": [
        "Publicar activa.",
        "Guardar deja borrador."
      ],
      "example": "Nombre: lead interesado. Disparador: cambio de estado. Paso: etiqueta.",
      "tip": "Un nombre claro ayuda si hay varios flujos.",
      "warning": "Publicar sin prueba puede tocar leads reales.",
      "faq": [
        {
          "q": "¿Dónde cambio el nombre?",
          "a": "En el título del editor y Guardar."
        },
        {
          "q": "¿Un borrador se ejecuta?",
          "a": "No. Solo Prueba hace un ensayo."
        }
      ],
      "related": [
        "triggers",
        "publish",
        "templates"
      ]
    },
    "pt-BR": {
      "title": "Criar uma automação do zero",
      "summary": "Nova abre o editor. Adicione um gatilho e passos, salve, teste e publique.",
      "keywords": [
        "nova"
      ],
      "purpose": "Um fluxo vazio serve quando nenhum modelo serve.",
      "before": [
        "Você abre Automações."
      ],
      "steps": [
        "Escolha Nova.",
        "Troque o nome.",
        "Adicionar etapa depois do gatilho.",
        "Salvar.",
        "Teste e só então Publicar."
      ],
      "settings": [
        "Publicar ativa.",
        "Salvar deixa rascunho."
      ],
      "example": "Nome: lead interessado. Gatilho: mudança de status. Etapa: etiqueta.",
      "tip": "Um nome claro ajuda se houver vários fluxos.",
      "warning": "Publicar sem teste pode alterar leads reais.",
      "faq": [
        {
          "q": "Onde troco o nome?",
          "a": "No título do editor e Salvar."
        },
        {
          "q": "Um rascunho roda?",
          "a": "Não. Só Teste faz um ensaio."
        }
      ],
      "related": [
        "triggers",
        "publish",
        "templates"
      ]
    },
    "ar": {
      "title": "إنشاء أتمتة من الصفر",
      "summary": "أتمتة جديدة تفتح المحرر. أضف مشغّلًا وخطوات ثم احفظ واختبر وانشر.",
      "keywords": [
        "جديدة"
      ],
      "purpose": "المسار الفارغ يناسب عندما لا يطابق أي قالب الحدث.",
      "before": [
        "يمكنك فتح الأتمتة."
      ],
      "steps": [
        "اضغط أتمتة جديدة.",
        "غيّر الاسم.",
        "أضف خطوة بعد المشغّل.",
        "احفظ.",
        "اختبر ثم انشر."
      ],
      "settings": [
        "نشر يفعّل.",
        "حفظ يبقي مسودة."
      ],
      "example": "الاسم: محتمل مهتم. المشغّل: تغيّر الحالة. الخطوة: وسم.",
      "tip": "الاسم الواضح يساعد عند وجود عدة مسارات.",
      "warning": "النشر بلا اختبار قد يعدّل محتملين حقيقيين فورًا.",
      "faq": [
        {
          "q": "أين أغيّر الاسم؟",
          "a": "في عنوان المحرر ثم حفظ."
        },
        {
          "q": "هل تعمل المسودة؟",
          "a": "لا. الاختبار فقط يجري تجربة."
        }
      ],
      "related": [
        "triggers",
        "publish",
        "templates"
      ]
    }
  },
  "automations/templates": {
    "he": {
      "title": "שימוש בתבניות מוכנות",
      "summary": "תבניות פותחות תהליך עם טריגר ושלבים שכבר מחוברים. בודקים את ההגדרות לפני פרסום.",
      "keywords": [
        "תבניות"
      ],
      "purpose": "תבנית מקצרת הקמה של תהליך נפוץ, למשל תגובה לליד חדש או תזכורת.",
      "before": [
        "יש גישה לאוטומציות."
      ],
      "steps": [
        "לחצו תבניות, או עיון בתבניות כשאין עדיין תהליכים.",
        "בחרו תבנית שמתאימה לאירוע, לא רק לשם היפה.",
        "התהליך נפתח בעורך. קראו את הטריגר וכל שלב.",
        "החליפו טקסטים לדוגמה בטקסט של העסק.",
        "שמור, בדיקה, ואז פרסם."
      ],
      "settings": [
        "אפשר למחוק שלב שלא רלוונטי אחרי פתיחת התבנית.",
        "התבנית לא מתפרסמת לבד."
      ],
      "example": "תבנית לליד חדש נפתחת עם טריגר כניסה ל־CRM. משנים את נוסח ההודעה לשם העסק ורק אז בודקים.",
      "tip": "אם התבנית כוללת WhatsApp, חברו מספר ואישור תבנית לפני הפרסום.",
      "warning": "אל תפרסמו תבנית עם טקסט לדוגמה. הלקוח יקבל את משפט ההדגמה.",
      "faq": [
        {
          "q": "אפשר לערוך תבנית?",
          "a": "כן. אחרי הפתיחה זה תהליך רגיל בעורך."
        },
        {
          "q": "התבנית לא מופיעה.",
          "a": "רעננו את מסך התבניות. אם המודול חסר, המסלול לא כולל אוטומציות."
        }
      ],
      "related": [
        "from-scratch",
        "examples",
        "publish"
      ]
    },
    "en": {
      "title": "Use a ready-made template",
      "summary": "Templates open a flow whose trigger and steps are already connected. Check the settings before you publish.",
      "keywords": [
        "templates"
      ],
      "purpose": "A template shortens a common flow, such as a reply to a new lead or a reminder.",
      "before": [
        "You can open Automations."
      ],
      "steps": [
        "Choose Templates, or Browse templates when the list is empty.",
        "Pick a template that matches the event, not only a nice title.",
        "The flow opens in the editor. Read the trigger and every step.",
        "Replace sample text with the business wording.",
        "Save, Test, then Publish."
      ],
      "settings": [
        "You can remove a step that does not apply after the template opens.",
        "The template does not publish itself."
      ],
      "example": "A new-lead template opens with a CRM entry trigger. You change the message to the business name, then test.",
      "tip": "If the template includes WhatsApp, connect a number and an approved template before you publish.",
      "warning": "Do not publish a template that still has sample text. The customer would receive the demo sentence.",
      "faq": [
        {
          "q": "Can I edit a template?",
          "a": "Yes. After it opens it is a normal flow in the editor."
        },
        {
          "q": "The template is missing.",
          "a": "Refresh the templates screen. If the module is missing, the plan does not include automations."
        }
      ],
      "related": [
        "from-scratch",
        "examples",
        "publish"
      ]
    },
    "es": {
      "title": "Usar una plantilla",
      "summary": "Plantillas abre un flujo ya conectado. Revisa antes de publicar.",
      "keywords": [
        "plantillas"
      ],
      "purpose": "Acorta un flujo habitual.",
      "before": [
        "Puedes abrir Automatizaciones."
      ],
      "steps": [
        "Pulsa Plantillas.",
        "Elige la que coincide con el evento.",
        "Lee el disparador y cada paso.",
        "Sustituye el texto de ejemplo.",
        "Guardar, Prueba y Publicar."
      ],
      "settings": [
        "Puedes quitar un paso.",
        "No se publica sola."
      ],
      "example": "Cambias el texto al nombre del negocio y pruebas.",
      "tip": "Si incluye WhatsApp, conecta el número y una plantilla aprobada.",
      "warning": "No publiques el texto de ejemplo.",
      "faq": [
        {
          "q": "¿Puedo editar la plantilla?",
          "a": "Sí. Después es un flujo normal."
        },
        {
          "q": "No aparece la plantilla.",
          "a": "Actualiza. Si falta el módulo, el plan no lo incluye."
        }
      ],
      "related": [
        "from-scratch",
        "examples",
        "publish"
      ]
    },
    "pt-BR": {
      "title": "Usar um modelo pronto",
      "summary": "Modelos abre um fluxo já ligado. Revise antes de publicar.",
      "keywords": [
        "modelos"
      ],
      "purpose": "Encurta um fluxo comum.",
      "before": [
        "Você abre Automações."
      ],
      "steps": [
        "Escolha Modelos.",
        "Escolha o que combina com o evento.",
        "Leia o gatilho e cada etapa.",
        "Troque o texto de exemplo.",
        "Salvar, Teste e Publicar."
      ],
      "settings": [
        "Você pode remover uma etapa.",
        "Não publica sozinho."
      ],
      "example": "Você troca o texto para o nome do negócio e testa.",
      "tip": "Se incluir WhatsApp, conecte o número e um modelo aprovado.",
      "warning": "Não publique o texto de exemplo.",
      "faq": [
        {
          "q": "Posso editar o modelo?",
          "a": "Sim. Depois é um fluxo normal."
        },
        {
          "q": "O modelo não aparece.",
          "a": "Atualize. Se o módulo falta, o plano não inclui."
        }
      ],
      "related": [
        "from-scratch",
        "examples",
        "publish"
      ]
    },
    "ar": {
      "title": "استخدام قالب جاهز",
      "summary": "القوالب تفتح مسارًا موصولًا. راجع قبل النشر.",
      "keywords": [
        "قوالب"
      ],
      "purpose": "يختصر مسارًا شائعًا.",
      "before": [
        "يمكنك فتح الأتمتة."
      ],
      "steps": [
        "اضغط القوالب.",
        "اختر ما يطابق الحدث.",
        "اقرأ المشغّل وكل خطوة.",
        "استبدل النص التجريبي.",
        "احفظ واختبر وانشر."
      ],
      "settings": [
        "يمكنك حذف خطوة.",
        "القالب لا يُنشر وحده."
      ],
      "example": "تغيّر النص إلى اسم العمل ثم تختبر.",
      "tip": "إذا تضمن واتساب فاربط الرقم وقالبًا معتمدًا.",
      "warning": "لا تنشر النص التجريبي.",
      "faq": [
        {
          "q": "هل أعدّل القالب؟",
          "a": "نعم. بعد الفتح يصبح مسارًا عاديًا."
        },
        {
          "q": "القالب غير ظاهر.",
          "a": "حدّث. إذا غابت الوحدة فالخطة لا تشملها."
        }
      ],
      "related": [
        "from-scratch",
        "examples",
        "publish"
      ]
    }
  },
  "automations/triggers": {
    "he": {
      "title": "טריגרים, תנאים ופעולות",
      "summary": "הטריגר מתחיל את התהליך. תנאי עוצר או ממשיך. פעולה משנה נתון או שולחת הודעה.",
      "keywords": [
        "טריגר",
        "תנאי",
        "פעולה"
      ],
      "purpose": "בלי טריגר אין מה שיפעיל את השלבים. בלי פעולה התהליך לא משנה כלום.",
      "before": [
        "התהליך פתוח בעורך."
      ],
      "steps": [
        "השלב הראשון הוא הטריגר. לדוגמה שינוי סטטוס ליד, עם הערך מעוניין.",
        "הוסף שלב ובחרו פעולה, למשל הוספת תגית או עדכון כרטיס.",
        "תנאי נכנס בין הטריגר לפעולה כשרוצים להמשיך רק בחלק מהמקרים.",
        "כל שלב שדורש חשבון, כמו WhatsApp או דואר, צריך חיבור פעיל.",
        "שמרו אחרי כל שינוי בהגדרת שלב."
      ],
      "settings": [
        "הטריגר מופיע בתחילת הקו.",
        "פעולה מסומנת כפעולה על הכרטיס בעורך.",
        "תנאי בלי ערך לא ימשיך את המסלול."
      ],
      "example": "טריגר: סטטוס ליד השתנה ל־interested. פעולה: הוספת תגית. פעולה: עדכון בכרטיס הלקוח. זה המסלול שמופיע בצילום העורך.",
      "tip": "התחילו בטריגר אחד ובפעולה אחת. הוסיפו תנאי רק אחרי שהבדיקה עברה.",
      "warning": "שני תהליכים על אותו טריגר רצים שניהם. ודאו שהם לא סותרים.",
      "faq": [
        {
          "q": "מה זה ללא חיוב על הטריגר?",
          "a": "הטריגר עצמו לא נספר כפעולה מחויבת. הפעולות שאחריו כן, לפי המסלול."
        },
        {
          "q": "איפה מחברים דואר?",
          "a": "במסך החיבורים של אוטומציות, כשהשלב דורש Gmail או Outlook."
        }
      ],
      "related": [
        "from-scratch",
        "crm",
        "whatsapp"
      ]
    },
    "en": {
      "title": "Triggers, conditions, and actions",
      "summary": "The trigger starts the flow. A condition stops or continues. An action changes data or sends a message.",
      "keywords": [
        "trigger",
        "condition",
        "action"
      ],
      "purpose": "Without a trigger nothing starts the steps. Without an action the flow changes nothing.",
      "before": [
        "The flow is open in the editor."
      ],
      "steps": [
        "The first step is the trigger. For example a lead status change, with the value Interested.",
        "Add step and choose an action, such as adding a tag or updating a card.",
        "Put a condition between the trigger and the action when only some cases should continue.",
        "A step that needs an account, such as WhatsApp or mail, needs an active connection.",
        "Save after each change to a step."
      ],
      "settings": [
        "The trigger sits at the start of the line.",
        "An action is marked as an action on the card in the editor.",
        "A condition with no value will not continue the path."
      ],
      "example": "Trigger: lead status changed to interested. Action: add a tag. Action: update the client card. That is the path shown in the editor screenshot.",
      "tip": "Start with one trigger and one action. Add a condition only after the test passes.",
      "warning": "Two flows on the same trigger both run. Make sure they do not contradict each other.",
      "faq": [
        {
          "q": "What does no charge on the trigger mean?",
          "a": "The trigger itself is not a billed action. The actions after it are, according to the plan."
        },
        {
          "q": "Where do I connect mail?",
          "a": "On the automations connections screen, when a step needs Gmail or Outlook."
        }
      ],
      "related": [
        "from-scratch",
        "crm",
        "whatsapp"
      ]
    },
    "es": {
      "title": "Disparadores, condiciones y acciones",
      "summary": "El disparador empieza. La condición sigue o se detiene. La acción cambia un dato o envía.",
      "keywords": [
        "disparador"
      ],
      "purpose": "Sin disparador no empieza. Sin acción no cambia nada.",
      "before": [
        "El flujo está abierto."
      ],
      "steps": [
        "El primer paso es el disparador, por ejemplo un cambio de estado.",
        "Añadir paso y elige una acción.",
        "Una condición va en medio si solo algunos casos deben seguir.",
        "WhatsApp o el correo necesitan una conexión activa.",
        "Guarda tras cada cambio."
      ],
      "settings": [
        "El disparador está al inicio.",
        "Una condición sin valor no sigue."
      ],
      "example": "Disparador de estado y luego una etiqueta.",
      "tip": "Empieza con un disparador y una acción.",
      "warning": "Dos flujos con el mismo disparador se ejecutan ambos.",
      "faq": [
        {
          "q": "¿Qué significa sin cobro en el disparador?",
          "a": "El disparador no es una acción cobrada. Las acciones posteriores sí."
        },
        {
          "q": "¿Dónde conecto el correo?",
          "a": "En conexiones, si el paso pide Gmail u Outlook."
        }
      ],
      "related": [
        "from-scratch",
        "crm",
        "whatsapp"
      ]
    },
    "pt-BR": {
      "title": "Gatilhos, condições e ações",
      "summary": "O gatilho começa. A condição segue ou para. A ação muda um dado ou envia.",
      "keywords": [
        "gatilho"
      ],
      "purpose": "Sem gatilho não começa. Sem ação não muda nada.",
      "before": [
        "O fluxo está aberto."
      ],
      "steps": [
        "O primeiro passo é o gatilho, por exemplo uma mudança de status.",
        "Adicionar etapa e escolha uma ação.",
        "Uma condição fica no meio se só alguns casos devem seguir.",
        "WhatsApp ou e-mail precisam de conexão ativa.",
        "Salve após cada mudança."
      ],
      "settings": [
        "O gatilho fica no início.",
        "Uma condição sem valor não segue."
      ],
      "example": "Gatilho de status e depois uma etiqueta.",
      "tip": "Comece com um gatilho e uma ação.",
      "warning": "Dois fluxos no mesmo gatilho rodam os dois.",
      "faq": [
        {
          "q": "O que significa sem cobrança no gatilho?",
          "a": "O gatilho não é uma ação cobrada. As ações seguintes são."
        },
        {
          "q": "Onde conecto o e-mail?",
          "a": "Em conexões, se a etapa pede Gmail ou Outlook."
        }
      ],
      "related": [
        "from-scratch",
        "crm",
        "whatsapp"
      ]
    },
    "ar": {
      "title": "المشغّلات والشروط والإجراءات",
      "summary": "المشغّل يبدأ. الشرط يكمل أو يوقف. الإجراء يغيّر بيانًا أو يرسل.",
      "keywords": [
        "مشغّل"
      ],
      "purpose": "بلا مشغّل لا يبدأ شيء. بلا إجراء لا يتغير شيء.",
      "before": [
        "المسار مفتوح في المحرر."
      ],
      "steps": [
        "الخطوة الأولى المشغّل، مثل تغيّر حالة.",
        "أضف خطوة واختر إجراءً.",
        "ضع شرطًا في الوسط إذا وجب أن تكمل بعض الحالات فقط.",
        "واتساب أو البريد يحتاجان ربطًا نشطًا.",
        "احفظ بعد كل تغيير."
      ],
      "settings": [
        "المشغّل في بداية الخط.",
        "شرط بلا قيمة لا يكمل."
      ],
      "example": "مشغّل تغيّر الحالة ثم إضافة وسم.",
      "tip": "ابدأ بمشغّل واحد وإجراء واحد.",
      "warning": "مساران على المشغّل نفسه يعملان معًا.",
      "faq": [
        {
          "q": "ماذا يعني بلا رسوم على المشغّل؟",
          "a": "المشغّل نفسه ليس إجراءً مدفوعًا. الإجراءات بعده تُحتسب."
        },
        {
          "q": "أين أربط البريد؟",
          "a": "في شاشة الاتصالات إذا طلبت الخطوة Gmail أو Outlook."
        }
      ],
      "related": [
        "from-scratch",
        "crm",
        "whatsapp"
      ]
    }
  },
  "automations/crm": {
    "he": {
      "title": "חיבור אוטומציות ל־CRM",
      "summary": "טריגר על ליד מפעיל פעולה שמשנה סטטוס, תגית או כרטיס. התוצאה נראית ב־CRM.",
      "keywords": [
        "ליד",
        "תגית",
        "CRM"
      ],
      "purpose": "כך עדכון ידני שחוזר על עצמו קורה לבד כשהסטטוס או הכניסה ל־CRM מתאימים לטריגר.",
      "before": [
        "יש לידים ב־CRM.",
        "התהליך כולל טריגר של ליד."
      ],
      "steps": [
        "בחרו טריגר שקשור לליד, למשל שינוי סטטוס ליד.",
        "הגדירו את הערך, למשל interested.",
        "הוסיפו פעולה של תגית או של עדכון כרטיס.",
        "הריצו בדיקה וודאו שהכרטיס בעורך מראה שהשלב הושלם.",
        "פרסמו, ואז שנו סטטוס של ליד ניסיון ובדקו את הכרטיס ב־CRM."
      ],
      "settings": [
        "הערך של הסטטוס צריך להתאים לסטטוס שב־CRM.",
        "פעולה על כרטיס לקוח רצה אחרי שיש כרטיס, למשל אחרי המרה."
      ],
      "example": "ליד עובר למעוניין. האוטומציה מוסיפה תגית ומעדכנת את הכרטיס. בלידים רואים את הסטטוס החדש ואת התגית.",
      "tip": "נסו קודם על ליד שאתם מזהים בשם ברור, לא על כל הטבלה.",
      "warning": "פעולה שמעבירה סטטוס עלולה להפעיל תהליך שני שמאזין לאותו סטטוס.",
      "faq": [
        {
          "q": "הבדיקה הצליחה וה־CRM לא השתנה.",
          "a": "בדיקה לא תמיד כותבת על ליד אמיתי. אחרי פרסום שנו ליד ניסיון ובדקו שוב."
        },
        {
          "q": "איזה סטטוס לכתוב בטריגר?",
          "a": "את הערך שמופיע על הליד, למשל interested או המילה בעברית אם כך נשמר אצלכם."
        }
      ],
      "related": [
        "triggers",
        "examples",
        "publish"
      ]
    },
    "en": {
      "title": "Connect automations to the CRM",
      "summary": "A lead trigger runs an action that changes a status, a tag, or a card. The result shows in the CRM.",
      "keywords": [
        "lead",
        "tag",
        "crm"
      ],
      "purpose": "A repeated manual update then happens when the status or the CRM entry matches the trigger.",
      "before": [
        "There are leads in the CRM.",
        "The flow has a lead trigger."
      ],
      "steps": [
        "Choose a lead trigger, such as a lead status change.",
        "Set the value, for example interested.",
        "Add a tag action or a card update.",
        "Run Test and confirm the editor card shows the step completed.",
        "Publish, change a trial lead's status, and check the card in the CRM."
      ],
      "settings": [
        "The status value must match a status in the CRM.",
        "A client-card action runs after a card exists, for example after conversion."
      ],
      "example": "A lead moves to Interested. The automation adds a tag and updates the card. Leads shows the new status and the tag.",
      "tip": "Try first on a lead with a name you recognize, not on the whole table.",
      "warning": "An action that changes a status can start a second flow that listens to that status.",
      "faq": [
        {
          "q": "Test succeeded but the CRM did not change.",
          "a": "Test does not always write to a real lead. After Publish, change a trial lead and look again."
        },
        {
          "q": "Which status do I type?",
          "a": "The value stored on the lead, such as interested."
        }
      ],
      "related": [
        "triggers",
        "examples",
        "publish"
      ]
    },
    "es": {
      "title": "Conectar automatizaciones al CRM",
      "summary": "Un disparador de lead cambia estado, etiqueta o ficha. El resultado se ve en el CRM.",
      "keywords": [
        "lead",
        "etiqueta"
      ],
      "purpose": "El cambio repetido ocurre solo cuando el disparador coincide.",
      "before": [
        "Hay leads y un disparador de lead."
      ],
      "steps": [
        "Elige un disparador de lead y el valor.",
        "Añade una etiqueta o una actualización de ficha.",
        "Prueba y publica.",
        "Cambia un lead de ensayo y míralo en el CRM."
      ],
      "settings": [
        "El valor del estado debe existir en el CRM."
      ],
      "example": "El lead pasa a interesado y recibe una etiqueta.",
      "tip": "Prueba primero con un lead que reconozcas.",
      "warning": "Una acción que cambia el estado puede lanzar otro flujo.",
      "faq": [
        {
          "q": "La prueba funcionó y el CRM no cambió.",
          "a": "La prueba no siempre escribe en un lead real."
        },
        {
          "q": "¿Qué estado escribo?",
          "a": "El valor guardado en el lead."
        }
      ],
      "related": [
        "triggers",
        "examples",
        "publish"
      ]
    },
    "pt-BR": {
      "title": "Ligar automações ao CRM",
      "summary": "Um gatilho de lead muda status, etiqueta ou ficha. O resultado aparece no CRM.",
      "keywords": [
        "lead",
        "etiqueta"
      ],
      "purpose": "A mudança repetida acontece quando o gatilho combina.",
      "before": [
        "Há leads e um gatilho de lead."
      ],
      "steps": [
        "Escolha um gatilho de lead e o valor.",
        "Adicione uma etiqueta ou uma atualização da ficha.",
        "Teste e publique.",
        "Mude um lead de ensaio e veja no CRM."
      ],
      "settings": [
        "O valor do status deve existir no CRM."
      ],
      "example": "O lead vai para interessado e recebe uma etiqueta.",
      "tip": "Teste primeiro um lead que você reconhece.",
      "warning": "Uma ação que muda o status pode disparar outro fluxo.",
      "faq": [
        {
          "q": "O teste passou e o CRM não mudou.",
          "a": "O teste nem sempre grava em um lead real."
        },
        {
          "q": "Qual status escrevo?",
          "a": "O valor salvo no lead."
        }
      ],
      "related": [
        "triggers",
        "examples",
        "publish"
      ]
    },
    "ar": {
      "title": "ربط الأتمتة بنظام CRM",
      "summary": "مشغّل المحتمل يغيّر حالة أو وسمًا أو بطاقة. النتيجة تظهر في CRM.",
      "keywords": [
        "محتمل",
        "وسم"
      ],
      "purpose": "يحدث التحديث المتكرر عندما يطابق المشغّل.",
      "before": [
        "يوجد محتملون ومشغّل محتمل."
      ],
      "steps": [
        "اختر مشغّل محتمل والقيمة.",
        "أضف وسمًا أو تحديث بطاقة.",
        "اختبر وانشر.",
        "غيّر حالة محتمل تجريبي وتحقق في CRM."
      ],
      "settings": [
        "قيمة الحالة يجب أن تكون موجودة في CRM."
      ],
      "example": "ينتقل المحتمل إلى مهتم ويحصل على وسم.",
      "tip": "جرّب أولًا على محتمل تعرفه بالاسم.",
      "warning": "إجراء يغيّر الحالة قد يشغّل مسارًا ثانيًا.",
      "faq": [
        {
          "q": "نجح الاختبار ولم يتغير CRM.",
          "a": "الاختبار لا يكتب دائمًا على محتمل حقيقي."
        },
        {
          "q": "أي حالة أكتب؟",
          "a": "القيمة المحفوظة على المحتمل."
        }
      ],
      "related": [
        "triggers",
        "examples",
        "publish"
      ]
    }
  },
  "automations/whatsapp": {
    "he": {
      "title": "שילוב הודעות WhatsApp באוטומציה",
      "summary": "פעולת WhatsApp נשלחת רק אחרי חיבור מספר, תבנית מאושרת כשצריך, וחיוב WhatsApp.",
      "keywords": [
        "WhatsApp",
        "תבנית"
      ],
      "purpose": "האוטומציה שולחת הודעה באירוע, במקום לשלוח ידנית מתיבת ההודעות.",
      "before": [
        "WhatsApp API מחובר במספר.",
        "יש חיוב WhatsApp פעיל.",
        "מחוץ לחלון של 24 שעות צריך תבנית מאושרת."
      ],
      "steps": [
        "חברו את המספר במסך WhatsApp API לפני בניית השלב.",
        "באוטומציה הוסיפו פעולת שליחה ובחרו את התבנית המאושרת.",
        "מלאו את המשתנים של התבנית מתוך שדות הליד, כמו שם.",
        "אם המערכת מבקשת חיוב WhatsApp, השלימו אותו לפני פרסם.",
        "בדיקה ואז פרסום. ודאו שההודעה יצאה לתיבה או להיסטוריה."
      ],
      "settings": [
        "בלי חיוב WhatsApp הפרסום נעצר עם הודעה שצריך להגדיר חיוב.",
        "בלי מספר מחובר מופיעה בקשה לחבר WhatsApp Business."
      ],
      "example": "ליד חדש מהאתר מפעיל שליחת תבנית מאושרת עם שם הפונה. ההודעה נרשמת בתיבת WhatsApp.",
      "tip": "אל תשלבו טקסט חופשי במקום תבנית כשהחלון של 24 שעות סגור.",
      "warning": "תבנית שממתינה לאישור Meta לא תישלח. המתינו לסטטוס מאושר.",
      "faq": [
        {
          "q": "הפרסום נחסם בגלל WhatsApp.",
          "a": "השלימו חיוב WhatsApp וחיבור מספר, ואז פרסמו שוב."
        },
        {
          "q": "האם כל הודעה עולה כפעולה?",
          "a": "פעולות מחויבות נספרות לפי מסלול האוטומציות ומדיניות WhatsApp. טריגר לבדו אינו פעולה מחויבת."
        }
      ],
      "related": [
        "publish",
        "triggers",
        "templates"
      ]
    },
    "en": {
      "title": "Send WhatsApp from an automation",
      "summary": "A WhatsApp action sends only after a connected number, an approved template when one is required, and WhatsApp billing.",
      "keywords": [
        "whatsapp",
        "template"
      ],
      "purpose": "The automation sends a message on an event, instead of a manual send from the inbox.",
      "before": [
        "WhatsApp API is connected.",
        "WhatsApp billing is active.",
        "Outside the 24-hour window you need an approved template."
      ],
      "steps": [
        "Connect the number in WhatsApp API before you build the step.",
        "In the automation add a send action and choose the approved template.",
        "Fill the template variables from lead fields, such as the name.",
        "If the product asks for WhatsApp billing, finish it before Publish.",
        "Test, then publish. Confirm the message appears in the inbox or the history."
      ],
      "settings": [
        "Without WhatsApp billing, publish stops and asks you to set billing.",
        "Without a connected number, the product asks you to connect WhatsApp Business."
      ],
      "example": "A new website lead sends an approved template that includes the person's name. The message is listed in the WhatsApp inbox.",
      "tip": "Do not use free text instead of a template when the 24-hour window is closed.",
      "warning": "A template still waiting for Meta will not send. Wait until it is approved.",
      "faq": [
        {
          "q": "Publish is blocked because of WhatsApp.",
          "a": "Finish WhatsApp billing and the number connection, then publish again."
        },
        {
          "q": "Does every message count as an action?",
          "a": "Billed actions follow the automations plan and WhatsApp rules. The trigger alone is not a billed action."
        }
      ],
      "related": [
        "publish",
        "triggers",
        "templates"
      ]
    },
    "es": {
      "title": "Enviar WhatsApp desde una automatización",
      "summary": "La acción exige número conectado, plantilla aprobada si hace falta y facturación.",
      "keywords": [
        "whatsapp",
        "plantilla"
      ],
      "purpose": "Envía en un evento en lugar de un envío manual.",
      "before": [
        "WhatsApp está conectado y la facturación activa.",
        "Fuera de 24 horas hace falta una plantilla aprobada."
      ],
      "steps": [
        "Conecta el número antes del paso.",
        "Elige la plantilla aprobada y rellena las variables.",
        "Completa la facturación si se pide.",
        "Prueba y publica."
      ],
      "settings": [
        "Sin facturación la publicación se detiene.",
        "Sin número pide conectar WhatsApp."
      ],
      "example": "Un lead del sitio envía una plantilla con el nombre.",
      "tip": "No uses texto libre si la ventana de 24 horas está cerrada.",
      "warning": "Una plantilla pendiente no se envía.",
      "faq": [
        {
          "q": "La publicación está bloqueada por WhatsApp.",
          "a": "Completa facturación y número, y publica de nuevo."
        },
        {
          "q": "¿Cada mensaje cuenta como acción?",
          "a": "Las acciones cobradas siguen el plan. El disparador solo no lo es."
        }
      ],
      "related": [
        "publish",
        "triggers",
        "templates"
      ]
    },
    "pt-BR": {
      "title": "Enviar WhatsApp por uma automação",
      "summary": "A ação exige número conectado, modelo aprovado se preciso e cobrança.",
      "keywords": [
        "whatsapp",
        "modelo"
      ],
      "purpose": "Envia em um evento em vez de um envio manual.",
      "before": [
        "O WhatsApp está conectado e a cobrança ativa.",
        "Fora de 24 horas é preciso um modelo aprovado."
      ],
      "steps": [
        "Conecte o número antes da etapa.",
        "Escolha o modelo aprovado e preencha as variáveis.",
        "Conclua a cobrança se for pedida.",
        "Teste e publique."
      ],
      "settings": [
        "Sem cobrança a publicação para.",
        "Sem número pede conectar o WhatsApp."
      ],
      "example": "Um lead do site envia um modelo com o nome.",
      "tip": "Não use texto livre se a janela de 24 horas estiver fechada.",
      "warning": "Um modelo pendente não é enviado.",
      "faq": [
        {
          "q": "A publicação está bloqueada por causa do WhatsApp.",
          "a": "Conclua cobrança e número e publique de novo."
        },
        {
          "q": "Cada mensagem conta como ação?",
          "a": "As ações cobradas seguem o plano. O gatilho sozinho não é."
        }
      ],
      "related": [
        "publish",
        "triggers",
        "templates"
      ]
    },
    "ar": {
      "title": "إرسال واتساب من الأتمتة",
      "summary": "الإجراء يحتاج رقمًا مربوطًا وقالبًا معتمدًا عند اللزوم وفوترة.",
      "keywords": [
        "واتساب",
        "قالب"
      ],
      "purpose": "يرسل عند حدث بدل الإرسال اليدوي.",
      "before": [
        "واتساب مربوط والفوترة فعّالة.",
        "خارج 24 ساعة يلزم قالب معتمد."
      ],
      "steps": [
        "اربط الرقم قبل الخطوة.",
        "اختر القالب المعتمد واملأ المتغيرات.",
        "أكمل الفوترة إذا طُلبت.",
        "اختبر وانشر."
      ],
      "settings": [
        "بلا فوترة يتوقف النشر.",
        "بلا رقم يُطلب ربط واتساب."
      ],
      "example": "محتمل من الموقع يرسل قالبًا يتضمن الاسم.",
      "tip": "لا تستخدم نصًا حرًا إذا كانت نافذة 24 ساعة مغلقة.",
      "warning": "قالب بانتظار Meta لا يُرسل.",
      "faq": [
        {
          "q": "النشر متوقف بسبب واتساب.",
          "a": "أكمل الفوترة والرقم ثم انشر مجددًا."
        },
        {
          "q": "هل كل رسالة تُحتسب إجراءً؟",
          "a": "الإجراءات المفوترة تتبع الخطة. المشغّل وحده ليس كذلك."
        }
      ],
      "related": [
        "publish",
        "triggers",
        "templates"
      ]
    }
  },
  "automations/publish": {
    "he": {
      "title": "בדיקה והפעלה",
      "summary": "בדיקה מריצה ניסיון. פרסם מפעיל את התהליך על אירועים אמיתיים.",
      "keywords": [
        "בדיקה",
        "פרסם"
      ],
      "purpose": "הבדיקה מראה אילו שלבים הושלמו לפני שהתהליך נוגע בלידים אמיתיים.",
      "before": [
        "יש טריגר ולפחות פעולה אחת.",
        "שלבים שדורשים חיבור כבר מחוברים."
      ],
      "steps": [
        "בעורך לחצו בדיקה.",
        "קראו את כרטיס הרצת הבדיקה. שלב שהושלם מסומן completed.",
        "אם שלב נכשל, פתחו אותו ותקנו את השדה החסר.",
        "לחצו פרסם רק כשהבדיקה נקייה.",
        "חזרו לרשימה וודאו שהסטטוס עבר מטיוטה לפעיל."
      ],
      "settings": [
        "שמור אינו מפעיל.",
        "פרסם מפעיל.",
        "השהיה מחזירה תהליך פעיל למצב מושהה בלי למחוק אותו."
      ],
      "example": "בבדיקה רואים שלושה שלבים completed: שינוי סטטוס, הוספת תגית ועדכון כרטיס. רק אז לוחצים פרסם.",
      "tip": "אחרי ההפעלה צרו אירוע אמיתי קטן, כמו שינוי סטטוס בליד ניסיון, וראו את ההרצה.",
      "warning": "אם מופיעה הודעה על מכסה או על חיוב, הפרסום לא הופעל גם אם לחצתם על הכפתור.",
      "faq": [
        {
          "q": "הבדיקה אומרת שלא נשלחו הודעות.",
          "a": "זו תוצאה תקינה של בדיקה כשאין נמענים אמיתיים. אחרי פרסום בדקו על אירוע אמיתי."
        },
        {
          "q": "איפה רואים כשל אחרי ההפעלה?",
          "a": "ברשימה, בסינון שגיאות, ובמסך ההרצות."
        }
      ],
      "related": [
        "from-scratch",
        "manage",
        "troubleshooting"
      ]
    },
    "en": {
      "title": "Test and turn on",
      "summary": "Test runs a trial. Publish turns the flow on for real events.",
      "keywords": [
        "test",
        "publish"
      ],
      "purpose": "The test shows which steps completed before the flow touches real leads.",
      "before": [
        "There is a trigger and at least one action.",
        "Steps that need a connection are already connected."
      ],
      "steps": [
        "In the editor choose Test.",
        "Read the test card. A finished step is marked completed.",
        "If a step fails, open it and fill the missing field.",
        "Choose Publish only when the test is clean.",
        "Return to the list and confirm the status moved from Draft to Active."
      ],
      "settings": [
        "Save does not turn it on.",
        "Publish turns it on.",
        "Pause returns an active flow to paused without deleting it."
      ],
      "example": "The test shows three completed steps: status change, tag, and card update. Only then you press Publish.",
      "tip": "After you turn it on, make one small real event, such as a status change on a trial lead, and read the run.",
      "warning": "If a quota or billing message appears, the flow did not turn on even though you pressed the button.",
      "faq": [
        {
          "q": "The test says messages were not sent.",
          "a": "That is a normal test result when there are no real recipients. After Publish, check a real event."
        },
        {
          "q": "Where do I see a failure after it is on?",
          "a": "On the list, with the Errors filter, and on the runs screen."
        }
      ],
      "related": [
        "from-scratch",
        "manage",
        "troubleshooting"
      ]
    },
    "es": {
      "title": "Probar y activar",
      "summary": "Prueba hace un ensayo. Publicar activa los eventos reales.",
      "keywords": [
        "prueba",
        "publicar"
      ],
      "purpose": "La prueba muestra qué pasos terminaron.",
      "before": [
        "Hay disparador y una acción.",
        "Las conexiones necesarias están listas."
      ],
      "steps": [
        "Pulsa Prueba.",
        "Un paso terminado aparece como completed.",
        "Corrige el campo que falle.",
        "Publica solo si la prueba está limpia.",
        "Comprueba que pasó de borrador a activa."
      ],
      "settings": [
        "Guardar no activa.",
        "Publicar activa.",
        "Pausar no borra."
      ],
      "example": "La prueba muestra tres pasos completed y entonces publicas.",
      "tip": "Después haz un evento pequeño de verdad y mira la ejecución.",
      "warning": "Si aparece un mensaje de cupo o cobro, no se activó.",
      "faq": [
        {
          "q": "La prueba dice que no se enviaron mensajes.",
          "a": "Es normal si no hay destinatarios reales."
        },
        {
          "q": "¿Dónde veo un fallo?",
          "a": "En la lista, filtro de errores, y en ejecuciones."
        }
      ],
      "related": [
        "from-scratch",
        "manage",
        "troubleshooting"
      ]
    },
    "pt-BR": {
      "title": "Testar e ativar",
      "summary": "Teste faz um ensaio. Publicar ativa os eventos reais.",
      "keywords": [
        "teste",
        "publicar"
      ],
      "purpose": "O teste mostra quais etapas terminaram.",
      "before": [
        "Há gatilho e uma ação.",
        "As conexões necessárias estão prontas."
      ],
      "steps": [
        "Escolha Teste.",
        "Uma etapa concluída aparece como completed.",
        "Corrija o campo que falhou.",
        "Publique só se o teste estiver limpo.",
        "Confira se passou de rascunho para ativa."
      ],
      "settings": [
        "Salvar não ativa.",
        "Publicar ativa.",
        "Pausar não apaga."
      ],
      "example": "O teste mostra três etapas completed e então você publica.",
      "tip": "Depois faça um evento pequeno de verdade e veja a execução.",
      "warning": "Se aparecer mensagem de cota ou cobrança, não ativou.",
      "faq": [
        {
          "q": "O teste diz que mensagens não foram enviadas.",
          "a": "É normal se não há destinatários reais."
        },
        {
          "q": "Onde vejo uma falha?",
          "a": "Na lista, filtro de erros, e em execuções."
        }
      ],
      "related": [
        "from-scratch",
        "manage",
        "troubleshooting"
      ]
    },
    "ar": {
      "title": "الاختبار والتشغيل",
      "summary": "الاختبار تجربة. النشر يشغّل الأحداث الحقيقية.",
      "keywords": [
        "اختبار",
        "نشر"
      ],
      "purpose": "يبيّن الاختبار أي الخطوات اكتملت.",
      "before": [
        "يوجد مشغّل وإجراء.",
        "الارتباطات المطلوبة جاهزة."
      ],
      "steps": [
        "اضغط اختبار.",
        "الخطوة المكتملة تظهر completed.",
        "أصلح الحقل الناقص.",
        "انشر فقط إذا كان الاختبار نظيفًا.",
        "تأكد أن الحالة انتقلت من مسودة إلى نشطة."
      ],
      "settings": [
        "الحفظ لا يفعّل.",
        "النشر يفعّل.",
        "الإيقاف لا يحذف."
      ],
      "example": "يظهر الاختبار ثلاث خطوات completed ثم تنشر.",
      "tip": "بعد التشغيل أنشئ حدثًا صغيرًا حقيقيًا وراجع التشغيل.",
      "warning": "إذا ظهرت رسالة حصة أو فوترة فلم يُفعَّل المسار.",
      "faq": [
        {
          "q": "يقول الاختبار إن الرسائل لم تُرسل.",
          "a": "هذا طبيعي إذا لم يوجد مستلمون حقيقيون."
        },
        {
          "q": "أين أرى الإخفاق؟",
          "a": "في القائمة بتصفية الأخطاء وفي شاشة التشغيلات."
        }
      ],
      "related": [
        "from-scratch",
        "manage",
        "troubleshooting"
      ]
    }
  },
  "automations/manage": {
    "he": {
      "title": "עריכה, השבתה וניהול",
      "summary": "מהרשימה עורכים, משכפלים, משהים או מוחקים תהליך. מחיקה מוחקת גם את היסטוריית ההרצות.",
      "keywords": [
        "השהיה",
        "שכפול",
        "מחיקה"
      ],
      "purpose": "ניהול שוטף מאפשר לעצור תהליך בלי לאבד את המבנה, או לשכפל אותו לעסק דומה.",
      "before": [
        "התהליך מופיע ברשימה."
      ],
      "steps": [
        "חפשו את התהליך לפי שם.",
        "פתחו אותו לעריכה, שנו שלב ושמרו.",
        "כדי לעצור בלי למחוק, העבירו לפעולה מושהית.",
        "שכפול יוצר עותק בטיוטה. פרסמו את העותק רק אחרי בדיקה.",
        "מחיקה מבקשת אישור. היא מוחקת גם את היסטוריית ההרצות ואינה ניתנת לשחזור."
      ],
      "settings": [
        "הסינון מושהות מציג מה שעצרתם.",
        "הסינון שגיאות מציג מה שנכשל.",
        "מיון לפי עודכן לאחרונה, נוצר לאחרונה או שם."
      ],
      "example": "מבצע נגמר. משהים את תהליך ההודעה במקום למחוק, כדי להפעיל אותו שוב בעונה הבאה.",
      "tip": "שכפלו לפני שינוי גדול, כדי שהגרסה הישנה תישאר בטיוטה.",
      "warning": "מחיקת תהליך פעיל עוצרת אותו מיד ומוחקת את היסטוריית ההרצות.",
      "faq": [
        {
          "q": "השהיה מוחקת את השלבים?",
          "a": "לא. השלבים נשמרים. רק הריצה נעצרת."
        },
        {
          "q": "אפשר לשחזר מחיקה?",
          "a": "לא. לכן מופיע אישור עם שם התהליך."
        }
      ],
      "related": [
        "publish",
        "troubleshooting",
        "from-scratch"
      ]
    },
    "en": {
      "title": "Edit, pause, and manage",
      "summary": "From the list you edit, duplicate, pause, or delete a flow. Deletion also removes the run history.",
      "keywords": [
        "pause",
        "duplicate",
        "delete"
      ],
      "purpose": "Day-to-day management lets you stop a flow without losing its shape, or duplicate it.",
      "before": [
        "The flow is on the list."
      ],
      "steps": [
        "Search for the flow by name.",
        "Open it, change a step, and save.",
        "To stop it without deleting, set it to paused.",
        "Duplicate creates a draft copy. Publish the copy only after a test.",
        "Delete asks for confirmation. It also deletes the run history and cannot be undone."
      ],
      "settings": [
        "The Paused filter shows what you stopped.",
        "The Errors filter shows what failed.",
        "Sort by last updated, created, or name."
      ],
      "example": "A promotion ended. You pause the message flow instead of deleting it, so you can turn it on next season.",
      "tip": "Duplicate before a large change so the old version stays as a draft.",
      "warning": "Deleting an active flow stops it immediately and removes the run history.",
      "faq": [
        {
          "q": "Does pause delete the steps?",
          "a": "No. The steps stay. Only new runs stop."
        },
        {
          "q": "Can I undo a delete?",
          "a": "No. That is why the confirmation shows the flow name."
        }
      ],
      "related": [
        "publish",
        "troubleshooting",
        "from-scratch"
      ]
    },
    "es": {
      "title": "Editar, pausar y gestionar",
      "summary": "Desde la lista editas, duplicas, pausas o borras. Borrar quita el historial.",
      "keywords": [
        "pausar",
        "duplicar"
      ],
      "purpose": "Puedes detener un flujo sin perder su estructura.",
      "before": [
        "El flujo está en la lista."
      ],
      "steps": [
        "Busca el flujo por nombre.",
        "Edítalo y guarda.",
        "Páusalo para detenerlo sin borrar.",
        "Duplicar crea una copia en borrador.",
        "Borrar pide confirmación y elimina el historial."
      ],
      "settings": [
        "El filtro pausadas muestra lo detenido.",
        "Puedes ordenar por nombre o fecha."
      ],
      "example": "Pausas la promoción en lugar de borrarla.",
      "tip": "Duplica antes de un cambio grande.",
      "warning": "Borrar un flujo activo lo detiene y borra el historial.",
      "faq": [
        {
          "q": "¿Pausar borra los pasos?",
          "a": "No. Los pasos se quedan."
        },
        {
          "q": "¿Puedo deshacer el borrado?",
          "a": "No. Por eso pide el nombre."
        }
      ],
      "related": [
        "publish",
        "troubleshooting",
        "from-scratch"
      ]
    },
    "pt-BR": {
      "title": "Editar, pausar e gerir",
      "summary": "Na lista você edita, duplica, pausa ou apaga. Apagar remove o histórico.",
      "keywords": [
        "pausar",
        "duplicar"
      ],
      "purpose": "Você pode parar um fluxo sem perder a estrutura.",
      "before": [
        "O fluxo está na lista."
      ],
      "steps": [
        "Busque o fluxo pelo nome.",
        "Edite e salve.",
        "Pause para parar sem apagar.",
        "Duplicar cria uma cópia em rascunho.",
        "Apagar pede confirmação e remove o histórico."
      ],
      "settings": [
        "O filtro pausadas mostra o que parou.",
        "Dá para ordenar por nome ou data."
      ],
      "example": "Você pausa a promoção em vez de apagar.",
      "tip": "Duplique antes de uma mudança grande.",
      "warning": "Apagar um fluxo ativo o interrompe e remove o histórico.",
      "faq": [
        {
          "q": "Pausar apaga as etapas?",
          "a": "Não. As etapas ficam."
        },
        {
          "q": "Posso desfazer a exclusão?",
          "a": "Não. Por isso pede o nome."
        }
      ],
      "related": [
        "publish",
        "troubleshooting",
        "from-scratch"
      ]
    },
    "ar": {
      "title": "التعديل والإيقاف والإدارة",
      "summary": "من القائمة تعدّل أو تنسخ أو توقف أو تحذف. الحذف يزيل السجل.",
      "keywords": [
        "إيقاف",
        "نسخ"
      ],
      "purpose": "يمكنك إيقاف مسار دون فقد بنيته.",
      "before": [
        "المسار ظاهر في القائمة."
      ],
      "steps": [
        "ابحث عن المسار بالاسم.",
        "عدّله واحفظ.",
        "أوقفه دون حذف.",
        "النسخ ينشئ مسودة.",
        "الحذف يطلب تأكيدًا ويمسح السجل."
      ],
      "settings": [
        "تصفية المتوقفة تعرض ما أوقفته.",
        "يمكن الفرز بالاسم أو التاريخ."
      ],
      "example": "توقف مسار العرض بدل حذفه.",
      "tip": "انسخ قبل تغيير كبير.",
      "warning": "حذف مسار نشط يوقفه فورًا ويمسح السجل.",
      "faq": [
        {
          "q": "هل الإيقاف يحذف الخطوات؟",
          "a": "لا. الخطوات تبقى."
        },
        {
          "q": "هل أتراجع عن الحذف؟",
          "a": "لا. لذلك يظهر التأكيد مع الاسم."
        }
      ],
      "related": [
        "publish",
        "troubleshooting",
        "from-scratch"
      ]
    }
  },
  "automations/examples": {
    "he": {
      "title": "דוגמאות מעשיות",
      "summary": "שלושה מסלולים שאפשר לבנות מהמסכים הקיימים: תגית אחרי סטטוס, הודעת תבנית לליד חדש, והשהיה בסוף מבצע.",
      "keywords": [
        "דוגמה",
        "תגית",
        "תבנית"
      ],
      "purpose": "הדוגמאות משתמשות רק בטריגר ליד, בפעולת כרטיס או תגית, ובשליחת תבנית WhatsApp מאושרת.",
      "before": [
        "CRM פעיל.",
        "לדוגמת ההודעה גם WhatsApp מחובר."
      ],
      "steps": [
        "דוגמה א: טריגר שינוי סטטוס ליד למעוניין, פעולה הוספת תגית.",
        "דוגמה ב: טריגר ליד חדש מהאתר, פעולה שליחת תבנית מאושרת עם השם.",
        "דוגמה ג: בסוף מבצע מחפשים את התהליך ומעבירים למושהה.",
        "בכל דוגמה: שמור, בדיקה, פרסם.",
        "אחרי הפעלה בודקים ליד אחד ב־CRM או בתיבה."
      ],
      "settings": [
        "הדוגמאות לא כוללות יצירת קמפיין.",
        "הן לא שולחות הודעה חופשית מחוץ לחלון 24 השעות."
      ],
      "example": "סטודיו מוסיף תגית אחרי סטטוס מעוניין, ושולח תבנית רק לליד חדש מהאתר. שני תהליכים נפרדים, כל אחד עם טריגר אחד.",
      "tip": "תנו לכל תהליך שם לפי האירוע, לא שם כללי כמו בדיקה.",
      "warning": "אל תחברו את שתי הדוגמאות לאותו טריגר אם אינכם רוצים גם תגית וגם הודעה בכל פעם.",
      "faq": [
        {
          "q": "אפשר דוגמה לפגישה?",
          "a": "רק אם פגישות קיימות במסלול והשלב מופיע בעורך. אם השלב לא ברשימה, הוא לא זמין."
        },
        {
          "q": "האם הדוגמאות דורשות קמפיין?",
          "a": "לא. הן רצות על ליד שכבר נכנס ל־CRM."
        }
      ],
      "related": [
        "crm",
        "whatsapp",
        "templates"
      ]
    },
    "en": {
      "title": "Practical examples",
      "summary": "Three flows you can build with the current screens: a tag after a status, a template message for a new lead, and a pause when a promotion ends.",
      "keywords": [
        "example",
        "tag"
      ],
      "purpose": "The examples use only a lead trigger, a card or tag action, and an approved WhatsApp template.",
      "before": [
        "CRM is on.",
        "The message example also needs WhatsApp connected."
      ],
      "steps": [
        "Example A: trigger on lead status Interested, action add a tag.",
        "Example B: trigger on a new website lead, action send an approved template with the name.",
        "Example C: when a promotion ends, find the flow and set it to paused.",
        "For each one: Save, Test, Publish.",
        "After it is on, check one lead in the CRM or in the inbox."
      ],
      "settings": [
        "These examples do not create a campaign.",
        "They do not send free text outside the 24-hour window."
      ],
      "example": "A studio adds a tag after Interested, and sends a template only for a new website lead. Two separate flows, each with one trigger.",
      "tip": "Name each flow after the event, not a generic name such as test.",
      "warning": "Do not put both examples on the same trigger unless you want both the tag and the message every time.",
      "faq": [
        {
          "q": "Can I automate a meeting?",
          "a": "Only when meetings are on the plan and the step appears in the editor. If the step is not listed, it is not available."
        },
        {
          "q": "Do the examples need a campaign?",
          "a": "No. They run on a lead that is already in the CRM."
        }
      ],
      "related": [
        "crm",
        "whatsapp",
        "templates"
      ]
    },
    "es": {
      "title": "Ejemplos prácticos",
      "summary": "Tres flujos posibles: etiqueta, mensaje de plantilla y pausa.",
      "keywords": [
        "ejemplo"
      ],
      "purpose": "Usan un disparador de lead, una etiqueta y una plantilla aprobada.",
      "before": [
        "CRM activo. El mensaje exige WhatsApp."
      ],
      "steps": [
        "A: estado interesado y etiqueta.",
        "B: lead nuevo del sitio y plantilla.",
        "C: pausar al terminar la promoción.",
        "Guardar, probar, publicar.",
        "Comprueba un lead."
      ],
      "settings": [
        "No crean una campaña.",
        "No envían texto libre fuera de 24 horas."
      ],
      "example": "Dos flujos separados, cada uno con un disparador.",
      "tip": "Nombra cada flujo según el evento.",
      "warning": "No pongas ambos en el mismo disparador si no quieres las dos acciones.",
      "faq": [
        {
          "q": "¿Puedo automatizar una cita?",
          "a": "Solo si el paso aparece en el editor."
        },
        {
          "q": "¿Hace falta una campaña?",
          "a": "No. Corren sobre un lead que ya está en el CRM."
        }
      ],
      "related": [
        "crm",
        "whatsapp",
        "templates"
      ]
    },
    "pt-BR": {
      "title": "Exemplos práticos",
      "summary": "Três fluxos: etiqueta, mensagem de modelo e pausa.",
      "keywords": [
        "exemplo"
      ],
      "purpose": "Usam um gatilho de lead, uma etiqueta e um modelo aprovado.",
      "before": [
        "CRM ativo. A mensagem exige WhatsApp."
      ],
      "steps": [
        "A: status interessado e etiqueta.",
        "B: lead novo do site e modelo.",
        "C: pausar no fim da promoção.",
        "Salvar, testar, publicar.",
        "Confira um lead."
      ],
      "settings": [
        "Não criam campanha.",
        "Não enviam texto livre fora de 24 horas."
      ],
      "example": "Dois fluxos separados, cada um com um gatilho.",
      "tip": "Dê a cada fluxo o nome do evento.",
      "warning": "Não ponha os dois no mesmo gatilho se não quiser as duas ações.",
      "faq": [
        {
          "q": "Posso automatizar uma reunião?",
          "a": "Só se a etapa aparece no editor."
        },
        {
          "q": "Precisa de campanha?",
          "a": "Não. Rodam sobre um lead que já está no CRM."
        }
      ],
      "related": [
        "crm",
        "whatsapp",
        "templates"
      ]
    },
    "ar": {
      "title": "أمثلة عملية",
      "summary": "ثلاثة مسارات: وسم ورسالة قالب وإيقاف.",
      "keywords": [
        "مثال"
      ],
      "purpose": "تستخدم مشغّل محتمل ووسمًا وقالب واتساب معتمدًا.",
      "before": [
        "CRM فعّال. الرسالة تحتاج واتساب."
      ],
      "steps": [
        "أ: حالة مهتم ووسم.",
        "ب: محتمل جديد من الموقع وقالب.",
        "ج: إيقاف عند انتهاء العرض.",
        "احفظ واختبر وانشر.",
        "تحقق من محتمل واحد."
      ],
      "settings": [
        "لا تنشئ حملة.",
        "لا ترسل نصًا حرًا خارج 24 ساعة."
      ],
      "example": "مساران منفصلان لكل منهما مشغّل واحد.",
      "tip": "سمِّ كل مسار باسم الحدث.",
      "warning": "لا تضع المثالين على المشغّل نفسه إلا إذا أردت الإجراءين معًا.",
      "faq": [
        {
          "q": "هل أؤتمت موعدًا؟",
          "a": "فقط إذا ظهرت الخطوة في المحرر."
        },
        {
          "q": "هل تحتاج الأمثلة حملة؟",
          "a": "لا. تعمل على محتمل موجود أصلًا في CRM."
        }
      ],
      "related": [
        "crm",
        "whatsapp",
        "templates"
      ]
    }
  },
  "automations/troubleshooting": {
    "he": {
      "title": "פתרון תקלות באוטומציות",
      "summary": "תהליך שלא רץ, בדיקה שנכשלת, או פרסום שנחסם בגלל מכסה, חיוב או חיבור.",
      "keywords": [
        "שגיאה",
        "מכסה",
        "חיוב"
      ],
      "purpose": "ההודעות על המסך אומרות מה חסר: חבילת פעולות, חיוב WhatsApp, מספר, או שדה בשלב.",
      "before": [
        "פתחו את התהליך בעורך ואת הרצת הבדיקה."
      ],
      "steps": [
        "אם הסטטוס טיוטה, התהליך לא רץ על אירועים אמיתיים. לחצו פרסם אחרי בדיקה.",
        "אם כתוב שצריך חבילת פעולות, בחרו חבילה לפני הפעלה.",
        "אם המכסה נוצלה, פעולות מחויבות נחסמות עד שדרוג.",
        "אם חסר WhatsApp, חברו מספר והשלימו חיוב.",
        "אם שלב נכשל בבדיקה, השלימו את השדה שמסומן ושמרו."
      ],
      "settings": [
        "סינון שגיאות ברשימה מרכז את מה שנכשל.",
        "מסך ההרצות מראה את ההרצה הבודדת."
      ],
      "example": "פרסם נכשל עם הודעה על חיוב WhatsApp. אחרי הגדרת החיוב וחיבור המספר הפרסום עובר והסטטוס הופך לפעיל.",
      "tip": "קראו את המשפט שעל המסך לפני שמשנים את כל השלבים. לרוב חסר חיבור אחד.",
      "warning": "אל תמחקו תהליך רק כי הרצה אחת נכשלה. תקנו את השלב והריצו בדיקה.",
      "faq": [
        {
          "q": "התהליך פעיל ועדיין לא קרה כלום.",
          "a": "הטריגר לא התרחש. שנו את הסטטוס או צרו את האירוע שהטריגר מאזין לו."
        },
        {
          "q": "מופיע שירות WhatsApp אינו זמין.",
          "a": "זו הודעת מערכת. נסו שוב מאוחר יותר או פנו לתמיכה אם היא נשארת."
        }
      ],
      "related": [
        "publish",
        "whatsapp",
        "manage"
      ]
    },
    "en": {
      "title": "Fix automation problems",
      "summary": "A flow that does not run, a test that fails, or a publish blocked by quota, billing, or a connection.",
      "keywords": [
        "error",
        "quota",
        "billing"
      ],
      "purpose": "The on-screen message says what is missing: an actions plan, WhatsApp billing, a number, or a field on a step.",
      "before": [
        "Open the flow in the editor and the test run."
      ],
      "steps": [
        "If the status is Draft, the flow does not run on real events. Press Publish after a test.",
        "If it says you need an actions plan, choose one before you turn it on.",
        "If the allowance is used up, billed actions stay blocked until an upgrade.",
        "If WhatsApp is missing, connect a number and finish billing.",
        "If a step fails the test, fill the marked field and save."
      ],
      "settings": [
        "The Errors filter collects what failed.",
        "The runs screen shows a single run."
      ],
      "example": "Publish fails with a WhatsApp billing message. After billing and the number connection, publish succeeds and the status becomes Active.",
      "tip": "Read the sentence on the screen before you rebuild every step. Usually one connection is missing.",
      "warning": "Do not delete a flow because one run failed. Fix the step and test again.",
      "faq": [
        {
          "q": "The flow is active and nothing happened.",
          "a": "The trigger did not happen. Change the status or create the event the trigger listens for."
        },
        {
          "q": "WhatsApp service is unavailable.",
          "a": "That is a system message. Try again later, or contact support if it stays."
        }
      ],
      "related": [
        "publish",
        "whatsapp",
        "manage"
      ]
    },
    "es": {
      "title": "Resolver problemas de automatizaciones",
      "summary": "Un flujo que no corre o una publicación bloqueada.",
      "keywords": [
        "error",
        "cupo"
      ],
      "purpose": "El mensaje en pantalla dice qué falta.",
      "before": [
        "Abre el flujo y la prueba."
      ],
      "steps": [
        "Si está en borrador, no corre. Publica tras la prueba.",
        "Si pide un plan de acciones, elígelo.",
        "Si el cupo se acabó, las acciones cobradas se bloquean.",
        "Si falta WhatsApp, conecta el número.",
        "Completa el campo que falló."
      ],
      "settings": [
        "El filtro de errores reúne los fallos."
      ],
      "example": "Tras la facturación y el número, publicar pasa a activa.",
      "tip": "Lee la frase de la pantalla antes de rehacer todos los pasos.",
      "warning": "No borres el flujo por un fallo. Corrige y prueba.",
      "faq": [
        {
          "q": "Está activa y no pasó nada.",
          "a": "El disparador no ocurrió."
        },
        {
          "q": "El servicio de WhatsApp no está disponible.",
          "a": "Es un mensaje del sistema. Prueba más tarde."
        }
      ],
      "related": [
        "publish",
        "whatsapp",
        "manage"
      ]
    },
    "pt-BR": {
      "title": "Resolver problemas de automações",
      "summary": "Um fluxo que não roda ou uma publicação bloqueada.",
      "keywords": [
        "erro",
        "cota"
      ],
      "purpose": "A mensagem na tela diz o que falta.",
      "before": [
        "Abra o fluxo e o teste."
      ],
      "steps": [
        "Se está em rascunho, não roda. Publique após o teste.",
        "Se pedir um plano de ações, escolha.",
        "Se a cota acabou, as ações cobradas ficam bloqueadas.",
        "Se faltar WhatsApp, conecte o número.",
        "Preencha o campo que falhou."
      ],
      "settings": [
        "O filtro de erros reúne as falhas."
      ],
      "example": "Após a cobrança e o número, publicar fica ativa.",
      "tip": "Leia a frase na tela antes de refazer todas as etapas.",
      "warning": "Não apague o fluxo por uma falha. Corrija e teste.",
      "faq": [
        {
          "q": "Está ativa e nada aconteceu.",
          "a": "O gatilho não ocorreu."
        },
        {
          "q": "O serviço de WhatsApp não está disponível.",
          "a": "É uma mensagem do sistema. Tente mais tarde."
        }
      ],
      "related": [
        "publish",
        "whatsapp",
        "manage"
      ]
    },
    "ar": {
      "title": "حل مشكلات الأتمتة",
      "summary": "مسار لا يعمل أو نشر متوقف.",
      "keywords": [
        "خطأ",
        "حصة"
      ],
      "purpose": "الرسالة على الشاشة تقول ما الناقص.",
      "before": [
        "افتح المسار والاختبار."
      ],
      "steps": [
        "إذا كانت الحالة مسودة فلن يعمل. انشر بعد الاختبار.",
        "إذا طُلبت حزمة إجراءات فاخترها.",
        "إذا نفدت الحصة تُحجب الإجراءات المفوترة.",
        "إذا نقص واتساب فاربط الرقم.",
        "أكمل الحقل الذي فشل."
      ],
      "settings": [
        "تصفية الأخطاء تجمع الإخفاقات."
      ],
      "example": "بعد الفوترة والرقم يصبح النشر نشطًا.",
      "tip": "اقرأ الجملة على الشاشة قبل إعادة بناء كل الخطوات.",
      "warning": "لا تحذف المسار بسبب إخفاق واحد. أصلح واختبر.",
      "faq": [
        {
          "q": "المسار نشط ولم يحدث شيء.",
          "a": "المشغّل لم يقع."
        },
        {
          "q": "خدمة واتساب غير متاحة.",
          "a": "هذه رسالة نظام. أعد المحاولة لاحقًا."
        }
      ],
      "related": [
        "publish",
        "whatsapp",
        "manage"
      ]
    }
  },
  "whatsapp/overview": {
    "he": {
      "title": "היכרות עם החיבור הרשמי של Meta",
      "summary": "WhatsApp API ב־Bizuply הוא החיבור העסקי דרך Meta. ממנו מחברים מספר, תבניות, שליחה ותיבה.",
      "keywords": [
        "WhatsApp API",
        "Meta"
      ],
      "purpose": "המודול מנהל שיחות עסקיות: חיבור, תבניות לאישור, שליחה, תיבת דואר נכנס וסטטוס הודעה.",
      "before": [
        "המסלול או סוג החשבון כולל WhatsApp API.",
        "יש חשבון Meta מתאים לחיבור מספר."
      ],
      "steps": [
        "פתחו WhatsApp API בסרגל.",
        "עברו על האזורים: סקירה, חיבור, תבניות, הודעות, תיבה והיסטוריה.",
        "בלי מספר מחובר אי אפשר לשלוח.",
        "תבנית נשלחת לאישור Meta לפני שימוש מחוץ לחלון השיחה.",
        "התיבה מציגה שיחות שנכנסו ואת כפתור התשובה."
      ],
      "settings": [
        "חיבור הוא מסך המספר.",
        "תבניות הן מסך האישור.",
        "תיבת דואר נכנס היא מסך השיחה."
      ],
      "example": "עסק מחבר מספר, מאשר תבנית תודה, ושולח אותה לליד חדש. תשובת הלקוח נפתחת בתיבה.",
      "tip": "השלימו חיבור ותבנית אחת מאושרת לפני שמחברים את השליחה לאוטומציה.",
      "warning": "זה אינו WhatsApp האישי מהטלפון. שליחה עסקית עוברת במספר המחובר ובחוקי Meta.",
      "faq": [
        {
          "q": "למה המודול חסר?",
          "a": "החשבון לא כולל WhatsApp API."
        },
        {
          "q": "איפה רואים עלות?",
          "a": "במסך החיוב של WhatsApp, כשהוא זמין בחשבון."
        }
      ],
      "related": [
        "connect",
        "requirements",
        "inbox"
      ]
    },
    "en": {
      "title": "The official Meta connection",
      "summary": "WhatsApp API in Bizuply is the business connection through Meta. You connect a number, templates, sending, and the inbox.",
      "keywords": [
        "whatsapp api",
        "meta"
      ],
      "purpose": "The module runs business conversations: connection, templates for approval, sending, the inbox, and message status.",
      "before": [
        "The plan or account includes WhatsApp API.",
        "You have a Meta account that can connect a number."
      ],
      "steps": [
        "Open WhatsApp API in the sidebar.",
        "Use the areas: overview, connection, templates, messages, inbox, and history.",
        "Without a connected number you cannot send.",
        "A template goes to Meta for approval before you use it outside the conversation window.",
        "The inbox shows incoming chats and the reply button."
      ],
      "settings": [
        "Connection is the number screen.",
        "Templates is the approval screen.",
        "Inbox is the conversation screen."
      ],
      "example": "A business connects a number, gets a thank-you template approved, and sends it to a new lead. The reply opens in the inbox.",
      "tip": "Finish the connection and one approved template before you attach sending to an automation.",
      "warning": "This is not personal WhatsApp on a phone. Business sending uses the connected number and Meta's rules.",
      "faq": [
        {
          "q": "Why is the module missing?",
          "a": "The account does not include WhatsApp API."
        },
        {
          "q": "Where do I see cost?",
          "a": "On the WhatsApp billing screen, when it is available on the account."
        }
      ],
      "related": [
        "connect",
        "requirements",
        "inbox"
      ]
    },
    "es": {
      "title": "La conexión oficial de Meta",
      "summary": "WhatsApp API es la conexión de negocio a través de Meta.",
      "keywords": [
        "whatsapp",
        "meta"
      ],
      "purpose": "Gestiona conexión, plantillas, envío, bandeja y estado.",
      "before": [
        "El plan incluye WhatsApp API.",
        "Tienes una cuenta de Meta."
      ],
      "steps": [
        "Abre WhatsApp API.",
        "Recorre conexión, plantillas, mensajes y bandeja.",
        "Sin número no se envía.",
        "La plantilla espera la aprobación de Meta.",
        "La bandeja muestra las conversaciones."
      ],
      "settings": [
        "Conexión es el número.",
        "Plantillas es la aprobación.",
        "Bandeja es la conversación."
      ],
      "example": "Conectas, apruebas una plantilla y la respuesta se abre en la bandeja.",
      "tip": "Termina la conexión y una plantilla antes de automatizar.",
      "warning": "No es el WhatsApp personal del teléfono.",
      "faq": [
        {
          "q": "¿Por qué falta el módulo?",
          "a": "La cuenta no incluye WhatsApp API."
        },
        {
          "q": "¿Dónde veo el costo?",
          "a": "En la facturación de WhatsApp."
        }
      ],
      "related": [
        "connect",
        "requirements",
        "inbox"
      ]
    },
    "pt-BR": {
      "title": "A conexão oficial da Meta",
      "summary": "WhatsApp API é a conexão de negócio pela Meta.",
      "keywords": [
        "whatsapp",
        "meta"
      ],
      "purpose": "Gerencia conexão, modelos, envio, caixa e status.",
      "before": [
        "O plano inclui WhatsApp API.",
        "Você tem uma conta Meta."
      ],
      "steps": [
        "Abra WhatsApp API.",
        "Percorra conexão, modelos, mensagens e caixa.",
        "Sem número não há envio.",
        "O modelo espera a aprovação da Meta.",
        "A caixa mostra as conversas."
      ],
      "settings": [
        "Conexão é o número.",
        "Modelos é a aprovação.",
        "Caixa é a conversa."
      ],
      "example": "Você conecta, aprova um modelo e a resposta abre na caixa.",
      "tip": "Conclua a conexão e um modelo antes de automatizar.",
      "warning": "Não é o WhatsApp pessoal do telefone.",
      "faq": [
        {
          "q": "Por que o módulo falta?",
          "a": "A conta não inclui WhatsApp API."
        },
        {
          "q": "Onde vejo o custo?",
          "a": "Na cobrança do WhatsApp."
        }
      ],
      "related": [
        "connect",
        "requirements",
        "inbox"
      ]
    },
    "ar": {
      "title": "الربط الرسمي مع Meta",
      "summary": "WhatsApp API هو ربط العمل عبر Meta.",
      "keywords": [
        "واتساب",
        "ميتا"
      ],
      "purpose": "يدير الربط والقوالب والإرسال والصندوق وحالة الرسالة.",
      "before": [
        "الخطة تشمل WhatsApp API.",
        "لديك حساب Meta."
      ],
      "steps": [
        "افتح WhatsApp API.",
        "تنقّل بين الربط والقوالب والرسائل والصندوق.",
        "بلا رقم لا يوجد إرسال.",
        "القالب ينتظر موافقة Meta.",
        "الصندوق يعرض المحادثات."
      ],
      "settings": [
        "الربط شاشة الرقم.",
        "القوالب شاشة الاعتماد.",
        "الصندوق شاشة المحادثة."
      ],
      "example": "تربط الرقم وتعتمد قالب شكر وتُفتح الإجابة في الصندوق.",
      "tip": "أكمل الربط وقالبًا واحدًا قبل ربط الإرسال بالأتمتة.",
      "warning": "هذا ليس واتساب الشخصي على الهاتف.",
      "faq": [
        {
          "q": "لماذا الوحدة غير ظاهرة؟",
          "a": "الحساب لا يشمل WhatsApp API."
        },
        {
          "q": "أين أرى التكلفة؟",
          "a": "في شاشة فوترة واتساب."
        }
      ],
      "related": [
        "connect",
        "requirements",
        "inbox"
      ]
    }
  },
  "whatsapp/connect": {
    "he": {
      "title": "חיבור מספר WhatsApp",
      "summary": "במסך החיבור מחברים את המספר העסקי דרך Meta. בלי זה אין שליחה ואין תיבה פעילה.",
      "keywords": [
        "חיבור",
        "מספר"
      ],
      "purpose": "החיבור משייך מספר וחשבון Meta לעסק, כדי שתבניות והודעות יישלחו ממנו.",
      "before": [
        "מתקיימות דרישות החיבור: חשבון Meta, מספר שאפשר לשייך, והרשאת מנהל.",
        "אתם במסך החיבור של WhatsApp API."
      ],
      "steps": [
        "פתחו WhatsApp API ואז חיבור.",
        "התחילו את חיבור המספר ועקבו אחרי חלון Meta.",
        "אשרו את החשבון ואת המספר שביקשתם לשייך.",
        "חזרו ל־Bizuply ובדקו שהמספר מופיע כמחובר.",
        "רק אחרי החיבור עברו לתבניות."
      ],
      "settings": [
        "מספר אחד מחובר משמש את השליחה של העסק.",
        "ניתוק מחזיר את המצב ללא שליחה עד חיבור מחדש."
      ],
      "example": "מנהלת פותחת חיבור, מאשרת ב־Meta את המספר של העסק, ורואה אותו במסך החיבור לפני יצירת תבנית.",
      "tip": "השתמשו במספר שמיועד לעסק, לא במספר הפרטי שעליו כבר פתוח WhatsApp בטלפון.",
      "warning": "סגירת חלון Meta באמצע משאירה את החיבור לא גמור. התחילו שוב מאותו מסך.",
      "faq": [
        {
          "q": "המספר לא מסומן כמחובר.",
          "a": "רעננו את מסך החיבור. אם החלון נסגר מוקדם, התחילו את החיבור מחדש."
        },
        {
          "q": "אפשר שני מספרים?",
          "a": "המסך מחבר את המספר של העסק הנוכחי. החליפו מספר רק דרך אותו מסך חיבור."
        }
      ],
      "related": [
        "requirements",
        "templates",
        "troubleshooting"
      ]
    },
    "en": {
      "title": "Connect a WhatsApp number",
      "summary": "On the connection screen you connect the business number through Meta. Without it there is no sending and no live inbox.",
      "keywords": [
        "connection",
        "number"
      ],
      "purpose": "The connection attaches a number and a Meta account to the business so templates and messages send from it.",
      "before": [
        "The connection requirements are met: a Meta account, a number you can attach, and admin access.",
        "You are on the WhatsApp API connection screen."
      ],
      "steps": [
        "Open WhatsApp API, then Connection.",
        "Start the number connection and follow the Meta window.",
        "Confirm the account and the number you want to attach.",
        "Return to Bizuply and check that the number shows as connected.",
        "Only then open Templates."
      ],
      "settings": [
        "One connected number is used for this business's sending.",
        "Disconnecting stops sending until you connect again."
      ],
      "example": "A manager opens Connection, confirms the business number in Meta, and sees it on the connection screen before creating a template.",
      "tip": "Use a number meant for the business, not a personal number that already runs WhatsApp on a phone.",
      "warning": "Closing the Meta window halfway leaves the connection unfinished. Start again from the same screen.",
      "faq": [
        {
          "q": "The number is not marked connected.",
          "a": "Refresh the connection screen. If the window closed early, start the connection again."
        },
        {
          "q": "Can I connect two numbers?",
          "a": "The screen connects the number for the current business. Change it from that same connection screen."
        }
      ],
      "related": [
        "requirements",
        "templates",
        "troubleshooting"
      ]
    },
    "es": {
      "title": "Conectar un número de WhatsApp",
      "summary": "En conexión unes el número de negocio a través de Meta.",
      "keywords": [
        "conexión",
        "número"
      ],
      "purpose": "Asocia el número al negocio.",
      "before": [
        "Cumples los requisitos y estás en Conexión."
      ],
      "steps": [
        "Abre Conexión y sigue la ventana de Meta.",
        "Confirma la cuenta y el número.",
        "Vuelve y comprueba que figura como conectado.",
        "Después abre Plantillas."
      ],
      "settings": [
        "Un número conectado envía por el negocio.",
        "Desconectar detiene el envío."
      ],
      "example": "Confirmas el número en Meta y luego creas una plantilla.",
      "tip": "Usa un número de negocio, no el personal del teléfono.",
      "warning": "Cerrar la ventana de Meta a medias deja la conexión a medias.",
      "faq": [
        {
          "q": "El número no figura conectado.",
          "a": "Actualiza. Si la ventana se cerró, empieza de nuevo."
        },
        {
          "q": "¿Puedo conectar dos números?",
          "a": "El cambio se hace desde la misma pantalla."
        }
      ],
      "related": [
        "requirements",
        "templates",
        "troubleshooting"
      ]
    },
    "pt-BR": {
      "title": "Conectar um número de WhatsApp",
      "summary": "Em conexão você liga o número de negócio pela Meta.",
      "keywords": [
        "conexão",
        "número"
      ],
      "purpose": "Associa o número ao negócio.",
      "before": [
        "Você cumpre os requisitos e está em Conexão."
      ],
      "steps": [
        "Abra Conexão e siga a janela da Meta.",
        "Confirme a conta e o número.",
        "Volte e confira que aparece conectado.",
        "Depois abra Modelos."
      ],
      "settings": [
        "Um número conectado envia pelo negócio.",
        "Desconectar interrompe o envio."
      ],
      "example": "Você confirma o número na Meta e depois cria um modelo.",
      "tip": "Use um número do negócio, não o pessoal do telefone.",
      "warning": "Fechar a janela da Meta no meio deixa a conexão incompleta.",
      "faq": [
        {
          "q": "O número não aparece conectado.",
          "a": "Atualize. Se a janela fechou, comece de novo."
        },
        {
          "q": "Posso conectar dois números?",
          "a": "A troca é feita na mesma tela."
        }
      ],
      "related": [
        "requirements",
        "templates",
        "troubleshooting"
      ]
    },
    "ar": {
      "title": "ربط رقم واتساب",
      "summary": "في شاشة الربط تربط رقم العمل عبر Meta.",
      "keywords": [
        "ربط",
        "رقم"
      ],
      "purpose": "يربط الرقم بالعمل.",
      "before": [
        "تتحقق الشروط وأنت في شاشة الربط."
      ],
      "steps": [
        "افتح الربط واتبع نافذة Meta.",
        "أكد الحساب والرقم.",
        "ارجع وتأكد أن الرقم يظهر مربوطًا.",
        "بعدها افتح القوالب."
      ],
      "settings": [
        "رقم واحد مربوط يرسل لهذا العمل.",
        "فصل الربط يوقف الإرسال."
      ],
      "example": "تؤكد الرقم في Meta ثم تنشئ قالبًا.",
      "tip": "استخدم رقم العمل لا الرقم الشخصي المفتوح على الهاتف.",
      "warning": "إغلاق نافذة Meta في الوسط يترك الربط ناقصًا.",
      "faq": [
        {
          "q": "الرقم غير معلّم كمربوط.",
          "a": "حدّث. إذا أُغلقت النافذة ابدأ من جديد."
        },
        {
          "q": "هل أربط رقمين؟",
          "a": "التبديل يتم من شاشة الربط نفسها."
        }
      ],
      "related": [
        "requirements",
        "templates",
        "troubleshooting"
      ]
    }
  },
  "whatsapp/requirements": {
    "he": {
      "title": "דרישות מקדימות לחיבור",
      "summary": "צריך חשבון Meta עם הרשאת ניהול, מספר שאפשר לשייך, ומסלול שכולל WhatsApp API.",
      "keywords": [
        "דרישות",
        "הרשאה"
      ],
      "purpose": "הדרישות מונעות חיבור שנעצר באמצע כי אין הרשאה או כי המספר תפוס באפליקציה האישית.",
      "before": [
        "אתם מנהלים של חשבון Meta.",
        "המספר לא בשימוש פעיל ב־WhatsApp האישי, או שאתם מוכנים להעביר אותו לפי הוראות Meta."
      ],
      "steps": [
        "ודאו ש־WhatsApp API מופיע בסרגל. אם לא, המסלול לא כולל אותו.",
        "היכנסו לחשבון Meta שיש לו הרשאת ניהול על העסק.",
        "הכינו מספר ייעודי לעסק.",
        "פתחו את מסך החיבור רק אחרי שני אלה.",
        "אם Meta מבקשת אימות, השלימו אותו בחלון של Meta."
      ],
      "settings": [
        "אין במסך הזה בחירה של אפליקציית טלפון אישית.",
        "ההרשאה הנדרשת היא הרשאת מנהל ב־Meta, לא רק משתמש ב־Bizuply."
      ],
      "example": "לפני החיבור בודקים שהמשתמש מנהל ב־Meta ושהמספר פנוי. אחר כך חלון Meta מסתיים והמספר מופיע כמחובר.",
      "tip": "שמרו את מנהל ה־Meta זמין בזמן החיבור. בלי האישור שלו החלון נעצר.",
      "warning": "אל תנסו לחבר מספר שכבר מחובר לעסק אחר בלי לנתק אותו קודם אצל Meta.",
      "faq": [
        {
          "q": "אני משתמש ב־Bizuply אבל לא מנהל ב־Meta.",
          "a": "בקשו ממנהל חשבון Meta להשלים את החלון, או לתת לכם הרשאת ניהול."
        },
        {
          "q": "האם צריך כרטיס אשראי עכשיו?",
          "a": "Meta וחיוב WhatsApp עשויים לבקש אמצעי תשלום לפני שליחה. אם המסך מבקש, השלימו אותו שם."
        }
      ],
      "related": [
        "connect",
        "approval",
        "limits"
      ]
    },
    "en": {
      "title": "Requirements before you connect",
      "summary": "You need a Meta account with admin access, a number you can attach, and a plan that includes WhatsApp API.",
      "keywords": [
        "requirements",
        "admin"
      ],
      "purpose": "The requirements prevent a connection that stops halfway because of missing access or a number already used on the personal app.",
      "before": [
        "You are an admin of the Meta account.",
        "The number is not in active personal WhatsApp use, or you are ready to move it the way Meta asks."
      ],
      "steps": [
        "Confirm WhatsApp API is in the sidebar. If it is not, the plan does not include it.",
        "Sign in to the Meta account that can manage the business.",
        "Prepare a number for the business.",
        "Open the connection screen only after those two are ready.",
        "If Meta asks for verification, finish it in Meta's window."
      ],
      "settings": [
        "This screen does not use the personal phone app.",
        "The access you need is a Meta admin, not only a Bizuply user."
      ],
      "example": "Before connecting, you check that the user is a Meta admin and the number is free. The Meta window then finishes and the number shows as connected.",
      "tip": "Keep the Meta admin available during the connection. Without that approval the window stops.",
      "warning": "Do not connect a number that is already attached to another business until it is released in Meta.",
      "faq": [
        {
          "q": "I am a Bizuply user but not a Meta admin.",
          "a": "Ask a Meta admin to finish the window, or to grant you admin access."
        },
        {
          "q": "Do I need a card now?",
          "a": "Meta and WhatsApp billing may ask for a payment method before sending. If the screen asks, finish it there."
        }
      ],
      "related": [
        "connect",
        "approval",
        "limits"
      ]
    },
    "es": {
      "title": "Requisitos antes de conectar",
      "summary": "Hace falta una cuenta de Meta con administración, un número y el plan.",
      "keywords": [
        "requisitos"
      ],
      "purpose": "Evitan una conexión que se corta por permisos o por un número ocupado.",
      "before": [
        "Eres administrador de la cuenta de Meta.",
        "El número se puede asociar."
      ],
      "steps": [
        "Comprueba que el módulo está en la barra.",
        "Entra como administrador de Meta.",
        "Prepara un número de negocio.",
        "Abre Conexión después.",
        "Completa la verificación si Meta la pide."
      ],
      "settings": [
        "No usa la app personal del teléfono.",
        "Hace falta un administrador de Meta."
      ],
      "example": "Compruebas el permiso y el número, y luego se completa la ventana.",
      "tip": "Ten al administrador disponible durante la conexión.",
      "warning": "No conectes un número que ya está en otro negocio.",
      "faq": [
        {
          "q": "Soy usuario de Bizuply pero no administrador de Meta.",
          "a": "Pide a un administrador de Meta que termine la ventana."
        },
        {
          "q": "¿Hace falta una tarjeta ahora?",
          "a": "Si la pantalla lo pide, complétalo allí."
        }
      ],
      "related": [
        "connect",
        "approval",
        "limits"
      ]
    },
    "pt-BR": {
      "title": "Requisitos antes de conectar",
      "summary": "É preciso uma conta Meta com administração, um número e o plano.",
      "keywords": [
        "requisitos"
      ],
      "purpose": "Evitam uma conexão interrompida por permissão ou número ocupado.",
      "before": [
        "Você é administrador da conta Meta.",
        "O número pode ser associado."
      ],
      "steps": [
        "Confira se o módulo está na barra.",
        "Entre como administrador da Meta.",
        "Prepare um número do negócio.",
        "Abra Conexão depois.",
        "Conclua a verificação se a Meta pedir."
      ],
      "settings": [
        "Não usa o aplicativo pessoal.",
        "É preciso um administrador da Meta."
      ],
      "example": "Você confere a permissão e o número e a janela termina.",
      "tip": "Mantenha o administrador disponível durante a conexão.",
      "warning": "Não conecte um número que já está em outro negócio.",
      "faq": [
        {
          "q": "Sou usuário do Bizuply mas não administrador da Meta.",
          "a": "Peça a um administrador da Meta para concluir a janela."
        },
        {
          "q": "Preciso de um cartão agora?",
          "a": "Se a tela pedir, conclua ali."
        }
      ],
      "related": [
        "connect",
        "approval",
        "limits"
      ]
    },
    "ar": {
      "title": "المتطلبات قبل الربط",
      "summary": "يلزم حساب Meta بصلاحية إدارة ورقم وخطة تشمل واتساب.",
      "keywords": [
        "متطلبات"
      ],
      "purpose": "تمنع ربطًا يتوقف لنقص صلاحية أو رقم مشغول.",
      "before": [
        "أنت مسؤول حساب Meta.",
        "يمكن ربط الرقم."
      ],
      "steps": [
        "تأكد أن الوحدة في الشريط.",
        "ادخل كمسؤول Meta.",
        "جهّز رقم العمل.",
        "افتح الربط بعد ذلك.",
        "أكمل التحقق إذا طلبته Meta."
      ],
      "settings": [
        "لا يستخدم تطبيق الهاتف الشخصي.",
        "يلزم مسؤول Meta."
      ],
      "example": "تتحقق من الصلاحية والرقم ثم تكتمل النافذة.",
      "tip": "أبقِ مسؤول Meta متاحًا أثناء الربط.",
      "warning": "لا تربط رقمًا مرتبطًا بعمل آخر قبل فكه في Meta.",
      "faq": [
        {
          "q": "أنا مستخدم في Bizuply ولست مسؤول Meta.",
          "a": "اطلب من مسؤول Meta إكمال النافذة."
        },
        {
          "q": "هل أحتاج بطاقة الآن؟",
          "a": "إذا طلبت الشاشة ذلك فأكمله هناك."
        }
      ],
      "related": [
        "connect",
        "approval",
        "limits"
      ]
    }
  },
  "whatsapp/templates": {
    "he": {
      "title": "יצירת תבניות הודעה",
      "summary": "תבנית היא נוסח קבוע שנשלח לאישור. משתנים, כמו שם, מתמלאים בשליחה.",
      "keywords": [
        "תבנית",
        "משתנה"
      ],
      "purpose": "מחוץ לחלון של 24 שעות Meta מאפשרת לשלוח תבנית מאושרת, לא טקסט חופשי.",
      "before": [
        "המספר מחובר.",
        "אתם במסך התבניות."
      ],
      "steps": [
        "פתחו תבניות.",
        "צרו תבנית חדשה עם שם פנימי ברור.",
        "כתבו את הנוסח. סמנו משתנה רק במקום שמשתנה בין נמענים, כמו שם.",
        "שמרו ושלחו לאישור.",
        "המתינו לסטטוס מאושר לפני שימוש באוטומציה או בשליחה יזומה."
      ],
      "settings": [
        "שם התבנית הוא לזיהוי אצלכם ובהגשת Meta.",
        "משתנה בלי ערך בשליחה משאיר חור בהודעה.",
        "אפשר להכין כמה תבניות למטרות שונות."
      ],
      "example": "תבנית בשם תודה על הפנייה: שלום {{שם}}, קיבלנו את הפנייה ונחזור אליך. שולחים לאישור לפני הקמפיין.",
      "tip": "כתבו משפט אחד ברור. תבנית ארוכה עם מעט הקשר נדחית לעיתים קרובות יותר.",
      "warning": "אל תשלחו את התבנית ללקוחות לפני סטטוס מאושר.",
      "faq": [
        {
          "q": "אפשר אמוג'י?",
          "a": "רק אם נוסח כזה מתקבל באישור. אם נדחה, פשטו את הטקסט והגישו שוב."
        },
        {
          "q": "איפה בוחרים את התבנית בשליחה?",
          "a": "במסך השליחה או בפעולת האוטומציה, ברשימת התבניות המאושרות."
        }
      ],
      "related": [
        "approval",
        "messages",
        "window"
      ]
    },
    "en": {
      "title": "Create a message template",
      "summary": "A template is fixed wording sent for approval. Variables, such as a name, are filled when you send.",
      "keywords": [
        "template",
        "variable"
      ],
      "purpose": "Outside the 24-hour window Meta allows an approved template, not free text.",
      "before": [
        "The number is connected.",
        "You are on Templates."
      ],
      "steps": [
        "Open Templates.",
        "Create a template with a clear internal name.",
        "Write the wording. Mark a variable only where it changes per person, such as the name.",
        "Save and submit it for approval.",
        "Wait for the approved status before you use it in an automation or an outbound send."
      ],
      "settings": [
        "The template name identifies it for you and for the Meta submission.",
        "A variable with no value at send time leaves a gap in the message.",
        "You can prepare several templates for different purposes."
      ],
      "example": "A template named thanks for the inquiry: Hello {{name}}, we received your note and will reply. Submit it before the campaign.",
      "tip": "Write one clear sentence. A long template with little context is rejected more often.",
      "warning": "Do not send the template to customers before the status is approved.",
      "faq": [
        {
          "q": "Can I use emoji?",
          "a": "Only if that wording is accepted. If it is rejected, simplify the text and submit again."
        },
        {
          "q": "Where do I pick the template when sending?",
          "a": "On the send screen or in the automation action, in the list of approved templates."
        }
      ],
      "related": [
        "approval",
        "messages",
        "window"
      ]
    },
    "es": {
      "title": "Crear una plantilla de mensaje",
      "summary": "Una plantilla es un texto fijo que se envía a aprobación. Las variables se rellenan al enviar.",
      "keywords": [
        "plantilla"
      ],
      "purpose": "Fuera de 24 horas Meta permite una plantilla aprobada, no texto libre.",
      "before": [
        "El número está conectado.",
        "Estás en Plantillas."
      ],
      "steps": [
        "Abre Plantillas y crea una con un nombre claro.",
        "Escribe el texto y marca una variable solo donde cambia, como el nombre.",
        "Envíala a aprobación.",
        "Espera el estado aprobado."
      ],
      "settings": [
        "El nombre identifica la plantilla.",
        "Una variable vacía deja un hueco."
      ],
      "example": "Una plantilla de agradecimiento con el nombre como variable.",
      "tip": "Escribe una frase clara. Un texto largo se rechaza más.",
      "warning": "No la envíes antes de que esté aprobada.",
      "faq": [
        {
          "q": "¿Puedo usar emojis?",
          "a": "Si se rechaza, simplifica y envía de nuevo."
        },
        {
          "q": "¿Dónde elijo la plantilla al enviar?",
          "a": "En el envío o en la acción de la automatización."
        }
      ],
      "related": [
        "approval",
        "messages",
        "window"
      ]
    },
    "pt-BR": {
      "title": "Criar um modelo de mensagem",
      "summary": "Um modelo é um texto fixo enviado para aprovação. As variáveis são preenchidas no envio.",
      "keywords": [
        "modelo"
      ],
      "purpose": "Fora de 24 horas a Meta permite um modelo aprovado, não texto livre.",
      "before": [
        "O número está conectado.",
        "Você está em Modelos."
      ],
      "steps": [
        "Abra Modelos e crie um com nome claro.",
        "Escreva o texto e marque uma variável só onde muda, como o nome.",
        "Envie para aprovação.",
        "Espere o status aprovado."
      ],
      "settings": [
        "O nome identifica o modelo.",
        "Uma variável vazia deixa um buraco."
      ],
      "example": "Um modelo de agradecimento com o nome como variável.",
      "tip": "Escreva uma frase clara. Um texto longo é recusado mais vezes.",
      "warning": "Não envie antes de estar aprovado.",
      "faq": [
        {
          "q": "Posso usar emoji?",
          "a": "Se for recusado, simplifique e envie de novo."
        },
        {
          "q": "Onde escolho o modelo no envio?",
          "a": "No envio ou na ação da automação."
        }
      ],
      "related": [
        "approval",
        "messages",
        "window"
      ]
    },
    "ar": {
      "title": "إنشاء قالب رسالة",
      "summary": "القالب نص ثابت يُرسل للاعتماد. المتغيرات مثل الاسم تُملأ عند الإرسال.",
      "keywords": [
        "قالب"
      ],
      "purpose": "خارج 24 ساعة تسمح Meta بقالب معتمد لا بنص حر.",
      "before": [
        "الرقم مربوط.",
        "أنت في القوالب."
      ],
      "steps": [
        "افتح القوالب وأنشئ قالبًا باسم واضح.",
        "اكتب النص وضع متغيرًا فقط حيث يتغير مثل الاسم.",
        "أرسله للاعتماد.",
        "انتظر الحالة معتمد."
      ],
      "settings": [
        "الاسم يعرّف القالب.",
        "متغير بلا قيمة يترك فراغًا."
      ],
      "example": "قالب شكر يتضمن الاسم كمتغير.",
      "tip": "اكتب جملة واضحة. النص الطويل يُرفض أكثر.",
      "warning": "لا ترسله للعملاء قبل حالة معتمد.",
      "faq": [
        {
          "q": "هل أستخدم رموزًا؟",
          "a": "إذا رُفض فبسّط النص وأعد الإرسال."
        },
        {
          "q": "أين أختار القالب عند الإرسال؟",
          "a": "في شاشة الإرسال أو في إجراء الأتمتة."
        }
      ],
      "related": [
        "approval",
        "messages",
        "window"
      ]
    }
  },
  "whatsapp/approval": {
    "he": {
      "title": "אישור תבנית מול Meta",
      "summary": "אחרי השליחה לאישור Meta מחזירה מאושר, ממתין או נדחה. רק מאושר נשלח מחוץ לחלון.",
      "keywords": [
        "אישור",
        "נדחה"
      ],
      "purpose": "האישור הוא תנאי של Meta לשליחה יזומה. Bizuply מציג את הסטטוס שחזר.",
      "before": [
        "התבנית נשמרה ונשלחה לאישור."
      ],
      "steps": [
        "פתחו תבניות ובדקו את עמודת הסטטוס.",
        "ממתין: אין מה לערוך עדיין. רעננו מאוחר יותר.",
        "מאושר: אפשר לבחור את התבנית בשליחה ובאוטומציה.",
        "נדחה: קראו את הסיבה אם מוצגת, תקנו את הנוסח והגישו מחדש.",
        "אל תצרו תבנית כפולה בזמן שאחת ממתינה על אותו נוסח."
      ],
      "settings": [
        "הסטטוס מגיע מ־Meta, לא מעריכה מקומית.",
        "עריכה אחרי דחייה דורשת שליחה מחדש."
      ],
      "example": "תבנית עם הבטחת מחיר נדחית. משנים למשפט על קבלת הפנייה בלבד, שולחים שוב, ומקבלים מאושר.",
      "tip": "הגישו תבנית אחת תקינה לפני שמכינים סדרה שלמה.",
      "warning": "סטטוס ממתין אינו מאושר. שליחה יזומה תיכשל עד שהסטטוס מתחלף.",
      "faq": [
        {
          "q": "כמה זמן נמשך האישור?",
          "a": "הזמן נקבע אצל Meta. רעננו את רשימת התבניות. אין כפתור שקיצור את ההמתנה."
        },
        {
          "q": "נדחה בלי סיבה על המסך.",
          "a": "פשטו את הנוסח, הסירו הבטחות ומבצעים, והגישו מחדש."
        }
      ],
      "related": [
        "templates",
        "messages",
        "troubleshooting"
      ]
    },
    "en": {
      "title": "Template approval by Meta",
      "summary": "After you submit, Meta returns approved, pending, or rejected. Only approved sends outside the window.",
      "keywords": [
        "approval",
        "rejected"
      ],
      "purpose": "Approval is Meta's condition for an outbound send. Bizuply shows the status that came back.",
      "before": [
        "The template was saved and submitted."
      ],
      "steps": [
        "Open Templates and read the status.",
        "Pending: do not edit yet. Refresh later.",
        "Approved: you can choose the template when sending and in an automation.",
        "Rejected: read the reason if it is shown, fix the wording, and submit again.",
        "Do not create a duplicate while one with the same wording is still pending."
      ],
      "settings": [
        "The status comes from Meta, not from a local guess.",
        "An edit after rejection needs a new submission."
      ],
      "example": "A template that promises a price is rejected. You change it to a sentence about receiving the inquiry, submit again, and it is approved.",
      "tip": "Submit one clean template before you prepare a whole set.",
      "warning": "Pending is not approved. An outbound send fails until the status changes.",
      "faq": [
        {
          "q": "How long does approval take?",
          "a": "Meta sets the time. Refresh the template list. There is no button that shortens the wait."
        },
        {
          "q": "Rejected with no reason on the screen.",
          "a": "Simplify the wording, remove promises and promotions, and submit again."
        }
      ],
      "related": [
        "templates",
        "messages",
        "troubleshooting"
      ]
    },
    "es": {
      "title": "Aprobación de la plantilla en Meta",
      "summary": "Meta responde aprobada, pendiente o rechazada. Solo la aprobada se envía fuera de la ventana.",
      "keywords": [
        "aprobación"
      ],
      "purpose": "La aprobación es condición de Meta. Bizuply muestra el estado.",
      "before": [
        "La plantilla se envió."
      ],
      "steps": [
        "Mira el estado.",
        "Pendiente: espera y actualiza.",
        "Aprobada: ya se puede elegir.",
        "Rechazada: corrige y envía de nuevo.",
        "No dupliques mientras una igual está pendiente."
      ],
      "settings": [
        "El estado llega de Meta.",
        "Tras un rechazo hay que reenviar."
      ],
      "example": "Quitas la promesa de precio y la plantilla pasa a aprobada.",
      "tip": "Envía una plantilla correcta antes de preparar una serie.",
      "warning": "Pendiente no es aprobada. El envío falla.",
      "faq": [
        {
          "q": "¿Cuánto tarda la aprobación?",
          "a": "Meta marca el tiempo. Actualiza la lista."
        },
        {
          "q": "Rechazada sin motivo en pantalla.",
          "a": "Simplifica y quita promesas."
        }
      ],
      "related": [
        "templates",
        "messages",
        "troubleshooting"
      ]
    },
    "pt-BR": {
      "title": "Aprovação do modelo na Meta",
      "summary": "A Meta responde aprovado, pendente ou recusado. Só o aprovado sai fora da janela.",
      "keywords": [
        "aprovação"
      ],
      "purpose": "A aprovação é condição da Meta. O Bizuply mostra o status.",
      "before": [
        "O modelo foi enviado."
      ],
      "steps": [
        "Veja o status.",
        "Pendente: espere e atualize.",
        "Aprovado: já pode escolher.",
        "Recusado: corrija e envie de novo.",
        "Não duplique enquanto um igual estiver pendente."
      ],
      "settings": [
        "O status vem da Meta.",
        "Após recusa é preciso reenviar."
      ],
      "example": "Você tira a promessa de preço e o modelo fica aprovado.",
      "tip": "Envie um modelo correto antes de preparar uma série.",
      "warning": "Pendente não é aprovado. O envio falha.",
      "faq": [
        {
          "q": "Quanto tempo leva a aprovação?",
          "a": "A Meta define o tempo. Atualize a lista."
        },
        {
          "q": "Recusado sem motivo na tela.",
          "a": "Simplifique e tire promessas."
        }
      ],
      "related": [
        "templates",
        "messages",
        "troubleshooting"
      ]
    },
    "ar": {
      "title": "اعتماد القالب لدى Meta",
      "summary": "تعيد Meta معتمدًا أو قيد الانتظار أو مرفوضًا. المعتمد فقط يُرسل خارج النافذة.",
      "keywords": [
        "اعتماد"
      ],
      "purpose": "الاعتماد شرط Meta. يعرض Bizuply الحالة العائدة.",
      "before": [
        "أُرسل القالب للاعتماد."
      ],
      "steps": [
        "انظر الحالة.",
        "قيد الانتظار: انتظر وحدّث.",
        "معتمد: يمكن اختياره.",
        "مرفوض: صحّح وأعد الإرسال.",
        "لا تنسخ قالبًا ما دام مثله قيد الانتظار."
      ],
      "settings": [
        "الحالة تأتي من Meta.",
        "بعد الرفض يلزم إرسال جديد."
      ],
      "example": "تحذف وعد السعر فيصبح القالب معتمدًا.",
      "tip": "أرسل قالبًا واحدًا سليمًا قبل تجهيز سلسلة.",
      "warning": "قيد الانتظار ليس معتمدًا. الإرسال يفشل.",
      "faq": [
        {
          "q": "كم يستغرق الاعتماد؟",
          "a": "Meta تحدد الوقت. حدّث القائمة."
        },
        {
          "q": "مرفوض بلا سبب على الشاشة.",
          "a": "بسّط النص وأزل الوعود وأعد الإرسال."
        }
      ],
      "related": [
        "templates",
        "messages",
        "troubleshooting"
      ]
    }
  },
  "whatsapp/messages": {
    "he": {
      "title": "שליחה וקבלה של הודעות",
      "summary": "שליחה יזומה משתמשת בתבנית מאושרת. תשובה חופשית אפשרית רק בתוך חלון 24 השעות אחרי שהלקוח כתב.",
      "keywords": [
        "שליחה",
        "תשובה"
      ],
      "purpose": "כך מגיבים לפנייה שנכנסה, או פותחים שיחה בתבנית כשהחלון סגור.",
      "before": [
        "המספר מחובר.",
        "לשליחה יזומה יש תבנית מאושרת."
      ],
      "steps": [
        "לקבלת הודעה פתחו את תיבת דואר נכנס.",
        "בחרו שיחה. הטקסט שנכנס מופיע בצד השיחה.",
        "בתוך החלון כתבו תשובה בשדה כתבו תשובה ולחצו תשובה.",
        "לשליחה כשהחלון סגור עברו למסך ההודעות ובחרו תבנית מאושרת.",
        "אחרי השליחה בדקו את הסטטוס: נשלחה או מצב מאוחר יותר."
      ],
      "settings": [
        "כפתור תשובה שולח את מה שנכתב בשדה.",
        "ניקוי שיחה מנקה את התצוגה של השיחה הזו, לא את החיבור.",
        "שליחת תבנית דורשת את התבנית המאושרת ואת הנמען."
      ],
      "example": "לקוח כותב בתיבה. בתוך החלון עונים בשדה התשובה. למחרת, אחרי שהחלון נסגר, שולחים תבנית מאושרת ממסך ההודעות.",
      "tip": "ענו קודם לשיחות הפתוחות בתיבה. תבנית מתאימה למי שלא כתב לאחרונה.",
      "warning": "השדה כתבו תשובה לא שולח אחרי 24 שעות. המסך מציין שתשובות חופשיות אפשריות רק בחלון.",
      "faq": [
        {
          "q": "ההודעה לא יצאה.",
          "a": "בדקו מספר מחובר, תבנית מאושרת אם החלון סגור, ואת הסטטוס בשורה."
        },
        {
          "q": "אפשר לצרף קובץ?",
          "a": "רק אם השדה הזה מופיע במסך השליחה או בתיבה. אם אין כפתור צירוף, השליחה היא טקסט או תבנית."
        }
      ],
      "related": [
        "inbox",
        "statuses",
        "window"
      ]
    },
    "en": {
      "title": "Send and receive messages",
      "summary": "An outbound send uses an approved template. Free reply is available only inside the 24-hour window after the customer wrote.",
      "keywords": [
        "send",
        "reply"
      ],
      "purpose": "You reply to an incoming note, or open a conversation with a template when the window is closed.",
      "before": [
        "The number is connected.",
        "An outbound send has an approved template."
      ],
      "steps": [
        "To receive, open the inbox.",
        "Select a conversation. The incoming text appears in the thread.",
        "Inside the window, type in the reply field and press Reply.",
        "To send when the window is closed, open Messages and choose an approved template.",
        "After sending, check the status, starting with sent."
      ],
      "settings": [
        "Reply sends what you typed in the field.",
        "Clear conversation clears that thread's view. It does not disconnect the number.",
        "A template send needs the approved template and the recipient."
      ],
      "example": "A customer writes in the inbox. Inside the window you answer in the reply field. The next day, after the window closes, you send an approved template from Messages.",
      "tip": "Answer open inbox threads first. A template fits someone who has not written recently.",
      "warning": "The reply field does not send after 24 hours. The screen says free replies are possible only inside the window.",
      "faq": [
        {
          "q": "The message did not go out.",
          "a": "Check the connected number, an approved template if the window is closed, and the status on the row."
        },
        {
          "q": "Can I attach a file?",
          "a": "Only when that control is on the send screen or in the inbox. If there is no attach button, you send text or a template."
        }
      ],
      "related": [
        "inbox",
        "statuses",
        "window"
      ]
    },
    "es": {
      "title": "Enviar y recibir mensajes",
      "summary": "El envío de salida usa una plantilla. La respuesta libre solo cabe en 24 horas.",
      "keywords": [
        "enviar",
        "respuesta"
      ],
      "purpose": "Respondes a un mensaje o abres con una plantilla.",
      "before": [
        "El número está conectado y hay una plantilla aprobada."
      ],
      "steps": [
        "Abre la bandeja y elige la conversación.",
        "Dentro de la ventana escribe y pulsa Responder.",
        "Si la ventana está cerrada, elige una plantilla en Mensajes.",
        "Revisa el estado de envío."
      ],
      "settings": [
        "Responder envía el texto del campo.",
        "Limpiar conversación no desconecta el número."
      ],
      "example": "Respondes en la ventana y al día siguiente envías una plantilla.",
      "tip": "Responde primero las conversaciones abiertas.",
      "warning": "El campo de respuesta no envía pasadas 24 horas.",
      "faq": [
        {
          "q": "El mensaje no salió.",
          "a": "Revisa número, plantilla y estado."
        },
        {
          "q": "¿Puedo adjuntar un archivo?",
          "a": "Solo si el control está en la pantalla."
        }
      ],
      "related": [
        "inbox",
        "statuses",
        "window"
      ]
    },
    "pt-BR": {
      "title": "Enviar e receber mensagens",
      "summary": "O envio de saída usa um modelo. A resposta livre só cabe em 24 horas.",
      "keywords": [
        "enviar",
        "resposta"
      ],
      "purpose": "Você responde ou abre com um modelo.",
      "before": [
        "O número está conectado e há um modelo aprovado."
      ],
      "steps": [
        "Abra a caixa e escolha a conversa.",
        "Dentro da janela escreva e pressione Responder.",
        "Se a janela estiver fechada, escolha um modelo em Mensagens.",
        "Confira o status do envio."
      ],
      "settings": [
        "Responder envia o texto do campo.",
        "Limpar conversa não desconecta o número."
      ],
      "example": "Você responde na janela e no dia seguinte envia um modelo.",
      "tip": "Responda primeiro as conversas abertas.",
      "warning": "O campo de resposta não envia após 24 horas.",
      "faq": [
        {
          "q": "A mensagem não saiu.",
          "a": "Confira número, modelo e status."
        },
        {
          "q": "Posso anexar um arquivo?",
          "a": "Só se o controle estiver na tela."
        }
      ],
      "related": [
        "inbox",
        "statuses",
        "window"
      ]
    },
    "ar": {
      "title": "إرسال الرسائل واستلامها",
      "summary": "الإرسال المبادر يستخدم قالبًا. الرد الحر متاح فقط خلال 24 ساعة بعد كتابة العميل.",
      "keywords": [
        "إرسال",
        "رد"
      ],
      "purpose": "ترد على رسالة أو تفتح بقالب.",
      "before": [
        "الرقم مربوط ويوجد قالب معتمد."
      ],
      "steps": [
        "افتح الصندوق واختر المحادثة.",
        "داخل النافذة اكتب واضغط رد.",
        "إذا كانت النافذة مغلقة اختر قالبًا في الرسائل.",
        "راجع حالة الإرسال."
      ],
      "settings": [
        "زر الرد يرسل ما كُتب.",
        "تنظيف المحادثة لا يفصل الرقم."
      ],
      "example": "ترد داخل النافذة وفي اليوم التالي ترسل قالبًا.",
      "tip": "أجب أولًا المحادثات المفتوحة.",
      "warning": "حقل الرد لا يرسل بعد 24 ساعة.",
      "faq": [
        {
          "q": "الرسالة لم تخرج.",
          "a": "تحقق من الرقم والقالب والحالة."
        },
        {
          "q": "هل أرفق ملفًا؟",
          "a": "فقط إذا ظهر الزر في الشاشة."
        }
      ],
      "related": [
        "inbox",
        "statuses",
        "window"
      ]
    }
  },
  "whatsapp/inbox": {
    "he": {
      "title": "ניהול תיבת ההודעות",
      "summary": "תיבת דואר נכנס מציגה שיחות. בוחרים שיחה, קוראים את ההודעה ועונים כל עוד החלון פתוח.",
      "keywords": [
        "תיבת דואר נכנס",
        "תשובה"
      ],
      "purpose": "התיבה היא המקום לענות למי שכבר כתב, ולראות את שעת ההודעה ואת הסטטוס נשלחה.",
      "before": [
        "המספר מחובר.",
        "יש לפחות שיחה אחת, או שאתם ממתינים לפנייה."
      ],
      "steps": [
        "פתחו תיבת דואר נכנס.",
        "בחרו שורה מהרשימה. נפתחת השיחה עם הטקסט והשעה.",
        "אם החלון פתוח, כתבו בשדה כתבו תשובה ולחצו תשובה.",
        "ניקוי שיחה מנקה את תצוגת השיחה שנבחרה.",
        "אם אי אפשר לענות, עברו לשליחת תבנית ממסך ההודעות."
      ],
      "settings": [
        "הרשימה מציגה מספר ושעת הודעה.",
        "השיחה מציגה את כיוון ההודעה ואת הסטטוס.",
        "התיבה אינה מחליפה את כרטיס הליד ב־CRM."
      ],
      "example": "נפתחת שיחה עם הודעה על תיאום. עונים בשעה שמוצגת, והסטטוס מתעדכן לנשלחה.",
      "tip": "אם השיחה שייכת לליד, עדכנו גם את הסטטוס ב־CRM אחרי המענה.",
      "warning": "ניקוי שיחה אינו מוחק את החיבור ואין להשתמש בו במקום תשובה ללקוח שממתין.",
      "faq": [
        {
          "q": "התיבה ריקה.",
          "a": "עדיין לא נכנסה שיחה למספר המחובר, או שהמספר אינו מחובר."
        },
        {
          "q": "אני רואה מספר לא מוכר.",
          "a": "זו שיחה שנכנסה למספר העסק. פתחו אותה לפני שאתם עונים, ואל תשיבו אם אינכם מזהים את הפנייה."
        }
      ],
      "related": [
        "messages",
        "window",
        "statuses"
      ]
    },
    "en": {
      "title": "Manage the inbox",
      "summary": "The inbox lists conversations. You open one, read it, and reply while the window is open.",
      "keywords": [
        "inbox",
        "reply"
      ],
      "purpose": "The inbox is where you answer someone who already wrote, and where you see the time and the sent status.",
      "before": [
        "The number is connected.",
        "There is at least one conversation, or you are waiting for one."
      ],
      "steps": [
        "Open the inbox.",
        "Select a row. The thread opens with the text and the time.",
        "If the window is open, type in the reply field and press Reply.",
        "Clear conversation clears the selected thread's view.",
        "If you cannot reply, send a template from Messages."
      ],
      "settings": [
        "The list shows a number and a time.",
        "The thread shows direction and status.",
        "The inbox does not replace the CRM lead card."
      ],
      "example": "A thread opens with a scheduling note. You reply at the time shown, and the status updates to sent.",
      "tip": "If the thread belongs to a lead, update the CRM status after you reply.",
      "warning": "Clear conversation does not disconnect the number. Do not use it instead of answering someone who is waiting.",
      "faq": [
        {
          "q": "The inbox is empty.",
          "a": "No conversation has arrived on the connected number, or the number is not connected."
        },
        {
          "q": "I see an unknown number.",
          "a": "That thread arrived on the business number. Open it before you reply, and do not answer if you do not recognize the inquiry."
        }
      ],
      "related": [
        "messages",
        "window",
        "statuses"
      ]
    },
    "es": {
      "title": "Gestionar la bandeja",
      "summary": "La bandeja lista conversaciones. Abres una y respondes mientras la ventana está abierta.",
      "keywords": [
        "bandeja"
      ],
      "purpose": "Ahí respondes a quien ya escribió y ves la hora y el estado.",
      "before": [
        "El número está conectado."
      ],
      "steps": [
        "Abre la bandeja y elige una fila.",
        "Escribe en el campo y pulsa Responder.",
        "Limpiar conversación limpia esa vista.",
        "Si no puedes responder, envía una plantilla."
      ],
      "settings": [
        "La lista muestra número y hora.",
        "La bandeja no sustituye la ficha del CRM."
      ],
      "example": "Respondes y el estado pasa a enviado.",
      "tip": "Si la conversación es de un lead, actualiza el estado en el CRM.",
      "warning": "Limpiar no desconecta y no sustituye una respuesta.",
      "faq": [
        {
          "q": "La bandeja está vacía.",
          "a": "Aún no llegó una conversación o el número no está conectado."
        },
        {
          "q": "Veo un número desconocido.",
          "a": "Ábrela antes de responder."
        }
      ],
      "related": [
        "messages",
        "window",
        "statuses"
      ]
    },
    "pt-BR": {
      "title": "Gerir a caixa de entrada",
      "summary": "A caixa lista conversas. Você abre uma e responde enquanto a janela está aberta.",
      "keywords": [
        "caixa"
      ],
      "purpose": "Ali você responde quem já escreveu e vê a hora e o status.",
      "before": [
        "O número está conectado."
      ],
      "steps": [
        "Abra a caixa e escolha uma linha.",
        "Escreva no campo e pressione Responder.",
        "Limpar conversa limpa essa vista.",
        "Se não puder responder, envie um modelo."
      ],
      "settings": [
        "A lista mostra número e hora.",
        "A caixa não substitui a ficha do CRM."
      ],
      "example": "Você responde e o status vira enviado.",
      "tip": "Se a conversa for de um lead, atualize o status no CRM.",
      "warning": "Limpar não desconecta e não substitui uma resposta.",
      "faq": [
        {
          "q": "A caixa está vazia.",
          "a": "Ainda não chegou uma conversa ou o número não está conectado."
        },
        {
          "q": "Vejo um número desconhecido.",
          "a": "Abra antes de responder."
        }
      ],
      "related": [
        "messages",
        "window",
        "statuses"
      ]
    },
    "ar": {
      "title": "إدارة صندوق الرسائل",
      "summary": "صندوق الوارد يعرض المحادثات. تفتح واحدة وترد ما دامت النافذة مفتوحة.",
      "keywords": [
        "صندوق"
      ],
      "purpose": "هناك ترد على من كتب وترى الوقت وحالة أُرسلت.",
      "before": [
        "الرقم مربوط."
      ],
      "steps": [
        "افتح الصندوق واختر صفًا.",
        "اكتب في الحقل واضغط رد.",
        "تنظيف المحادثة يمسح هذا العرض.",
        "إذا تعذّر الرد أرسل قالبًا."
      ],
      "settings": [
        "تعرض القائمة الرقم والوقت.",
        "الصندوق لا يستبدل بطاقة CRM."
      ],
      "example": "ترد وتصبح الحالة أُرسلت.",
      "tip": "إذا كانت المحادثة لمحتمل فحدّث حالته في CRM.",
      "warning": "التنظيف لا يفصل الرقم ولا يغني عن الرد.",
      "faq": [
        {
          "q": "الصندوق فارغ.",
          "a": "لم تصل محادثة بعد أو الرقم غير مربوط."
        },
        {
          "q": "أرى رقمًا غير معروف.",
          "a": "افتحها قبل الرد."
        }
      ],
      "related": [
        "messages",
        "window",
        "statuses"
      ]
    }
  },
  "whatsapp/statuses": {
    "he": {
      "title": "סטטוסים של הודעות",
      "summary": "הסטטוס על ההודעה מראה אם נשלחה. נשלחה פירושו שההודעה יצאה, לא בהכרח שהלקוח ענה.",
      "keywords": [
        "נשלחה",
        "סטטוס"
      ],
      "purpose": "הסטטוס מפריד בין הודעה שלא יצאה לבין הודעה שנשלחה וממתינה לתשובה.",
      "before": [
        "יש הודעה בשיחה או בהיסטוריה."
      ],
      "steps": [
        "פתחו את השיחה או את היסטוריית ההודעות.",
        "אתרו את השורה ואת הסטטוס שלה, למשל נשלחה.",
        "אם אין סטטוס של יציאה, ההודעה לא נשלחה. בדקו חלון, תבנית ומספר.",
        "אם הסטטוס נשלחה ואין תשובה, המתינו או שלחו תבנית רק כשהחלון מאפשר.",
        "אל תשלחו שוב את אותה הודעה רק כי אין תשובה מיידית."
      ],
      "settings": [
        "נשלחה מופיע על ההודעה שיצאה.",
        "היסטוריה שומרת את השליחות הקודמות.",
        "סטטוס השיחה אינו סטטוס הליד ב־CRM."
      ],
      "example": "הודעת תבנית מסומנת נשלחה. אין תשובה באותו יום. לא שולחים עותק שני. בודקים למחרת אם נפתח חלון חדש.",
      "tip": "השוו את השעה שעל ההודעה עם חלון 24 השעות לפני שאתם מסיקים שהשליחה נכשלה.",
      "warning": "שליחה כפולה לאותו אדם בזמן קצר פוגעת באיכות המספר.",
      "faq": [
        {
          "q": "נשלחה והלקוח אומר שלא קיבל.",
          "a": "בדקו שהמספר יעד נכון. אם הוא נכון, אל תשלחו רצף נוסף. פנו לתמיכה עם השעה והמספר."
        },
        {
          "q": "איפה ההיסטוריה?",
          "a": "במסך ההיסטוריה של WhatsApp API."
        }
      ],
      "related": [
        "messages",
        "troubleshooting",
        "limits"
      ]
    },
    "en": {
      "title": "Message statuses",
      "summary": "The status on a message shows whether it was sent. Sent means it left, not that the customer replied.",
      "keywords": [
        "sent",
        "status"
      ],
      "purpose": "Status separates a message that never left from a message that was sent and is waiting for a reply.",
      "before": [
        "There is a message in a thread or in history."
      ],
      "steps": [
        "Open the thread or the message history.",
        "Find the row and its status, for example sent.",
        "If there is no sent status, the message did not leave. Check the window, the template, and the number.",
        "If the status is sent and there is no reply, wait, or send a template only when the window allows it.",
        "Do not send the same message again only because there is no immediate reply."
      ],
      "settings": [
        "Sent appears on a message that left.",
        "History keeps earlier sends.",
        "A conversation status is not the CRM lead status."
      ],
      "example": "A template is marked sent. There is no reply that day. You do not send a second copy. The next day you see whether a new window opened.",
      "tip": "Compare the time on the message with the 24-hour window before you decide the send failed.",
      "warning": "Sending twice to the same person in a short time hurts the number's quality.",
      "faq": [
        {
          "q": "It says sent and the customer says they did not get it.",
          "a": "Check that the destination number is right. If it is, do not send another burst. Contact support with the time and the number."
        },
        {
          "q": "Where is history?",
          "a": "On the WhatsApp API history screen."
        }
      ],
      "related": [
        "messages",
        "troubleshooting",
        "limits"
      ]
    },
    "es": {
      "title": "Estados de los mensajes",
      "summary": "Enviado significa que salió, no que el cliente respondió.",
      "keywords": [
        "enviado"
      ],
      "purpose": "Separa un mensaje que no salió de uno que espera respuesta.",
      "before": [
        "Hay un mensaje en la conversación o en el historial."
      ],
      "steps": [
        "Abre la conversación o el historial.",
        "Si no hay estado de envío, no salió.",
        "Si dice enviado y no hay respuesta, espera.",
        "No reenvíes solo porque no hubo respuesta inmediata."
      ],
      "settings": [
        "Enviado aparece en el mensaje que salió.",
        "El historial guarda envíos anteriores."
      ],
      "example": "Ves enviado y no mandas una copia el mismo día.",
      "tip": "Compara la hora con la ventana de 24 horas.",
      "warning": "Enviar dos veces en poco tiempo daña la calidad del número.",
      "faq": [
        {
          "q": "Dice enviado y el cliente dice que no llegó.",
          "a": "Comprueba el número de destino."
        },
        {
          "q": "¿Dónde está el historial?",
          "a": "En el historial de WhatsApp API."
        }
      ],
      "related": [
        "messages",
        "troubleshooting",
        "limits"
      ]
    },
    "pt-BR": {
      "title": "Status das mensagens",
      "summary": "Enviado significa que saiu, não que o cliente respondeu.",
      "keywords": [
        "enviado"
      ],
      "purpose": "Separa uma mensagem que não saiu de uma que espera resposta.",
      "before": [
        "Há uma mensagem na conversa ou no histórico."
      ],
      "steps": [
        "Abra a conversa ou o histórico.",
        "Se não houver status de envio, não saiu.",
        "Se estiver enviado e não houver resposta, espere.",
        "Não reenvie só porque não houve resposta imediata."
      ],
      "settings": [
        "Enviado aparece na mensagem que saiu.",
        "O histórico guarda envios anteriores."
      ],
      "example": "Você vê enviado e não manda uma cópia no mesmo dia.",
      "tip": "Compare a hora com a janela de 24 horas.",
      "warning": "Enviar duas vezes em pouco tempo prejudica a qualidade do número.",
      "faq": [
        {
          "q": "Diz enviado e o cliente diz que não recebeu.",
          "a": "Confira o número de destino."
        },
        {
          "q": "Onde está o histórico?",
          "a": "No histórico do WhatsApp API."
        }
      ],
      "related": [
        "messages",
        "troubleshooting",
        "limits"
      ]
    },
    "ar": {
      "title": "حالات الرسائل",
      "summary": "أُرسلت تعني أنها خرجت لا أن العميل رد.",
      "keywords": [
        "أُرسلت"
      ],
      "purpose": "يفصل رسالة لم تخرج عن رسالة أُرسلت وتنتظر ردًا.",
      "before": [
        "توجد رسالة في المحادثة أو في السجل."
      ],
      "steps": [
        "افتح المحادثة أو السجل.",
        "إذا لم توجد حالة إرسال فلم تخرج.",
        "إذا كانت أُرسلت بلا رد فانتظر.",
        "لا تعد الإرسال فقط لغياب رد فوري."
      ],
      "settings": [
        "أُرسلت تظهر على الرسالة التي خرجت.",
        "السجل يحتفظ بالإرسالات السابقة."
      ],
      "example": "ترى أُرسلت ولا ترسل نسخة في اليوم نفسه.",
      "tip": "قارن وقت الرسالة بنافذة 24 ساعة.",
      "warning": "الإرسال مرتين في وقت قصير يضر بجودة الرقم.",
      "faq": [
        {
          "q": "الحالة أُرسلت والعميل يقول إنه لم يستلم.",
          "a": "تحقق من رقم الوجهة."
        },
        {
          "q": "أين السجل؟",
          "a": "في شاشة سجل WhatsApp API."
        }
      ],
      "related": [
        "messages",
        "troubleshooting",
        "limits"
      ]
    }
  },
  "whatsapp/window": {
    "he": {
      "title": "חלון השיחה של 24 שעות",
      "summary": "אחרי שהלקוח כותב נפתח חלון של 24 שעות לתשובה חופשית. אחר כך צריך תבנית מאושרת.",
      "keywords": [
        "24 שעות",
        "חלון"
      ],
      "purpose": "החלון קובע אם מותר לכתוב בשדה התשובה או שחייבים תבנית.",
      "before": [
        "יש שיחה עם הודעה מהלקוח, או שאתם רוצים לשלוח בלי שהלקוח כתב."
      ],
      "steps": [
        "פתחו את השיחה וקראו את השעה של הודעת הלקוח.",
        "אם עברו פחות מ־24 שעות, השדה כתבו תשובה פעיל.",
        "כתבו ולחצו תשובה.",
        "אם עברו יותר מ־24 שעות, השדה אינו הדרך לשלוח. עברו לתבנית מאושרת.",
        "הודעה חדשה מהלקוח פותחת חלון חדש."
      ],
      "settings": [
        "החלון נספר מהודעת הלקוח, לא מההודעה שלכם.",
        "המסך מזכיר שתשובות חופשיות אפשריות רק בחלון."
      ],
      "example": "לקוח כתב ב־10:00. עד 10:00 למחרת עונים חופשי. ב־11:00 למחרת שולחים רק תבנית מאושרת.",
      "tip": "אם אתם קרובים לסוף החלון, ענו עכשיו במקום לחכות לתבנית.",
      "warning": "שליחת טקסט חופשי אחרי שהחלון נסגר נכשלת. זו מדיניות Meta, לא תקלה במקלדת.",
      "faq": [
        {
          "q": "החלון נפתח כשאני שולח תבנית?",
          "a": "לא. היא נפתחת כשהלקוח כותב."
        },
        {
          "q": "אפשר להאריך ידנית?",
          "a": "אין כפתור הארכה. הודעה חדשה מהלקוח פותחת חלון חדש."
        }
      ],
      "related": [
        "messages",
        "templates",
        "inbox"
      ]
    },
    "en": {
      "title": "The 24-hour conversation window",
      "summary": "After the customer writes, a 24-hour window opens for a free reply. After that you need an approved template.",
      "keywords": [
        "24 hours",
        "window"
      ],
      "purpose": "The window decides whether the reply field is allowed or a template is required.",
      "before": [
        "There is a thread with a customer message, or you want to send without one."
      ],
      "steps": [
        "Open the thread and read the time of the customer's message.",
        "If fewer than 24 hours have passed, the reply field is available.",
        "Type and press Reply.",
        "If more than 24 hours have passed, the field is not the way to send. Use an approved template.",
        "A new message from the customer opens a new window."
      ],
      "settings": [
        "The window is counted from the customer's message, not from yours.",
        "The screen says free replies are possible only inside the window."
      ],
      "example": "A customer wrote at 10:00. Until 10:00 the next day you can reply freely. At 11:00 the next day you send only an approved template.",
      "tip": "If you are close to the end of the window, reply now instead of waiting for a template.",
      "warning": "Free text after the window closes fails. That is Meta's rule, not a keyboard fault.",
      "faq": [
        {
          "q": "Does the window open when I send a template?",
          "a": "No. It opens when the customer writes."
        },
        {
          "q": "Can I extend it manually?",
          "a": "There is no extend button. A new customer message opens a new window."
        }
      ],
      "related": [
        "messages",
        "templates",
        "inbox"
      ]
    },
    "es": {
      "title": "La ventana de conversación de 24 horas",
      "summary": "Tras el mensaje del cliente hay 24 horas de respuesta libre. Después hace falta una plantilla.",
      "keywords": [
        "24 horas"
      ],
      "purpose": "Decide si vale el campo de respuesta o hace falta una plantilla.",
      "before": [
        "Hay un mensaje del cliente o quieres escribir tú primero."
      ],
      "steps": [
        "Mira la hora del mensaje del cliente.",
        "Si no pasaron 24 horas, responde en el campo.",
        "Si pasaron, usa una plantilla aprobada.",
        "Un mensaje nuevo abre otra ventana."
      ],
      "settings": [
        "La ventana se cuenta desde el mensaje del cliente."
      ],
      "example": "Hasta la misma hora del día siguiente respondes libre. Después, plantilla.",
      "tip": "Si estás cerca del final, responde ahora.",
      "warning": "El texto libre falla al cerrarse la ventana. Es una regla de Meta.",
      "faq": [
        {
          "q": "¿La ventana se abre si envío una plantilla?",
          "a": "No. Se abre cuando el cliente escribe."
        },
        {
          "q": "¿Puedo ampliarla a mano?",
          "a": "No hay botón de ampliación."
        }
      ],
      "related": [
        "messages",
        "templates",
        "inbox"
      ]
    },
    "pt-BR": {
      "title": "A janela de conversa de 24 horas",
      "summary": "Após a mensagem do cliente há 24 horas de resposta livre. Depois é preciso um modelo.",
      "keywords": [
        "24 horas"
      ],
      "purpose": "Decide se o campo de resposta vale ou se é preciso um modelo.",
      "before": [
        "Há uma mensagem do cliente ou você quer escrever primeiro."
      ],
      "steps": [
        "Veja a hora da mensagem do cliente.",
        "Se não passaram 24 horas, responda no campo.",
        "Se passaram, use um modelo aprovado.",
        "Uma mensagem nova abre outra janela."
      ],
      "settings": [
        "A janela é contada a partir da mensagem do cliente."
      ],
      "example": "Até a mesma hora do dia seguinte você responde livre. Depois, modelo.",
      "tip": "Se estiver perto do fim, responda agora.",
      "warning": "O texto livre falha quando a janela fecha. É uma regra da Meta.",
      "faq": [
        {
          "q": "A janela abre se eu enviar um modelo?",
          "a": "Não. Abre quando o cliente escreve."
        },
        {
          "q": "Posso estender manualmente?",
          "a": "Não há botão de extensão."
        }
      ],
      "related": [
        "messages",
        "templates",
        "inbox"
      ]
    },
    "ar": {
      "title": "نافذة المحادثة لمدة 24 ساعة",
      "summary": "بعد كتابة العميل تُفتح 24 ساعة للرد الحر. بعدها يلزم قالب معتمد.",
      "keywords": [
        "24 ساعة"
      ],
      "purpose": "تحدد إن كان حقل الرد مسموحًا أو يلزم قالب.",
      "before": [
        "توجد رسالة من العميل أو تريد أن تبدأ أنت."
      ],
      "steps": [
        "انظر وقت رسالة العميل.",
        "إذا لم تمر 24 ساعة فاردد في الحقل.",
        "إذا مرت فاستخدم قالبًا معتمدًا.",
        "رسالة جديدة تفتح نافذة جديدة."
      ],
      "settings": [
        "تُحسب النافذة من رسالة العميل."
      ],
      "example": "حتى الساعة نفسها في اليوم التالي ترد بحرية. بعدها قالب.",
      "tip": "إذا اقتربت نهاية النافذة فاردد الآن.",
      "warning": "النص الحر يفشل بعد إغلاق النافذة. هذه قاعدة Meta.",
      "faq": [
        {
          "q": "هل تُفتح النافذة عندما أرسل قالبًا؟",
          "a": "لا. تُفتح عندما يكتب العميل."
        },
        {
          "q": "هل أمددها يدويًا؟",
          "a": "لا يوجد زر تمديد."
        }
      ],
      "related": [
        "messages",
        "templates",
        "inbox"
      ]
    }
  },
  "whatsapp/limits": {
    "he": {
      "title": "מגבלות שליחה, איכות מספר ועלויות",
      "summary": "Meta מגבילה קצב ואיכות. שליחה חריגה פוגעת במספר. העלות מופיעה בחיוב WhatsApp כשהמסך זמין.",
      "keywords": [
        "איכות",
        "חיוב",
        "מגבלה"
      ],
      "purpose": "המגבלות שומרות על המספר כדי שתבניות ימשיכו להישלח ולא ייחסמו.",
      "before": [
        "המספר מחובר.",
        "אתם שולחים תבניות או עונים בתיבה."
      ],
      "steps": [
        "התחילו במעט שליחות למי שפנו אליכם, לא לרשימה קנויה.",
        "עקבו אחרי כשלונות במסך ההודעות ובהיסטוריה.",
        "אם איכות המספר יורדת, עצרו שליחה יזומה ובדקו נוסח תבניות.",
        "פתחו את מסך החיוב כדי לראות חיוב WhatsApp כשהוא זמין בחשבון.",
        "אל תעקפו מגבלה על ידי חיבור מספר נוסף בלי להבין למה הראשון נחסם."
      ],
      "settings": [
        "החיוב של WhatsApp נפרד ממכסת פעולות האוטומציה, אם שניהם פעילים.",
        "איכות המספר נקבעת אצל Meta לפי אופן השליחה."
      ],
      "example": "בשבוע הראשון שולחים תבנית רק ללידים שנכנסו מהאתר. אין ייבוא של רשימה חיצונית. האיכות נשארת יציבה והחיוב תואם את מספר השליחות.",
      "tip": "נוסח תבנית שמזמין תשובה אמיתית שומר על האיכות טוב יותר ממבצע אגרסיבי.",
      "warning": "רשימת מספרים שנקנתה אינה מקור לגיטימי לשליחה ועלולה לחסום את המספר.",
      "faq": [
        {
          "q": "איפה רואים את האיכות?",
          "a": "אם Meta מחזירה חיווי איכות הוא מופיע באזור החיבור או החיוב. אם אין חיווי, עצרו שליחה כשיש כשלונות רצופים."
        },
        {
          "q": "למה החיוב גבוה מהצפוי?",
          "a": "השוו את מספר השליחות בהיסטוריה לתקופה שבמסך החיוב. כל שליחת תבנית נספרת."
        }
      ],
      "related": [
        "statuses",
        "approval",
        "troubleshooting"
      ]
    },
    "en": {
      "title": "Sending limits, number quality, and cost",
      "summary": "Meta limits pace and quality. Unusual sending hurts the number. Cost appears on WhatsApp billing when that screen is available.",
      "keywords": [
        "quality",
        "billing",
        "limit"
      ],
      "purpose": "The limits protect the number so templates keep sending and do not get blocked.",
      "before": [
        "The number is connected.",
        "You send templates or reply in the inbox."
      ],
      "steps": [
        "Start with a few sends to people who contacted you, not a purchased list.",
        "Watch failures on Messages and in history.",
        "If number quality drops, stop outbound sends and review the template wording.",
        "Open billing to see WhatsApp charges when that screen is on the account.",
        "Do not work around a limit by connecting another number before you know why the first one was restricted."
      ],
      "settings": [
        "WhatsApp billing is separate from the automations allowance when both are active.",
        "Number quality is set by Meta based on how you send."
      ],
      "example": "In the first week you send a template only to leads who came from the site. You do not import an outside list. Quality stays steady and billing matches the number of sends.",
      "tip": "A template that invites a real reply protects quality better than an aggressive promotion.",
      "warning": "A purchased number list is not a valid sending source and can get the number blocked.",
      "faq": [
        {
          "q": "Where do I see quality?",
          "a": "If Meta returns a quality signal it shows on connection or billing. If it does not, stop sending when failures repeat."
        },
        {
          "q": "Why is billing higher than expected?",
          "a": "Compare the sends in history with the period on the billing screen. Each template send counts."
        }
      ],
      "related": [
        "statuses",
        "approval",
        "troubleshooting"
      ]
    },
    "es": {
      "title": "Límites, calidad del número y costo",
      "summary": "Meta limita el ritmo y la calidad. El costo está en la facturación.",
      "keywords": [
        "calidad",
        "facturación"
      ],
      "purpose": "Protegen el número para que las plantillas sigan saliendo.",
      "before": [
        "El número está conectado."
      ],
      "steps": [
        "Empieza con pocos envíos a quien ya escribió.",
        "Mira los fallos en el historial.",
        "Si baja la calidad, detén los envíos de salida.",
        "El costo está en facturación.",
        "No conectes otro número para saltarte el límite."
      ],
      "settings": [
        "La facturación de WhatsApp es distinta del cupo de automatizaciones.",
        "La calidad la marca Meta."
      ],
      "example": "Envías solo a leads del sitio y la facturación coincide con los envíos.",
      "tip": "Un texto que invita a responder cuida mejor la calidad.",
      "warning": "Una lista comprada puede bloquear el número.",
      "faq": [
        {
          "q": "¿Dónde veo la calidad?",
          "a": "Si no hay indicador, detente ante fallos seguidos."
        },
        {
          "q": "¿Por qué la facturación es más alta?",
          "a": "Compara los envíos del historial con el periodo."
        }
      ],
      "related": [
        "statuses",
        "approval",
        "troubleshooting"
      ]
    },
    "pt-BR": {
      "title": "Limites, qualidade do número e custo",
      "summary": "A Meta limita o ritmo e a qualidade. O custo está na cobrança.",
      "keywords": [
        "qualidade",
        "cobrança"
      ],
      "purpose": "Protegem o número para que os modelos continuem saindo.",
      "before": [
        "O número está conectado."
      ],
      "steps": [
        "Comece com poucos envios para quem já escreveu.",
        "Veja as falhas no histórico.",
        "Se a qualidade cair, pare os envios de saída.",
        "O custo está na cobrança.",
        "Não conecte outro número para furar o limite."
      ],
      "settings": [
        "A cobrança do WhatsApp é distinta da cota de automações.",
        "A qualidade é definida pela Meta."
      ],
      "example": "Você envia só para leads do site e a cobrança acompanha os envios.",
      "tip": "Um texto que convida a responder protege melhor a qualidade.",
      "warning": "Uma lista comprada pode bloquear o número.",
      "faq": [
        {
          "q": "Onde vejo a qualidade?",
          "a": "Se não houver indicador, pare diante de falhas seguidas."
        },
        {
          "q": "Por que a cobrança está mais alta?",
          "a": "Compare os envios do histórico com o período."
        }
      ],
      "related": [
        "statuses",
        "approval",
        "troubleshooting"
      ]
    },
    "ar": {
      "title": "حدود الإرسال وجودة الرقم والتكلفة",
      "summary": "تقيّد Meta الوتيرة والجودة. التكلفة في شاشة الفوترة.",
      "keywords": [
        "جودة",
        "فوترة"
      ],
      "purpose": "تحمي الرقم حتى تستمر القوالب ولا تُحجب.",
      "before": [
        "الرقم مربوط."
      ],
      "steps": [
        "ابدأ بإرسالات قليلة لمن كتب إليك.",
        "راقب الإخفاقات في السجل.",
        "إذا انخفضت الجودة أوقف الإرسال المبادر.",
        "التكلفة في الفوترة.",
        "لا تربط رقمًا آخر للالتفاف على الحد."
      ],
      "settings": [
        "فوترة واتساب منفصلة عن حصة الأتمتة.",
        "الجودة تحددها Meta."
      ],
      "example": "ترسل فقط لمحتملين من الموقع وتطابق الفوترة عدد الإرسالات.",
      "tip": "نص يدعو إلى رد حقيقي يحافظ على الجودة أفضل من عرض حاد.",
      "warning": "قائمة أرقام مشتراة قد تحجب الرقم.",
      "faq": [
        {
          "q": "أين أرى الجودة؟",
          "a": "إذا لم يظهر مؤشر فتوقف عند تكرار الإخفاق."
        },
        {
          "q": "لماذا الفوترة أعلى؟",
          "a": "قارن إرسالات السجل بالفترة."
        }
      ],
      "related": [
        "statuses",
        "approval",
        "troubleshooting"
      ]
    }
  },
  "whatsapp/troubleshooting": {
    "he": {
      "title": "פתרון בעיות חיבור ושליחה",
      "summary": "חיבור שלא נגמר, תבנית שנדחתה, או תשובה שלא יוצאת כי החלון סגור.",
      "keywords": [
        "תקלה",
        "חיבור",
        "חלון"
      ],
      "purpose": "סדר הבדיקה חוסך ניסיונות שליחה חוזרים שפוגעים באיכות המספר.",
      "before": [
        "רעננו את המסך.",
        "ודאו שאתם בעסק הנכון."
      ],
      "steps": [
        "אם אין מודול, המסלול לא כולל WhatsApp API.",
        "אם החיבור לא הושלם, פתחו חיבור והשלימו את חלון Meta בלי לסגור אותו.",
        "אם התבנית לא נשלחת, בדקו שהסטטוס מאושר ולא ממתין או נדחה.",
        "אם תשובה חופשית נכשלת, בדקו אם עברו 24 שעות מהודעת הלקוח.",
        "אם הכל תקין ועדיין יש כשל, פנו לתמיכה עם השעה, מספר היעד ושם התבנית."
      ],
      "settings": [
        "היסטוריה מראה אם ההודעה יצאה.",
        "מסך התבניות מראה את סטטוס האישור."
      ],
      "example": "תשובה לא יוצאת. הודעת הלקוח בת 30 שעות. עוברים לתבנית מאושרת והשליחה מסומנת נשלחה.",
      "tip": "צלמו את הסטטוס והשעה לפני פנייה לתמיכה. זה מקצר את הבדיקה.",
      "warning": "אל תלחצו שליחה שוב ושוב על אותה שגיאה. תקנו את הסיבה קודם.",
      "faq": [
        {
          "q": "חלון Meta נסגר לבד.",
          "a": "חזרו למסך החיבור והתחילו מחדש. אל תפתחו שני חלונות במקביל."
        },
        {
          "q": "האוטומציה אומרת שאין WhatsApp.",
          "a": "חברו את המספר והשלימו חיוב WhatsApp, ואז פרסמו את האוטומציה שוב."
        }
      ],
      "related": [
        "connect",
        "approval",
        "window"
      ]
    },
    "en": {
      "title": "Fix connection and sending",
      "summary": "A connection that did not finish, a rejected template, or a reply that does not send because the window is closed.",
      "keywords": [
        "connection",
        "window"
      ],
      "purpose": "A fixed check order avoids repeated sends that hurt number quality.",
      "before": [
        "Refresh the screen.",
        "Confirm you are in the right business."
      ],
      "steps": [
        "If the module is missing, the plan does not include WhatsApp API.",
        "If the connection did not finish, open Connection and complete the Meta window without closing it.",
        "If a template will not send, check that the status is approved, not pending or rejected.",
        "If a free reply fails, check whether 24 hours have passed since the customer's message.",
        "If everything looks right and it still fails, contact support with the time, the destination number, and the template name."
      ],
      "settings": [
        "History shows whether the message left.",
        "Templates shows the approval status."
      ],
      "example": "A reply will not send. The customer message is 30 hours old. You switch to an approved template and the send is marked sent.",
      "tip": "Note the status and the time before you contact support. That shortens the check.",
      "warning": "Do not press send again and again on the same error. Fix the cause first.",
      "faq": [
        {
          "q": "The Meta window closed by itself.",
          "a": "Return to Connection and start again. Do not open two windows at once."
        },
        {
          "q": "The automation says WhatsApp is missing.",
          "a": "Connect the number and finish WhatsApp billing, then publish the automation again."
        }
      ],
      "related": [
        "connect",
        "approval",
        "window"
      ]
    },
    "es": {
      "title": "Resolver conexión y envío",
      "summary": "Una conexión a medias, una plantilla rechazada o una respuesta fuera de la ventana.",
      "keywords": [
        "conexión"
      ],
      "purpose": "El orden evita reenvíos que dañan la calidad.",
      "before": [
        "Actualiza y comprueba el negocio."
      ],
      "steps": [
        "Si falta el módulo, el plan no lo incluye.",
        "Completa la ventana de Meta.",
        "La plantilla debe estar aprobada.",
        "La respuesta libre falla tras 24 horas.",
        "Si sigue el fallo, escribe a soporte con la hora y el número."
      ],
      "settings": [
        "El historial muestra si salió.",
        "Plantillas muestra la aprobación."
      ],
      "example": "La respuesta falla a las 30 horas. La plantilla sí sale.",
      "tip": "Anota el estado y la hora antes de escribir a soporte.",
      "warning": "No pulses enviar una y otra vez. Corrige la causa.",
      "faq": [
        {
          "q": "La ventana de Meta se cerró sola.",
          "a": "Vuelve a Conexión y empieza de nuevo."
        },
        {
          "q": "La automatización dice que falta WhatsApp.",
          "a": "Conecta el número y la facturación, y publica de nuevo."
        }
      ],
      "related": [
        "connect",
        "approval",
        "window"
      ]
    },
    "pt-BR": {
      "title": "Resolver conexão e envio",
      "summary": "Uma conexão incompleta, um modelo recusado ou uma resposta fora da janela.",
      "keywords": [
        "conexão"
      ],
      "purpose": "A ordem evita reenvios que prejudicam a qualidade.",
      "before": [
        "Atualize e confira o negócio."
      ],
      "steps": [
        "Se o módulo falta, o plano não inclui.",
        "Conclua a janela da Meta.",
        "O modelo precisa estar aprovado.",
        "A resposta livre falha após 24 horas.",
        "Se continuar, fale com o suporte com a hora e o número."
      ],
      "settings": [
        "O histórico mostra se saiu.",
        "Modelos mostra a aprovação."
      ],
      "example": "A resposta falha após 30 horas. O modelo sai.",
      "tip": "Anote o status e a hora antes de falar com o suporte.",
      "warning": "Não pressione enviar várias vezes. Corrija a causa.",
      "faq": [
        {
          "q": "A janela da Meta fechou sozinha.",
          "a": "Volte a Conexão e comece de novo."
        },
        {
          "q": "A automação diz que falta WhatsApp.",
          "a": "Conecte o número e a cobrança e publique de novo."
        }
      ],
      "related": [
        "connect",
        "approval",
        "window"
      ]
    },
    "ar": {
      "title": "حل مشكلات الربط والإرسال",
      "summary": "ربط لم يكتمل أو قالب مرفوض أو رد خارج النافذة.",
      "keywords": [
        "ربط"
      ],
      "purpose": "ترتيب الفحص يمنع إعادة الإرسال التي تضر بالجودة.",
      "before": [
        "حدّث وتأكد من العمل."
      ],
      "steps": [
        "إذا غابت الوحدة فالخطة لا تشملها.",
        "أكمل نافذة Meta.",
        "يجب أن يكون القالب معتمدًا.",
        "الرد الحر يفشل بعد 24 ساعة.",
        "إذا استمر العطل فتواصل مع الدعم مع الوقت والرقم."
      ],
      "settings": [
        "السجل يبيّن إن خرجت الرسالة.",
        "القوالب تعرض حالة الاعتماد."
      ],
      "example": "يفشل الرد بعد 30 ساعة. القالب يُرسل.",
      "tip": "دوّن الحالة والوقت قبل التواصل مع الدعم.",
      "warning": "لا تضغط إرسال مرارًا. أصلح السبب أولًا.",
      "faq": [
        {
          "q": "أُغلقت نافذة Meta وحدها.",
          "a": "ارجع إلى الربط وابدأ من جديد."
        },
        {
          "q": "تقول الأتمتة إن واتساب غير موجود.",
          "a": "اربط الرقم وأكمل الفوترة ثم انشر الأتمتة مجددًا."
        }
      ],
      "related": [
        "connect",
        "approval",
        "window"
      ]
    }
  },
  "meta/connect-account": {
    "he": {
      "title": "חיבור חשבון הפרסום של Meta",
      "summary": "במסך חיבור Meta מחברים חשבון מודעות. בלי חשבון מחובר אי אפשר לפרסם קמפיין.",
      "keywords": [
        "חשבון מודעות",
        "חיבור Meta"
      ],
      "purpose": "החיבור מאפשר ל־Bizuply ליצור קמפיינים בחשבון המודעות של העסק ולקרוא את הנתונים.",
      "before": [
        "יש גישה ל־Meta Campaigns.",
        "יש לכם הרשאת ניהול על חשבון המודעות."
      ],
      "steps": [
        "פתחו קמפיינים בסרגל.",
        "עברו ללשונית חיבור Meta.",
        "חברו את חשבון המודעות ועקבו אחרי חלון Meta.",
        "אחרי החזרה ודאו שמופיע שם החשבון וסטטוס פעיל.",
        "רק אז לחצו צור קמפיין חדש."
      ],
      "settings": [
        "הסקירה מציגה את החשבון המחובר.",
        "אפשר לרענן את הסטטוס מהמסך.",
        "חשבון לא מחובר חוסם יצירת קמפיין."
      ],
      "example": "בסקירה מופיע Demo customer studio · Ads עם סטטוס פעיל. זה הסימן שאפשר ליצור קמפיין.",
      "tip": "חברו את חשבון המודעות של העסק הזה, לא חשבון אישי של מנהל אחר.",
      "warning": "אם החלון מדווח שאין הרשאה, עצרו. בקשו מבעל החשבון להוסיף אתכם כמנהל וחזרו לחיבור.",
      "faq": [
        {
          "q": "איפה רואים שהחיבור הצליח?",
          "a": "בלשונית חיבור Meta ובסקירה, ליד שם החשבון."
        },
        {
          "q": "הנתונים בסקירה הם אפס.",
          "a": "זה תקין לפני שיש קמפיין שרץ בטווח התאריכים שנבחר."
        }
      ],
      "related": [
        "page-instagram",
        "first-campaign",
        "troubleshooting"
      ]
    },
    "en": {
      "title": "Connect the Meta ad account",
      "summary": "On Meta connection you attach an ad account. Without it you cannot publish a campaign.",
      "keywords": [
        "ad account",
        "meta"
      ],
      "purpose": "The connection lets Bizuply create campaigns in the business ad account and read the results.",
      "before": [
        "You can open Meta Campaigns.",
        "You can manage the ad account."
      ],
      "steps": [
        "Open Campaigns in the sidebar.",
        "Open the Meta connection tab.",
        "Connect the ad account and follow the Meta window.",
        "When you return, confirm the account name and an active status.",
        "Only then choose Create new campaign."
      ],
      "settings": [
        "Overview shows the connected account.",
        "You can refresh the status from the screen.",
        "A missing account blocks campaign creation."
      ],
      "example": "Overview shows the ad account with an active status. That is the sign you can create a campaign.",
      "tip": "Connect this business's ad account, not another manager's personal account.",
      "warning": "If the window says you lack permission, stop. Ask the account owner to add you as an admin and return to connection.",
      "faq": [
        {
          "q": "Where do I see that it worked?",
          "a": "On the Meta connection tab and on Overview, next to the account name."
        },
        {
          "q": "Overview numbers are zero.",
          "a": "That is normal before a campaign has run in the selected dates."
        }
      ],
      "related": [
        "page-instagram",
        "first-campaign",
        "troubleshooting"
      ]
    },
    "es": {
      "title": "Conectar la cuenta publicitaria de Meta",
      "summary": "En la conexión de Meta asocias la cuenta de anuncios.",
      "keywords": [
        "cuenta publicitaria"
      ],
      "purpose": "Permite crear campañas y leer resultados.",
      "before": [
        "Puedes abrir Meta Campaigns y administrar la cuenta."
      ],
      "steps": [
        "Abre Campañas y la pestaña de conexión.",
        "Conecta la cuenta y vuelve.",
        "Comprueba el nombre y el estado activo.",
        "Después crea una campaña."
      ],
      "settings": [
        "La vista muestra la cuenta conectada."
      ],
      "example": "Ves la cuenta activa y entonces creas la campaña.",
      "tip": "Conecta la cuenta de este negocio.",
      "warning": "Si falta permiso, pide que te añadan como administrador.",
      "faq": [
        {
          "q": "¿Dónde veo que funcionó?",
          "a": "En la pestaña de conexión y en la vista."
        },
        {
          "q": "Los números están en cero.",
          "a": "Es normal antes de que haya una campaña."
        }
      ],
      "related": [
        "page-instagram",
        "first-campaign",
        "troubleshooting"
      ]
    },
    "pt-BR": {
      "title": "Conectar a conta de anúncios da Meta",
      "summary": "Na conexão da Meta você associa a conta de anúncios.",
      "keywords": [
        "conta de anúncios"
      ],
      "purpose": "Permite criar campanhas e ler resultados.",
      "before": [
        "Você abre Meta Campaigns e administra a conta."
      ],
      "steps": [
        "Abra Campanhas e a aba de conexão.",
        "Conecte a conta e volte.",
        "Confira o nome e o status ativo.",
        "Depois crie uma campanha."
      ],
      "settings": [
        "A visão mostra a conta conectada."
      ],
      "example": "Você vê a conta ativa e então cria a campanha.",
      "tip": "Conecte a conta deste negócio.",
      "warning": "Se faltar permissão, peça para ser adicionado como administrador.",
      "faq": [
        {
          "q": "Onde vejo que funcionou?",
          "a": "Na aba de conexão e na visão."
        },
        {
          "q": "Os números estão em zero.",
          "a": "É normal antes de haver uma campanha."
        }
      ],
      "related": [
        "page-instagram",
        "first-campaign",
        "troubleshooting"
      ]
    },
    "ar": {
      "title": "ربط حساب Meta الإعلاني",
      "summary": "في ربط Meta تربط حساب الإعلانات.",
      "keywords": [
        "حساب إعلانات"
      ],
      "purpose": "يتيح إنشاء حملات وقراءة النتائج.",
      "before": [
        "يمكنك فتح Meta Campaigns وإدارة الحساب."
      ],
      "steps": [
        "افتح الحملات ثم تبويب الربط.",
        "اربط الحساب وعد.",
        "تأكد من الاسم والحالة النشطة.",
        "بعدها أنشئ حملة."
      ],
      "settings": [
        "العرض يبيّن الحساب المربوط."
      ],
      "example": "ترى الحساب نشطًا ثم تنشئ الحملة.",
      "tip": "اربط حساب هذا العمل.",
      "warning": "إذا نقصت الصلاحية فاطلب إضافتك كمسؤول.",
      "faq": [
        {
          "q": "أين أرى أن الربط نجح؟",
          "a": "في تبويب الربط وفي النظرة العامة."
        },
        {
          "q": "الأرقام صفر.",
          "a": "هذا طبيعي قبل وجود حملة."
        }
      ],
      "related": [
        "page-instagram",
        "first-campaign",
        "troubleshooting"
      ]
    }
  },
  "meta/page-instagram": {
    "he": {
      "title": "חיבור עמוד פייסבוק ואינסטגרם",
      "summary": "באותו מסך חיבור רואים אם עמוד הפייסבוק מחובר ואם חשבון אינסטגרם מחובר. מודעה מתפרסמת מהנכסים המחוברים.",
      "keywords": [
        "עמוד פייסבוק",
        "אינסטגרם"
      ],
      "purpose": "בלי עמוד מחובר אין לאן לשייך את המודעה. אינסטגרם נוסף רק אם החשבון מחובר ומופיע כמחובר.",
      "before": [
        "חשבון המודעות מחובר.",
        "אתם מנהלים של העמוד."
      ],
      "steps": [
        "פתחו חיבור Meta.",
        "חברו את עמוד הפייסבוק של העסק.",
        "אם יש חשבון אינסטגרם מקצועי שמקושר לעמוד, חברו גם אותו.",
        "קראו את השורה על המסך: אם כתוב שאינסטגרם לא מחובר, המודעות ירוצו בלי אינסטגרם.",
        "רעננו ובדקו שהעמוד מופיע לפני יצירת מודעה."
      ],
      "settings": [
        "הסקירה מציגה בנפרד חשבון מודעות, עמוד ואינסטגרם.",
        "אינסטגרם לא מחובר אינו חוסם קמפיין בפייסבוק.",
        "אי אפשר לבחור עמוד שאין לכם אליו הרשאה."
      ],
      "example": "המסך מראה עמוד מחובר וחשבון אינסטגרם לא מחובר. יוצרים קמפיין לפייסבוק, ומחברים אינסטגרם אחר כך אם רוצים אותו במיקומים.",
      "tip": "חברו את העמוד לפני כתיבת המודעה, כדי שהתצוגה המקדימה תשתמש בשם הנכון.",
      "warning": "אל תחברו עמוד של עסק אחר. המודעות והלידים ייכנסו לחשבון הלא נכון.",
      "faq": [
        {
          "q": "למה כתוב שאינסטגרם לא מחובר?",
          "a": "החשבון לא קושר בחלון Meta, או שאינו חשבון מקצועי המקושר לעמוד. חברו אותו משם."
        },
        {
          "q": "אפשר קמפיין בלי עמוד?",
          "a": "לא. צריך עמוד מחובר כדי לפרסם."
        }
      ],
      "related": [
        "connect-account",
        "creative",
        "troubleshooting"
      ]
    },
    "en": {
      "title": "Connect a Facebook Page and Instagram",
      "summary": "The same connection screen shows whether the Facebook Page is connected and whether Instagram is connected. An ad publishes from the assets that are connected.",
      "keywords": [
        "facebook page",
        "instagram"
      ],
      "purpose": "Without a connected Page there is nowhere to attach the ad. Instagram is added only when that account is connected.",
      "before": [
        "The ad account is connected.",
        "You manage the Page."
      ],
      "steps": [
        "Open Meta connection.",
        "Connect the business Facebook Page.",
        "If a professional Instagram account is linked to the Page, connect that too.",
        "Read the line on the screen. If it says Instagram is not connected, ads run without Instagram.",
        "Refresh and confirm the Page is listed before you create an ad."
      ],
      "settings": [
        "Overview lists the ad account, the Page, and Instagram separately.",
        "A missing Instagram connection does not block a Facebook campaign.",
        "You cannot pick a Page you cannot manage."
      ],
      "example": "The screen shows a connected Page and Instagram not connected. You create a Facebook campaign, and connect Instagram later if you want it in placements.",
      "tip": "Connect the Page before you write the ad, so the preview uses the right name.",
      "warning": "Do not connect another business's Page. Ads and leads would land on the wrong account.",
      "faq": [
        {
          "q": "Why does it say Instagram is not connected?",
          "a": "The account was not linked in the Meta window, or it is not a professional account linked to the Page. Connect it there."
        },
        {
          "q": "Can I run a campaign without a Page?",
          "a": "No. A connected Page is required to publish."
        }
      ],
      "related": [
        "connect-account",
        "creative",
        "troubleshooting"
      ]
    },
    "es": {
      "title": "Conectar una Página de Facebook e Instagram",
      "summary": "La misma pantalla muestra si la Página y si Instagram están conectados.",
      "keywords": [
        "página",
        "instagram"
      ],
      "purpose": "Sin Página no hay dónde publicar. Instagram se añade solo si está conectado.",
      "before": [
        "La cuenta está conectada y administras la Página."
      ],
      "steps": [
        "Conecta la Página.",
        "Conecta Instagram solo si está vinculado a la Página.",
        "Si la pantalla dice que Instagram no está conectado, los anuncios salen sin él.",
        "Actualiza antes de crear un anuncio."
      ],
      "settings": [
        "La vista separa cuenta, Página e Instagram.",
        "Sin Instagram aún puedes anunciar en Facebook."
      ],
      "example": "Publicas en Facebook y conectas Instagram después.",
      "tip": "Conecta la Página antes de escribir el anuncio.",
      "warning": "No conectes la Página de otro negocio.",
      "faq": [
        {
          "q": "¿Por qué dice que Instagram no está conectado?",
          "a": "No se vinculó en la ventana de Meta."
        },
        {
          "q": "¿Puedo anunciar sin Página?",
          "a": "No. Hace falta una Página conectada."
        }
      ],
      "related": [
        "connect-account",
        "creative",
        "troubleshooting"
      ]
    },
    "pt-BR": {
      "title": "Conectar uma Página do Facebook e o Instagram",
      "summary": "A mesma tela mostra se a Página e o Instagram estão conectados.",
      "keywords": [
        "página",
        "instagram"
      ],
      "purpose": "Sem Página não há onde publicar. O Instagram entra só se estiver conectado.",
      "before": [
        "A conta está conectada e você administra a Página."
      ],
      "steps": [
        "Conecte a Página.",
        "Conecte o Instagram só se estiver ligado à Página.",
        "Se a tela disser que o Instagram não está conectado, os anúncios saem sem ele.",
        "Atualize antes de criar um anúncio."
      ],
      "settings": [
        "A visão separa conta, Página e Instagram.",
        "Sem Instagram ainda dá para anunciar no Facebook."
      ],
      "example": "Você publica no Facebook e conecta o Instagram depois.",
      "tip": "Conecte a Página antes de escrever o anúncio.",
      "warning": "Não conecte a Página de outro negócio.",
      "faq": [
        {
          "q": "Por que diz que o Instagram não está conectado?",
          "a": "Não foi ligado na janela da Meta."
        },
        {
          "q": "Posso anunciar sem Página?",
          "a": "Não. É preciso uma Página conectada."
        }
      ],
      "related": [
        "connect-account",
        "creative",
        "troubleshooting"
      ]
    },
    "ar": {
      "title": "ربط صفحة فيسبوك وإنستغرام",
      "summary": "الشاشة نفسها تبيّن إن كانت الصفحة وإنستغرام مربوطين.",
      "keywords": [
        "صفحة",
        "إنستغرام"
      ],
      "purpose": "بلا صفحة لا مكان للإعلان. إنستغرام يُضاف فقط إذا كان مربوطًا.",
      "before": [
        "الحساب مربوط وأنت تدير الصفحة."
      ],
      "steps": [
        "اربط صفحة فيسبوك.",
        "اربط إنستغرام فقط إذا كان مرتبطًا بالصفحة.",
        "إذا قالت الشاشة إن إنستغرام غير مربوط فالإعلانات تعمل بدونه.",
        "حدّث قبل إنشاء الإعلان."
      ],
      "settings": [
        "العرض يفصل الحساب والصفحة وإنستغرام.",
        "بلا إنستغرام يمكن الإعلان على فيسبوك."
      ],
      "example": "تنشر على فيسبوك وتربط إنستغرام لاحقًا.",
      "tip": "اربط الصفحة قبل كتابة الإعلان.",
      "warning": "لا تربط صفحة عمل آخر.",
      "faq": [
        {
          "q": "لماذا يقول إن إنستغرام غير مربوط؟",
          "a": "لم يُربط في نافذة Meta."
        },
        {
          "q": "هل أشغّل حملة بلا صفحة؟",
          "a": "لا. يلزم صفحة مربوطة."
        }
      ],
      "related": [
        "connect-account",
        "creative",
        "troubleshooting"
      ]
    }
  },
  "meta/first-campaign": {
    "he": {
      "title": "יצירת קמפיין ראשון",
      "summary": "כפתור צור קמפיין חדש פותח חלון בחירת מטרה. אחרי הבחירה ממשיכים לעורך.",
      "keywords": [
        "צור קמפיין חדש",
        "מטרה"
      ],
      "purpose": "הקמפיין הראשון בודק חיבור, מטרה, תקציב ומודעה אחת לפני שמגדילים הוצאה.",
      "before": [
        "חשבון מודעות ועמוד מחוברים.",
        "יש אמצעי תשלום פעיל בחשבון Meta."
      ],
      "steps": [
        "בסקירה או בקמפיינים לחצו צור קמפיין חדש.",
        "נפתח החלון מה המטרה של הקמפיין. בחרו מטרה אחת.",
        "המשיכו. אין מסך ביניים של יצירה ידנית מול יצירה אחרת.",
        "בעורך השלימו קהל, תקציב ולוח זמנים, ואז את המודעה.",
        "שמרו או פרסמו לפי הכפתור שמופיע בסוף העורך, ובדקו שהקמפיין ברשימה."
      ],
      "settings": [
        "סוג הרכישה בעורך כולל מכרז כשצריך לבחור.",
        "המטרה שנבחרה קובעת אילו שדות יופיעו אחר כך.",
        "קמפיין שלא פורסם נשאר טיוטה ואינו מוציא כסף."
      ],
      "example": "עסק בוחר מטרת לידים, תקציב יומי קטן, ומודעה אחת לעמוד. אחרי הפרסום בודקים בסקירה אם נכנס ליד.",
      "tip": "התחילו במטרה אחת ובתקציב שאפשר לעצור באותו יום.",
      "warning": "פרסום מפעיל הוצאה בחשבון Meta. טיוטה לא מפעילה הוצאה.",
      "faq": [
        {
          "q": "איפה נעלם המסך של יצירה באמצעות AI?",
          "a": "היא אינה חלק מיצירת הקמפיין. צור קמפיין חדש פותח ישר את חלון המטרה."
        },
        {
          "q": "הכפתור לא מגיב.",
          "a": "בדקו שחשבון המודעות מחובר. בלי חיבור אין מה לפתוח."
        }
      ],
      "related": [
        "objectives",
        "budget",
        "creative"
      ]
    },
    "en": {
      "title": "Create the first campaign",
      "summary": "Create new campaign opens the objective window. After you choose, you continue in the editor.",
      "keywords": [
        "create new campaign",
        "objective"
      ],
      "purpose": "The first campaign checks the connection, the objective, the budget, and one ad before you increase spend.",
      "before": [
        "The ad account and Page are connected.",
        "Meta has an active payment method."
      ],
      "steps": [
        "On Overview or Campaigns choose Create new campaign.",
        "The window asks for the campaign objective. Choose one.",
        "Continue. There is no extra chooser before the objective window.",
        "In the editor complete audience, budget, and schedule, then the ad.",
        "Save or publish with the button at the end of the editor, and confirm the campaign is on the list."
      ],
      "settings": [
        "Buying type in the editor includes auction when you need to choose.",
        "The objective you picked decides which fields appear next.",
        "A campaign that is not published stays a draft and does not spend."
      ],
      "example": "A business chooses the Leads objective, a small daily budget, and one ad to the Page. After publishing, Overview shows whether a lead arrived.",
      "tip": "Start with one objective and a budget you can stop the same day.",
      "warning": "Publishing starts spend in the Meta account. A draft does not.",
      "faq": [
        {
          "q": "Where is the AI creation screen?",
          "a": "It is not part of campaign creation. Create new campaign opens the objective window directly."
        },
        {
          "q": "The button does nothing.",
          "a": "Check that the ad account is connected. Without it there is nothing to open."
        }
      ],
      "related": [
        "objectives",
        "budget",
        "creative"
      ]
    },
    "es": {
      "title": "Crear la primera campaña",
      "summary": "Crear campaña abre la ventana de objetivo y luego el editor.",
      "keywords": [
        "crear campaña"
      ],
      "purpose": "La primera campaña comprueba conexión, objetivo, presupuesto y un anuncio.",
      "before": [
        "La cuenta y la Página están conectadas.",
        "Hay un método de pago."
      ],
      "steps": [
        "Pulsa Crear campaña.",
        "Elige un objetivo y continúa.",
        "Completa público, presupuesto y anuncio.",
        "Comprueba que aparece en la lista."
      ],
      "settings": [
        "El objetivo decide los campos siguientes.",
        "Un borrador no gasta."
      ],
      "example": "Eliges Leads, un presupuesto pequeño y un anuncio.",
      "tip": "Empieza con un objetivo y un presupuesto que puedas parar hoy.",
      "warning": "Publicar inicia el gasto. Un borrador no.",
      "faq": [
        {
          "q": "¿Dónde está la creación con IA?",
          "a": "No forma parte de la creación. El botón abre el objetivo."
        },
        {
          "q": "El botón no responde.",
          "a": "Comprueba que la cuenta está conectada."
        }
      ],
      "related": [
        "objectives",
        "budget",
        "creative"
      ]
    },
    "pt-BR": {
      "title": "Criar a primeira campanha",
      "summary": "Criar campanha abre a janela de objetivo e depois o editor.",
      "keywords": [
        "criar campanha"
      ],
      "purpose": "A primeira campanha confere conexão, objetivo, orçamento e um anúncio.",
      "before": [
        "A conta e a Página estão conectadas.",
        "Há um meio de pagamento."
      ],
      "steps": [
        "Escolha Criar campanha.",
        "Escolha um objetivo e continue.",
        "Complete público, orçamento e anúncio.",
        "Confira se aparece na lista."
      ],
      "settings": [
        "O objetivo decide os campos seguintes.",
        "Um rascunho não gasta."
      ],
      "example": "Você escolhe Leads, um orçamento pequeno e um anúncio.",
      "tip": "Comece com um objetivo e um orçamento que você possa parar hoje.",
      "warning": "Publicar inicia o gasto. Um rascunho não.",
      "faq": [
        {
          "q": "Onde está a criação com IA?",
          "a": "Não faz parte da criação. O botão abre o objetivo."
        },
        {
          "q": "O botão não responde.",
          "a": "Confira se a conta está conectada."
        }
      ],
      "related": [
        "objectives",
        "budget",
        "creative"
      ]
    },
    "ar": {
      "title": "إنشاء الحملة الأولى",
      "summary": "إنشاء حملة يفتح نافذة الهدف ثم المحرر.",
      "keywords": [
        "إنشاء حملة"
      ],
      "purpose": "الحملة الأولى تفحص الربط والهدف والميزانية وإعلانًا واحدًا.",
      "before": [
        "الحساب والصفحة مربوطان.",
        "توجد وسيلة دفع."
      ],
      "steps": [
        "اضغط إنشاء حملة.",
        "اختر هدفًا وتابع.",
        "أكمل الجمهور والميزانية والإعلان.",
        "تأكد أنه ظهر في القائمة."
      ],
      "settings": [
        "الهدف يحدد الحقول التالية.",
        "المسودة لا تنفق."
      ],
      "example": "تختار هدف العملاء المحتملين وميزانية صغيرة وإعلانًا واحدًا.",
      "tip": "ابدأ بهدف واحد وميزانية يمكن إيقافها في اليوم نفسه.",
      "warning": "النشر يبدأ الإنفاق. المسودة لا تنفق.",
      "faq": [
        {
          "q": "أين شاشة الإنشاء بالذكاء الاصطناعي؟",
          "a": "ليست جزءًا من إنشاء الحملة. الزر يفتح الهدف مباشرة."
        },
        {
          "q": "الزر لا يستجيب.",
          "a": "تأكد أن حساب الإعلانات مربوط."
        }
      ],
      "related": [
        "objectives",
        "budget",
        "creative"
      ]
    }
  },
  "meta/objectives": {
    "he": {
      "title": "מטרות הקמפיין",
      "summary": "שש מטרות: מודעות, תנועה, מעורבות, לידים, קידום אפליקציה ומכירות. בוחרים אחת בחלון המטרה.",
      "keywords": [
        "מודעות",
        "תנועה",
        "לידים",
        "מכירות"
      ],
      "purpose": "המטרה אומרת ל־Meta מה נחשב תוצאה, ולכן משנה את אופן ההצגה ואת השדות בעורך.",
      "before": [
        "פתחתם צור קמפיין חדש והחלון פתוח."
      ],
      "steps": [
        "מודעות: להגיע לאנשים שעוד לא מכירים את העסק.",
        "תנועה: להביא אנשים ליעד, למשל אתר או דף.",
        "מעורבות: לעודד תגובה על הפוסט או על העמוד.",
        "לידים: לאסוף פרטים בטופס או ביעד שמוגדר למטרה הזו.",
        "קידום אפליקציה: להתקנות של אפליקציה. מכירות: לפעולה של רכישה או המרה באתר.",
        "בחרו מטרה אחת ולחצו המשך. אי אפשר לערבב שתי מטרות באותו קמפיין."
      ],
      "settings": [
        "השמות בחלון הם: מודעות, תנועה, מעורבות, לידים, קידום אפליקציה, מכירות.",
        "אחרי הבחירה אי אפשר להחליף מטרה בלי קמפיין חדש."
      ],
      "example": "עסק שירותים בוחר לידים כי הוא רוצה טלפון ב־CRM, לא רק צפייה. חנות שבוחרת מכירות מכוונת לאתר עם רכישה.",
      "tip": "אם המטרה היא שיחה ב־WhatsApp, קראו גם את מדריך הקמפיין ל־WhatsApp לפני הבחירה.",
      "warning": "מטרת לידים בלי טופס או בלי יעד שמקבל את הפרטים לא תכניס ליד ל־CRM.",
      "faq": [
        {
          "q": "איזו מטרה מתאימה לאתר?",
          "a": "תנועה כשרוצים ביקורים. מכירות כשיש רכישה. לידים כשיש טופס."
        },
        {
          "q": "אפשר שתי מטרות?",
          "a": "לא באותו קמפיין. צרו קמפיין נפרד לכל מטרה."
        }
      ],
      "related": [
        "first-campaign",
        "lead-forms",
        "whatsapp"
      ]
    },
    "en": {
      "title": "Campaign objectives",
      "summary": "Six objectives: Awareness, Traffic, Engagement, Leads, App promotion, and Sales. You pick one in the objective window.",
      "keywords": [
        "awareness",
        "traffic",
        "leads",
        "sales"
      ],
      "purpose": "The objective tells Meta what counts as a result, so it changes delivery and the fields in the editor.",
      "before": [
        "You opened Create new campaign and the window is open."
      ],
      "steps": [
        "Awareness: reach people who do not know the business yet.",
        "Traffic: bring people to a destination, such as a site or a page.",
        "Engagement: encourage a response on the post or the Page.",
        "Leads: collect details in a form or in the destination set for this objective.",
        "App promotion: app installs. Sales: a purchase or a conversion on the site.",
        "Choose one objective and continue. You cannot mix two objectives in the same campaign."
      ],
      "settings": [
        "The names in the window are Awareness, Traffic, Engagement, Leads, App promotion, and Sales.",
        "After you continue, changing the objective means a new campaign."
      ],
      "example": "A service business chooses Leads because it wants a phone number in the CRM, not only a view. A shop that chooses Sales points at a site with checkout.",
      "tip": "If the goal is a WhatsApp chat, read the WhatsApp campaign guide before you choose.",
      "warning": "A Leads objective without a form or a destination that receives the details will not put a lead in the CRM.",
      "faq": [
        {
          "q": "Which objective fits a website?",
          "a": "Traffic for visits. Sales when there is a purchase. Leads when there is a form."
        },
        {
          "q": "Can I pick two objectives?",
          "a": "Not in the same campaign. Create a separate campaign for each objective."
        }
      ],
      "related": [
        "first-campaign",
        "lead-forms",
        "whatsapp"
      ]
    },
    "es": {
      "title": "Objetivos de la campaña",
      "summary": "Seis objetivos: notoriedad, tráfico, interacción, leads, promoción de app y ventas.",
      "keywords": [
        "objetivo"
      ],
      "purpose": "El objetivo dice qué cuenta como resultado.",
      "before": [
        "Abriste crear campaña."
      ],
      "steps": [
        "Notoriedad llega a gente nueva. Tráfico lleva a un destino. Interacción pide respuesta. Leads recoge datos. App busca instalaciones. Ventas busca una compra.",
        "Elige uno y continúa."
      ],
      "settings": [
        "Tras continuar, cambiar el objetivo exige una campaña nueva."
      ],
      "example": "Servicios elige Leads. Una tienda elige Ventas.",
      "tip": "Si la meta es WhatsApp, lee esa guía antes.",
      "warning": "Leads sin formulario no entra al CRM.",
      "faq": [
        {
          "q": "¿Qué objetivo encaja con un sitio?",
          "a": "Tráfico para visitas. Ventas si hay compra. Leads si hay formulario."
        },
        {
          "q": "¿Puedo elegir dos objetivos?",
          "a": "No en la misma campaña."
        }
      ],
      "related": [
        "first-campaign",
        "lead-forms",
        "whatsapp"
      ]
    },
    "pt-BR": {
      "title": "Objetivos da campanha",
      "summary": "Seis objetivos: reconhecimento, tráfego, engajamento, leads, promoção de app e vendas.",
      "keywords": [
        "objetivo"
      ],
      "purpose": "O objetivo diz o que conta como resultado.",
      "before": [
        "Você abriu criar campanha."
      ],
      "steps": [
        "Reconhecimento alcança gente nova. Tráfego leva a um destino. Engajamento pede resposta. Leads coleta dados. App busca instalações. Vendas busca uma compra.",
        "Escolha um e continue."
      ],
      "settings": [
        "Depois de continuar, trocar o objetivo exige uma campanha nova."
      ],
      "example": "Serviços escolhe Leads. Uma loja escolhe Vendas.",
      "tip": "Se a meta for WhatsApp, leia esse guia antes.",
      "warning": "Leads sem formulário não entra no CRM.",
      "faq": [
        {
          "q": "Qual objetivo combina com um site?",
          "a": "Tráfego para visitas. Vendas se há compra. Leads se há formulário."
        },
        {
          "q": "Posso escolher dois objetivos?",
          "a": "Não na mesma campanha."
        }
      ],
      "related": [
        "first-campaign",
        "lead-forms",
        "whatsapp"
      ]
    },
    "ar": {
      "title": "أهداف الحملة",
      "summary": "ستة أهداف: الوعي والزيارات والتفاعل والعملاء المحتملون وترويج التطبيق والمبيعات.",
      "keywords": [
        "هدف"
      ],
      "purpose": "الهدف يقول ما الذي يُعد نتيجة.",
      "before": [
        "فتحت إنشاء حملة."
      ],
      "steps": [
        "الوعي يصل إلى أناس جدد. الزيارات تقود إلى وجهة. التفاعل يطلب استجابة. العملاء المحتملون يجمعون بيانات. التطبيق يطلب تثبيتًا. المبيعات تطلب شراءً.",
        "اختر واحدًا وتابع."
      ],
      "settings": [
        "بعد المتابعة تغيير الهدف يعني حملة جديدة."
      ],
      "example": "الخدمات تختار العملاء المحتملين. المتجر يختار المبيعات.",
      "tip": "إذا كان الهدف واتساب فاقرأ دليل حملة واتساب قبل الاختيار.",
      "warning": "هدف العملاء المحتملين بلا نموذج لا يدخل إلى CRM.",
      "faq": [
        {
          "q": "أي هدف يناسب موقعًا؟",
          "a": "الزيارات للمشاهدات. المبيعات عند وجود شراء. العملاء المحتملون عند وجود نموذج."
        },
        {
          "q": "هل أختار هدفين؟",
          "a": "لا في الحملة نفسها."
        }
      ],
      "related": [
        "first-campaign",
        "lead-forms",
        "whatsapp"
      ]
    }
  },
  "meta/audience": {
    "he": {
      "title": "קהלי יעד ומיקומים",
      "summary": "בעורך מגדירים למי המודעה מוצגת ואיפה: פייסבוק, ובאינסטגרם רק אם הוא מחובר.",
      "keywords": [
        "קהל",
        "מיקום"
      ],
      "purpose": "קהל רחב מדי שורף תקציב. קהל צר מדי לא מציג את המודעה. המיקום תלוי בנכסים שחוברו.",
      "before": [
        "בחרתם מטרה והגעתם לעורך.",
        "העמוד מחובר."
      ],
      "steps": [
        "בעורך פתחו את אזור הקהל.",
        "הגדירו מיקום גיאוגרפי שתואם את העסק.",
        "הוסיפו שפה אם השדה קיים.",
        "באזור המיקומים השאירו פייסבוק. הוסיפו אינסטגרם רק אם החיבור מראה שהוא מחובר.",
        "שמרו לפני המעבר לתקציב."
      ],
      "settings": [
        "מיקום שאינו מחובר לא יופיע כזמין.",
        "שינוי קהל אחרי פרסום משנה את ההצגה מכאן והלאה, לא את הנתונים שכבר נצברו."
      ],
      "example": "סטודיו בעיר אחת בוחר את העיר ואת השפה של הלקוחות, ומשאיר אינסטגרם כבוי כי המסך אומר שהוא לא מחובר.",
      "tip": "התחילו מאזור השירות האמיתי. אפשר להרחיב אחרי שיש נתונים, לא לפני.",
      "warning": "קהל של כל הארץ עם תקציב יומי קטן מפזר את המודעה עד שהיא כמעט לא נראית.",
      "faq": [
        {
          "q": "למה אין אינסטגרם ברשימה?",
          "a": "הוא לא מחובר במסך חיבור Meta."
        },
        {
          "q": "אפשר קהל מקובץ?",
          "a": "רק אם השדה הזה מופיע בעורך. אם הוא לא שם, הגדירו מיקום ושפה מהשדות הקיימים."
        }
      ],
      "related": [
        "budget",
        "creative",
        "first-campaign"
      ]
    },
    "en": {
      "title": "Audience and placements",
      "summary": "In the editor you set who sees the ad and where: Facebook, and Instagram only if it is connected.",
      "keywords": [
        "audience",
        "placement"
      ],
      "purpose": "An audience that is too wide spends the budget. An audience that is too narrow does not deliver. Placements depend on the assets you connected.",
      "before": [
        "You chose an objective and reached the editor.",
        "The Page is connected."
      ],
      "steps": [
        "In the editor open the audience area.",
        "Set a location that matches the business.",
        "Add a language when that field is present.",
        "In placements keep Facebook. Add Instagram only if connection shows it is connected.",
        "Save before you move to budget."
      ],
      "settings": [
        "A placement that is not connected is not offered.",
        "Changing the audience after publish affects delivery from now on, not the numbers already collected."
      ],
      "example": "A studio in one city selects that city and the customers' language, and leaves Instagram off because the screen says it is not connected.",
      "tip": "Start with the real service area. Widen it after you have results, not before.",
      "warning": "A whole-country audience with a small daily budget spreads the ad until it is barely seen.",
      "faq": [
        {
          "q": "Why is Instagram missing?",
          "a": "It is not connected on the Meta connection screen."
        },
        {
          "q": "Can I upload an audience file?",
          "a": "Only when that field is in the editor. If it is not there, set location and language with the fields that exist."
        }
      ],
      "related": [
        "budget",
        "creative",
        "first-campaign"
      ]
    },
    "es": {
      "title": "Público y ubicaciones",
      "summary": "En el editor defines quién ve el anuncio y dónde.",
      "keywords": [
        "público"
      ],
      "purpose": "Un público demasiado amplio gasta. Uno estrecho no entrega.",
      "before": [
        "Elegiste objetivo y estás en el editor."
      ],
      "steps": [
        "Define la ubicación geográfica.",
        "Añade idioma si el campo está.",
        "Deja Facebook. Añade Instagram solo si está conectado.",
        "Guarda."
      ],
      "settings": [
        "Un cambio de público no reescribe los datos ya acumulados."
      ],
      "example": "Eliges la ciudad y dejas Instagram apagado si no está conectado.",
      "tip": "Empieza por la zona real de servicio.",
      "warning": "Un país entero con poco presupuesto diluye el anuncio.",
      "faq": [
        {
          "q": "¿Por qué no está Instagram?",
          "a": "No está conectado."
        },
        {
          "q": "¿Puedo subir un archivo de público?",
          "a": "Solo si el campo está en el editor."
        }
      ],
      "related": [
        "budget",
        "creative",
        "first-campaign"
      ]
    },
    "pt-BR": {
      "title": "Público e posicionamentos",
      "summary": "No editor você define quem vê o anúncio e onde.",
      "keywords": [
        "público"
      ],
      "purpose": "Um público largo demais gasta. Um estreito demais não entrega.",
      "before": [
        "Você escolheu o objetivo e está no editor."
      ],
      "steps": [
        "Defina a localização.",
        "Adicione idioma se o campo existir.",
        "Deixe o Facebook. Adicione o Instagram só se estiver conectado.",
        "Salve."
      ],
      "settings": [
        "Uma mudança de público não reescreve os números já acumulados."
      ],
      "example": "Você escolhe a cidade e deixa o Instagram desligado se não estiver conectado.",
      "tip": "Comece pela área real de atendimento.",
      "warning": "Um país inteiro com pouco orçamento dilui o anúncio.",
      "faq": [
        {
          "q": "Por que o Instagram não está?",
          "a": "Não está conectado."
        },
        {
          "q": "Posso enviar um arquivo de público?",
          "a": "Só se o campo estiver no editor."
        }
      ],
      "related": [
        "budget",
        "creative",
        "first-campaign"
      ]
    },
    "ar": {
      "title": "الجمهور وأماكن العرض",
      "summary": "في المحرر تحدد من يرى الإعلان وأين.",
      "keywords": [
        "جمهور"
      ],
      "purpose": "جمهور واسع يهدر الميزانية. جمهور ضيق لا يعرض الإعلان.",
      "before": [
        "اخترت الهدف ووصلت إلى المحرر."
      ],
      "steps": [
        "حدّد الموقع الجغرافي.",
        "أضف اللغة إذا وُجد الحقل.",
        "أبقِ فيسبوك. أضف إنستغرام فقط إذا كان مربوطًا.",
        "احفظ."
      ],
      "settings": [
        "تغيير الجمهور لا يعيد كتابة الأرقام السابقة."
      ],
      "example": "تختار المدينة وتترك إنستغرام مغلقًا إذا لم يكن مربوطًا.",
      "tip": "ابدأ بمنطقة الخدمة الحقيقية.",
      "warning": "بلد كامل بميزانية صغيرة يبعثر الإعلان.",
      "faq": [
        {
          "q": "لماذا إنستغرام غير موجود؟",
          "a": "غير مربوط في شاشة الربط."
        },
        {
          "q": "هل أرفع ملف جمهور؟",
          "a": "فقط إذا ظهر الحقل في المحرر."
        }
      ],
      "related": [
        "budget",
        "creative",
        "first-campaign"
      ]
    }
  },
  "meta/budget": {
    "he": {
      "title": "תקציב ולוח זמנים",
      "summary": "בעורך קובעים תקציב יומי או כולל ותאריכי התחלה וסיום. בלי פרסום אין הוצאה.",
      "keywords": [
        "תקציב",
        "לוח זמנים"
      ],
      "purpose": "התקציב מגביל כמה Meta יכולה להוציא. לוח הזמנים קובע מתי ההצגה מתחילה ונגמרת.",
      "before": [
        "הקמפיין בעורך, אחרי בחירת מטרה."
      ],
      "steps": [
        "פתחו את אזור התקציב.",
        "בחרו תקציב יומי אם רוצים תקרה לכל יום, או תקציב כולל אם השדה מציע זאת.",
        "הזינו סכום שאתם מוכנים להוציא בתקופת הניסיון.",
        "הגדירו תאריך התחלה. הוסיפו תאריך סיום אם אינכם רוצים קמפיין פתוח.",
        "שמרו. ההוצאה מתחילה רק אחרי פרסום."
      ],
      "settings": [
        "בסקירה אפשר לבחור טווח תאריכים כדי לקרוא הוצאה, לא כדי לשנות את התקציב.",
        "שינוי תקציב נעשה בעריכת הקמפיין."
      ],
      "example": "תקציב יומי קטן לשלושה ימים, עם תאריך סיום. ביום הרביעי הקמפיין לא ממשיך להוציא.",
      "tip": "קבעו תאריך סיום לניסיון הראשון גם אם אחר כך תהפכו אותו לקבוע.",
      "warning": "תקציב בלי תאריך סיום ממשיך עד שתשהו את הקמפיין או עד שהתקציב הכולל ייגמר.",
      "faq": [
        {
          "q": "למה יש הוצאה בלי לידים?",
          "a": "התקציב קונה הצגה. ליד מגיע רק במטרת לידים ועם טופס או יעד תקינים."
        },
        {
          "q": "איפה משנים סכום אחרי הפרסום?",
          "a": "בעריכת הקמפיין, באזור התקציב, ואז שמירה."
        }
      ],
      "related": [
        "audience",
        "manage",
        "metrics"
      ]
    },
    "en": {
      "title": "Budget and schedule",
      "summary": "In the editor you set a daily or lifetime budget and start and end dates. Without publishing there is no spend.",
      "keywords": [
        "budget",
        "schedule"
      ],
      "purpose": "The budget caps what Meta can spend. The schedule sets when delivery starts and stops.",
      "before": [
        "The campaign is in the editor, after an objective was chosen."
      ],
      "steps": [
        "Open the budget area.",
        "Choose a daily budget for a cap each day, or a lifetime budget when that field is offered.",
        "Enter an amount you are willing to spend during the trial.",
        "Set a start date. Add an end date if you do not want an open-ended campaign.",
        "Save. Spend starts only after you publish."
      ],
      "settings": [
        "Overview has a date range for reading spend. It does not change the budget.",
        "A budget change is made by editing the campaign."
      ],
      "example": "A small daily budget for three days, with an end date. On the fourth day the campaign does not keep spending.",
      "tip": "Set an end date for the first trial even if you later make it ongoing.",
      "warning": "A budget with no end date continues until you pause the campaign or the lifetime budget runs out.",
      "faq": [
        {
          "q": "Why is there spend without leads?",
          "a": "The budget buys delivery. A lead arrives only with the Leads objective and a working form or destination."
        },
        {
          "q": "Where do I change the amount after publishing?",
          "a": "Edit the campaign, in the budget area, then save."
        }
      ],
      "related": [
        "audience",
        "manage",
        "metrics"
      ]
    },
    "es": {
      "title": "Presupuesto y calendario",
      "summary": "Defines presupuesto y fechas. Sin publicar no hay gasto.",
      "keywords": [
        "presupuesto"
      ],
      "purpose": "El presupuesto limita el gasto. El calendario fija el inicio y el fin.",
      "before": [
        "La campaña está en el editor."
      ],
      "steps": [
        "Elige presupuesto diario o total si el campo está.",
        "Pon una cifra de prueba.",
        "Define inicio y, si quieres, fin.",
        "El gasto empieza al publicar."
      ],
      "settings": [
        "El rango de la vista no cambia el presupuesto."
      ],
      "example": "Tres días con fecha de fin. Al cuarto día no sigue el gasto.",
      "tip": "Pon fecha de fin en la primera prueba.",
      "warning": "Sin fecha de fin sigue hasta que pauses o se acabe el total.",
      "faq": [
        {
          "q": "¿Por qué hay gasto sin leads?",
          "a": "El gasto compra entrega. El lead exige objetivo y formulario."
        },
        {
          "q": "¿Dónde cambio el importe?",
          "a": "Edita la campaña y guarda."
        }
      ],
      "related": [
        "audience",
        "manage",
        "metrics"
      ]
    },
    "pt-BR": {
      "title": "Orçamento e calendário",
      "summary": "Você define orçamento e datas. Sem publicar não há gasto.",
      "keywords": [
        "orçamento"
      ],
      "purpose": "O orçamento limita o gasto. O calendário fixa o início e o fim.",
      "before": [
        "A campanha está no editor."
      ],
      "steps": [
        "Escolha orçamento diário ou total se o campo existir.",
        "Coloque um valor de teste.",
        "Defina início e, se quiser, fim.",
        "O gasto começa ao publicar."
      ],
      "settings": [
        "O intervalo da visão não muda o orçamento."
      ],
      "example": "Três dias com data de fim. No quarto dia o gasto para.",
      "tip": "Coloque data de fim no primeiro teste.",
      "warning": "Sem data de fim continua até você pausar ou acabar o total.",
      "faq": [
        {
          "q": "Por que há gasto sem leads?",
          "a": "O gasto compra entrega. O lead exige objetivo e formulário."
        },
        {
          "q": "Onde mudo o valor?",
          "a": "Edite a campanha e salve."
        }
      ],
      "related": [
        "audience",
        "manage",
        "metrics"
      ]
    },
    "ar": {
      "title": "الميزانية والجدول",
      "summary": "تحدد الميزانية والتواريخ. بلا نشر لا يوجد إنفاق.",
      "keywords": [
        "ميزانية"
      ],
      "purpose": "الميزانية تحد الإنفاق. الجدول يحدد البداية والنهاية.",
      "before": [
        "الحملة في المحرر."
      ],
      "steps": [
        "اختر ميزانية يومية أو إجمالية إذا وُجد الحقل.",
        "أدخل مبلغ التجربة.",
        "حدّد البداية ونهاية إذا أردت.",
        "الإنفاق يبدأ عند النشر."
      ],
      "settings": [
        "نطاق العرض لا يغيّر الميزانية."
      ],
      "example": "ثلاثة أيام مع تاريخ نهاية. في اليوم الرابع يتوقف الإنفاق.",
      "tip": "ضع تاريخ نهاية للتجربة الأولى.",
      "warning": "بلا تاريخ نهاية يستمر حتى توقف الحملة أو تنفد الميزانية.",
      "faq": [
        {
          "q": "لماذا يوجد إنفاق بلا عملاء محتملين؟",
          "a": "الإنفاق يشتري عرضًا. المحتمل يحتاج الهدف والنموذج."
        },
        {
          "q": "أين أغيّر المبلغ بعد النشر؟",
          "a": "عدّل الحملة في الميزانية ثم احفظ."
        }
      ],
      "related": [
        "audience",
        "manage",
        "metrics"
      ]
    }
  },
  "meta/creative": {
    "he": {
      "title": "יצירת מודעה וקריאייטיב",
      "summary": "המודעה כוללת טקסט, מדיה וכפתור. יוצרים אותה בעורך אחרי הקהל והתקציב, תחת הקמפיין.",
      "keywords": [
        "מודעה",
        "קריאייטיב"
      ],
      "purpose": "בלי מודעה הקמפיין לא מוצג. המודעה היא מה שהאדם רואה, והיעד הוא לאן הוא מגיע.",
      "before": [
        "יש קמפיין בעורך.",
        "יש תמונה או סרטון שמותר לכם להשתמש בהם, וטקסט של העסק."
      ],
      "steps": [
        "בעורך עברו לאזור המודעה. אם צריך קבוצת מודעות חדשה תחת קמפיין קיים, השתמשו ביצירת קבוצת מודעות או מודעה אחרי בחירת הקמפיין.",
        "כתבו טקסט ראשי קצר שמסביר את ההצעה.",
        "העלו מדיה.",
        "בחרו את היעד: עמוד, אתר, טופס או WhatsApp, לפי המטרה.",
        "שמרו ובדקו תצוגה מקדימה אם היא מוצגת, ואז פרסמו."
      ],
      "settings": [
        "יצירת קבוצת מודעות או מודעה דורשת קמפיין קיים שנבחר קודם.",
        "היעד חייב להתאים למטרה. טופס לידים שייך למטרת לידים."
      ],
      "example": "מודעה עם תמונת השירות, משפט אחד, וכפתור לאתר או לטופס. אין מחיר שלא מופיע באתר.",
      "tip": "השתמשו באותה הצעה בטקסט וביעד. פער ביניהם מוריד תגובה.",
      "warning": "אל תעלו מדיה שאין לכם זכות להשתמש בה, ואל תבטיחו תוצאה שהעסק לא יכול לקיים.",
      "faq": [
        {
          "q": "איפה מוסיפים מודעה לקמפיין קיים?",
          "a": "בחרו את הקמפיין ואז יצירת קבוצת מודעות או מודעה."
        },
        {
          "q": "התצוגה המקדימה לא נטענת.",
          "a": "שמרו את המודעה ורעננו. אם העמוד לא מחובר, חברו אותו קודם."
        }
      ],
      "related": [
        "lead-forms",
        "audience",
        "first-campaign"
      ]
    },
    "en": {
      "title": "Create the ad and the creative",
      "summary": "The ad includes text, media, and a button. You create it in the editor after audience and budget, under the campaign.",
      "keywords": [
        "ad",
        "creative"
      ],
      "purpose": "Without an ad the campaign does not deliver. The ad is what the person sees, and the destination is where they go.",
      "before": [
        "There is a campaign in the editor.",
        "You have an image or video you may use, and the business wording."
      ],
      "steps": [
        "In the editor open the ad area. To add an ad set or an ad under an existing campaign, use Create ad set or ad after you select that campaign.",
        "Write a short primary text that states the offer.",
        "Upload media.",
        "Choose the destination: Page, site, form, or WhatsApp, according to the objective.",
        "Save, check the preview when it is shown, then publish."
      ],
      "settings": [
        "Create ad set or ad requires an existing campaign selected first.",
        "The destination must match the objective. A lead form belongs to the Leads objective."
      ],
      "example": "An ad with a photo of the service, one sentence, and a button to the site or the form. No price that is not on the site.",
      "tip": "Use the same offer in the text and at the destination. A gap between them lowers response.",
      "warning": "Do not upload media you do not have the right to use, and do not promise a result the business cannot deliver.",
      "faq": [
        {
          "q": "Where do I add an ad to an existing campaign?",
          "a": "Select the campaign, then Create ad set or ad."
        },
        {
          "q": "The preview does not load.",
          "a": "Save the ad and refresh. If the Page is not connected, connect it first."
        }
      ],
      "related": [
        "lead-forms",
        "audience",
        "first-campaign"
      ]
    },
    "es": {
      "title": "Crear el anuncio y el creativo",
      "summary": "El anuncio incluye texto, medio y botón.",
      "keywords": [
        "anuncio"
      ],
      "purpose": "Sin anuncio no hay entrega.",
      "before": [
        "Tienes una imagen o un vídeo permitidos."
      ],
      "steps": [
        "Escribe un texto corto y sube el medio.",
        "Elige el destino según el objetivo.",
        "Guarda y publica."
      ],
      "settings": [
        "El destino debe coincidir con el objetivo."
      ],
      "example": "Una foto, una frase y un botón al sitio o al formulario.",
      "tip": "La oferta del texto y la del destino deben coincidir.",
      "warning": "No subas medios sin derecho de uso.",
      "faq": [
        {
          "q": "¿Dónde añado un anuncio a una campaña?",
          "a": "Selecciona la campaña y luego crear conjunto o anuncio."
        },
        {
          "q": "La vista previa no carga.",
          "a": "Guarda y actualiza. Conecta la Página si falta."
        }
      ],
      "related": [
        "lead-forms",
        "audience",
        "first-campaign"
      ]
    },
    "pt-BR": {
      "title": "Criar o anúncio e o criativo",
      "summary": "O anúncio inclui texto, mídia e botão.",
      "keywords": [
        "anúncio"
      ],
      "purpose": "Sem anúncio não há entrega.",
      "before": [
        "Você tem uma imagem ou um vídeo permitidos."
      ],
      "steps": [
        "Escreva um texto curto e envie a mídia.",
        "Escolha o destino conforme o objetivo.",
        "Salve e publique."
      ],
      "settings": [
        "O destino deve combinar com o objetivo."
      ],
      "example": "Uma foto, uma frase e um botão para o site ou o formulário.",
      "tip": "A oferta do texto e a do destino devem coincidir.",
      "warning": "Não envie mídia sem direito de uso.",
      "faq": [
        {
          "q": "Onde adiciono um anúncio a uma campanha?",
          "a": "Selecione a campanha e depois criar conjunto ou anúncio."
        },
        {
          "q": "A prévia não carrega.",
          "a": "Salve e atualize. Conecte a Página se faltar."
        }
      ],
      "related": [
        "lead-forms",
        "audience",
        "first-campaign"
      ]
    },
    "ar": {
      "title": "إنشاء الإعلان والمحتوى",
      "summary": "الإعلان يتضمن نصًا ووسائط وزرًا.",
      "keywords": [
        "إعلان"
      ],
      "purpose": "بلا إعلان لا يوجد عرض.",
      "before": [
        "لديك صورة أو فيديو مسموح باستخدامه."
      ],
      "steps": [
        "اكتب نصًا قصيرًا وارفع الوسائط.",
        "اختر الوجهة حسب الهدف.",
        "احفظ وانشر."
      ],
      "settings": [
        "الوجهة يجب أن تطابق الهدف."
      ],
      "example": "صورة وجملة وزر إلى الموقع أو النموذج.",
      "tip": "يجب أن يتطابق العرض في النص والوجهة.",
      "warning": "لا ترفع وسائط بلا حق استخدام.",
      "faq": [
        {
          "q": "أين أضيف إعلانًا لحملة قائمة؟",
          "a": "اختر الحملة ثم إنشاء مجموعة إعلانات أو إعلان."
        },
        {
          "q": "المعاينة لا تُحمَّل.",
          "a": "احفظ وحدّث. اربط الصفحة إذا نقصت."
        }
      ],
      "related": [
        "lead-forms",
        "audience",
        "first-campaign"
      ]
    }
  },
  "meta/lead-forms": {
    "he": {
      "title": "יצירת טופסי לידים",
      "summary": "טופס לידים שייך למטרת לידים. מי שממלא אותו נכנס ל־CRM כשחיבור הלידים פעיל.",
      "keywords": [
        "טופס לידים"
      ],
      "purpose": "הטופס אוסף שם וטלפון או אימייל מתוך המודעה, בלי שהאדם יעזוב לפייסבוק.",
      "before": [
        "המטרה היא לידים.",
        "עמוד הפייסבוק מחובר."
      ],
      "steps": [
        "בחרו מטרת לידים ביצירת הקמפיין.",
        "באזור המודעה בחרו טופס לידים כיעד.",
        "הגדירו את השדות: שם, וטלפון או אימייל.",
        "שמרו את הטופס עם המודעה.",
        "אחרי פרסום, טופס שנשלח אמור להופיע בלידים ב־CRM."
      ],
      "settings": [
        "שדה חובה בלי הסבר מוריד השלמה.",
        "הטופס משויך לעמוד המחובר.",
        "ליד בלי טלפון ובלי אימייל קשה להמשך טיפול."
      ],
      "example": "טופס עם שם וטלפון על מודעת שירות. אחרי שליחה מופיע ב־CRM ליד עם מקור המודעה ושם הקמפיין.",
      "tip": "שני שדות עדיפים על טופס ארוך בניסיון הראשון.",
      "warning": "טופס על מטרה שאינה לידים לא ייאסף כליד ממודעה.",
      "faq": [
        {
          "q": "הטופס נשלח ואין ליד.",
          "a": "רעננו את לידים ונקו סינון. ודאו שהקמפיין פורסם ושהטופס מחובר למטרת לידים."
        },
        {
          "q": "אפשר שדה הודעה?",
          "a": "כן, אם השדה מופיע בהגדרת הטופס. השאירו שם ודרך קשר כשדות הראשונים."
        }
      ],
      "related": [
        "objectives",
        "crm-leads",
        "creative"
      ]
    },
    "en": {
      "title": "Create lead forms",
      "summary": "A lead form belongs to the Leads objective. A person who submits it enters the CRM when lead delivery is active.",
      "keywords": [
        "lead form"
      ],
      "purpose": "The form collects a name and a phone or email from the ad, without sending the person away from Facebook.",
      "before": [
        "The objective is Leads.",
        "The Facebook Page is connected."
      ],
      "steps": [
        "Choose the Leads objective when you create the campaign.",
        "In the ad area choose a lead form as the destination.",
        "Set the fields: name, and phone or email.",
        "Save the form with the ad.",
        "After you publish, a submitted form should appear in CRM leads."
      ],
      "settings": [
        "A required field with no explanation lowers completion.",
        "The form is attached to the connected Page.",
        "A lead with neither phone nor email is hard to follow up."
      ],
      "example": "A form with name and phone on a service ad. After submit, the CRM shows a lead with the ad source and the campaign name.",
      "tip": "Two fields are better than a long form on the first trial.",
      "warning": "A form on an objective other than Leads will not be collected as an ad lead.",
      "faq": [
        {
          "q": "The form was submitted and there is no lead.",
          "a": "Refresh Leads and clear filters. Confirm the campaign is published and the form is on the Leads objective."
        },
        {
          "q": "Can I add a message field?",
          "a": "Yes, when that field is in the form settings. Keep name and a contact method as the first fields."
        }
      ],
      "related": [
        "objectives",
        "crm-leads",
        "creative"
      ]
    },
    "es": {
      "title": "Crear formularios de leads",
      "summary": "El formulario pertenece al objetivo Leads y entra al CRM si la entrega está activa.",
      "keywords": [
        "formulario"
      ],
      "purpose": "Recoge nombre y teléfono o correo desde el anuncio.",
      "before": [
        "El objetivo es Leads y la Página está conectada."
      ],
      "steps": [
        "Elige el objetivo Leads y el formulario como destino.",
        "Pide nombre y teléfono o correo.",
        "Tras publicar, el envío debe aparecer en el CRM."
      ],
      "settings": [
        "Pide al menos teléfono o correo."
      ],
      "example": "El lead llega con el origen del anuncio.",
      "tip": "Dos campos bastan en la primera prueba.",
      "warning": "Un formulario en otro objetivo no se recoge como lead.",
      "faq": [
        {
          "q": "Se envió el formulario y no hay lead.",
          "a": "Actualiza Leads y limpia el filtro."
        },
        {
          "q": "¿Puedo añadir un mensaje?",
          "a": "Sí, si el campo está. Deja nombre y contacto primero."
        }
      ],
      "related": [
        "objectives",
        "crm-leads",
        "creative"
      ]
    },
    "pt-BR": {
      "title": "Criar formulários de leads",
      "summary": "O formulário pertence ao objetivo Leads e entra no CRM se a entrega estiver ativa.",
      "keywords": [
        "formulário"
      ],
      "purpose": "Coleta nome e telefone ou e-mail a partir do anúncio.",
      "before": [
        "O objetivo é Leads e a Página está conectada."
      ],
      "steps": [
        "Escolha o objetivo Leads e o formulário como destino.",
        "Peça nome e telefone ou e-mail.",
        "Após publicar, o envio deve aparecer no CRM."
      ],
      "settings": [
        "Peça pelo menos telefone ou e-mail."
      ],
      "example": "O lead chega com a origem do anúncio.",
      "tip": "Dois campos bastam no primeiro teste.",
      "warning": "Um formulário em outro objetivo não é coletado como lead.",
      "faq": [
        {
          "q": "O formulário foi enviado e não há lead.",
          "a": "Atualize Leads e limpe o filtro."
        },
        {
          "q": "Posso adicionar uma mensagem?",
          "a": "Sim, se o campo existir. Deixe nome e contato primeiro."
        }
      ],
      "related": [
        "objectives",
        "crm-leads",
        "creative"
      ]
    },
    "ar": {
      "title": "إنشاء نماذج العملاء المحتملين",
      "summary": "النموذج يتبع هدف العملاء المحتملين ويدخل إلى CRM إذا كان التسليم نشطًا.",
      "keywords": [
        "نموذج"
      ],
      "purpose": "يجمع الاسم والهاتف أو البريد من الإعلان.",
      "before": [
        "الهدف هو العملاء المحتملون والصفحة مربوطة."
      ],
      "steps": [
        "اختر هدف العملاء المحتملين والنموذج كوجهة.",
        "اطلب الاسم والهاتف أو البريد.",
        "بعد النشر يجب أن يظهر الإرسال في CRM."
      ],
      "settings": [
        "اطلب على الأقل هاتفًا أو بريدًا."
      ],
      "example": "يصل المحتمل مع مصدر الإعلان.",
      "tip": "حقلان أفضل من نموذج طويل في التجربة الأولى.",
      "warning": "نموذج على هدف آخر لا يُجمع كعميل محتمل من الإعلان.",
      "faq": [
        {
          "q": "أُرسل النموذج ولا يوجد محتمل.",
          "a": "حدّث المحتملين وامسح التصفية."
        },
        {
          "q": "هل أضيف حقل رسالة؟",
          "a": "نعم إذا ظهر الحقل. أبقِ الاسم ووسيلة التواصل أولًا."
        }
      ],
      "related": [
        "objectives",
        "crm-leads",
        "creative"
      ]
    }
  },
  "meta/whatsapp": {
    "he": {
      "title": "קמפיין שמוביל ל־WhatsApp",
      "summary": "אפשר לכוון מודעה לשיחת WhatsApp רק כשהמספר מחובר והיעד הזה מופיע בעורך.",
      "keywords": [
        "WhatsApp",
        "קמפיין"
      ],
      "purpose": "המודעה פותחת שיחה במספר העסק במקום טופס או אתר.",
      "before": [
        "WhatsApp API מחובר במספר.",
        "חשבון המודעות והעמוד מחוברים.",
        "היעד WhatsApp מופיע בעורך."
      ],
      "steps": [
        "חברו מספר ב־WhatsApp API.",
        "צרו קמפיין ובחרו מטרה שמאפשרת יעד של שיחה, לפי מה שהעורך מציג.",
        "במודעה בחרו את יעד WhatsApp.",
        "כתבו טקסט שמבקש מהאדם לכתוב, כדי שייפתח חלון 24 השעות.",
        "פרסמו ובדקו שיחה נכנסת בתיבה."
      ],
      "settings": [
        "בלי מספר מחובר היעד לא זמין.",
        "שיחה שנפתחה מאפשרת תשובה חופשית ל־24 שעות.",
        "ליד ב־CRM נוצר אם החיבור שומר את הפנייה, לא מכל צפייה."
      ],
      "example": "מודעה מזמינה לכתוב בוואטסאפ לתיאום. התיבה מציגה את ההודעה, ועונים בתוך החלון.",
      "tip": "בטקסט בקשו משפט פתיחה ברור, למשל את סוג השירות, כדי שהשיחה לא תיפתח ריקה.",
      "warning": "אם היעד WhatsApp לא מופיע בעורך, אל תבטיחו כפתור כזה במודעה. חברו את המספר קודם.",
      "faq": [
        {
          "q": "השיחה הגיעה ואין ליד.",
          "a": "השיחה נמצאת בתיבה. ליד ב־CRM נוסף רק אם המקור שמר פרטים. עדכנו את ה־CRM מהשיחה אם צריך מעקב."
        },
        {
          "q": "אפשר גם טופס וגם WhatsApp?",
          "a": "לא באותה מודעה. בחרו יעד אחד. לקמפיין שני צרו קמפיין נפרד."
        }
      ],
      "related": [
        "objectives",
        "creative",
        "page-instagram"
      ]
    },
    "en": {
      "title": "A campaign that opens WhatsApp",
      "summary": "You can point an ad at a WhatsApp chat only when the number is connected and that destination appears in the editor.",
      "keywords": [
        "whatsapp",
        "campaign"
      ],
      "purpose": "The ad opens a chat on the business number instead of a form or a site.",
      "before": [
        "WhatsApp API is connected.",
        "The ad account and Page are connected.",
        "The WhatsApp destination appears in the editor."
      ],
      "steps": [
        "Connect a number in WhatsApp API.",
        "Create a campaign and choose an objective that allows a chat destination, according to what the editor shows.",
        "On the ad, choose the WhatsApp destination.",
        "Write text that asks the person to send a message, so the 24-hour window opens.",
        "Publish and check the inbox for an incoming thread."
      ],
      "settings": [
        "Without a connected number the destination is unavailable.",
        "An opened chat allows a free reply for 24 hours.",
        "A CRM lead is created when the connection stores the inquiry, not from every view."
      ],
      "example": "An ad invites people to write on WhatsApp to schedule. The inbox shows the message, and you reply inside the window.",
      "tip": "In the text, ask for a clear opening line, such as the service type, so the chat does not open empty.",
      "warning": "If the WhatsApp destination is not in the editor, do not promise that button in the ad. Connect the number first.",
      "faq": [
        {
          "q": "The chat arrived and there is no lead.",
          "a": "The thread is in the inbox. A CRM lead is added only when the source stored details. Update the CRM from the chat if you need a follow-up."
        },
        {
          "q": "Can I use both a form and WhatsApp?",
          "a": "Not on the same ad. Pick one destination. For a second path, create a separate campaign."
        }
      ],
      "related": [
        "objectives",
        "creative",
        "page-instagram"
      ]
    },
    "es": {
      "title": "Una campaña que abre WhatsApp",
      "summary": "Puedes dirigir el anuncio a WhatsApp si el número está conectado y el destino aparece.",
      "keywords": [
        "whatsapp"
      ],
      "purpose": "El anuncio abre un chat en lugar de un formulario o un sitio.",
      "before": [
        "WhatsApp está conectado y el destino aparece en el editor."
      ],
      "steps": [
        "Conecta el número.",
        "Elige el destino WhatsApp en el anuncio.",
        "Pide que escriban, para abrir la ventana.",
        "Publica y mira la bandeja."
      ],
      "settings": [
        "Sin número el destino no está.",
        "La respuesta libre dura 24 horas."
      ],
      "example": "La bandeja muestra el mensaje y respondes dentro de la ventana.",
      "tip": "Pide una frase de apertura clara.",
      "warning": "Si el destino no está, no lo prometas en el texto.",
      "faq": [
        {
          "q": "Llegó el chat y no hay lead.",
          "a": "La conversación está en la bandeja."
        },
        {
          "q": "¿Puedo usar formulario y WhatsApp?",
          "a": "No en el mismo anuncio."
        }
      ],
      "related": [
        "objectives",
        "creative",
        "page-instagram"
      ]
    },
    "pt-BR": {
      "title": "Uma campanha que abre o WhatsApp",
      "summary": "Você pode apontar o anúncio ao WhatsApp se o número estiver conectado e o destino aparecer.",
      "keywords": [
        "whatsapp"
      ],
      "purpose": "O anúncio abre um chat em vez de um formulário ou um site.",
      "before": [
        "O WhatsApp está conectado e o destino aparece no editor."
      ],
      "steps": [
        "Conecte o número.",
        "Escolha o destino WhatsApp no anúncio.",
        "Peça que escrevam, para abrir a janela.",
        "Publique e veja a caixa."
      ],
      "settings": [
        "Sem número o destino não aparece.",
        "A resposta livre dura 24 horas."
      ],
      "example": "A caixa mostra a mensagem e você responde dentro da janela.",
      "tip": "Peça uma frase de abertura clara.",
      "warning": "Se o destino não estiver, não o prometa no texto.",
      "faq": [
        {
          "q": "O chat chegou e não há lead.",
          "a": "A conversa está na caixa."
        },
        {
          "q": "Posso usar formulário e WhatsApp?",
          "a": "Não no mesmo anúncio."
        }
      ],
      "related": [
        "objectives",
        "creative",
        "page-instagram"
      ]
    },
    "ar": {
      "title": "حملة تفتح واتساب",
      "summary": "يمكنك توجيه الإعلان إلى واتساب إذا كان الرقم مربوطًا وظهرت الوجهة.",
      "keywords": [
        "واتساب"
      ],
      "purpose": "الإعلان يفتح محادثة بدل نموذج أو موقع.",
      "before": [
        "واتساب مربوط والوجهة ظاهرة في المحرر."
      ],
      "steps": [
        "اربط الرقم.",
        "اختر وجهة واتساب في الإعلان.",
        "اطلب أن يكتب الشخص لتُفتح النافذة.",
        "انشر وراجع الصندوق."
      ],
      "settings": [
        "بلا رقم الوجهة غير متاحة.",
        "الرد الحر يستمر 24 ساعة."
      ],
      "example": "يعرض الصندوق الرسالة وترد داخل النافذة.",
      "tip": "اطلب جملة افتتاح واضحة.",
      "warning": "إذا لم تظهر الوجهة فلا تعد بها في النص.",
      "faq": [
        {
          "q": "وصلت المحادثة ولا يوجد محتمل.",
          "a": "المحادثة في الصندوق."
        },
        {
          "q": "هل أستخدم نموذجًا وواتساب معًا؟",
          "a": "لا في الإعلان نفسه."
        }
      ],
      "related": [
        "objectives",
        "creative",
        "page-instagram"
      ]
    }
  },
  "meta/crm-leads": {
    "he": {
      "title": "קליטת לידים ב־CRM",
      "summary": "ליד מטופס מודעה נכנס לטבלת הלידים עם מקור המודעה ושם הקמפיין כשהוא נשלח.",
      "keywords": [
        "CRM",
        "ליד",
        "קמפיין"
      ],
      "purpose": "הקליטה סוגרת את המעגל: המודעה מביאה פנייה, וה־CRM הוא המקום לטפל בה.",
      "before": [
        "הקמפיין במטרת לידים פורסם.",
        "יש טופס פעיל.",
        "יש גישה ל־CRM."
      ],
      "steps": [
        "אחרי פרסום פתחו מערכת CRM ואז לידים.",
        "נקו חיפוש וסינון.",
        "אתרו שורה עם מקור המודעה ועם שם הקמפיין בעמודות.",
        "פתחו את הכרטיס ובדקו שם וטלפון או אימייל.",
        "עדכנו סטטוס מחדש לשלב הטיפול הראשון."
      ],
      "settings": [
        "המקור והקמפיין מגיעים עם הליד. אל תשנו אותם ידנית.",
        "ליד מאתר מסומן website ואינו מחליף ליד ממודעה."
      ],
      "example": "טופס נשלח בשם מאיה. בלידים מופיעה שורה עם הטלפון, מקור המודעה ושם הקמפיין, בסטטוס חדש.",
      "tip": "הציגו את עמודות מקור וקמפיין דרך עמודות, כדי לא לבלבל ליד מאתר עם ליד ממודעה.",
      "warning": "צפייה במודעה אינה ליד. רק שליחת טופס, או פנייה שנשמרת, יוצרת שורה.",
      "faq": [
        {
          "q": "יש לידים ב־Meta ואין ב־CRM.",
          "a": "רעננו לידים ונקו סינון. אם עדיין חסר, בדקו שהטופס על הקמפיין שפורסם ופנו לתמיכה עם שם הקמפיין."
        },
        {
          "q": "השם ריק.",
          "a": "הטופס לא דרש שם, או שהאדם לא מילא. הוסיפו שם כשדה בטופס הבא."
        }
      ],
      "related": [
        "lead-forms",
        "metrics",
        "objectives"
      ]
    },
    "en": {
      "title": "Leads arriving in the CRM",
      "summary": "A lead from an ad form enters the leads table with the ad source and the campaign name when Meta sends them.",
      "keywords": [
        "crm",
        "lead",
        "campaign"
      ],
      "purpose": "Delivery closes the loop: the ad brings the inquiry, and the CRM is where you handle it.",
      "before": [
        "A Leads campaign is published.",
        "A form is active.",
        "You can open the CRM."
      ],
      "steps": [
        "After publishing, open CRM, then Leads.",
        "Clear search and filters.",
        "Find a row with the ad source and the campaign name in the columns.",
        "Open the card and check the name and phone or email.",
        "Update the status from New to the first handling stage."
      ],
      "settings": [
        "Source and campaign arrive with the lead. Do not edit them by hand.",
        "A website lead is marked website and does not replace an ad lead."
      ],
      "example": "A form is submitted under the name Maya. Leads shows a row with the phone, the ad source, and the campaign name, status New.",
      "tip": "Show the Source and Campaign columns through Columns, so you do not mix a site lead with an ad lead.",
      "warning": "An ad view is not a lead. Only a form submit, or an inquiry that is stored, creates a row.",
      "faq": [
        {
          "q": "Meta shows leads and the CRM does not.",
          "a": "Refresh Leads and clear filters. If it is still missing, confirm the form is on the published campaign and contact support with the campaign name."
        },
        {
          "q": "The name is empty.",
          "a": "The form did not require a name, or the person left it blank. Add name as a field on the next form."
        }
      ],
      "related": [
        "lead-forms",
        "metrics",
        "objectives"
      ]
    },
    "es": {
      "title": "Leads que llegan al CRM",
      "summary": "Un lead de formulario entra con el origen del anuncio.",
      "keywords": [
        "crm",
        "lead"
      ],
      "purpose": "El anuncio trae la consulta y el CRM es donde se trabaja.",
      "before": [
        "La campaña de Leads está publicada y hay formulario."
      ],
      "steps": [
        "Abre Leads y limpia el filtro.",
        "Busca el origen del anuncio y el nombre de la campaña.",
        "Abre la ficha y cambia el estado."
      ],
      "settings": [
        "No cambies el origen a mano."
      ],
      "example": "Aparece una fila con teléfono, origen y campaña.",
      "tip": "Muestra las columnas de origen y campaña.",
      "warning": "Una vista no es un lead.",
      "faq": [
        {
          "q": "Meta muestra leads y el CRM no.",
          "a": "Actualiza y limpia el filtro."
        },
        {
          "q": "El nombre está vacío.",
          "a": "Añade el nombre como campo."
        }
      ],
      "related": [
        "lead-forms",
        "metrics",
        "objectives"
      ]
    },
    "pt-BR": {
      "title": "Leads que chegam ao CRM",
      "summary": "Um lead de formulário entra com a origem do anúncio.",
      "keywords": [
        "crm",
        "lead"
      ],
      "purpose": "O anúncio traz o contato e o CRM é onde se trabalha.",
      "before": [
        "A campanha de Leads está publicada e há formulário."
      ],
      "steps": [
        "Abra Leads e limpe o filtro.",
        "Procure a origem do anúncio e o nome da campanha.",
        "Abra a ficha e mude o status."
      ],
      "settings": [
        "Não altere a origem manualmente."
      ],
      "example": "Aparece uma linha com telefone, origem e campanha.",
      "tip": "Mostre as colunas de origem e campanha.",
      "warning": "Uma visualização não é um lead.",
      "faq": [
        {
          "q": "A Meta mostra leads e o CRM não.",
          "a": "Atualize e limpe o filtro."
        },
        {
          "q": "O nome está vazio.",
          "a": "Adicione o nome como campo."
        }
      ],
      "related": [
        "lead-forms",
        "metrics",
        "objectives"
      ]
    },
    "ar": {
      "title": "وصول العملاء المحتملين إلى CRM",
      "summary": "محتمل من نموذج يدخل مع مصدر الإعلان.",
      "keywords": [
        "crm",
        "محتمل"
      ],
      "purpose": "الإعلان يجلب الاستفسار وCRM هو مكان المتابعة.",
      "before": [
        "حملة العملاء المحتملين منشورة ويوجد نموذج."
      ],
      "steps": [
        "افتح المحتملين وامسح التصفية.",
        "ابحث عن مصدر الإعلان واسم الحملة.",
        "افتح البطاقة وغيّر الحالة."
      ],
      "settings": [
        "لا تغيّر المصدر يدويًا."
      ],
      "example": "يظهر صف بالهاتف والمصدر والحملة.",
      "tip": "أظهر عمودي المصدر والحملة.",
      "warning": "مشاهدة الإعلان ليست محتملًا.",
      "faq": [
        {
          "q": "Meta تعرض محتملين وCRM لا.",
          "a": "حدّث وامسح التصفية."
        },
        {
          "q": "الاسم فارغ.",
          "a": "أضف الاسم كحقل."
        }
      ],
      "related": [
        "lead-forms",
        "metrics",
        "objectives"
      ]
    }
  },
  "meta/metrics": {
    "he": {
      "title": "נתוני הקמפיין ומדדי ביצועים",
      "summary": "הסקירה מציגה הוצאה, לידים, עלות לליד, CTR, חשיפות, תפוצה, CPC ו־CPM לפי טווח התאריכים.",
      "keywords": [
        "הוצאה",
        "CTR",
        "לידים"
      ],
      "purpose": "המדדים אומרים אם התקציב מביא תוצאה מהמטרה, לא רק אם המודעה יפה.",
      "before": [
        "יש קמפיין שפורסם.",
        "בחרתם טווח תאריכים בסקירה."
      ],
      "steps": [
        "פתחו סקירה.",
        "בחרו את טווח התאריכים למעלה.",
        "קראו הוצאה, לידים ועלות לליד כשהמטרה היא לידים.",
        "קראו CTR מול חשיפות ותפוצה כדי להבין אם לוחצים.",
        "CPC ו־CPM משלימים את עלות הקליק ואת עלות האלף. היכנסו ל־CRM כדי לראות את האנשים עצמם."
      ],
      "settings": [
        "הטווח בסקירה מסנן תצוגה. הוא לא משנה תקציב.",
        "עלות לליד מחושבת כשיש לידים. בלי לידים השדה יכול להישאר ריק.",
        "רענון מעדכן את המספרים מהחשבון."
      ],
      "example": "בשלושה ימים: הוצאה נראית, 68 לידים, עלות לליד ו־CTR. אם העלות גבוהה מהעסקה הממוצעת, משהים ובודקים קהל ומודעה.",
      "tip": "השוו אותו מספר ימים, לא יום חלקי מול שבוע מלא.",
      "warning": "מספר הלידים בסקירה וב־CRM יכול להפרש בדקות בגלל סנכרון. רעננו לפני שמסיקים שמשהו אבד.",
      "faq": [
        {
          "q": "CTR גבוה ואין לידים.",
          "a": "לוחצים אבל לא שולחים טופס. בדקו את הטופס ואת היעד, לא רק את התמונה."
        },
        {
          "q": "מה ההבדל בין חשיפות לתפוצה?",
          "a": "חשיפות סופרות הצגות. תפוצה סופרת אנשים."
        }
      ],
      "related": [
        "budget",
        "manage",
        "crm-leads"
      ]
    },
    "en": {
      "title": "Campaign numbers and performance",
      "summary": "Overview shows spend, leads, cost per lead, CTR, impressions, reach, CPC, and CPM for the selected dates.",
      "keywords": [
        "spend",
        "ctr",
        "leads"
      ],
      "purpose": "The numbers say whether the budget produces the objective, not only whether the ad looks good.",
      "before": [
        "A campaign is published.",
        "You selected a date range on Overview."
      ],
      "steps": [
        "Open Overview.",
        "Choose the date range at the top.",
        "Read spend, leads, and cost per lead when the objective is Leads.",
        "Read CTR against impressions and reach to see whether people click.",
        "CPC and CPM add the cost of a click and the cost of a thousand impressions. Open the CRM to see the people themselves."
      ],
      "settings": [
        "The overview range filters the view. It does not change the budget.",
        "Cost per lead is calculated when there are leads. With none, the field can stay empty.",
        "Refresh updates the numbers from the account."
      ],
      "example": "Over three days you see spend, leads, cost per lead, and CTR. If the cost is higher than a typical job, you pause and review the audience and the ad.",
      "tip": "Compare the same number of days, not a partial day against a full week.",
      "warning": "The lead count on Overview and in the CRM can differ for a few minutes because of sync. Refresh before you decide something was lost.",
      "faq": [
        {
          "q": "CTR is high and there are no leads.",
          "a": "People click but do not submit. Check the form and the destination, not only the image."
        },
        {
          "q": "What is the difference between impressions and reach?",
          "a": "Impressions count displays. Reach counts people."
        }
      ],
      "related": [
        "budget",
        "manage",
        "crm-leads"
      ]
    },
    "es": {
      "title": "Datos y rendimiento de la campaña",
      "summary": "La vista muestra gasto, leads, costo por lead, CTR, impresiones, alcance, CPC y CPM.",
      "keywords": [
        "gasto",
        "ctr"
      ],
      "purpose": "Dicen si el presupuesto produce el objetivo.",
      "before": [
        "Hay una campaña publicada y un rango de fechas."
      ],
      "steps": [
        "Elige el rango.",
        "Lee gasto, leads y costo por lead.",
        "Mira CTR, impresiones y alcance.",
        "Las personas están en el CRM."
      ],
      "settings": [
        "El rango no cambia el presupuesto.",
        "Sin leads el costo puede quedar vacío."
      ],
      "example": "Si el costo supera un trabajo típico, pausas y revisas.",
      "tip": "Compara el mismo número de días.",
      "warning": "Puede haber unos minutos de diferencia. Actualiza antes de concluir.",
      "faq": [
        {
          "q": "El CTR es alto y no hay leads.",
          "a": "Revisa el formulario y el destino."
        },
        {
          "q": "¿Qué diferencia hay entre impresiones y alcance?",
          "a": "Impresiones cuentan muestras. Alcance cuenta personas."
        }
      ],
      "related": [
        "budget",
        "manage",
        "crm-leads"
      ]
    },
    "pt-BR": {
      "title": "Dados e desempenho da campanha",
      "summary": "A visão mostra gasto, leads, custo por lead, CTR, impressões, alcance, CPC e CPM.",
      "keywords": [
        "gasto",
        "ctr"
      ],
      "purpose": "Dizem se o orçamento produz o objetivo.",
      "before": [
        "Há uma campanha publicada e um intervalo de datas."
      ],
      "steps": [
        "Escolha o intervalo.",
        "Leia gasto, leads e custo por lead.",
        "Veja CTR, impressões e alcance.",
        "As pessoas estão no CRM."
      ],
      "settings": [
        "O intervalo não muda o orçamento.",
        "Sem leads o custo pode ficar vazio."
      ],
      "example": "Se o custo passar de um trabalho típico, você pausa e revisa.",
      "tip": "Compare o mesmo número de dias.",
      "warning": "Pode haver alguns minutos de diferença. Atualize antes de concluir.",
      "faq": [
        {
          "q": "O CTR está alto e não há leads.",
          "a": "Confira o formulário e o destino."
        },
        {
          "q": "Qual a diferença entre impressões e alcance?",
          "a": "Impressões contam exibições. Alcance conta pessoas."
        }
      ],
      "related": [
        "budget",
        "manage",
        "crm-leads"
      ]
    },
    "ar": {
      "title": "أرقام الحملة ومؤشرات الأداء",
      "summary": "العرض يبيّن الإنفاق والمحتملين وتكلفة المحتمل وCTR والظهور والوصول وCPC وCPM.",
      "keywords": [
        "إنفاق",
        "ctr"
      ],
      "purpose": "تقول إن كانت الميزانية تحقق الهدف.",
      "before": [
        "توجد حملة منشورة ونطاق تواريخ."
      ],
      "steps": [
        "اختر النطاق.",
        "اقرأ الإنفاق والمحتملين وتكلفة المحتمل.",
        "انظر CTR والظهور والوصول.",
        "الأشخاص أنفسهم في CRM."
      ],
      "settings": [
        "النطاق لا يغيّر الميزانية.",
        "بلا محتملين قد تبقى التكلفة فارغة."
      ],
      "example": "إذا تجاوزت التكلفة عملًا عاديًا فتوقف وتراجع الجمهور والإعلان.",
      "tip": "قارن عدد الأيام نفسه.",
      "warning": "قد يوجد فرق لدقائق. حدّث قبل الاستنتاج.",
      "faq": [
        {
          "q": "CTR مرتفع ولا يوجد محتملون.",
          "a": "راجع النموذج والوجهة."
        },
        {
          "q": "ما الفرق بين الظهور والوصول؟",
          "a": "الظهور يعدّ مرات العرض. الوصول يعدّ الأشخاص."
        }
      ],
      "related": [
        "budget",
        "manage",
        "crm-leads"
      ]
    }
  },
  "meta/manage": {
    "he": {
      "title": "ניהול, עריכה והשהיה",
      "summary": "ברשימת הקמפיינים עורכים תקציב, מודעה או קהל, ומשהים כדי לעצור הוצאה בלי למחוק.",
      "keywords": [
        "השהיה",
        "עריכה"
      ],
      "purpose": "השהיה עוצרת הצגה והוצאה חדשה. עריכה מתקנת קהל, תקציב או מודעה על קמפיין קיים.",
      "before": [
        "הקמפיין מופיע ברשימה."
      ],
      "steps": [
        "פתחו את לשונית הקמפיינים.",
        "בחרו את הקמפיין.",
        "לשינוי תקציב, קהל או מודעה היכנסו לעריכה ושמרו.",
        "להפסקת הוצאה העבירו להשהיה. אל תמחקו אם תרצו להפעיל שוב.",
        "רעננו את הסקירה ובדקו שההוצאה לא ממשיכה לצמוח אחרי ההשהיה."
      ],
      "settings": [
        "טיוטה לא מוציאה.",
        "קמפיין פעיל מוציא לפי התקציב.",
        "מושהה שומר את המבנה בלי הצגה חדשה."
      ],
      "example": "עלות לליד גבוהה אחרי יומיים. משהים, מתקנים את הקהל לעיר השירות, ושומרים לפני הפעלה מחדש.",
      "tip": "שנו דבר אחד בכל פעם, תקציב או מודעה, כדי לדעת מה הזיז את המדד.",
      "warning": "מחיקה מסירה את הקמפיין מהעבודה השוטפת. להפסקת הוצאה השתמשו בהשהיה.",
      "faq": [
        {
          "q": "השהיתי ועדיין רואה הוצאה.",
          "a": "הסקירה כוללת הוצאה שכבר נרשמה בטווח. בדקו שאין גידול חדש אחרי שעת ההשהיה."
        },
        {
          "q": "אפשר לשכפל קמפיין?",
          "a": "אם הכפתור קיים ברשימה, השתמשו בו ואז ערכו את העותק לפני פרסום. אם אין כפתור, צרו קמפיין חדש."
        }
      ],
      "related": [
        "budget",
        "metrics",
        "creative"
      ]
    },
    "en": {
      "title": "Manage, edit, and pause",
      "summary": "On the campaign list you edit budget, ad, or audience, and you pause to stop spend without deleting.",
      "keywords": [
        "pause",
        "edit"
      ],
      "purpose": "Pause stops new delivery and spend. Edit fixes audience, budget, or the ad on an existing campaign.",
      "before": [
        "The campaign is on the list."
      ],
      "steps": [
        "Open the Campaigns tab.",
        "Select the campaign.",
        "To change budget, audience, or the ad, open edit and save.",
        "To stop spend, pause it. Do not delete it if you may turn it on again.",
        "Refresh Overview and confirm spend is not still climbing after the pause."
      ],
      "settings": [
        "A draft does not spend.",
        "An active campaign spends according to the budget.",
        "Paused keeps the structure without new delivery."
      ],
      "example": "Cost per lead is high after two days. You pause, narrow the audience to the service city, and save before you turn it on again.",
      "tip": "Change one thing at a time, budget or ad, so you know what moved the number.",
      "warning": "Deletion removes the campaign from day-to-day work. To stop spend, use pause.",
      "faq": [
        {
          "q": "I paused and still see spend.",
          "a": "Overview includes spend already recorded in the range. Check that it is not still growing after the pause time."
        },
        {
          "q": "Can I duplicate a campaign?",
          "a": "If the button is on the list, use it and edit the copy before you publish. If it is not there, create a new campaign."
        }
      ],
      "related": [
        "budget",
        "metrics",
        "creative"
      ]
    },
    "es": {
      "title": "Gestionar, editar y pausar",
      "summary": "En la lista editas y pausas para detener el gasto sin borrar.",
      "keywords": [
        "pausar"
      ],
      "purpose": "Pausar detiene la entrega. Editar corrige público, presupuesto o anuncio.",
      "before": [
        "La campaña está en la lista."
      ],
      "steps": [
        "Abre Campañas y elige la campaña.",
        "Edita y guarda, o pausa para detener el gasto.",
        "No borres si quizá la reanudes.",
        "Actualiza la vista."
      ],
      "settings": [
        "Un borrador no gasta.",
        "Pausada conserva la estructura."
      ],
      "example": "Pausas, reduces el público y guardas.",
      "tip": "Cambia una cosa cada vez.",
      "warning": "Para detener el gasto usa pausar, no borrar.",
      "faq": [
        {
          "q": "Pausé y aún veo gasto.",
          "a": "La vista incluye gasto ya registrado."
        },
        {
          "q": "¿Puedo duplicar una campaña?",
          "a": "Si el botón está, úsalo. Si no, crea una campaña nueva."
        }
      ],
      "related": [
        "budget",
        "metrics",
        "creative"
      ]
    },
    "pt-BR": {
      "title": "Gerir, editar e pausar",
      "summary": "Na lista você edita e pausa para parar o gasto sem apagar.",
      "keywords": [
        "pausar"
      ],
      "purpose": "Pausar interrompe a entrega. Editar corrige público, orçamento ou anúncio.",
      "before": [
        "A campanha está na lista."
      ],
      "steps": [
        "Abra Campanhas e escolha a campanha.",
        "Edite e salve, ou pause para parar o gasto.",
        "Não apague se talvez retome.",
        "Atualize a visão."
      ],
      "settings": [
        "Um rascunho não gasta.",
        "Pausada conserva a estrutura."
      ],
      "example": "Você pausa, reduz o público e salva.",
      "tip": "Mude uma coisa de cada vez.",
      "warning": "Para parar o gasto use pausar, não apagar.",
      "faq": [
        {
          "q": "Pausei e ainda vejo gasto.",
          "a": "A visão inclui gasto já registrado."
        },
        {
          "q": "Posso duplicar uma campanha?",
          "a": "Se o botão existir, use-o. Se não, crie uma campanha nova."
        }
      ],
      "related": [
        "budget",
        "metrics",
        "creative"
      ]
    },
    "ar": {
      "title": "الإدارة والتعديل والإيقاف",
      "summary": "في القائمة تعدّل وتوقف الإنفاق دون حذف.",
      "keywords": [
        "إيقاف"
      ],
      "purpose": "الإيقاف يوقف العرض. التعديل يصحح الجمهور أو الميزانية أو الإعلان.",
      "before": [
        "الحملة في القائمة."
      ],
      "steps": [
        "افتح الحملات واختر الحملة.",
        "عدّل واحفظ أو أوقف لإيقاف الإنفاق.",
        "لا تحذف إذا قد تعيد التشغيل.",
        "حدّث العرض."
      ],
      "settings": [
        "المسودة لا تنفق.",
        "المتوقفة تحفظ البنية."
      ],
      "example": "توقف وتضيّق الجمهور وتحفظ.",
      "tip": "غيّر شيئًا واحدًا في كل مرة.",
      "warning": "لإيقاف الإنفاق استخدم الإيقاف لا الحذف.",
      "faq": [
        {
          "q": "أوقفت وما زلت أرى إنفاقًا.",
          "a": "العرض يشمل إنفاقًا سُجّل مسبقًا."
        },
        {
          "q": "هل أنسخ حملة؟",
          "a": "إذا وُجد الزر فاستخدمه. وإلا فأنشئ حملة جديدة."
        }
      ],
      "related": [
        "budget",
        "metrics",
        "creative"
      ]
    }
  },
  "meta/troubleshooting": {
    "he": {
      "title": "שגיאות והרשאות מול Meta",
      "summary": "רוב הכשלים הם חשבון לא מחובר, עמוד בלי הרשאה, או קמפיין שנשאר טיוטה.",
      "keywords": [
        "הרשאה",
        "שגיאה"
      ],
      "purpose": "קריאת ההודעה על המסך אומרת אם לתקן חיבור, הרשאה או שדה בעורך.",
      "before": [
        "רעננו את חיבור Meta.",
        "ודאו שאתם מחוברים למשתמש Meta הנכון."
      ],
      "steps": [
        "אם צור קמפיין חדש לא נפתח, חברו קודם חשבון מודעות.",
        "אם חסר עמוד, חברו עמוד שאתם מנהלים.",
        "אם Meta מחזירה שגיאת הרשאה, בקשו מבעל החשבון להוסיף אתכם וחזרו לחלון.",
        "אם הקמפיין לא מוציא, בדקו שהוא פורסם ולא נשאר טיוטה, ויש אמצעי תשלום.",
        "אם לידים לא מגיעים, בדקו מטרת לידים, טופס, ואז את מסך הלידים בלי סינון."
      ],
      "settings": [
        "הסקירה והחיבור הם המסכים שמראים מה מחובר.",
        "שגיאה בחלון Meta מטופלת ב־Meta, ואז חוזרים ל־Bizuply."
      ],
      "example": "החלון אומר שאין הרשאה לעמוד. מנהל העמוד מוסיף את המשתמש, חוזרים לחיבור, והעמוד מופיע. אחר כך צור קמפיין חדש נפתח.",
      "tip": "רשמו את נוסח השגיאה המדויק לפני סגירת החלון.",
      "warning": "אל תחברו חשבון מודעות אחר כדי לעקוף הרשאה. הלידים והחיוב ילכו לחשבון הלא נכון.",
      "faq": [
        {
          "q": "הקמפיין פעיל ואין חשיפות.",
          "a": "בדקו תקציב, תאריכים, קהל צר מדי, ואמצעי תשלום. רעננו אחרי כמה שעות, לא אחרי דקה."
        },
        {
          "q": "אינסטגרם מחובר ועדיין יש אזהרה.",
          "a": "רעננו את החיבור. אם החשבון אינו מקצועי או אינו מקושר לעמוד, ההתראה נשארת והקמפיין יכול לרוץ בפייסבוק."
        }
      ],
      "related": [
        "connect-account",
        "page-instagram",
        "first-campaign"
      ]
    },
    "en": {
      "title": "Meta errors and permissions",
      "summary": "Most failures are a missing account, a Page without permission, or a campaign left as a draft.",
      "keywords": [
        "permission",
        "error"
      ],
      "purpose": "The message on the screen says whether to fix a connection, a permission, or a field in the editor.",
      "before": [
        "Refresh Meta connection.",
        "Confirm you are signed in to the right Meta user."
      ],
      "steps": [
        "If Create new campaign does not open, connect an ad account first.",
        "If the Page is missing, connect a Page you manage.",
        "If Meta returns a permission error, ask the account owner to add you and return to the window.",
        "If the campaign does not spend, confirm it is published rather than a draft, and that a payment method exists.",
        "If leads do not arrive, check the Leads objective, the form, then the leads screen with filters cleared."
      ],
      "settings": [
        "Overview and connection show what is connected.",
        "An error in the Meta window is fixed in Meta, then you return to Bizuply."
      ],
      "example": "The window says you cannot manage the Page. The Page admin adds the user, you return to connection, and the Page appears. Create new campaign then opens.",
      "tip": "Write down the exact error text before you close the window.",
      "warning": "Do not connect a different ad account to skip a permission. Leads and billing would go to the wrong account.",
      "faq": [
        {
          "q": "The campaign is active and there are no impressions.",
          "a": "Check budget, dates, an audience that is too narrow, and the payment method. Refresh after a few hours, not after a minute."
        },
        {
          "q": "Instagram is connected and a warning remains.",
          "a": "Refresh the connection. If the account is not professional or not linked to the Page, the notice stays and the campaign can still run on Facebook."
        }
      ],
      "related": [
        "connect-account",
        "page-instagram",
        "first-campaign"
      ]
    },
    "es": {
      "title": "Errores y permisos de Meta",
      "summary": "La mayoría son cuenta ausente, Página sin permiso o campaña en borrador.",
      "keywords": [
        "permiso"
      ],
      "purpose": "El mensaje dice si falta conexión, permiso o un campo.",
      "before": [
        "Actualiza la conexión y el usuario de Meta."
      ],
      "steps": [
        "Conecta la cuenta y la Página.",
        "Si hay error de permiso, pide que te añadan.",
        "Comprueba que no sigue en borrador.",
        "Revisa objetivo, formulario y el filtro del CRM."
      ],
      "settings": [
        "El error de la ventana se corrige en Meta."
      ],
      "example": "Tras el permiso, la Página aparece y el botón abre el objetivo.",
      "tip": "Anota el texto exacto del error.",
      "warning": "No conectes otra cuenta para saltarte el permiso.",
      "faq": [
        {
          "q": "Está activa y no hay impresiones.",
          "a": "Revisa presupuesto, fechas, público y pago."
        },
        {
          "q": "Instagram está conectado y queda un aviso.",
          "a": "Actualiza. La campaña puede seguir en Facebook."
        }
      ],
      "related": [
        "connect-account",
        "page-instagram",
        "first-campaign"
      ]
    },
    "pt-BR": {
      "title": "Erros e permissões da Meta",
      "summary": "A maioria é conta ausente, Página sem permissão ou campanha em rascunho.",
      "keywords": [
        "permissão"
      ],
      "purpose": "A mensagem diz se falta conexão, permissão ou um campo.",
      "before": [
        "Atualize a conexão e o usuário da Meta."
      ],
      "steps": [
        "Conecte a conta e a Página.",
        "Se houver erro de permissão, peça para ser adicionado.",
        "Confira se não continua em rascunho.",
        "Revise objetivo, formulário e o filtro do CRM."
      ],
      "settings": [
        "O erro da janela se corrige na Meta."
      ],
      "example": "Após a permissão, a Página aparece e o botão abre o objetivo.",
      "tip": "Anote o texto exato do erro.",
      "warning": "Não conecte outra conta para furar a permissão.",
      "faq": [
        {
          "q": "Está ativa e não há impressões.",
          "a": "Confira orçamento, datas, público e pagamento."
        },
        {
          "q": "O Instagram está conectado e ainda há um aviso.",
          "a": "Atualize. A campanha pode seguir no Facebook."
        }
      ],
      "related": [
        "connect-account",
        "page-instagram",
        "first-campaign"
      ]
    },
    "ar": {
      "title": "أخطاء Meta والصلاحيات",
      "summary": "أغلب الأعطال حساب غير مربوط أو صفحة بلا صلاحية أو حملة بقيت مسودة.",
      "keywords": [
        "صلاحية"
      ],
      "purpose": "الرسالة تقول إن كان النقص ربطًا أو صلاحية أو حقلًا.",
      "before": [
        "حدّث الربط ومستخدم Meta."
      ],
      "steps": [
        "اربط الحساب والصفحة.",
        "إذا ظهر خطأ صلاحية فاطلب إضافتك.",
        "تأكد أنها ليست مسودة.",
        "راجع الهدف والنموذج وتصفية CRM."
      ],
      "settings": [
        "خطأ النافذة يُعالج في Meta."
      ],
      "example": "بعد الصلاحية تظهر الصفحة ويفتح زر إنشاء الحملة.",
      "tip": "دوّن نص الخطأ قبل إغلاق النافذة.",
      "warning": "لا تربط حسابًا آخر لتجاوز الصلاحية.",
      "faq": [
        {
          "q": "الحملة نشطة ولا توجد ظهورات.",
          "a": "راجع الميزانية والتواريخ والجمهور والدفع."
        },
        {
          "q": "إنستغرام مربوط وما زال هناك تنبيه.",
          "a": "حدّث. يمكن أن تستمر الحملة على فيسبوك."
        }
      ],
      "related": [
        "connect-account",
        "page-instagram",
        "first-campaign"
      ]
    }
  },
  "websites/new-site": {
    "he": {
      "title": "יצירת אתר חדש",
      "summary": "באתרים שלי, אתר חדש פותח את גלריית כל תבניות האתרים. משם בוחרים תבנית וממשיכים לעורך.",
      "keywords": [
        "אתר חדש",
        "תבניות"
      ],
      "purpose": "הקמה מתחילה בבחירת תבנית מוכנה, לא במסך ריק. העריכה מתבצעת אחר כך בעורך.",
      "before": [
        "המסלול כולל בניית אתרים.",
        "אתם במסך האתרים שלי."
      ],
      "steps": [
        "פתחו בניית אתרים בסרגל.",
        "לחצו אתר חדש. נפתחת הגלריה כל תבניות האתרים.",
        "אפשר לחפש, לבחור קטגוריה ולמיין לפי החדשות ביותר.",
        "על תבנית לחצו צפייה כדי לראות אותה, או ערוך כדי לפתוח אותה בעורך.",
        "אחרי השמירה האתר מופיע ברשימת האתרים שלי."
      ],
      "settings": [
        "הגלריה מציגה את מספר התבניות ואת הקטגוריות.",
        "ערוך פותח את העורך עם התבנית שנבחרה.",
        "תיקייה באתרים שלי מסדרת אתרים קיימים ואינה יוצרת אתר."
      ],
      "example": "עסק בוחר תבנית שירותים, לוחץ ערוך, ומחליף את שם העסק לפני הפרסום.",
      "tip": "השתמשו בחיפוש תבניות ובקטגוריה לפני שגוללים את כל הגלריה.",
      "warning": "אתר חדש לא פותח שאלון. הוא פותח את הגלריה. בניית אתר עם AI היא מסך נפרד.",
      "faq": [
        {
          "q": "אין כפתור אתר חדש.",
          "a": "המסלול לא כולל בניית אתרים, או שאתם לא במסך האתרים שלי."
        },
        {
          "q": "התבנית לא נטענת.",
          "a": "לחצו נסי שוב במסך השגיאה. אם נשאר, רעננו את הגלריה."
        }
      ],
      "related": [
        "template",
        "editor",
        "publish"
      ]
    },
    "en": {
      "title": "Create a new site",
      "summary": "On My Sites, New site opens the full template gallery. You pick a template and continue to the editor.",
      "keywords": [
        "new site",
        "templates"
      ],
      "purpose": "Setup starts by choosing a ready-made template, not a blank screen. Editing happens afterward in the editor.",
      "before": [
        "The plan includes website building.",
        "You are on My Sites."
      ],
      "steps": [
        "Open Website building in the sidebar.",
        "Choose New site. The gallery All website templates opens.",
        "Search, pick a category, and sort by newest.",
        "On a template choose Preview to see it, or Edit to open it in the editor.",
        "After you save, the site appears on My Sites."
      ],
      "settings": [
        "The gallery shows the template count and the categories.",
        "Edit opens the editor with the template you picked.",
        "A folder on My Sites organizes existing sites. It does not create one."
      ],
      "example": "A business picks a services template, presses Edit, and replaces the business name before publishing.",
      "tip": "Use template search and a category before you scroll the whole gallery.",
      "warning": "New site does not open a questionnaire. It opens the gallery. Building a site with AI is a separate screen.",
      "faq": [
        {
          "q": "There is no New site button.",
          "a": "The plan does not include website building, or you are not on My Sites."
        },
        {
          "q": "The template does not load.",
          "a": "Choose Try again on the error screen. If it stays, refresh the gallery."
        }
      ],
      "related": [
        "template",
        "editor",
        "publish"
      ]
    },
    "es": {
      "title": "Crear un sitio nuevo",
      "summary": "En Mis sitios, Sitio nuevo abre la galería de plantillas.",
      "keywords": [
        "sitio nuevo"
      ],
      "purpose": "Empiezas eligiendo una plantilla. La edición es después.",
      "before": [
        "El plan incluye sitios y estás en Mis sitios."
      ],
      "steps": [
        "Pulsa Sitio nuevo. Se abre la galería.",
        "Busca, filtra por categoría y ordena.",
        "Vista previa o Editar.",
        "Tras guardar, el sitio aparece en la lista."
      ],
      "settings": [
        "Editar abre el editor con esa plantilla.",
        "Una carpeta no crea un sitio."
      ],
      "example": "Eliges una plantilla de servicios y cambias el nombre.",
      "tip": "Usa la búsqueda y la categoría antes de recorrer toda la galería.",
      "warning": "Sitio nuevo abre la galería, no un cuestionario.",
      "faq": [
        {
          "q": "No está el botón de sitio nuevo.",
          "a": "El plan no incluye sitios o no estás en Mis sitios."
        },
        {
          "q": "La plantilla no carga.",
          "a": "Pulsa reintentar."
        }
      ],
      "related": [
        "template",
        "editor",
        "publish"
      ]
    },
    "pt-BR": {
      "title": "Criar um site novo",
      "summary": "Em Meus sites, Site novo abre a galeria de modelos.",
      "keywords": [
        "site novo"
      ],
      "purpose": "Você começa escolhendo um modelo. A edição vem depois.",
      "before": [
        "O plano inclui sites e você está em Meus sites."
      ],
      "steps": [
        "Escolha Site novo. A galeria abre.",
        "Busque, filtre por categoria e ordene.",
        "Prévia ou Editar.",
        "Após salvar, o site aparece na lista."
      ],
      "settings": [
        "Editar abre o editor com esse modelo.",
        "Uma pasta não cria um site."
      ],
      "example": "Você escolhe um modelo de serviços e troca o nome.",
      "tip": "Use a busca e a categoria antes de percorrer a galeria.",
      "warning": "Site novo abre a galeria, não um questionário.",
      "faq": [
        {
          "q": "Não está o botão de site novo.",
          "a": "O plano não inclui sites ou você não está em Meus sites."
        },
        {
          "q": "O modelo não carrega.",
          "a": "Escolha tentar de novo."
        }
      ],
      "related": [
        "template",
        "editor",
        "publish"
      ]
    },
    "ar": {
      "title": "إنشاء موقع جديد",
      "summary": "في مواقعي، موقع جديد يفتح معرض القوالب.",
      "keywords": [
        "موقع جديد"
      ],
      "purpose": "تبدأ باختيار قالب. التعديل يأتي بعد ذلك.",
      "before": [
        "الخطة تشمل المواقع وأنت في مواقعي."
      ],
      "steps": [
        "اضغط موقع جديد. يفتح المعرض.",
        "ابحث وصفِّ حسب الفئة.",
        "معاينة أو تحرير.",
        "بعد الحفظ يظهر الموقع في القائمة."
      ],
      "settings": [
        "تحرير يفتح المحرر بهذا القالب.",
        "المجلد لا ينشئ موقعًا."
      ],
      "example": "تختار قالب خدمات وتغيّر الاسم.",
      "tip": "استخدم البحث والفئة قبل تمرير كل المعرض.",
      "warning": "موقع جديد يفتح المعرض لا استبيانًا.",
      "faq": [
        {
          "q": "لا يوجد زر موقع جديد.",
          "a": "الخطة لا تشمل المواقع أو لست في مواقعي."
        },
        {
          "q": "القالب لا يُحمَّل.",
          "a": "اضغط إعادة المحاولة."
        }
      ],
      "related": [
        "template",
        "editor",
        "publish"
      ]
    }
  },
  "websites/ai": {
    "he": {
      "title": "בניית אתר באמצעות AI",
      "summary": "מסך בניית אתר עם AI שואל על העסק, העיצוב והדפים, ופותח אתר בעורך. הכפתור אתר חדש עצמו פותח את גלריית התבניות.",
      "keywords": [
        "בניית אתר עם AI",
        "שאלון"
      ],
      "purpose": "השאלון בונה עמודים וסקשנים לפי התשובות, במקום להתחיל מתבנית שנבחרה ביד.",
      "before": [
        "יש גישה לבניית אתרים.",
        "פתחו את המסך בניית אתר עם AI בכתובת בניית האתרים ואז create/ai. אתר חדש באתרים שלי לא מגיע למסך הזה."
      ],
      "steps": [
        "בשלב עסק מלאו שם העסק, תחום, תיאור וקהל יעד אם יש.",
        "בשלב עיצוב בחרו סגנון, טון כתיבה, וצבע ראשי ומשני. צבע ריק מושלם אוטומטית.",
        "בשלב דפים סמנו אילו עמודים לבנות, למשל בית, אודות, שירותים וצור קשר.",
        "בשלב סיכום בדקו את התשובות והמשיכו לבנייה.",
        "האתר נפתח בעורך. עברו על הטקסט לפני פרסום."
      ],
      "settings": [
        "התחומים כוללים עסקים ושירותים, נדל״ן, יופי ובריאות, מזון ומסעדות, חינוך, פורטפוליו, חנות אונליין ואחר.",
        "הסגנונות כוללים מודרני, יוקרתי, חם, נועז ומינימלי.",
        "הטון כולל מקצועי, ידידותי, יוקרתי וצעיר ואנרגטי."
      ],
      "example": "סטודיו ממלא שם, תחום יופי, סגנון נקי ודפי בית ושירותים. בעורך מחליפים משפט גנרי במשפט של העסק ומוסיפים טלפון.",
      "tip": "כתבו תיאור קצר ואמיתי. תיאור ריק מייצר טקסט כללי שתצטרכו להחליף.",
      "warning": "אל תפרסמו לפני קריאה. הטקסט שנבנה הוא טיוטה, לא נוסח סופי של העסק.",
      "faq": [
        {
          "q": "למה אתר חדש לא פותח את השאלון?",
          "a": "הכפתור באתרים שלי פותח את גלריית התבניות. השאלון הוא המסך בניית אתר עם AI."
        },
        {
          "q": "הבנייה נכשלה.",
          "a": "המסך יכול להמשיך עם תוכנית מקומית ולפתוח את העורך. אם נשארתם עם שגיאה, חזרו לגלריה ובחרו תבנית."
        }
      ],
      "related": [
        "new-site",
        "editor",
        "pages"
      ]
    },
    "en": {
      "title": "Build a site with AI",
      "summary": "The Build a site with AI screen asks about the business, the design, and the pages, then opens a site in the editor. The New site button itself opens the template gallery.",
      "keywords": [
        "ai site",
        "wizard"
      ],
      "purpose": "The questionnaire builds pages and sections from the answers, instead of starting from a template you picked by hand.",
      "before": [
        "You can open website building.",
        "Open the Build a site with AI screen at website building, then create/ai. New site on My Sites does not open this screen."
      ],
      "steps": [
        "On the Business step fill the business name, niche, description, and audience when you have one.",
        "On the Design step choose style, writing tone, and primary and secondary colors. An empty color is filled in automatically.",
        "On the Pages step mark which pages to build, such as home, about, services, and contact.",
        "On the Summary step review the answers and continue.",
        "The site opens in the editor. Read the text before you publish."
      ],
      "settings": [
        "Niches include business services, real estate, beauty, food, education, portfolio, online store, and other.",
        "Styles include modern, luxury, warm, bold, and minimal.",
        "Tones include professional, friendly, luxury, and energetic."
      ],
      "example": "A studio enters its name, the beauty niche, a clean style, and home plus services. In the editor you replace a generic sentence with the business wording and add a phone number.",
      "tip": "Write a short, true description. An empty description produces generic text you will need to replace.",
      "warning": "Do not publish before you read. The generated text is a draft, not the business's final wording.",
      "faq": [
        {
          "q": "Why does New site not open the questionnaire?",
          "a": "The button on My Sites opens the template gallery. The questionnaire is the Build a site with AI screen."
        },
        {
          "q": "Building failed.",
          "a": "The screen can continue with a local plan and open the editor. If you are stuck on an error, return to the gallery and pick a template."
        }
      ],
      "related": [
        "new-site",
        "editor",
        "pages"
      ]
    },
    "es": {
      "title": "Crear un sitio con IA",
      "summary": "La pantalla de IA pregunta por el negocio, el diseño y las páginas. El botón Sitio nuevo abre la galería.",
      "keywords": [
        "ia"
      ],
      "purpose": "El cuestionario construye páginas a partir de las respuestas.",
      "before": [
        "Abre la pantalla de IA en la ruta create/ai. Sitio nuevo no llega ahí."
      ],
      "steps": [
        "Completa negocio, diseño y páginas.",
        "Revisa el resumen.",
        "El sitio se abre en el editor. Lee el texto antes de publicar."
      ],
      "settings": [
        "Hay nichos, estilos y tonos en el cuestionario."
      ],
      "example": "Sustituyes una frase genérica y añades el teléfono.",
      "tip": "Escribe una descripción breve y real.",
      "warning": "No publiques sin leer. El texto es un borrador.",
      "faq": [
        {
          "q": "¿Por qué Sitio nuevo no abre el cuestionario?",
          "a": "El botón abre la galería. El cuestionario es la pantalla de IA."
        },
        {
          "q": "La creación falló.",
          "a": "Si queda el error, elige una plantilla en la galería."
        }
      ],
      "related": [
        "new-site",
        "editor",
        "pages"
      ]
    },
    "pt-BR": {
      "title": "Criar um site com IA",
      "summary": "A tela de IA pergunta sobre o negócio, o visual e as páginas. O botão Site novo abre a galeria.",
      "keywords": [
        "ia"
      ],
      "purpose": "O questionário constrói páginas a partir das respostas.",
      "before": [
        "Abra a tela de IA na rota create/ai. Site novo não chega lá."
      ],
      "steps": [
        "Preencha negócio, visual e páginas.",
        "Revise o resumo.",
        "O site abre no editor. Leia o texto antes de publicar."
      ],
      "settings": [
        "Há nichos, estilos e tons no questionário."
      ],
      "example": "Você troca uma frase genérica e adiciona o telefone.",
      "tip": "Escreva uma descrição curta e verdadeira.",
      "warning": "Não publique sem ler. O texto é um rascunho.",
      "faq": [
        {
          "q": "Por que Site novo não abre o questionário?",
          "a": "O botão abre a galeria. O questionário é a tela de IA."
        },
        {
          "q": "A criação falhou.",
          "a": "Se o erro continuar, escolha um modelo na galeria."
        }
      ],
      "related": [
        "new-site",
        "editor",
        "pages"
      ]
    },
    "ar": {
      "title": "بناء موقع بالذكاء الاصطناعي",
      "summary": "شاشة البناء بالذكاء الاصطناعي تسأل عن العمل والتصميم والصفحات. زر موقع جديد يفتح المعرض.",
      "keywords": [
        "ذكاء اصطناعي"
      ],
      "purpose": "الاستبيان يبني الصفحات من الإجابات.",
      "before": [
        "افتح شاشة البناء بالذكاء الاصطناعي عبر المسار create/ai. زر موقع جديد لا يصل إليها."
      ],
      "steps": [
        "أكمل العمل والتصميم والصفحات.",
        "راجع الملخص.",
        "يفتح الموقع في المحرر. اقرأ النص قبل النشر."
      ],
      "settings": [
        "توجد مجالات وأنماط ونبرات في الاستبيان."
      ],
      "example": "تستبدل جملة عامة وتضيف الهاتف.",
      "tip": "اكتب وصفًا قصيرًا وحقيقيًا.",
      "warning": "لا تنشر قبل القراءة. النص مسودة.",
      "faq": [
        {
          "q": "لماذا لا يفتح موقع جديد الاستبيان؟",
          "a": "الزر يفتح المعرض. الاستبيان هو شاشة البناء بالذكاء الاصطناعي."
        },
        {
          "q": "فشل البناء.",
          "a": "إذا بقي الخطأ فاختر قالبًا من المعرض."
        }
      ],
      "related": [
        "new-site",
        "editor",
        "pages"
      ]
    }
  },
  "websites/template": {
    "he": {
      "title": "בחירת תבנית",
      "summary": "הגלריה כל תבניות האתרים מאפשרת חיפוש, קטגוריה, מיון, צפייה ועריכה.",
      "keywords": [
        "כל תבניות האתרים",
        "צפייה",
        "ערוך"
      ],
      "purpose": "תבנית נותנת מבנה ועיצוב מוכנים. את התוכן מחליפים בעורך.",
      "before": [
        "פתחתם אתר חדש או את גלריית התבניות."
      ],
      "steps": [
        "קראו את שם הקטגוריה ובחרו תחום קרוב לעסק.",
        "השתמשו בחיפוש תבניות אם אתם יודעים שם או סגנון.",
        "מיינו לפי החדשות ביותר או לפי שם.",
        "לחצו צפייה כדי לראות את העיצוב בלי לשמור.",
        "לחצו ערוך כדי לפתוח את התבנית בעורך."
      ],
      "settings": [
        "המסך מציג כמה תבניות נמצאו.",
        "תבנית מסומנת כמומלצת כשהתווית הזו מופיעה.",
        "אחרי עריכה האתר נשמר ברשימה עם התבנית שנבחרה."
      ],
      "example": "מסעדה מסננת מזון, צופה בתבנית, ולוחצת ערוך רק אחרי שהתפריט נראה מתאים.",
      "tip": "צפייה לפני עריכה חוסכת החלפת תבנית אחרי שכבר שיניתם טקסט.",
      "warning": "ערוך על תבנית אחרת יוצר עבודה חדשה. אל תערכו שתי תבניות אם אתם רוצים אתר אחד.",
      "faq": [
        {
          "q": "החיפוש ריק.",
          "a": "נקו את החיפוש ואת הקטגוריה. אם עדיין ריק, רעננו."
        },
        {
          "q": "אפשר לשנות תבנית אחרי שהתחלתי?",
          "a": "פתחו תבנית אחרת דרך הגלריה. התוכן שכבר ערכתם לא עובר אוטומטית."
        }
      ],
      "related": [
        "new-site",
        "editor",
        "brand"
      ]
    },
    "en": {
      "title": "Choose a template",
      "summary": "The All website templates gallery supports search, category, sort, preview, and edit.",
      "keywords": [
        "templates",
        "preview",
        "edit"
      ],
      "purpose": "A template gives a ready structure and design. You replace the content in the editor.",
      "before": [
        "You opened New site or the template gallery."
      ],
      "steps": [
        "Read the category name and pick one close to the business.",
        "Use template search if you know a name or a style.",
        "Sort by newest or by name.",
        "Choose Preview to see the design without saving.",
        "Choose Edit to open the template in the editor."
      ],
      "settings": [
        "The screen shows how many templates were found.",
        "A template can be marked recommended when that label is shown.",
        "After editing, the site is saved on the list with the template you chose."
      ],
      "example": "A restaurant filters food, previews a template, and presses Edit only after the menu layout looks right.",
      "tip": "Preview before edit saves you from switching templates after you already changed text.",
      "warning": "Edit on another template starts new work. Do not edit two templates if you want one site.",
      "faq": [
        {
          "q": "Search is empty.",
          "a": "Clear the search and the category. If it is still empty, refresh."
        },
        {
          "q": "Can I change the template after I start?",
          "a": "Open another template from the gallery. Content you already edited does not move automatically."
        }
      ],
      "related": [
        "new-site",
        "editor",
        "brand"
      ]
    },
    "es": {
      "title": "Elegir una plantilla",
      "summary": "La galería permite buscar, filtrar, ordenar, ver y editar.",
      "keywords": [
        "plantillas"
      ],
      "purpose": "La plantilla da estructura. El contenido se cambia en el editor.",
      "before": [
        "Abriste la galería."
      ],
      "steps": [
        "Elige una categoría cercana.",
        "Busca si conoces el nombre.",
        "Vista previa no guarda. Editar abre el editor."
      ],
      "settings": [
        "La pantalla muestra cuántas plantillas hay."
      ],
      "example": "Filtras comida, ves la plantilla y luego editas.",
      "tip": "Mira antes de editar.",
      "warning": "Editar otra plantilla empieza otro trabajo.",
      "faq": [
        {
          "q": "La búsqueda está vacía.",
          "a": "Limpia búsqueda y categoría."
        },
        {
          "q": "¿Puedo cambiar de plantilla después?",
          "a": "El contenido editado no se muda solo."
        }
      ],
      "related": [
        "new-site",
        "editor",
        "brand"
      ]
    },
    "pt-BR": {
      "title": "Escolher um modelo",
      "summary": "A galeria permite buscar, filtrar, ordenar, ver e editar.",
      "keywords": [
        "modelos"
      ],
      "purpose": "O modelo dá estrutura. O conteúdo muda no editor.",
      "before": [
        "Você abriu a galeria."
      ],
      "steps": [
        "Escolha uma categoria próxima.",
        "Busque se souber o nome.",
        "Prévia não salva. Editar abre o editor."
      ],
      "settings": [
        "A tela mostra quantos modelos há."
      ],
      "example": "Você filtra comida, vê o modelo e depois edita.",
      "tip": "Veja antes de editar.",
      "warning": "Editar outro modelo começa outro trabalho.",
      "faq": [
        {
          "q": "A busca está vazia.",
          "a": "Limpe busca e categoria."
        },
        {
          "q": "Posso trocar de modelo depois?",
          "a": "O conteúdo editado não muda sozinho."
        }
      ],
      "related": [
        "new-site",
        "editor",
        "brand"
      ]
    },
    "ar": {
      "title": "اختيار قالب",
      "summary": "المعرض يدعم البحث والفئة والفرز والمعاينة والتحرير.",
      "keywords": [
        "قوالب"
      ],
      "purpose": "القالب يعطي بنية. المحتوى يُستبدل في المحرر.",
      "before": [
        "فتحت المعرض."
      ],
      "steps": [
        "اختر فئة قريبة.",
        "ابحث إذا عرفت الاسم.",
        "المعاينة لا تحفظ. التحرير يفتح المحرر."
      ],
      "settings": [
        "تعرض الشاشة عدد القوالب."
      ],
      "example": "تصفّي الطعام وتعاين ثم تحرّر.",
      "tip": "عاين قبل التحرير.",
      "warning": "تحرير قالب آخر يبدأ عملًا جديدًا.",
      "faq": [
        {
          "q": "البحث فارغ.",
          "a": "امسح البحث والفئة."
        },
        {
          "q": "هل أغيّر القالب بعد البدء؟",
          "a": "المحتوى الذي عدّلته لا ينتقل تلقائيًا."
        }
      ],
      "related": [
        "new-site",
        "editor",
        "brand"
      ]
    }
  },
  "websites/editor": {
    "he": {
      "title": "עבודה עם עורך האתרים",
      "summary": "העורך משנה טקסט, סקשנים ועיצוב של האתר שנפתח מתבנית או מבניית AI, ושומר טיוטה.",
      "keywords": [
        "עורך",
        "שמירה"
      ],
      "purpose": "כל שינוי ללקוח נעשה בעורך. השמירה נשארת טיוטה עד פרסום.",
      "before": [
        "יש אתר פתוח בעורך."
      ],
      "steps": [
        "פתחו את האתר מאתרים שלי או מערוך על תבנית.",
        "לחצו על טקסט והחליפו אותו בנוסח של העסק.",
        "הוסיפו או מחקו סקשן מהכלים שמופיעים בעורך.",
        "שמרו. אם מופיעה שעת שמירה, הטיוטה נשמרה.",
        "עברו על התצוגה לפני פרסום."
      ],
      "settings": [
        "שמירה לא מפרסמת.",
        "הכתובת בעורך יכולה להישאר ריקה עד הפרסום.",
        "SEO נפתח מהעורך כשהפעולה הזו זמינה."
      ],
      "example": "מחליפים כותרת כללית בשם הסטודיו, מוסיפים טלפון בסקשן יצירת קשר, ושומרים. האתר עדיין לא ציבורי.",
      "tip": "שמרו אחרי כל עמוד, לא רק בסוף. כך טיוטה לא נעלמת אם סוגרים את החלון.",
      "warning": "טקסט שנשאר מהתבנית או מה־AI נראה ללקוח אחרי פרסום. החליפו אותו קודם.",
      "faq": [
        {
          "q": "השמירה נכשלה.",
          "a": "נסו שוב. אם כתוב שהעמוד לא נמצא, רעננו את העורך מתוך האתרים שלי."
        },
        {
          "q": "איפה מוסיפים סקשן?",
          "a": "מהכלים בעורך שמופיעים על העמוד הפתוח. אם הכלי לא שם, הסקשן אינו זמין בתבנית הזו."
        }
      ],
      "related": [
        "pages",
        "brand",
        "publish"
      ]
    },
    "en": {
      "title": "Work in the site editor",
      "summary": "The editor changes text, sections, and design of the site opened from a template or from AI, and it saves a draft.",
      "keywords": [
        "editor",
        "save"
      ],
      "purpose": "Every customer-facing change is made in the editor. Saving stays a draft until you publish.",
      "before": [
        "A site is open in the editor."
      ],
      "steps": [
        "Open the site from My Sites, or from Edit on a template.",
        "Click text and replace it with the business wording.",
        "Add or remove a section with the tools shown in the editor.",
        "Save. If a save time appears, the draft was stored.",
        "Review the preview before you publish."
      ],
      "settings": [
        "Save does not publish.",
        "The address in the editor can stay empty until you publish.",
        "SEO opens from the editor when that action is available."
      ],
      "example": "You replace a generic headline with the studio name, add a phone number in the contact section, and save. The site is not public yet.",
      "tip": "Save after each page, not only at the end. A draft then survives a closed window.",
      "warning": "Text left from the template or from AI is what customers see after you publish. Replace it first.",
      "faq": [
        {
          "q": "Save failed.",
          "a": "Try again. If it says the page was not found, reopen the editor from My Sites."
        },
        {
          "q": "Where do I add a section?",
          "a": "From the tools in the editor on the open page. If the tool is not there, that section is not available on this template."
        }
      ],
      "related": [
        "pages",
        "brand",
        "publish"
      ]
    },
    "es": {
      "title": "Trabajar en el editor",
      "summary": "El editor cambia texto, secciones y diseño, y guarda un borrador.",
      "keywords": [
        "editor"
      ],
      "purpose": "Cada cambio se hace en el editor. Guardar deja un borrador.",
      "before": [
        "Hay un sitio abierto en el editor."
      ],
      "steps": [
        "Abre el sitio y sustituye el texto.",
        "Añade o quita una sección.",
        "Guarda.",
        "Revisa antes de publicar."
      ],
      "settings": [
        "Guardar no publica."
      ],
      "example": "Cambias el título y guardas. Aún no es público.",
      "tip": "Guarda después de cada página.",
      "warning": "El texto de la plantilla se ve al publicar.",
      "faq": [
        {
          "q": "Falló el guardado.",
          "a": "Reabre el editor desde Mis sitios."
        },
        {
          "q": "¿Dónde añado una sección?",
          "a": "Desde las herramientas del editor."
        }
      ],
      "related": [
        "pages",
        "brand",
        "publish"
      ]
    },
    "pt-BR": {
      "title": "Trabalhar no editor",
      "summary": "O editor muda texto, seções e visual, e salva um rascunho.",
      "keywords": [
        "editor"
      ],
      "purpose": "Cada mudança é feita no editor. Salvar deixa um rascunho.",
      "before": [
        "Há um site aberto no editor."
      ],
      "steps": [
        "Abra o site e substitua o texto.",
        "Adicione ou remova uma seção.",
        "Salve.",
        "Revise antes de publicar."
      ],
      "settings": [
        "Salvar não publica."
      ],
      "example": "Você troca o título e salva. Ainda não é público.",
      "tip": "Salve depois de cada página.",
      "warning": "O texto do modelo aparece ao publicar.",
      "faq": [
        {
          "q": "O salvamento falhou.",
          "a": "Reabra o editor em Meus sites."
        },
        {
          "q": "Onde adiciono uma seção?",
          "a": "Pelas ferramentas do editor."
        }
      ],
      "related": [
        "pages",
        "brand",
        "publish"
      ]
    },
    "ar": {
      "title": "العمل في محرر المواقع",
      "summary": "المحرر يغيّر النص والأقسام والتصميم ويحفظ مسودة.",
      "keywords": [
        "محرر"
      ],
      "purpose": "كل تغيير يتم في المحرر. الحفظ يبقي مسودة.",
      "before": [
        "يوجد موقع مفتوح في المحرر."
      ],
      "steps": [
        "افتح الموقع واستبدل النص.",
        "أضف قسمًا أو احذفه.",
        "احفظ.",
        "راجع قبل النشر."
      ],
      "settings": [
        "الحفظ لا ينشر."
      ],
      "example": "تغيّر العنوان وتحفظ. الموقع ليس عامًا بعد.",
      "tip": "احفظ بعد كل صفحة.",
      "warning": "نص القالب يظهر بعد النشر.",
      "faq": [
        {
          "q": "فشل الحفظ.",
          "a": "أعد فتح المحرر من مواقعي."
        },
        {
          "q": "أين أضيف قسمًا؟",
          "a": "من أدوات المحرر في الصفحة المفتوحة."
        }
      ],
      "related": [
        "pages",
        "brand",
        "publish"
      ]
    }
  },
  "websites/pages": {
    "he": {
      "title": "הוספת עמודים ועריכת תוכן",
      "summary": "כל עמוד נערך בנפרד: כותרת, טקסט וסקשנים. עמוד חדש נוסף מהעורך כשהפעולה מוצגת.",
      "keywords": [
        "עמוד",
        "תוכן"
      ],
      "purpose": "עמודים מפרידים בין בית, שירותים וצור קשר, כדי שהמבקר ימצא כל נושא.",
      "before": [
        "האתר פתוח בעורך."
      ],
      "steps": [
        "בחרו עמוד קיים מהרשימה בעורך.",
        "החליפו כותרות ופסקאות. מחקו משפטי הדגמה.",
        "הוסיפו עמוד אם הכפתור הוספת עמוד מופיע, ותנו לו שם.",
        "שייכו את העמוד לתפריט אם בקרת התפריט מוצגת.",
        "שמרו ועברו לעמוד הבא."
      ],
      "settings": [
        "עמוד בלי תוכן משלכם נשאר עם טקסט התבנית.",
        "שם העמוד מופיע בתפריט כשהוא משויך.",
        "קישור פנימי צריך להצביע על עמוד קיים."
      ],
      "example": "מוסיפים עמוד שירותים, כותבים שלושה שירותים עם מחיר, ומקשרים אליו מדף הבית.",
      "tip": "כתבו כותרת שאומרת מה יש בעמוד. כותרת ריקה קשה למצוא בתפריט.",
      "warning": "מחיקת עמוד מוחקת את התוכן שלו. אין לשחזר אותו מהתבנית בלי לפתוח אותה מחדש.",
      "faq": [
        {
          "q": "העמוד לא בתפריט.",
          "a": "שייכו אותה מבקרת התפריט בעורך, אם הבקרה מוצגת, ושמרו."
        },
        {
          "q": "אפשר עמוד חנות?",
          "a": "רק אם התבנית או העורך מציגים את הסקשן הזה. אם הוא לא בתפריט הכלים, הוא לא זמין."
        }
      ],
      "related": [
        "editor",
        "seo",
        "forms"
      ]
    },
    "en": {
      "title": "Add pages and edit content",
      "summary": "Each page is edited on its own: headline, text, and sections. A new page is added from the editor when that action is shown.",
      "keywords": [
        "page",
        "content"
      ],
      "purpose": "Pages separate home, services, and contact so a visitor can find each topic.",
      "before": [
        "The site is open in the editor."
      ],
      "steps": [
        "Select an existing page from the list in the editor.",
        "Replace headlines and paragraphs. Delete demo sentences.",
        "Add a page if Add page is shown, and give it a name.",
        "Attach the page to the menu when the menu control is shown.",
        "Save and move to the next page."
      ],
      "settings": [
        "A page without your content keeps the template text.",
        "The page name appears in the menu when it is attached.",
        "An internal link should point at a page that exists."
      ],
      "example": "You add a services page, write three services with prices, and link to it from the home page.",
      "tip": "Write a headline that says what is on the page. An empty title is hard to find in the menu.",
      "warning": "Deleting a page deletes its content. You cannot restore it from the template without opening the template again.",
      "faq": [
        {
          "q": "The page is not in the menu.",
          "a": "Attach it from the menu control in the editor, when that control is shown, and save."
        },
        {
          "q": "Can I add a store page?",
          "a": "Only when the template or the editor shows that section. If it is not in the tools, it is not available."
        }
      ],
      "related": [
        "editor",
        "seo",
        "forms"
      ]
    },
    "es": {
      "title": "Añadir páginas y editar contenido",
      "summary": "Cada página se edita aparte. Una página nueva se añade si la acción está.",
      "keywords": [
        "página"
      ],
      "purpose": "Separan inicio, servicios y contacto.",
      "before": [
        "El sitio está abierto."
      ],
      "steps": [
        "Elige una página y sustituye el texto.",
        "Añade una página si el botón está.",
        "Guarda."
      ],
      "settings": [
        "Una página sin tu texto conserva el de la plantilla."
      ],
      "example": "Añades servicios y enlazas desde el inicio.",
      "tip": "Pon un título que diga qué hay en la página.",
      "warning": "Borrar una página borra su contenido.",
      "faq": [
        {
          "q": "La página no está en el menú.",
          "a": "Asóciala desde el menú del editor."
        },
        {
          "q": "¿Puedo añadir una tienda?",
          "a": "Solo si la sección está en las herramientas."
        }
      ],
      "related": [
        "editor",
        "seo",
        "forms"
      ]
    },
    "pt-BR": {
      "title": "Adicionar páginas e editar conteúdo",
      "summary": "Cada página é editada à parte. Uma página nova é adicionada se a ação estiver lá.",
      "keywords": [
        "página"
      ],
      "purpose": "Separam início, serviços e contato.",
      "before": [
        "O site está aberto."
      ],
      "steps": [
        "Escolha uma página e substitua o texto.",
        "Adicione uma página se o botão estiver.",
        "Salve."
      ],
      "settings": [
        "Uma página sem o seu texto mantém o do modelo."
      ],
      "example": "Você adiciona serviços e liga a partir do início.",
      "tip": "Coloque um título que diga o que há na página.",
      "warning": "Apagar uma página apaga o conteúdo.",
      "faq": [
        {
          "q": "A página não está no menu.",
          "a": "Associe pelo menu do editor."
        },
        {
          "q": "Posso adicionar uma loja?",
          "a": "Só se a seção estiver nas ferramentas."
        }
      ],
      "related": [
        "editor",
        "seo",
        "forms"
      ]
    },
    "ar": {
      "title": "إضافة صفحات وتعديل المحتوى",
      "summary": "كل صفحة تُعدَّل وحدها. صفحة جديدة تُضاف إذا ظهر الإجراء.",
      "keywords": [
        "صفحة"
      ],
      "purpose": "تفصل الرئيسية والخدمات والتواصل.",
      "before": [
        "الموقع مفتوح."
      ],
      "steps": [
        "اختر صفحة واستبدل النص.",
        "أضف صفحة إذا ظهر الزر.",
        "احفظ."
      ],
      "settings": [
        "صفحة بلا نصك تُبقي نص القالب."
      ],
      "example": "تضيف صفحة خدمات وتربطها من الرئيسية.",
      "tip": "اكتب عنوانًا يوضح محتوى الصفحة.",
      "warning": "حذف الصفحة يحذف محتواها.",
      "faq": [
        {
          "q": "الصفحة ليست في القائمة.",
          "a": "اربطها من قائمة المحرر."
        },
        {
          "q": "هل أضيف صفحة متجر؟",
          "a": "فقط إذا ظهر القسم في الأدوات."
        }
      ],
      "related": [
        "editor",
        "seo",
        "forms"
      ]
    }
  },
  "websites/brand": {
    "he": {
      "title": "התאמת עיצוב ומיתוג",
      "summary": "בעורך ובפרטי האתר מעדכנים שם, לוגו וצבעים כך שיתאימו לעסק, לא לטקסט התבנית.",
      "keywords": [
        "לוגו",
        "צבע",
        "מיתוג"
      ],
      "purpose": "מיתוג אחיד בין האתר, ה־CRM והמודעות מונע בלבול אצל הלקוח.",
      "before": [
        "יש לוגו וצבעים של העסק.",
        "האתר פתוח בעורך."
      ],
      "steps": [
        "החליפו את שם האתר בשם העסק בכל כותרת ראשית.",
        "העלו לוגו במקום התמונה הגנרית, אם בקרת הלוגו מוצגת.",
        "עדכנו צבע ראשי לצבע של המותג.",
        "בדקו כפתורים וקישורים אחרי שינוי הצבע.",
        "שמרו והשוו לצפייה."
      ],
      "settings": [
        "צבע שלא עובר על הטקסט פוגע בקריאה. אם הטקסט נעלם, חזרו לצבע כהה על רקע בהיר.",
        "הלוגו בקובץ קטן וברור עדיף על תמונה רחבה."
      ],
      "example": "סטודיו מחליף סגול של התבנית בצבע המותג, מעלה לוגו, ומוודא שהכפתור צור קשר נשאר קריא.",
      "tip": "השתמשו באותו שם עסק כמו ב־CRM, כדי שליד מהטופס יזוהה.",
      "warning": "אל תשאירו את שם התבנית, כמו שם הדגמה, באתר מפורסם.",
      "faq": [
        {
          "q": "הלוגו נחתך.",
          "a": "העלו קובץ עם רקע שקוף ושוליים, ושמרו שוב."
        },
        {
          "q": "הצבע לא משתנה בכפתור.",
          "a": "חלק מהתבניות צובעות סקשן בנפרד. עדכנו גם את צבע הסקשן ושמרו."
        }
      ],
      "related": [
        "editor",
        "mobile",
        "template"
      ]
    },
    "en": {
      "title": "Match design and branding",
      "summary": "In the editor and in the site details you update the name, logo, and colors so they match the business, not the template text.",
      "keywords": [
        "logo",
        "color",
        "brand"
      ],
      "purpose": "One brand across the site, the CRM, and the ads keeps the customer from seeing a different business.",
      "before": [
        "You have the business logo and colors.",
        "The site is open in the editor."
      ],
      "steps": [
        "Replace the site name with the business name in every main headline.",
        "Upload a logo in place of the generic image when the logo control is shown.",
        "Set the primary color to the brand color.",
        "Check buttons and links after the color change.",
        "Save and compare with the preview."
      ],
      "settings": [
        "A color that hides the text hurts reading. If text disappears, return to dark text on a light background.",
        "A small, clear logo file is better than a wide photo."
      ],
      "example": "A studio replaces the template purple with the brand color, uploads a logo, and checks that the contact button stays readable.",
      "tip": "Use the same business name as in the CRM so a lead from the form is recognizable.",
      "warning": "Do not leave the template name, such as a demo name, on a published site.",
      "faq": [
        {
          "q": "The logo is cropped.",
          "a": "Upload a file with a transparent background and some padding, then save again."
        },
        {
          "q": "The color does not change on the button.",
          "a": "Some templates color a section separately. Update that section color too and save."
        }
      ],
      "related": [
        "editor",
        "mobile",
        "template"
      ]
    },
    "es": {
      "title": "Ajustar diseño y marca",
      "summary": "Actualizas nombre, logo y colores para que coincidan con el negocio.",
      "keywords": [
        "logo",
        "color"
      ],
      "purpose": "Una marca única evita confusión.",
      "before": [
        "Tienes logo y colores."
      ],
      "steps": [
        "Sustituye el nombre y sube el logo si el control está.",
        "Cambia el color principal.",
        "Guarda y compara con la vista previa."
      ],
      "settings": [
        "Si el texto desaparece, vuelve a un contraste claro."
      ],
      "example": "Cambias el color y compruebas el botón.",
      "tip": "Usa el mismo nombre que en el CRM.",
      "warning": "No dejes el nombre de la plantilla en un sitio publicado.",
      "faq": [
        {
          "q": "El logo se recorta.",
          "a": "Sube un archivo con margen."
        },
        {
          "q": "El color no cambia en el botón.",
          "a": "Actualiza también el color de la sección."
        }
      ],
      "related": [
        "editor",
        "mobile",
        "template"
      ]
    },
    "pt-BR": {
      "title": "Ajustar visual e marca",
      "summary": "Você atualiza nome, logo e cores para combinar com o negócio.",
      "keywords": [
        "logo",
        "cor"
      ],
      "purpose": "Uma marca única evita confusão.",
      "before": [
        "Você tem logo e cores."
      ],
      "steps": [
        "Substitua o nome e envie o logo se o controle estiver.",
        "Mude a cor principal.",
        "Salve e compare com a prévia."
      ],
      "settings": [
        "Se o texto sumir, volte a um contraste claro."
      ],
      "example": "Você muda a cor e confere o botão.",
      "tip": "Use o mesmo nome do CRM.",
      "warning": "Não deixe o nome do modelo em um site publicado.",
      "faq": [
        {
          "q": "O logo fica cortado.",
          "a": "Envie um arquivo com margem."
        },
        {
          "q": "A cor não muda no botão.",
          "a": "Atualize também a cor da seção."
        }
      ],
      "related": [
        "editor",
        "mobile",
        "template"
      ]
    },
    "ar": {
      "title": "ملاءمة التصميم والهوية",
      "summary": "تحدّث الاسم والشعار والألوان لتطابق العمل.",
      "keywords": [
        "شعار",
        "لون"
      ],
      "purpose": "هوية واحدة تمنع الالتباس.",
      "before": [
        "لديك الشعار والألوان."
      ],
      "steps": [
        "استبدل الاسم وارفع الشعار إذا ظهر التحكم.",
        "غيّر اللون الرئيسي.",
        "احفظ وقارن بالمعاينة."
      ],
      "settings": [
        "إذا اختفى النص فارجع إلى تباين واضح."
      ],
      "example": "تغيّر اللون وتتحقق من الزر.",
      "tip": "استخدم اسم العمل نفسه الموجود في CRM.",
      "warning": "لا تترك اسم القالب في موقع منشور.",
      "faq": [
        {
          "q": "الشعار مقصوص.",
          "a": "ارفع ملفًا به هامش."
        },
        {
          "q": "اللون لا يتغير في الزر.",
          "a": "حدّث لون القسم أيضًا."
        }
      ],
      "related": [
        "editor",
        "mobile",
        "template"
      ]
    }
  },
  "websites/mobile": {
    "he": {
      "title": "התאמה למובייל",
      "summary": "לפני פרסום בודקים את האתר ברוחב טלפון: תפריט, כותרת, כפתור וטופס.",
      "keywords": [
        "מובייל",
        "טלפון"
      ],
      "purpose": "רוב המבקרים מגיעים מטלפון, גם ממודעה. מסך שנשבר במובייל מפסיד את הפנייה.",
      "before": [
        "התוכן העיקרי כבר הוחלף בעורך."
      ],
      "steps": [
        "בעורך פתחו תצוגת מובייל אם המתג קיים, או צמצמו את חלון הדפדפן לרוחב טלפון.",
        "בדקו שהתפריט נפתח ושאפשר להגיע לכל עמוד.",
        "בדקו שכותרת לא נחתכת ושכפתור נלחץ.",
        "מלאו את טופס יצירת הקשר ובדקו שהוא לא יוצא מהמסך.",
        "תקנו בעורך ושמרו, ואז בדקו שוב."
      ],
      "settings": [
        "שינוי במובייל נשמר באותו אתר, לא בגרסה נפרדת.",
        "תמונה רחבה מאוד דוחפת טקסט למטה. קיצרו אותה בעורך."
      ],
      "example": "בטלפון הכפתור היה מתחת לטופס ארוך. מקצרים את הטופס לשם וטלפון, שומרים, והכפתור נראה בלי גלילה ארוכה.",
      "tip": "בדקו גם את העמוד שנפתח מהמודעה, לא רק את דף הבית.",
      "warning": "תצוגה תקינה בדסקטופ אינה מבטיחה תצוגה תקינה בטלפון.",
      "faq": [
        {
          "q": "אין מתג מובייל.",
          "a": "צמצמו את חלון הדפדפן ובדקו כך. התבנית עדיין מגיבה לרוחב."
        },
        {
          "q": "התפריט מכסה את התוכן.",
          "a": "סגרו את התפריט אחרי בחירת עמוד. אם הוא נשאר פתוח, שמרו מחדש וטענו את התצוגה."
        }
      ],
      "related": [
        "editor",
        "brand",
        "publish"
      ]
    },
    "en": {
      "title": "Check the mobile layout",
      "summary": "Before you publish, check the site at phone width: menu, headline, button, and form.",
      "keywords": [
        "mobile",
        "phone"
      ],
      "purpose": "Most visitors arrive on a phone, including from an ad. A layout that breaks on mobile loses the inquiry.",
      "before": [
        "The main content is already replaced in the editor."
      ],
      "steps": [
        "In the editor open the mobile view when that switch exists, or narrow the browser to phone width.",
        "Check that the menu opens and every page can be reached.",
        "Check that a headline is not cut off and a button can be tapped.",
        "Fill the contact form and confirm it stays on screen.",
        "Fix it in the editor, save, and check again."
      ],
      "settings": [
        "A mobile change is saved on the same site, not as a separate version.",
        "A very wide image pushes text down. Shorten it in the editor."
      ],
      "example": "On a phone the button sat under a long form. You shorten the form to name and phone, save, and the button is visible without a long scroll.",
      "tip": "Also check the page an ad opens, not only the home page.",
      "warning": "A layout that looks right on desktop does not guarantee the phone layout.",
      "faq": [
        {
          "q": "There is no mobile switch.",
          "a": "Narrow the browser window and check that way. The template still responds to width."
        },
        {
          "q": "The menu covers the content.",
          "a": "Close the menu after you pick a page. If it stays open, save again and reload the preview."
        }
      ],
      "related": [
        "editor",
        "brand",
        "publish"
      ]
    },
    "es": {
      "title": "Revisar el diseño en el móvil",
      "summary": "Antes de publicar revisa menú, título, botón y formulario en ancho de teléfono.",
      "keywords": [
        "móvil"
      ],
      "purpose": "La mayoría llega desde el teléfono.",
      "before": [
        "El contenido principal ya está cambiado."
      ],
      "steps": [
        "Abre la vista móvil o estrecha la ventana.",
        "Comprueba menú, título, botón y formulario.",
        "Corrige, guarda y revisa otra vez."
      ],
      "settings": [
        "El cambio móvil se guarda en el mismo sitio."
      ],
      "example": "Acortas el formulario y el botón queda visible.",
      "tip": "Revisa también la página que abre el anuncio.",
      "warning": "El escritorio no garantiza el teléfono.",
      "faq": [
        {
          "q": "No hay interruptor de móvil.",
          "a": "Estrecha la ventana del navegador."
        },
        {
          "q": "El menú tapa el contenido.",
          "a": "Ciérralo tras elegir una página."
        }
      ],
      "related": [
        "editor",
        "brand",
        "publish"
      ]
    },
    "pt-BR": {
      "title": "Conferir o layout no celular",
      "summary": "Antes de publicar confira menu, título, botão e formulário na largura do telefone.",
      "keywords": [
        "celular"
      ],
      "purpose": "A maioria chega pelo celular.",
      "before": [
        "O conteúdo principal já foi trocado."
      ],
      "steps": [
        "Abra a visão móvel ou estreite a janela.",
        "Confira menu, título, botão e formulário.",
        "Corrija, salve e confira de novo."
      ],
      "settings": [
        "A mudança no celular é salva no mesmo site."
      ],
      "example": "Você encurta o formulário e o botão fica visível.",
      "tip": "Confira também a página que o anúncio abre.",
      "warning": "O desktop não garante o celular.",
      "faq": [
        {
          "q": "Não há botão de celular.",
          "a": "Estreite a janela do navegador."
        },
        {
          "q": "O menu cobre o conteúdo.",
          "a": "Feche após escolher uma página."
        }
      ],
      "related": [
        "editor",
        "brand",
        "publish"
      ]
    },
    "ar": {
      "title": "ملاءمة الجوال",
      "summary": "قبل النشر افحص القائمة والعنوان والزر والنموذج بعرض الهاتف.",
      "keywords": [
        "جوال"
      ],
      "purpose": "أغلب الزوار يصلون من الهاتف.",
      "before": [
        "المحتوى الرئيسي استُبدل."
      ],
      "steps": [
        "افتح عرض الجوال أو ضيّق النافذة.",
        "افحص القائمة والعنوان والزر والنموذج.",
        "أصلح واحفظ وافحص مجددًا."
      ],
      "settings": [
        "تعديل الجوال يُحفظ في الموقع نفسه."
      ],
      "example": "تقصّر النموذج فيظهر الزر.",
      "tip": "افحص أيضًا الصفحة التي يفتحها الإعلان.",
      "warning": "سطح المكتب لا يضمن الهاتف.",
      "faq": [
        {
          "q": "لا يوجد مفتاح جوال.",
          "a": "ضيّق نافذة المتصفح."
        },
        {
          "q": "القائمة تغطي المحتوى.",
          "a": "أغلقها بعد اختيار الصفحة."
        }
      ],
      "related": [
        "editor",
        "brand",
        "publish"
      ]
    }
  },
  "websites/domain": {
    "he": {
      "title": "חיבור דומיין",
      "summary": "דומיין מחובר מחלון הפרסום. עד שהחיבור מסתיים האתר יכול להישאר בכתובת Bizuply.",
      "keywords": [
        "דומיין",
        "כתובת"
      ],
      "purpose": "דומיין הוא הכתובת של העסק. הכתובת של Bizuply נשארת כתובת חלופית.",
      "before": [
        "יש דומיין שאתם שולטים בו, או שאתם מוכנים לפרסם קודם בכתובת Bizuply.",
        "האתר שמור."
      ],
      "steps": [
        "פתחו פרסום האתר.",
        "אם מופיע דומיין מחובר, בדקו שהכתובת נכונה.",
        "אם הדומיין בתהליך חיבור, המתינו. עד הסיום האתר מתפרסם בכתובת Bizuply.",
        "אם חיבור הדומיין נכשל, תקנו אצל רשם הדומיין וחזרו לחלון.",
        "בלי דומיין בחרו כתובת אתר קצרה באנגלית, במספרים ובמקף, ובדקו שהיא פנויה."
      ],
      "settings": [
        "מותרות אותיות אנגליות קטנות, מספרים ומקף.",
        "כתובת תפוסה לא נשמרת.",
        "הדומיין המחובר הוא הכתובת הראשית, וכתובת Bizuply נשארת חלופית."
      ],
      "example": "הדומיין עדיין בתהליך. מפרסמים לכתובת Bizuply כדי שהמודעה תיפתח, ומחליפים לדומיין כשהסטטוס הופך למחובר.",
      "tip": "בחרו כתובת קצרה שקל להקליד, בלי רווחים ובלי אותיות בעברית.",
      "warning": "אל תפרסמו מודעה לדומיין שעדיין בתהליך או נכשל. השתמשו בכתובת שכבר נפתחת.",
      "faq": [
        {
          "q": "מה זה כתובת Bizuply חלופית?",
          "a": "כתובת שנשארת פעילה גם כשיש דומיין, למקרה שהדומיין עדיין מתחבר."
        },
        {
          "q": "הבדיקה אומרת שהכתובת תפוסה.",
          "a": "בחרו מילה אחרת עם מקף, למשל שם העסק והעיר, ובדקו שוב."
        }
      ],
      "related": [
        "publish",
        "seo",
        "new-site"
      ]
    },
    "en": {
      "title": "Connect a domain",
      "summary": "A domain is connected from the publish window. Until the connection finishes, the site can stay on the Bizuply address.",
      "keywords": [
        "domain",
        "address"
      ],
      "purpose": "A domain is the business address. The Bizuply address stays as a backup.",
      "before": [
        "You control a domain, or you are ready to publish first on the Bizuply address.",
        "The site is saved."
      ],
      "steps": [
        "Open Publish site.",
        "If a domain is already connected, confirm the address is right.",
        "If the domain is still connecting, wait. Until it finishes, the site publishes on the Bizuply address.",
        "If the domain connection failed, fix it at the registrar and return to the window.",
        "Without a domain, choose a short site address in lowercase letters, numbers, and hyphens, and check that it is free."
      ],
      "settings": [
        "Lowercase letters, numbers, and hyphens are allowed.",
        "An address that is taken is not saved.",
        "The connected domain is the main address, and the Bizuply address stays as a backup."
      ],
      "example": "The domain is still connecting. You publish on the Bizuply address so the ad can open, and switch when the status becomes connected.",
      "tip": "Choose a short address that is easy to type, with no spaces and no Hebrew letters.",
      "warning": "Do not point an ad at a domain that is still connecting or has failed. Use an address that already opens.",
      "faq": [
        {
          "q": "What is the backup Bizuply address?",
          "a": "An address that stays available even with a domain, while the domain is still connecting."
        },
        {
          "q": "The check says the address is taken.",
          "a": "Pick another word with a hyphen, such as the business name and the city, and check again."
        }
      ],
      "related": [
        "publish",
        "seo",
        "new-site"
      ]
    },
    "es": {
      "title": "Conectar un dominio",
      "summary": "El dominio se conecta desde la ventana de publicación. Hasta entonces vale la dirección de Bizuply.",
      "keywords": [
        "dominio"
      ],
      "purpose": "El dominio es la dirección del negocio. La de Bizuply queda de reserva.",
      "before": [
        "Controlas un dominio o publicarás primero en la dirección de Bizuply."
      ],
      "steps": [
        "Abre Publicar.",
        "Si el dominio está en proceso, el sitio sale en la dirección de Bizuply.",
        "Si falló, corrige en el registrador.",
        "Sin dominio elige una dirección corta y comprueba que esté libre."
      ],
      "settings": [
        "Solo minúsculas, números y guion.",
        "Si está ocupada no se guarda."
      ],
      "example": "Publicas en la dirección de Bizuply mientras el dominio se conecta.",
      "tip": "Elige una dirección corta, sin espacios.",
      "warning": "No anuncies un dominio que aún no abre.",
      "faq": [
        {
          "q": "¿Qué es la dirección de reserva?",
          "a": "Sigue disponible mientras el dominio se conecta."
        },
        {
          "q": "Dice que la dirección está ocupada.",
          "a": "Prueba otra palabra."
        }
      ],
      "related": [
        "publish",
        "seo",
        "new-site"
      ]
    },
    "pt-BR": {
      "title": "Conectar um domínio",
      "summary": "O domínio é conectado pela janela de publicação. Até lá vale o endereço do Bizuply.",
      "keywords": [
        "domínio"
      ],
      "purpose": "O domínio é o endereço do negócio. O do Bizuply fica de reserva.",
      "before": [
        "Você controla um domínio ou vai publicar primeiro no endereço do Bizuply."
      ],
      "steps": [
        "Abra Publicar.",
        "Se o domínio estiver em processo, o site sai no endereço do Bizuply.",
        "Se falhou, corrija no registrador.",
        "Sem domínio escolha um endereço curto e confira se está livre."
      ],
      "settings": [
        "Só minúsculas, números e hífen.",
        "Se estiver ocupado não salva."
      ],
      "example": "Você publica no endereço do Bizuply enquanto o domínio conecta.",
      "tip": "Escolha um endereço curto, sem espaços.",
      "warning": "Não anuncie um domínio que ainda não abre.",
      "faq": [
        {
          "q": "O que é o endereço reserva?",
          "a": "Continua disponível enquanto o domínio conecta."
        },
        {
          "q": "Diz que o endereço está ocupado.",
          "a": "Tente outra palavra."
        }
      ],
      "related": [
        "publish",
        "seo",
        "new-site"
      ]
    },
    "ar": {
      "title": "ربط نطاق",
      "summary": "يُربط النطاق من نافذة النشر. حتى يكتمل يبقى عنوان Bizuply.",
      "keywords": [
        "نطاق"
      ],
      "purpose": "النطاق هو عنوان العمل. عنوان Bizuply يبقى احتياطيًا.",
      "before": [
        "تتحكم بنطاق أو ستنشر أولًا على عنوان Bizuply."
      ],
      "steps": [
        "افتح النشر.",
        "إذا كان النطاق قيد الربط يُنشر الموقع على عنوان Bizuply.",
        "إذا فشل فأصلح عند المسجّل.",
        "بلا نطاق اختر عنوانًا قصيرًا وتأكد أنه متاح."
      ],
      "settings": [
        "أحرف إنجليزية صغيرة وأرقام وشرطة.",
        "العنوان المشغول لا يُحفظ."
      ],
      "example": "تنشر على عنوان Bizuply بينما يكتمل النطاق.",
      "tip": "اختر عنوانًا قصيرًا بلا مسافات.",
      "warning": "لا توجّه إعلانًا إلى نطاق لم يُفتح بعد.",
      "faq": [
        {
          "q": "ما هو عنوان Bizuply الاحتياطي؟",
          "a": "يبقى متاحًا بينما يكتمل النطاق."
        },
        {
          "q": "يقول الفحص إن العنوان مشغول.",
          "a": "جرّب كلمة أخرى."
        }
      ],
      "related": [
        "publish",
        "seo",
        "new-site"
      ]
    }
  },
  "websites/publish": {
    "he": {
      "title": "פרסום ועדכון אתר",
      "summary": "פרסום האתר הופך את הטיוטה לציבורית בכתובת שנבחרה. שמירה נוספת דורשת פרסום כדי שהלקוח יראה את השינוי.",
      "keywords": [
        "פרסום האתר",
        "טיוטה"
      ],
      "purpose": "עד הפרסום רק אתם רואים את הטיוטה. אחריו הכתובת נפתחת למבקרים.",
      "before": [
        "התוכן הוחלף ונבדק במובייל.",
        "נבחרה כתובת פנויה או דומיין מחובר."
      ],
      "steps": [
        "בעורך פתחו פרסום האתר.",
        "קראו אם הדומיין מחובר, בתהליך, או שנדרשת כתובת Bizuply.",
        "אם אין דומיין, הזינו כתובת ובצעו בדיקת זמינות ופרסום.",
        "אחרי הצלחה פתחו את הכתובת בחלון פרטי ובדקו עמוד בית וטופס.",
        "לעדכון: ערכו, שמרו, ופרסמו שוב. בלי פרסום חוזר המבקר רואה את הגרסה הקודמת."
      ],
      "settings": [
        "השמירה נשארת טיוטה גם בלי כתובת.",
        "פרסום דורש כתובת פנויה או דומיין.",
        "כתובת Bizuply חלופית נשארת כשהדומיין מחובר."
      ],
      "example": "מפרסמים לכתובת קצרה, פותחים אותה בטלפון, שולחים טופס בדיקה, ורואים את הליד ב־CRM. תיקון בכותרת דורש פרסום נוסף.",
      "tip": "פרסמו פעם אחת לפני שמחברים את הכתובת למודעה.",
      "warning": "חלון פרסום שנכשל בדומיין עדיין יכול לפרסם בכתובת Bizuply. קראו איזו כתובת יצאה בפועל.",
      "faq": [
        {
          "q": "שמרתי והאתר הציבורי לא השתנה.",
          "a": "שמירה מעדכנת טיוטה. פתחו פרסום האתר שוב."
        },
        {
          "q": "הכתובת לא נפתחת.",
          "a": "בדקו שאין שגיאת הקלדה, שהפרסום הסתיים, ושהדומיין אינו במצב נכשל."
        }
      ],
      "related": [
        "domain",
        "seo",
        "mobile"
      ]
    },
    "en": {
      "title": "Publish and update a site",
      "summary": "Publish site makes the draft public at the address you chose. Another save needs publishing again so customers see the change.",
      "keywords": [
        "publish",
        "draft"
      ],
      "purpose": "Until you publish, only you see the draft. After that, the address opens for visitors.",
      "before": [
        "The content is replaced and checked on mobile.",
        "A free address or a connected domain is selected."
      ],
      "steps": [
        "In the editor open Publish site.",
        "Read whether the domain is connected, still connecting, or a Bizuply address is required.",
        "If there is no domain, enter an address and run the availability check and publish.",
        "After it succeeds, open the address in a private window and check the home page and the form.",
        "To update: edit, save, and publish again. Without a new publish, visitors still see the previous version."
      ],
      "settings": [
        "Saving stays a draft even without an address.",
        "Publishing needs a free address or a domain.",
        "The backup Bizuply address remains when a domain is connected."
      ],
      "example": "You publish to a short address, open it on a phone, submit a test form, and see the lead in the CRM. A headline fix needs another publish.",
      "tip": "Publish once before you attach the address to an ad.",
      "warning": "A publish window that failed on the domain can still publish on the Bizuply address. Read which address actually went live.",
      "faq": [
        {
          "q": "I saved and the public site did not change.",
          "a": "Save updates the draft. Open Publish site again."
        },
        {
          "q": "The address does not open.",
          "a": "Check for a typo, that publishing finished, and that the domain is not in a failed state."
        }
      ],
      "related": [
        "domain",
        "seo",
        "mobile"
      ]
    },
    "es": {
      "title": "Publicar y actualizar un sitio",
      "summary": "Publicar hace pública la versión. Un cambio nuevo requiere publicar otra vez.",
      "keywords": [
        "publicar"
      ],
      "purpose": "Hasta publicar solo tú ves el borrador.",
      "before": [
        "El contenido está listo y hay una dirección."
      ],
      "steps": [
        "Abre Publicar y comprueba el dominio o la dirección.",
        "Publica y abre la dirección en una ventana privada.",
        "Para actualizar, guarda y publica otra vez."
      ],
      "settings": [
        "Guardar sigue siendo borrador.",
        "Publicar exige una dirección."
      ],
      "example": "Publicas, pruebas el formulario y ves el lead. Un cambio pide publicar de nuevo.",
      "tip": "Publica una vez antes de poner la dirección en un anuncio.",
      "warning": "Lee qué dirección quedó publicada de verdad.",
      "faq": [
        {
          "q": "Guardé y el sitio público no cambió.",
          "a": "Guardar actualiza el borrador. Publica otra vez."
        },
        {
          "q": "La dirección no abre.",
          "a": "Comprueba la ortografía y que la publicación terminó."
        }
      ],
      "related": [
        "domain",
        "seo",
        "mobile"
      ]
    },
    "pt-BR": {
      "title": "Publicar e atualizar um site",
      "summary": "Publicar torna pública a versão. Uma mudança nova exige publicar de novo.",
      "keywords": [
        "publicar"
      ],
      "purpose": "Até publicar só você vê o rascunho.",
      "before": [
        "O conteúdo está pronto e há um endereço."
      ],
      "steps": [
        "Abra Publicar e confira o domínio ou o endereço.",
        "Publique e abra o endereço em uma janela privada.",
        "Para atualizar, salve e publique de novo."
      ],
      "settings": [
        "Salvar continua rascunho.",
        "Publicar exige um endereço."
      ],
      "example": "Você publica, testa o formulário e vê o lead. Uma mudança pede publicar de novo.",
      "tip": "Publique uma vez antes de colocar o endereço em um anúncio.",
      "warning": "Leia qual endereço ficou publicado de fato.",
      "faq": [
        {
          "q": "Salvei e o site público não mudou.",
          "a": "Salvar atualiza o rascunho. Publique de novo."
        },
        {
          "q": "O endereço não abre.",
          "a": "Confira a grafia e se a publicação terminou."
        }
      ],
      "related": [
        "domain",
        "seo",
        "mobile"
      ]
    },
    "ar": {
      "title": "نشر الموقع وتحديثه",
      "summary": "النشر يجعل النسخة علنية. تغيير جديد يحتاج نشرًا مرة أخرى.",
      "keywords": [
        "نشر"
      ],
      "purpose": "حتى النشر أنت وحدك ترى المسودة.",
      "before": [
        "المحتوى جاهز ويوجد عنوان."
      ],
      "steps": [
        "افتح النشر وتحقق من النطاق أو العنوان.",
        "انشر وافتح العنوان في نافذة خاصة.",
        "للتحديث احفظ وانشر مرة أخرى."
      ],
      "settings": [
        "الحفظ يبقى مسودة.",
        "النشر يحتاج عنوانًا."
      ],
      "example": "تنشر وتختبر النموذج وترى المحتمل. التعديل يحتاج نشرًا جديدًا.",
      "tip": "انشر مرة قبل وضع العنوان في إعلان.",
      "warning": "اقرأ أي عنوان نُشر فعلًا.",
      "faq": [
        {
          "q": "حفظت والموقع العلني لم يتغير.",
          "a": "الحفظ يحدّث المسودة. انشر مرة أخرى."
        },
        {
          "q": "العنوان لا يفتح.",
          "a": "تحقق من الكتابة ومن اكتمال النشر."
        }
      ],
      "related": [
        "domain",
        "seo",
        "mobile"
      ]
    }
  },
  "websites/seo": {
    "he": {
      "title": "הגדרות SEO",
      "summary": "הגדרות SEO בעורך קובעות כותרת ותיאור שהמנועי חיפוש והשיתוף יכולים להציג. הן לא מפרסמות את האתר.",
      "keywords": [
        "SEO",
        "כותרת",
        "תיאור"
      ],
      "purpose": "כותרת ותיאור ברורים עוזרים לזהות את העמוד בחיפוש ובתצוגה מקדימה של קישור.",
      "before": [
        "האתר פתוח בעורך.",
        "העמוד כבר מכיל את התוכן האמיתי."
      ],
      "steps": [
        "בעורך פתחו את הגדרות SEO של העמוד.",
        "כתבו כותרת שכוללת את שם העסק ואת נושא העמוד.",
        "כתבו תיאור קצר שמסביר את השירות, בלי הבטחה שלא מופיעה בעמוד.",
        "שמרו.",
        "פרסמו כדי שהגרסה הציבורית תכלול את הכותרת החדשה."
      ],
      "settings": [
        "לכל עמוד כותרת משלו.",
        "תיאור ריק משאיר טקסט כללי או את טקסט התבנית.",
        "SEO אינו מחליף דומיין."
      ],
      "example": "לעמוד שירותים כותרת עם שם הסטודיו והמילה שירותים, ותיאור של משפט אחד. אחרי פרסום בודקים את כותרת הלשונית בדפדפן.",
      "tip": "התאימו את הכותרת לנוסח העמוד. כותרת על מבצע שלא קיים בעמוד מבלבלת.",
      "warning": "שינוי SEO בטיוטה לא מופיע באתר הציבורי עד פרסום.",
      "faq": [
        {
          "q": "איפה נמצא SEO?",
          "a": "בעורך, בפעולת SEO של העמוד הפתוח. אם הפעולה לא מופיעה, היא לא זמינה בתבנית הזו."
        },
        {
          "q": "האם SEO מכניס את האתר לתוצאות?",
          "a": "הוא מגדיר את הכותרת ואת התיאור. ההופעה בחיפוש תלויה במנועי החיפוש אחרי שהאתר פורסם."
        }
      ],
      "related": [
        "pages",
        "publish",
        "editor"
      ]
    },
    "en": {
      "title": "SEO settings",
      "summary": "SEO settings in the editor set a title and description that search and sharing can show. They do not publish the site.",
      "keywords": [
        "seo",
        "title",
        "description"
      ],
      "purpose": "A clear title and description help identify the page in search and in a link preview.",
      "before": [
        "The site is open in the editor.",
        "The page already has the real content."
      ],
      "steps": [
        "In the editor open the page SEO settings.",
        "Write a title that includes the business name and the page topic.",
        "Write a short description of the service, without a promise that is not on the page.",
        "Save.",
        "Publish so the public version includes the new title."
      ],
      "settings": [
        "Each page has its own title.",
        "An empty description leaves generic text or the template text.",
        "SEO does not replace a domain."
      ],
      "example": "The services page gets a title with the studio name and the word services, and a one-sentence description. After publishing you check the browser tab title.",
      "tip": "Match the title to the page wording. A title about an offer that is not on the page confuses people.",
      "warning": "An SEO change on the draft does not show on the public site until you publish.",
      "faq": [
        {
          "q": "Where is SEO?",
          "a": "In the editor, on the SEO action for the open page. If the action is missing, it is not available on this template."
        },
        {
          "q": "Does SEO put the site in search results?",
          "a": "It sets the title and the description. Showing up in search depends on the search engines after the site is published."
        }
      ],
      "related": [
        "pages",
        "publish",
        "editor"
      ]
    },
    "es": {
      "title": "Ajustes de SEO",
      "summary": "El SEO del editor define título y descripción. No publica el sitio.",
      "keywords": [
        "seo"
      ],
      "purpose": "Un título y una descripción claros identifican la página.",
      "before": [
        "El sitio está abierto y el contenido es real."
      ],
      "steps": [
        "Abre el SEO de la página.",
        "Escribe título y descripción.",
        "Guarda y publica."
      ],
      "settings": [
        "Cada página tiene su título.",
        "El SEO no sustituye al dominio."
      ],
      "example": "Tras publicar compruebas el título de la pestaña.",
      "tip": "La título debe coincidir con la página.",
      "warning": "El cambio no se ve en público hasta publicar.",
      "faq": [
        {
          "q": "¿Dónde está el SEO?",
          "a": "En la acción SEO de la página abierta."
        },
        {
          "q": "¿El SEO mete el sitio en los resultados?",
          "a": "Define título y descripción. La aparición depende del buscador."
        }
      ],
      "related": [
        "pages",
        "publish",
        "editor"
      ]
    },
    "pt-BR": {
      "title": "Configurações de SEO",
      "summary": "O SEO do editor define título e descrição. Não publica o site.",
      "keywords": [
        "seo"
      ],
      "purpose": "Um título e uma descrição claros identificam a página.",
      "before": [
        "O site está aberto e o conteúdo é real."
      ],
      "steps": [
        "Abra o SEO da página.",
        "Escreva título e descrição.",
        "Salve e publique."
      ],
      "settings": [
        "Cada página tem seu título.",
        "O SEO não substitui o domínio."
      ],
      "example": "Após publicar você confere o título da aba.",
      "tip": "O título deve combinar com a página.",
      "warning": "A mudança não aparece no público até publicar.",
      "faq": [
        {
          "q": "Onde fica o SEO?",
          "a": "Na ação SEO da página aberta."
        },
        {
          "q": "O SEO coloca o site nos resultados?",
          "a": "Define título e descrição. A aparição depende do buscador."
        }
      ],
      "related": [
        "pages",
        "publish",
        "editor"
      ]
    },
    "ar": {
      "title": "إعدادات SEO",
      "summary": "إعدادات SEO في المحرر تحدد العنوان والوصف. لا تنشر الموقع.",
      "keywords": [
        "سيو"
      ],
      "purpose": "عنوان ووصف واضحان يعرّفان الصفحة.",
      "before": [
        "الموقع مفتوح والمحتوى حقيقي."
      ],
      "steps": [
        "افتح SEO للصفحة.",
        "اكتب عنوانًا ووصفًا.",
        "احفظ وانشر."
      ],
      "settings": [
        "لكل صفحة عنوان.",
        "SEO لا يستبدل النطاق."
      ],
      "example": "بعد النشر تتحقق من عنوان اللسان.",
      "tip": "يجب أن يطابق العنوان الصفحة.",
      "warning": "التغيير لا يظهر للعموم حتى النشر.",
      "faq": [
        {
          "q": "أين SEO؟",
          "a": "في إجراء SEO للصفحة المفتوحة."
        },
        {
          "q": "هل يُدخل SEO الموقع في النتائج؟",
          "a": "يحدد العنوان والوصف. الظهور يعتمد على محركات البحث بعد النشر."
        }
      ],
      "related": [
        "pages",
        "publish",
        "editor"
      ]
    }
  },
  "websites/forms": {
    "he": {
      "title": "חיבור טפסים ל־CRM",
      "summary": "טופס באתר שפורסם יוצר ליד ב־CRM עם מקור website, כשהטופס נשמר על האתר החי.",
      "keywords": [
        "טופס",
        "website",
        "ליד"
      ],
      "purpose": "הפנייה מהאתר מגיעה ללידים בלי להעתיק אותה ידנית.",
      "before": [
        "יש עמוד עם טופס יצירת קשר.",
        "האתר פורסם.",
        "יש גישה ל־CRM."
      ],
      "steps": [
        "בעורך פתחו את עמוד יצירת הקשר.",
        "ודאו שהטופס כולל שם וטלפון או אימייל.",
        "שמרו ופרסמו.",
        "פתחו את האתר הציבורי, מלאו את הטופס בשם בדיקה ושלחו.",
        "ב־CRM, בלידים, אתרו שורה עם מקור website. אם אינה שם, נקו סינון ורעננו."
      ],
      "settings": [
        "המקור website מציין טופס אתר, לא מודעה.",
        "ליד ממודעה נשאר עם מקור המודעה.",
        "טופס על טיוטה שלא פורסמה לא נבדק מהכתובת הציבורית."
      ],
      "example": "שולחים טופס בדיקה בשם דנה. בלידים מופיעה דנה עם מקור website וסטטוס חדש. מוחקים או מסמנים את ליד הבדיקה כלא רלוונטי אחרי הבדיקה.",
      "tip": "אל תשימו שני טפסים סותרים באותו עמוד. אחד עם שם וטלפון מספיק.",
      "warning": "אם שכחתם לפרסם, הטופס באתר החי הוא הישן והליד לא יכלול את השדה החדש.",
      "faq": [
        {
          "q": "הטופס נשלח ואין ליד.",
          "a": "ודאו ששלחתם מהכתובת שפורסמה, לא מהטיוטה. נקו סינון במסך הלידים."
        },
        {
          "q": "הליד בלי טלפון.",
          "a": "השדה לא היה בטופס שפורסם. הוסיפו אותו, פרסמו, ושלחו בדיקה חדשה."
        }
      ],
      "related": [
        "publish",
        "pages",
        "editor"
      ]
    },
    "en": {
      "title": "Connect forms to the CRM",
      "summary": "A form on the published site creates a CRM lead with source website, when the form is saved on the live site.",
      "keywords": [
        "form",
        "website",
        "lead"
      ],
      "purpose": "An inquiry from the site arrives in Leads without a manual copy.",
      "before": [
        "There is a page with a contact form.",
        "The site is published.",
        "You can open the CRM."
      ],
      "steps": [
        "In the editor open the contact page.",
        "Confirm the form includes a name and a phone or email.",
        "Save and publish.",
        "Open the public site, fill the form with a test name, and submit.",
        "In CRM Leads, find a row with source website. If it is missing, clear filters and refresh."
      ],
      "settings": [
        "The source website means a site form, not an ad.",
        "An ad lead keeps the ad source.",
        "A form on an unpublished draft is not tested from the public address."
      ],
      "example": "You submit a test as Dana. Leads shows Dana with source website and status New. After the check you mark the test lead Lost.",
      "tip": "Do not put two conflicting forms on the same page. One with name and phone is enough.",
      "warning": "If you forgot to publish, the live form is the old one and the lead will not include the new field.",
      "faq": [
        {
          "q": "The form was submitted and there is no lead.",
          "a": "Confirm you submitted on the published address, not the draft. Clear filters on Leads."
        },
        {
          "q": "The lead has no phone.",
          "a": "That field was not on the published form. Add it, publish, and submit a new test."
        }
      ],
      "related": [
        "publish",
        "pages",
        "editor"
      ]
    },
    "es": {
      "title": "Conectar formularios al CRM",
      "summary": "Un formulario en el sitio publicado crea un lead con origen website.",
      "keywords": [
        "formulario"
      ],
      "purpose": "La consulta llega a Leads sin copiarla a mano.",
      "before": [
        "Hay un formulario y el sitio está publicado."
      ],
      "steps": [
        "Comprueba nombre y teléfono o correo.",
        "Publica.",
        "Envía una prueba y búscala en Leads con origen website."
      ],
      "settings": [
        "El origen website es el formulario del sitio."
      ],
      "example": "Envías una prueba y la marcas como no relevante después.",
      "tip": "Un formulario con nombre y teléfono basta.",
      "warning": "Si no publicaste, el formulario en vivo es el antiguo.",
      "faq": [
        {
          "q": "Se envió y no hay lead.",
          "a": "Envía desde la dirección publicada y limpia el filtro."
        },
        {
          "q": "El lead no tiene teléfono.",
          "a": "Añade el campo, publica y prueba de nuevo."
        }
      ],
      "related": [
        "publish",
        "pages",
        "editor"
      ]
    },
    "pt-BR": {
      "title": "Ligar formulários ao CRM",
      "summary": "Um formulário no site publicado cria um lead com origem website.",
      "keywords": [
        "formulário"
      ],
      "purpose": "O contato chega em Leads sem cópia manual.",
      "before": [
        "Há um formulário e o site está publicado."
      ],
      "steps": [
        "Confira nome e telefone ou e-mail.",
        "Publique.",
        "Envie um teste e procure em Leads com origem website."
      ],
      "settings": [
        "A origem website é o formulário do site."
      ],
      "example": "Você envia um teste e marca como não relevante depois.",
      "tip": "Um formulário com nome e telefone basta.",
      "warning": "Se você não publicou, o formulário ao vivo é o antigo.",
      "faq": [
        {
          "q": "Foi enviado e não há lead.",
          "a": "Envie do endereço publicado e limpe o filtro."
        },
        {
          "q": "O lead não tem telefone.",
          "a": "Adicione o campo, publique e teste de novo."
        }
      ],
      "related": [
        "publish",
        "pages",
        "editor"
      ]
    },
    "ar": {
      "title": "ربط النماذج بنظام CRM",
      "summary": "نموذج في الموقع المنشور ينشئ محتملًا بمصدر website.",
      "keywords": [
        "نموذج"
      ],
      "purpose": "يصل الاستفسار إلى المحتملين بلا نسخ يدوي.",
      "before": [
        "يوجد نموذج والموقع منشور."
      ],
      "steps": [
        "تأكد من الاسم والهاتف أو البريد.",
        "انشر.",
        "أرسل تجربة وابحث في المحتملين عن المصدر website."
      ],
      "settings": [
        "المصدر website يعني نموذج الموقع."
      ],
      "example": "ترسل تجربة ثم تعلّمها غير ذات صلة.",
      "tip": "نموذج واحد بالاسم والهاتف يكفي.",
      "warning": "إذا لم تنشر فالنموذج الحي هو القديم.",
      "faq": [
        {
          "q": "أُرسل النموذج ولا يوجد محتمل.",
          "a": "أرسل من العنوان المنشور وامسح التصفية."
        },
        {
          "q": "المحتمل بلا هاتف.",
          "a": "أضف الحقل وانشر وأرسل تجربة جديدة."
        }
      ],
      "related": [
        "publish",
        "pages",
        "editor"
      ]
    }
  },
  "websites/troubleshooting": {
    "he": {
      "title": "פתרון תקלות נפוצות באתר",
      "summary": "תבנית שלא נטענת, שמירה שנכשלת, דומיין בתהליך, או טופס שלא יוצר ליד.",
      "keywords": [
        "תקלה",
        "פרסום",
        "דומיין"
      ],
      "purpose": "סדר קבוע מפריד בין טיוטה, כתובת וטופס, בלי לבנות את האתר מחדש.",
      "before": [
        "רעננו את העורך.",
        "ודאו שאתם באתר הנכון ברשימה."
      ],
      "steps": [
        "אם הגלריה לא נטענת, לחצו נסי שוב.",
        "אם השמירה נכשלת, שמרו פעם נוספת ופתחו את האתר מחדש מאתרים שלי.",
        "אם הדומיין בתהליך או נכשל, פרסמו לכתובת Bizuply עד שהסטטוס משתנה.",
        "אם האתר הציבורי ישן, פרסמו שוב אחרי השמירה.",
        "אם טופס לא יוצר ליד, שלחו מהכתובת שפורסמה ונקו סינון בלידים."
      ],
      "settings": [
        "מצב הדומיין נקרא בחלון הפרסום: מחובר, בתהליך או נכשל.",
        "הליד אמור להופיע עם מקור website."
      ],
      "example": "הדומיין נכשל והמודעה נפתחה לכתובת ריקה. מפרסמים לכתובת Bizuply, מעדכנים את המודעה לכתובת הזו, ומתקנים את הדומיין אחר כך.",
      "tip": "לפני פנייה לתמיכה רשמו את כתובת האתר שפורסמה ואת שעת הניסיון האחרון.",
      "warning": "אל תפתחו אתר חדש מתבנית אחרת רק כי פרסום אחד נכשל. תתקנו את אותו אתר.",
      "faq": [
        {
          "q": "אני רואה טקסט של התבנית באתר החי.",
          "a": "הטיוטה עודכנה אבל לא פורסמה, או שהעמוד הלא נכון פורסם. החליפו את הטקסט, שמרו ופרסמו."
        },
        {
          "q": "בניית האתרים חסרה בסרגל.",
          "a": "המסלול של העסק לא כולל את המודול."
        }
      ],
      "related": [
        "publish",
        "domain",
        "forms"
      ]
    },
    "en": {
      "title": "Fix common site problems",
      "summary": "A template that does not load, a save that fails, a domain still connecting, or a form that does not create a lead.",
      "keywords": [
        "publish",
        "domain"
      ],
      "purpose": "A fixed order separates draft, address, and form, without rebuilding the site.",
      "before": [
        "Refresh the editor.",
        "Confirm you are on the right site in the list."
      ],
      "steps": [
        "If the gallery does not load, choose Try again.",
        "If save fails, save once more and reopen the site from My Sites.",
        "If the domain is connecting or failed, publish on the Bizuply address until the status changes.",
        "If the public site is old, publish again after the save.",
        "If a form does not create a lead, submit on the published address and clear filters in Leads."
      ],
      "settings": [
        "Domain state is read in the publish window: connected, connecting, or failed.",
        "The lead should appear with source website."
      ],
      "example": "The domain failed and the ad opened an empty address. You publish on the Bizuply address, point the ad there, and fix the domain later.",
      "tip": "Before you contact support, note the published address and the time of the last attempt.",
      "warning": "Do not start a new site from another template only because one publish failed. Fix the same site.",
      "faq": [
        {
          "q": "I still see template text on the live site.",
          "a": "The draft was updated but not published, or the wrong page was published. Replace the text, save, and publish."
        },
        {
          "q": "Website building is missing from the sidebar.",
          "a": "This business plan does not include the module."
        }
      ],
      "related": [
        "publish",
        "domain",
        "forms"
      ]
    },
    "es": {
      "title": "Resolver problemas frecuentes del sitio",
      "summary": "Una plantilla que no carga, un guardado que falla, un dominio en proceso o un formulario sin lead.",
      "keywords": [
        "publicar"
      ],
      "purpose": "Separas borrador, dirección y formulario sin rehacer el sitio.",
      "before": [
        "Actualiza y comprueba el sitio."
      ],
      "steps": [
        "Reintenta la galería.",
        "Vuelve a guardar.",
        "Si el dominio falla, publica en la dirección de Bizuply.",
        "Publica de nuevo si el sitio público está viejo.",
        "Envía el formulario desde la dirección publicada."
      ],
      "settings": [
        "El estado del dominio está en la ventana de publicación."
      ],
      "example": "Publicas en la dirección de Bizuply y apuntas el anuncio ahí.",
      "tip": "Anota la dirección publicada y la hora.",
      "warning": "No abras otro sitio solo porque una publicación falló.",
      "faq": [
        {
          "q": "Sigo viendo el texto de la plantilla.",
          "a": "Guarda y publica el texto nuevo."
        },
        {
          "q": "Falta la construcción de sitios.",
          "a": "El plan no incluye el módulo."
        }
      ],
      "related": [
        "publish",
        "domain",
        "forms"
      ]
    },
    "pt-BR": {
      "title": "Resolver problemas comuns do site",
      "summary": "Um modelo que não carrega, um salvamento que falha, um domínio em processo ou um formulário sem lead.",
      "keywords": [
        "publicar"
      ],
      "purpose": "Você separa rascunho, endereço e formulário sem refazer o site.",
      "before": [
        "Atualize e confira o site."
      ],
      "steps": [
        "Tente a galeria de novo.",
        "Salve outra vez.",
        "Se o domínio falhar, publique no endereço do Bizuply.",
        "Publique de novo se o site público estiver antigo.",
        "Envie o formulário do endereço publicado."
      ],
      "settings": [
        "O estado do domínio está na janela de publicação."
      ],
      "example": "Você publica no endereço do Bizuply e aponta o anúncio para lá.",
      "tip": "Anote o endereço publicado e a hora.",
      "warning": "Não abra outro site só porque uma publicação falhou.",
      "faq": [
        {
          "q": "Ainda vejo o texto do modelo.",
          "a": "Salve e publique o texto novo."
        },
        {
          "q": "Falta a construção de sites.",
          "a": "O plano não inclui o módulo."
        }
      ],
      "related": [
        "publish",
        "domain",
        "forms"
      ]
    },
    "ar": {
      "title": "حل مشكلات الموقع الشائعة",
      "summary": "قالب لا يُحمَّل أو حفظ يفشل أو نطاق قيد الربط أو نموذج بلا محتمل.",
      "keywords": [
        "نشر"
      ],
      "purpose": "تفصل المسودة والعنوان والنموذج دون إعادة بناء الموقع.",
      "before": [
        "حدّث وتأكد من الموقع الصحيح."
      ],
      "steps": [
        "أعد محاولة المعرض.",
        "احفظ مرة أخرى.",
        "إذا فشل النطاق فانشر على عنوان Bizuply.",
        "انشر مجددًا إذا كان الموقع العلني قديمًا.",
        "أرسل النموذج من العنوان المنشور."
      ],
      "settings": [
        "حالة النطاق في نافذة النشر."
      ],
      "example": "تنشر على عنوان Bizuply وتوجّه الإعلان إليه.",
      "tip": "دوّن العنوان المنشور والوقت.",
      "warning": "لا تفتح موقعًا جديدًا فقط لأن نشرًا واحدًا فشل.",
      "faq": [
        {
          "q": "ما زلت أرى نص القالب.",
          "a": "احفظ وانشر النص الجديد."
        },
        {
          "q": "بناء المواقع غير ظاهر في الشريط.",
          "a": "خطة العمل لا تشمل الوحدة."
        }
      ],
      "related": [
        "publish",
        "domain",
        "forms"
      ]
    }
  }
};
