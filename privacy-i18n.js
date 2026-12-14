// ──────────────────────────────────────────────────────────
//  개인정보처리방침 번역 (한국어판이 기준)
//  sections: h(제목) · p(문단) · items(목록) · services([이름, 설명])
//  마지막 '문의' 칸 아래에는 privacy.js 가 이메일 링크를 붙임
// ──────────────────────────────────────────────────────────

const SERVICES = ['Firebase (Google)', 'Google Analytics', 'Google Fonts', 'Cloudflare'];
const svc = descs => SERVICES.map((name, i) => [name, descs[i]]);

export const PRIVACY = {
    ko: {
        title:   '개인정보처리방침',
        back:    '← 메인으로 돌아가기',
        updated: '최종 업데이트: 2026년 12월 15일',
        sections: [
            { h: '1. 수집하는 정보', p: 'EveryClick은 다음 정보를 수집합니다.', items: [
                '닉네임 (명예의 전당에 올랐을 때 직접 입력한 경우에만, 선택 사항)',
                '클릭 수 (전체 누적 수, 개인을 식별할 수 없음)',
                '국가별 클릭 수 (접속한 나라를 IP 주소로 판단해 나라별 합계만 저장하며, IP 주소는 저장하지 않음)',
            ] },
            { h: '2. 정보 이용 목적', items: [
                '전체 누적 클릭 수 집계 및 실시간 표시',
                '명예의 전당 닉네임 기록 및 표시',
                '국가별 클릭 순위 표시',
            ] },
            { h: '3. 정보 보관 기간', p: '화면의 클릭 수, 명예의 전당, 국가별 순위는 한국 시간(KST) 기준 매일 자정에 새로 시작됩니다. 지난 날짜의 기록(닉네임, 날짜, 나라별 합계)은 30일 동안 보관한 뒤 자동으로 삭제되며, 그 전에 삭제를 원하시면 아래 이메일로 요청해 주세요. IP 주소 등 개인을 식별할 수 있는 정보는 저장하지 않습니다.' },
            { h: '4. 제3자 서비스', p: 'EveryClick은 아래 외부 서비스를 이용하며, 각 서비스의 개인정보처리방침이 적용됩니다.', services: svc([
                '클릭 수와 명예의 전당 기록 저장 및 실시간 동기화.',
                '방문자 통계 수집. 쿠키를 사용할 수 있습니다.',
                '글꼴 제공. 글꼴을 불러오는 과정에서 IP 주소가 Google에 전달될 수 있습니다.',
                '웹사이트 호스팅 및 클릭 처리.',
            ]) },
            { h: '5. 쿠키 및 브라우저 저장소', p: 'Google Analytics는 통계 목적으로 쿠키를 사용할 수 있습니다. 또한 고른 언어를 기억하기 위해 브라우저 저장소(localStorage)에 언어 설정 하나만 저장합니다. 브라우저 설정에서 쿠키와 사이트 데이터를 차단하거나 삭제할 수 있습니다.' },
            { h: '6. 문의', p: '개인정보 관련 문의는 아래 이메일로 연락주세요.' },
        ],
    },
    en: {
        title:   'Privacy Policy',
        back:    '← Back to home',
        updated: 'Last updated: December 15, 2026',
        note:    'This translation is provided for convenience. If there is any difference, the Korean version prevails.',
        sections: [
            { h: '1. Information We Collect', p: 'EveryClick collects the following information.', items: [
                'Nickname (only if you enter one after reaching the Hall of Fame; optional)',
                'Click count (overall total; cannot identify individuals)',
                'Clicks per country (your country is determined from your IP address and only the per-country total is stored; your IP address is not stored)',
            ] },
            { h: '2. How We Use It', items: [
                'Counting and showing the total clicks in real time',
                'Recording and showing nicknames in the Hall of Fame',
                'Showing the clicks-by-country ranking',
            ] },
            { h: '3. Retention', p: 'The click count, Hall of Fame and country ranking on screen start over every day at midnight Korean Standard Time (KST). Records from past days (nickname, date and per-country totals) are kept for 30 days and then deleted automatically; to have them deleted sooner, contact us at the email below. EveryClick does not store information that identifies you, such as your IP address.' },
            { h: '4. Third-Party Services', p: 'EveryClick uses the services below, and each service’s own privacy policy applies.', services: svc([
                'Stores clicks and Hall of Fame records and syncs them in real time.',
                'Collects visitor statistics. May use cookies.',
                'Provides fonts. Your IP address may be sent to Google when fonts are loaded.',
                'Hosts the website and processes clicks.',
            ]) },
            { h: '5. Cookies and Browser Storage', p: 'Google Analytics may use cookies for statistics. EveryClick also saves a single setting, your chosen language, in browser storage (localStorage) so it is remembered. You can block or delete cookies and site data in your browser settings.' },
            { h: '6. Contact', p: 'For privacy questions, please contact us at the email below.' },
        ],
    },
    ja: {
        title:   'プライバシーポリシー',
        back:    '← トップに戻る',
        updated: '最終更新日：2026年12月15日',
        note:    'この翻訳は便宜上のものです。内容に違いがある場合は韓国語版が優先されます。',
        sections: [
            { h: '1. 収集する情報', p: 'EveryClickは次の情報を収集します。', items: [
                'ニックネーム（名誉の殿堂に入ったときに、ご自身で入力した場合のみ・任意）',
                'クリック数（全体の累計。個人は特定できません）',
                '国別クリック数（アクセス元の国をIPアドレスから判定し、国ごとの合計のみを保存します。IPアドレスは保存しません）',
            ] },
            { h: '2. 利用目的', items: [
                '全体の累計クリック数の集計とリアルタイム表示',
                '名誉の殿堂へのニックネームの記録と表示',
                '国別クリックランキングの表示',
            ] },
            { h: '3. 保存期間', p: '画面のクリック数・名誉の殿堂・国別ランキングは、韓国時間（KST）の毎日午前0時に新しく始まります。過去の日付の記録（ニックネーム・日付・国ごとの合計）は30日間保存した後、自動的に削除されます。それより前に削除をご希望の場合は、下記のメールアドレスまでご連絡ください。IPアドレスなど個人を特定できる情報は保存しません。' },
            { h: '4. 外部サービス', p: 'EveryClickは以下の外部サービスを利用しており、各サービスのプライバシーポリシーが適用されます。', services: svc([
                'クリック数と名誉の殿堂の記録の保存・リアルタイム同期。',
                '訪問者統計の収集。Cookieを使用する場合があります。',
                'フォントの提供。フォントの読み込み時にIPアドレスがGoogleに送信される場合があります。',
                'ウェブサイトのホスティングとクリックの処理。',
            ]) },
            { h: '5. Cookieとブラウザのストレージ', p: 'Google Analyticsは統計のためにCookieを使用する場合があります。また、選んだ言語を覚えておくため、ブラウザのストレージ（localStorage）に言語設定を1つだけ保存します。Cookieやサイトデータは、ブラウザの設定でブロックまたは削除できます。' },
            { h: '6. お問い合わせ', p: 'プライバシーに関するお問い合わせは、下記のメールアドレスまでご連絡ください。' },
        ],
    },
    'zh-CN': {
        title:   '隐私政策',
        back:    '← 返回首页',
        updated: '最后更新：2026年12月15日',
        note:    '本译文仅供参考。如有出入，以韩文版本为准。',
        sections: [
            { h: '1. 我们收集的信息', p: 'EveryClick 收集以下信息。', items: [
                '昵称（仅在登上名人堂后由你自行输入时收集，可选）',
                '点击数（全体累计数，无法识别个人）',
                '各国点击数（根据 IP 地址判断访问国家，只保存各国合计，不保存 IP 地址）',
            ] },
            { h: '2. 使用目的', items: [
                '统计并实时显示全体累计点击数',
                '记录并显示名人堂昵称',
                '显示各国点击排行',
            ] },
            { h: '3. 保存期限', p: '页面上的点击数、名人堂和各国排行在每天韩国时间（KST）午夜重新开始。过去日期的记录（昵称、日期和各国合计）会保存 30 天，之后自动删除；如需提前删除，请通过下方邮箱联系我们。EveryClick 不保存 IP 地址等可识别个人身份的信息。' },
            { h: '4. 第三方服务', p: 'EveryClick 使用以下外部服务，并适用各服务自己的隐私政策。', services: svc([
                '保存点击数和名人堂记录并实时同步。',
                '收集访客统计数据，可能使用 Cookie。',
                '提供字体。加载字体时，你的 IP 地址可能会发送给 Google。',
                '网站托管和点击处理。',
            ]) },
            { h: '5. Cookie 和浏览器存储', p: 'Google Analytics 可能出于统计目的使用 Cookie。此外，为了记住你选择的语言，我们只在浏览器存储（localStorage）中保存一项语言设置。你可以在浏览器设置中阻止或删除 Cookie 和网站数据。' },
            { h: '6. 联系我们', p: '如有隐私相关问题，请通过下方邮箱联系我们。' },
        ],
    },
    'zh-TW': {
        title:   '隱私權政策',
        back:    '← 返回首頁',
        updated: '最後更新：2026年12月15日',
        note:    '本譯文僅供參考。如有出入，以韓文版本為準。',
        sections: [
            { h: '1. 我們收集的資訊', p: 'EveryClick 收集以下資訊。', items: [
                '暱稱（僅在登上名人堂後由你自行輸入時收集，非必填）',
                '點擊數（全體累計數，無法識別個人）',
                '各國點擊數（依 IP 位址判斷連線國家，只保存各國合計，不保存 IP 位址）',
            ] },
            { h: '2. 使用目的', items: [
                '統計並即時顯示全體累計點擊數',
                '記錄並顯示名人堂暱稱',
                '顯示各國點擊排行',
            ] },
            { h: '3. 保存期限', p: '畫面上的點擊數、名人堂和各國排行會在每天韓國時間（KST）午夜重新開始。過去日期的紀錄（暱稱、日期和各國合計）會保存 30 天，之後自動刪除；如需提前刪除，請透過下方電子郵件與我們聯絡。EveryClick 不保存 IP 位址等可識別個人身分的資訊。' },
            { h: '4. 第三方服務', p: 'EveryClick 使用以下外部服務，並適用各服務本身的隱私權政策。', services: svc([
                '保存點擊數和名人堂紀錄並即時同步。',
                '收集訪客統計資料，可能使用 Cookie。',
                '提供字型。載入字型時，你的 IP 位址可能會傳送給 Google。',
                '網站代管與點擊處理。',
            ]) },
            { h: '5. Cookie 與瀏覽器儲存空間', p: 'Google Analytics 可能基於統計目的使用 Cookie。此外，為了記住你選擇的語言，我們只在瀏覽器儲存空間（localStorage）中保存一項語言設定。你可以在瀏覽器設定中封鎖或刪除 Cookie 與網站資料。' },
            { h: '6. 聯絡我們', p: '如有隱私相關問題，請透過下方電子郵件與我們聯絡。' },
        ],
    },
    es: {
        title:   'Política de privacidad',
        back:    '← Volver al inicio',
        updated: 'Última actualización: 15 de diciembre de 2026',
        note:    'Esta traducción se ofrece por comodidad. En caso de diferencias, prevalece la versión en coreano.',
        sections: [
            { h: '1. Información que recopilamos', p: 'EveryClick recopila la siguiente información.', items: [
                'Apodo (solo si lo escribes al entrar en el Salón de la Fama; opcional)',
                'Número de clics (total acumulado; no permite identificar a nadie)',
                'Clics por país (el país se determina a partir de la dirección IP y solo se guarda el total por país; la dirección IP no se guarda)',
            ] },
            { h: '2. Para qué se usa', items: [
                'Contar y mostrar en tiempo real el total de clics',
                'Registrar y mostrar los apodos del Salón de la Fama',
                'Mostrar la clasificación de clics por país',
            ] },
            { h: '3. Conservación', p: 'El contador de clics, el Salón de la Fama y la clasificación por país que se ven en pantalla empiezan de nuevo cada día a medianoche, hora de Corea (KST). Los registros de días anteriores (apodo, fecha y totales por país) se conservan 30 días y después se eliminan automáticamente; si quieres que se eliminen antes, escríbenos al correo de abajo. EveryClick no guarda datos que te identifiquen, como tu dirección IP.' },
            { h: '4. Servicios de terceros', p: 'EveryClick usa los siguientes servicios externos, y a cada uno se le aplica su propia política de privacidad.', services: svc([
                'Guarda los clics y los registros del Salón de la Fama y los sincroniza en tiempo real.',
                'Recopila estadísticas de visitas. Puede usar cookies.',
                'Proporciona las fuentes. Al cargarlas, tu dirección IP puede enviarse a Google.',
                'Aloja el sitio web y procesa los clics.',
            ]) },
            { h: '5. Cookies y almacenamiento del navegador', p: 'Google Analytics puede usar cookies con fines estadísticos. Además, para recordar el idioma que eliges, EveryClick guarda un único ajuste —el idioma— en el almacenamiento del navegador (localStorage). Puedes bloquear o borrar las cookies y los datos del sitio desde la configuración de tu navegador.' },
            { h: '6. Contacto', p: 'Para cualquier consulta sobre privacidad, escríbenos al correo de abajo.' },
        ],
    },
    'pt-BR': {
        title:   'Política de privacidade',
        back:    '← Voltar ao início',
        updated: 'Última atualização: 15 de dezembro de 2026',
        note:    'Esta tradução é oferecida por conveniência. Em caso de divergência, prevalece a versão em coreano.',
        sections: [
            { h: '1. Informações coletadas', p: 'O EveryClick coleta as seguintes informações.', items: [
                'Apelido (somente se você digitar um ao entrar no Hall da Fama; opcional)',
                'Número de cliques (total geral; não identifica ninguém)',
                'Cliques por país (o país é identificado pelo endereço IP e só o total por país é salvo; o endereço IP não é salvo)',
            ] },
            { h: '2. Finalidade', items: [
                'Contar e mostrar em tempo real o total de cliques',
                'Registrar e mostrar apelidos no Hall da Fama',
                'Mostrar o ranking de cliques por país',
            ] },
            { h: '3. Período de armazenamento', p: 'O contador de cliques, o Hall da Fama e o ranking por país exibidos na tela recomeçam todos os dias à meia-noite no horário da Coreia (KST). Os registros de dias anteriores (apelido, data e totais por país) são guardados por 30 dias e depois excluídos automaticamente; para pedir a exclusão antes disso, entre em contato pelo e-mail abaixo. O EveryClick não salva informações que identifiquem você, como o endereço IP.' },
            { h: '4. Serviços de terceiros', p: 'O EveryClick usa os serviços externos abaixo, e a política de privacidade de cada um se aplica.', services: svc([
                'Armazena os cliques e os registros do Hall da Fama e sincroniza tudo em tempo real.',
                'Coleta estatísticas de visitas. Pode usar cookies.',
                'Fornece as fontes. Ao carregá-las, seu endereço IP pode ser enviado ao Google.',
                'Hospeda o site e processa os cliques.',
            ]) },
            { h: '5. Cookies e armazenamento do navegador', p: 'O Google Analytics pode usar cookies para fins estatísticos. Além disso, para lembrar o idioma escolhido, o EveryClick salva uma única configuração — o idioma — no armazenamento do navegador (localStorage). Você pode bloquear ou apagar cookies e dados do site nas configurações do navegador.' },
            { h: '6. Contato', p: 'Para dúvidas sobre privacidade, entre em contato pelo e-mail abaixo.' },
        ],
    },
    fr: {
        title:   'Politique de confidentialité',
        back:    '← Retour à l’accueil',
        updated: 'Dernière mise à jour : 15 décembre 2026',
        note:    'Cette traduction est fournie à titre indicatif. En cas de différence, la version coréenne fait foi.',
        sections: [
            { h: '1. Informations collectées', p: 'EveryClick collecte les informations suivantes.', items: [
                'Pseudo (uniquement si vous en saisissez un en entrant au Temple de la renommée ; facultatif)',
                'Nombre de clics (total cumulé ; ne permet d’identifier personne)',
                'Clics par pays (le pays est déterminé à partir de l’adresse IP et seul le total par pays est enregistré ; l’adresse IP n’est pas conservée)',
            ] },
            { h: '2. Finalités', items: [
                'Compter et afficher en temps réel le total des clics',
                'Enregistrer et afficher les pseudos du Temple de la renommée',
                'Afficher le classement des clics par pays',
            ] },
            { h: '3. Durée de conservation', p: 'Le compteur de clics, le Temple de la renommée et le classement par pays affichés à l’écran repartent de zéro chaque jour à minuit, heure de Corée (KST). Les données des jours précédents (pseudo, date et totaux par pays) sont conservées 30 jours puis supprimées automatiquement ; pour en demander la suppression plus tôt, écrivez-nous à l’adresse ci-dessous. EveryClick ne conserve aucune information permettant de vous identifier, comme votre adresse IP.' },
            { h: '4. Services tiers', p: 'EveryClick utilise les services externes ci-dessous ; la politique de confidentialité de chacun s’applique.', services: svc([
                'Stocke les clics et les données du Temple de la renommée et les synchronise en temps réel.',
                'Collecte des statistiques de visite. Peut utiliser des cookies.',
                'Fournit les polices. Lors de leur chargement, votre adresse IP peut être transmise à Google.',
                'Héberge le site et traite les clics.',
            ]) },
            { h: '5. Cookies et stockage du navigateur', p: 'Google Analytics peut utiliser des cookies à des fins statistiques. Par ailleurs, pour mémoriser la langue choisie, EveryClick enregistre un seul réglage — la langue — dans le stockage du navigateur (localStorage). Vous pouvez bloquer ou supprimer les cookies et les données du site dans les paramètres de votre navigateur.' },
            { h: '6. Contact', p: 'Pour toute question relative à la confidentialité, écrivez-nous à l’adresse ci-dessous.' },
        ],
    },
    de: {
        title:   'Datenschutzerklärung',
        back:    '← Zurück zur Startseite',
        updated: 'Zuletzt aktualisiert: 15. Dezember 2026',
        note:    'Diese Übersetzung dient nur der Orientierung. Bei Abweichungen gilt die koreanische Fassung.',
        sections: [
            { h: '1. Welche Daten wir erheben', p: 'EveryClick erhebt die folgenden Daten.', items: [
                'Spitzname (nur wenn du ihn nach dem Einzug in die Ruhmeshalle selbst eingibst; freiwillig)',
                'Klickzahl (Gesamtsumme; lässt keine Rückschlüsse auf Personen zu)',
                'Klicks pro Land (das Land wird anhand der IP-Adresse bestimmt und nur die Summe pro Land gespeichert; die IP-Adresse selbst wird nicht gespeichert)',
            ] },
            { h: '2. Wofür wir sie nutzen', items: [
                'Zählen und Anzeigen der Gesamtklicks in Echtzeit',
                'Speichern und Anzeigen der Spitznamen in der Ruhmeshalle',
                'Anzeigen der Rangliste nach Ländern',
            ] },
            { h: '3. Speicherdauer', p: 'Zähler, Ruhmeshalle und Länder-Rangliste auf dem Bildschirm beginnen jeden Tag um Mitternacht koreanischer Zeit (KST) von vorn. Einträge vergangener Tage (Spitzname, Datum und Summen pro Land) werden 30 Tage lang aufbewahrt und danach automatisch gelöscht; wenn du eine frühere Löschung wünschst, schreib uns an die unten stehende E-Mail-Adresse. EveryClick speichert keine Daten, die dich identifizieren, wie etwa deine IP-Adresse.' },
            { h: '4. Dienste von Drittanbietern', p: 'EveryClick nutzt die folgenden externen Dienste; es gelten jeweils deren Datenschutzbestimmungen.', services: svc([
                'Speichert Klicks und Einträge der Ruhmeshalle und synchronisiert sie in Echtzeit.',
                'Erfasst Besucherstatistiken. Kann Cookies verwenden.',
                'Stellt die Schriftarten bereit. Beim Laden kann deine IP-Adresse an Google übermittelt werden.',
                'Hostet die Website und verarbeitet die Klicks.',
            ]) },
            { h: '5. Cookies und Browser-Speicher', p: 'Google Analytics kann zu Statistikzwecken Cookies verwenden. Außerdem speichert EveryClick eine einzige Einstellung – die gewählte Sprache – im Browser-Speicher (localStorage), damit sie erhalten bleibt. In den Browser-Einstellungen kannst du Cookies und Websitedaten blockieren oder löschen.' },
            { h: '6. Kontakt', p: 'Bei Fragen zum Datenschutz schreib uns an die folgende E-Mail-Adresse.' },
        ],
    },
    it: {
        title:   'Informativa sulla privacy',
        back:    '← Torna alla home',
        updated: 'Ultimo aggiornamento: 15 dicembre 2026',
        note:    'Questa traduzione è fornita per comodità. In caso di differenze, prevale la versione coreana.',
        sections: [
            { h: '1. Dati raccolti', p: 'EveryClick raccoglie i seguenti dati.', items: [
                'Nickname (solo se lo inserisci entrando nell’Albo d’oro; facoltativo)',
                'Numero di clic (totale complessivo; non consente di identificare nessuno)',
                'Clic per paese (il paese viene ricavato dall’indirizzo IP e viene salvato solo il totale per paese; l’indirizzo IP non viene salvato)',
            ] },
            { h: '2. Finalità', items: [
                'Contare e mostrare in tempo reale il totale dei clic',
                'Registrare e mostrare i nickname nell’Albo d’oro',
                'Mostrare la classifica dei clic per paese',
            ] },
            { h: '3. Conservazione', p: 'Il contatore, l’Albo d’oro e la classifica per paese mostrati sullo schermo ripartono ogni giorno a mezzanotte, ora coreana (KST). I dati dei giorni precedenti (nickname, data e totali per paese) vengono conservati per 30 giorni e poi cancellati automaticamente; per chiederne la cancellazione prima, scrivi all’indirizzo email qui sotto. EveryClick non conserva dati che ti identificano, come l’indirizzo IP.' },
            { h: '4. Servizi di terze parti', p: 'EveryClick usa i seguenti servizi esterni, ciascuno soggetto alla propria informativa sulla privacy.', services: svc([
                'Memorizza i clic e i dati dell’Albo d’oro e li sincronizza in tempo reale.',
                'Raccoglie statistiche sulle visite. Può usare cookie.',
                'Fornisce i caratteri. Durante il caricamento il tuo indirizzo IP può essere inviato a Google.',
                'Ospita il sito e gestisce i clic.',
            ]) },
            { h: '5. Cookie e memoria del browser', p: 'Google Analytics può usare cookie a fini statistici. Inoltre, per ricordare la lingua scelta, EveryClick salva un’unica impostazione, la lingua, nella memoria del browser (localStorage). Puoi bloccare o eliminare cookie e dati del sito dalle impostazioni del browser.' },
            { h: '6. Contatti', p: 'Per domande sulla privacy, scrivi all’indirizzo email qui sotto.' },
        ],
    },
    pl: {
        title:   'Polityka prywatności',
        back:    '← Powrót do strony głównej',
        updated: 'Ostatnia aktualizacja: 15 grudnia 2026 r.',
        note:    'To tłumaczenie ma charakter pomocniczy. W razie rozbieżności rozstrzyga wersja koreańska.',
        sections: [
            { h: '1. Jakie dane zbieramy', p: 'EveryClick zbiera następujące dane.', items: [
                'Pseudonim (tylko jeśli wpiszesz go po trafieniu do Galerii sław; opcjonalnie)',
                'Liczba kliknięć (łączna suma; nie pozwala nikogo zidentyfikować)',
                'Kliknięcia według krajów (kraj jest ustalany na podstawie adresu IP i zapisywana jest tylko suma dla kraju; adres IP nie jest zapisywany)',
            ] },
            { h: '2. W jakim celu', items: [
                'Liczenie i wyświetlanie łącznej liczby kliknięć na żywo',
                'Zapisywanie i wyświetlanie pseudonimów w Galerii sław',
                'Wyświetlanie rankingu kliknięć według krajów',
            ] },
            { h: '3. Okres przechowywania', p: 'Licznik, Galeria sław i ranking krajów widoczne na ekranie zaczynają się od nowa codziennie o północy czasu koreańskiego (KST). Dane z poprzednich dni (pseudonim, data i sumy dla krajów) są przechowywane przez 30 dni, a potem automatycznie usuwane; jeśli chcesz je usunąć wcześniej, napisz na adres e-mail podany niżej. EveryClick nie przechowuje danych, które pozwalają Cię zidentyfikować, takich jak adres IP.' },
            { h: '4. Usługi zewnętrzne', p: 'EveryClick korzysta z poniższych usług zewnętrznych; obowiązują ich własne polityki prywatności.', services: svc([
                'Przechowuje kliknięcia i wpisy Galerii sław oraz synchronizuje je na żywo.',
                'Zbiera statystyki odwiedzin. Może używać plików cookie.',
                'Dostarcza czcionki. Podczas ich ładowania Twój adres IP może zostać przekazany Google.',
                'Hostuje stronę i przetwarza kliknięcia.',
            ]) },
            { h: '5. Pliki cookie i pamięć przeglądarki', p: 'Google Analytics może używać plików cookie do celów statystycznych. Poza tym, aby zapamiętać wybrany język, EveryClick zapisuje jedno ustawienie — język — w pamięci przeglądarki (localStorage). Pliki cookie i dane witryny możesz zablokować lub usunąć w ustawieniach przeglądarki.' },
            { h: '6. Kontakt', p: 'W sprawach dotyczących prywatności napisz na poniższy adres e-mail.' },
        ],
    },
    ru: {
        title:   'Политика конфиденциальности',
        back:    '← На главную',
        updated: 'Последнее обновление: 15 декабря 2026 г.',
        note:    'Этот перевод приведён для удобства. При расхождениях действует корейская версия.',
        sections: [
            { h: '1. Какие данные мы собираем', p: 'EveryClick собирает следующие данные.', items: [
                'Никнейм (только если вы ввели его, попав в Зал славы; необязательно)',
                'Количество кликов (общая сумма; не позволяет установить личность)',
                'Клики по странам (страна определяется по IP-адресу, сохраняется только сумма по стране; сам IP-адрес не сохраняется)',
            ] },
            { h: '2. Для чего они нужны', items: [
                'Подсчёт и показ общего числа кликов в реальном времени',
                'Запись и показ никнеймов в Зале славы',
                'Показ рейтинга кликов по странам',
            ] },
            { h: '3. Срок хранения', p: 'Счётчик, Зал славы и рейтинг стран на экране начинаются заново каждый день в полночь по корейскому времени (KST). Записи прошлых дней (никнейм, дата и суммы по странам) хранятся 30 дней, а затем удаляются автоматически; чтобы их удалили раньше, напишите на адрес ниже. EveryClick не хранит данные, позволяющие установить вашу личность, например IP-адрес.' },
            { h: '4. Сторонние сервисы', p: 'EveryClick использует следующие внешние сервисы; к каждому применяется его собственная политика конфиденциальности.', services: svc([
                'Хранит клики и записи Зала славы и синхронизирует их в реальном времени.',
                'Собирает статистику посещений. Может использовать файлы cookie.',
                'Предоставляет шрифты. При их загрузке ваш IP-адрес может передаваться Google.',
                'Хостинг сайта и обработка кликов.',
            ]) },
            { h: '5. Файлы cookie и хранилище браузера', p: 'Google Analytics может использовать файлы cookie для статистики. Кроме того, чтобы запомнить выбранный язык, EveryClick сохраняет в хранилище браузера (localStorage) одну настройку — язык. Файлы cookie и данные сайта можно заблокировать или удалить в настройках браузера.' },
            { h: '6. Контакты', p: 'По вопросам конфиденциальности пишите на адрес ниже.' },
        ],
    },
    uk: {
        title:   'Політика конфіденційності',
        back:    '← На головну',
        updated: 'Останнє оновлення: 15 грудня 2026 р.',
        note:    'Цей переклад наведено для зручності. У разі розбіжностей діє корейська версія.',
        sections: [
            { h: '1. Які дані ми збираємо', p: 'EveryClick збирає такі дані.', items: [
                'Нікнейм (лише якщо ви ввели його, потрапивши до Зали слави; необов’язково)',
                'Кількість кліків (загальна сума; не дає змоги встановити особу)',
                'Кліки за країнами (країна визначається за IP-адресою, зберігається лише сума за країною; саму IP-адресу не зберігаємо)',
            ] },
            { h: '2. Для чого вони потрібні', items: [
                'Підрахунок і показ загальної кількості кліків у реальному часі',
                'Запис і показ нікнеймів у Залі слави',
                'Показ рейтингу кліків за країнами',
            ] },
            { h: '3. Строк зберігання', p: 'Лічильник, Зала слави й рейтинг країн на екрані починаються заново щодня опівночі за корейським часом (KST). Записи минулих днів (нікнейм, дата й суми за країнами) зберігаються 30 днів, а потім видаляються автоматично; щоб їх видалили раніше, напишіть на адресу нижче. EveryClick не зберігає даних, що дають змогу встановити вашу особу, як-от IP-адресу.' },
            { h: '4. Сторонні сервіси', p: 'EveryClick використовує такі зовнішні сервіси; до кожного застосовується його власна політика конфіденційності.', services: svc([
                'Зберігає кліки й записи Зали слави та синхронізує їх у реальному часі.',
                'Збирає статистику відвідувань. Може використовувати файли cookie.',
                'Надає шрифти. Під час їх завантаження ваша IP-адреса може передаватися Google.',
                'Хостинг сайту й обробка кліків.',
            ]) },
            { h: '5. Файли cookie та сховище браузера', p: 'Google Analytics може використовувати файли cookie для статистики. Крім того, щоб запам’ятати вибрану мову, EveryClick зберігає у сховищі браузера (localStorage) одне налаштування — мову. Файли cookie та дані сайту можна заблокувати або видалити в налаштуваннях браузера.' },
            { h: '6. Контакти', p: 'З питань конфіденційності пишіть на адресу нижче.' },
        ],
    },
    tr: {
        title:   'Gizlilik politikası',
        back:    '← Ana sayfaya dön',
        updated: 'Son güncelleme: 15 Aralık 2026',
        note:    'Bu çeviri kolaylık amacıyla sunulmuştur. Farklılık olması hâlinde Korece sürüm esas alınır.',
        sections: [
            { h: '1. Topladığımız bilgiler', p: 'EveryClick aşağıdaki bilgileri toplar.', items: [
                'Takma ad (yalnızca Şöhretler Salonu’na girdiğinde kendin yazarsan; isteğe bağlı)',
                'Tıklama sayısı (genel toplam; kimseyi tanımlamaz)',
                'Ülkelere göre tıklamalar (ülke IP adresinden belirlenir ve yalnızca ülke toplamı kaydedilir; IP adresi kaydedilmez)',
            ] },
            { h: '2. Kullanım amacı', items: [
                'Toplam tıklama sayısını hesaplamak ve gerçek zamanlı göstermek',
                'Şöhretler Salonu’ndaki takma adları kaydetmek ve göstermek',
                'Ülkelere göre tıklama sıralamasını göstermek',
            ] },
            { h: '3. Saklama süresi', p: 'Ekrandaki sayaç, Şöhretler Salonu ve ülke sıralaması her gün Kore saatiyle (KST) gece yarısı yeniden başlar. Önceki günlerin kayıtları (takma ad, tarih ve ülke toplamları) 30 gün saklanır, ardından otomatik olarak silinir; daha önce silinmesini istersen aşağıdaki e-posta adresine yaz. EveryClick, IP adresi gibi seni tanımlayan bilgileri saklamaz.' },
            { h: '4. Üçüncü taraf hizmetler', p: 'EveryClick aşağıdaki harici hizmetleri kullanır; her birinin kendi gizlilik politikası geçerlidir.', services: svc([
                'Tıklamaları ve Şöhretler Salonu kayıtlarını saklar, gerçek zamanlı eşitler.',
                'Ziyaretçi istatistikleri toplar. Çerez kullanabilir.',
                'Yazı tiplerini sağlar. Yazı tipleri yüklenirken IP adresin Google’a iletilebilir.',
                'Web sitesini barındırır ve tıklamaları işler.',
            ]) },
            { h: '5. Çerezler ve tarayıcı depolaması', p: 'Google Analytics istatistik amacıyla çerez kullanabilir. Ayrıca EveryClick, seçtiğin dili hatırlamak için tarayıcı depolamasına (localStorage) yalnızca tek bir ayar, yani dili kaydeder. Çerezleri ve site verilerini tarayıcı ayarlarından engelleyebilir veya silebilirsin.' },
            { h: '6. İletişim', p: 'Gizlilikle ilgili soruların için aşağıdaki e-posta adresine yazabilirsin.' },
        ],
    },
    ar: {
        title:   'سياسة الخصوصية',
        back:    '→ العودة إلى الصفحة الرئيسية',
        updated: 'آخر تحديث: 15 ديسمبر 2026',
        note:    'هذه الترجمة مقدَّمة للتيسير. وفي حال وجود اختلاف، تُعتمد النسخة الكورية.',
        sections: [
            { h: '1. المعلومات التي نجمعها', p: 'يجمع EveryClick المعلومات التالية.', items: [
                'الاسم المستعار (فقط إذا أدخلتموه بأنفسكم عند دخول قاعة المشاهير؛ اختياري)',
                'عدد النقرات (المجموع الكلي؛ لا يمكن من خلاله التعرّف على الأشخاص)',
                'النقرات حسب الدولة (تُحدَّد الدولة من عنوان IP ويُحفظ مجموع كل دولة فقط؛ ولا يُحفظ عنوان IP)',
            ] },
            { h: '2. أغراض الاستخدام', items: [
                'إحصاء إجمالي النقرات وعرضه في الوقت الفعلي',
                'تسجيل الأسماء المستعارة في قاعة المشاهير وعرضها',
                'عرض ترتيب النقرات حسب الدولة',
            ] },
            { h: '3. مدة الاحتفاظ', p: 'يبدأ العدّاد وقاعة المشاهير وترتيب الدول المعروضة على الشاشة من جديد كل يوم عند منتصف الليل بتوقيت كوريا (KST). وتُحفظ سجلات الأيام السابقة (الاسم المستعار والتاريخ ومجاميع الدول) لمدة 30 يومًا ثم تُحذف تلقائيًا؛ ولطلب حذفها قبل ذلك راسلونا على البريد الإلكتروني أدناه. لا يحتفظ EveryClick بأي معلومات تُعرّف بهويتكم، مثل عنوان IP.' },
            { h: '4. خدمات الجهات الخارجية', p: 'يستخدم EveryClick الخدمات الخارجية التالية، وتنطبق على كلٍّ منها سياسة الخصوصية الخاصة بها.', services: svc([
                'تخزين النقرات وسجلات قاعة المشاهير ومزامنتها في الوقت الفعلي.',
                'جمع إحصاءات الزيارات. وقد يستخدم ملفات تعريف الارتباط.',
                'توفير الخطوط. وقد يُرسَل عنوان IP الخاص بكم إلى Google عند تحميلها.',
                'استضافة الموقع ومعالجة النقرات.',
            ]) },
            { h: '5. ملفات تعريف الارتباط وتخزين المتصفح', p: 'قد يستخدم Google Analytics ملفات تعريف الارتباط لأغراض إحصائية. كما يحفظ EveryClick إعدادًا واحدًا فقط، وهو اللغة المختارة، في تخزين المتصفح (localStorage) لتذكّرها. ويمكنكم حظر ملفات تعريف الارتباط وبيانات الموقع أو حذفها من إعدادات المتصفح.' },
            { h: '6. التواصل', p: 'للاستفسارات المتعلقة بالخصوصية، يُرجى مراسلتنا على البريد الإلكتروني أدناه.' },
        ],
    },
};
