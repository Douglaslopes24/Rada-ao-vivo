/* Smart Screensaver – https://github.com/douglaslopes24/smart-screensaver (MIT) */
var a0=Object.defineProperty;var A0=(V,C,H)=>C in V?a0(V,C,{enumerable:!0,configurable:!0,writable:!0,value:H}):V[C]=H;var v=(V,C,H)=>A0(V,typeof C!="symbol"?C+"":C,H);var x2={"Origem das fotos":"Photo source","Fotos da biblioteca":"Library photos",Pasta:"Folder","Coloque as fotos em /media/fotos e use media-source://media_source/local/fotos":"Put photos in /media/fotos and use media-source://media_source/local/fotos","Endere\xE7os (um por linha)":"URLs (one per line)","Trocar a cada (s)":"Change every (s)",Transi\u00E7\u00E3o:"Transition","Ordem aleat\xF3ria":"Random order",Rel\u00F3gio:"Clock",Tipo:"Type",Formato:"Format","Mostrar segundos":"Show seconds","Data abaixo da hora":"Date below time","Formato da data":"Date format","Fuso hor\xE1rio":"Time zone","Cor do mostrador":"Dial color","Cor do ponteiro de segundos":"Second hand color",N\u00FAmeros:"Numbers","Marcas de minuto":"Minute marks",Texto:"Text","Bem-vindo!":"Welcome!","Aceita templates do Home Assistant, ex.: {{ states('sensor.temperatura') }} \xB0C":"Supports Home Assistant templates, e.g. {{ states('sensor.temperature') }} \xB0C","Rolar como letreiro":"Scroll as marquee","Dura\xE7\xE3o de uma volta (s)":"Duration of one loop (s)",Clima:"Weather","Entidade de clima":"Weather entity",\u00CDcone:"Icon","\xCDcones coloridos":"Colored icons","Condi\xE7\xE3o (ensolarado, chuva...)":"Condition (sunny, rain...)","Umidade e vento":"Humidity and wind",Previs\u00E3o:"Forecast","Tipo de previs\xE3o":"Forecast type","Itens da previs\xE3o":"Forecast items",C\u00E2mera:"Camera",Exibi\u00E7\u00E3o:"Display","Atualizar a cada (s)":"Refresh every (s)",Enquadramento:"Fit","Mostrar nome":"Show name","Nome personalizado":"Custom name",Fotos:"Photos",Imagem:"Image",Entidade:"Entity","\xCDcone (mdi:...)":"Icon (mdi:...)","Cor do \xEDcone":"Icon color","Mostrar atributo (opcional)":"Show attribute (optional)","Sufixo do atributo":"Attribute suffix",Nome:"Name",Estado:"State",Disposi\u00E7\u00E3o:"Layout","Tocando agora":"Now playing",Reprodutor:"Player",Capa:"Cover art","Nome do reprodutor":"Player name","Esconder quando nada estiver tocando":"Hide when nothing is playing",Agenda:"Calendar","Pr\xF3ximos eventos":"Upcoming events",Calend\u00E1rios:"Calendars",T\u00EDtulo:"Title","Dias \xE0 frente":"Days ahead","M\xE1ximo de eventos":"Maximum events",Forma:"Shape",Cor:"Color","Gradiente at\xE9 (opcional)":"Gradient to (optional)","\xC2ngulo do gradiente":"Gradient angle","P\xE1gina web":"Web page",Endere\u00E7o:"Address","Recarregar a cada (min, 0 = nunca)":"Reload every (min, 0 = never)","Permitir toque dentro da p\xE1gina":"Allow touch inside the page",Fonte:"Font",Tamanho:"Size",Peso:"Weight",Alinhamento:"Alignment","Sombra no texto":"Text shadow",Mai\u00FAsculas:"Uppercase",It\u00E1lico:"Italic","Espa\xE7amento entre letras (px)":"Letter spacing (px)","Altura da linha":"Line height","Fundo do elemento":"Element background","Cantos arredondados":"Rounded corners","Margem interna":"Padding","Borda (px)":"Border (px)","Cor da borda":"Border color","Desfoque do que est\xE1 atr\xE1s (vidro)":"Blur what is behind (glass)","Sombra da caixa":"Box shadow","Anima\xE7\xE3o de entrada":"Entrance animation","Atraso (ms)":"Delay (ms)","Dura\xE7\xE3o (ms)":"Duration (ms)","Ao tocar neste elemento":"When this element is tapped",P\u00E1gina:"Page","Servi\xE7o (dom\xEDnio.servi\xE7o)":"Service (domain.service)","Dados (JSON)":"Data (JSON)","Do tablet":"From the tablet","Do Home Assistant":"From Home Assistant",Lisboa:"Lisbon","Nova York":"New York",Londres:"London",T\u00F3quio:"Tokyo","Biblioteca do Smart Screensaver":"Smart Screensaver library","Pasta do Media Source (M\xEDdia do HA)":"Media Source folder (HA Media)","Lista de endere\xE7os (URLs)":"List of URLs",Esmaecer:"Fade",Deslizar:"Slide","Ken Burns (zoom lento)":"Ken Burns (slow zoom)",Nenhuma:"None",Anal\u00F3gico:"Analog","Somente data":"Date only","24 horas":"24 hours","12 horas (AM/PM)":"12 hours (AM/PM)","Segunda-feira, 14 de dezembro":"Monday, December 14","Segunda-feira, 14 de dezembro de 2026":"Monday, December 14, 2026","14 de dezembro de 2026":"December 14, 2026","14 de dez.":"Dec 14","Segunda-feira":"Monday",Di\u00E1ria:"Daily","Por hora":"Hourly","Dia e noite":"Day and night","Imagem atualizada (leve)":"Refreshed image (light)","V\xEDdeo MJPEG":"MJPEG video","Ao vivo (HLS/WebRTC, se dispon\xEDvel)":"Live (HLS/WebRTC, if available)",Preencher:"Fill","Mostrar inteira":"Show whole","Em linha":"Row","Em coluna":"Column",Ret\u00E2ngulo:"Rectangle",C\u00EDrculo:"Circle","Fino (100)":"Thin (100)","Extraleve (200)":"Extra light (200)","Leve (300)":"Light (300)","M\xE9dio (500)":"Medium (500)","Seminegrito (600)":"Semibold (600)","Negrito (700)":"Bold (700)",Esquerda:"Left",Centro:"Center",Direita:"Right",Topo:"Top",Meio:"Middle",Base:"Bottom",Subir:"Rise","Entrar pela direita":"Enter from the right","Flutuar (cont\xEDnuo)":"Float (continuous)","Padr\xE3o (sair do descanso)":"Default (leave screensaver)","Nada (n\xE3o sai do descanso)":"Nothing (stay in screensaver)","Sair do descanso com um toque":"Leave screensaver with one tap","Sair e abrir uma p\xE1gina":"Leave and open a page","Alternar uma entidade":"Toggle an entity","Chamar um servi\xE7o":"Call a service","H\xE1 altera\xE7\xF5es n\xE3o salvas. Descartar?":"There are unsaved changes. Discard?","Tablet salvo":"Tablet saved","N\xE3o foi poss\xEDvel salvar":"Could not save",'Esquecer "{name}"? Se o navegador abrir o Home Assistant de novo, ele reaparece como n\xE3o registrado.':'Forget "{name}"? If the browser opens Home Assistant again, it shows up again as unregistered.',"O tablet n\xE3o est\xE1 conectado":"The tablet is not connected",conectado:"connected",desconectado:"disconnected",este:"this","em descanso":"in screensaver",pausado:"paused","Tablets registrados":"Registered tablets","Nenhum ainda. Abra o Home Assistant no tablet e registre-o abaixo.":"None yet. Open Home Assistant on the tablet and register it below.","Este navegador n\xE3o est\xE1 registrado":"This browser is not registered","Registre se este aparelho for um tablet de parede.":"Register it if this device is a wall tablet.","Registrar este navegador":"Register this browser","Navegadores detectados":"Detected browsers",ocultar:"hide","mostrar ({n})":"show ({n})",Registrar:"Register","Todo navegador que abre o Home Assistant aparece aqui. S\xF3 os registrados entram em descanso.":"Every browser that opens Home Assistant shows up here. Only registered ones go into screensaver.",Hor\u00E1rios:"Schedules",'Sem nenhuma janela "Permitir", o descanso por inatividade vale o dia todo. Janelas que passam da meia-noite (22:00\u201306:00) s\xE3o aceitas.':'Without any "Allow" window, idle screensaver works all day. Windows that cross midnight (22:00\u201306:00) are accepted.',"Nome (opcional)":"Name (optional)",Remover:"Remove","Tela neste hor\xE1rio":"Screen during this time","A mesma de sempre":"The usual one","Inatividade (s)":"Idle (s)",padr\u00E3o:"default","Adicionar hor\xE1rio":"Add schedule",Condi\u00E7\u00E3o:"Condition","Por (s)":"For (s)","Estado atual":"Current state","Adicionar condi\xE7\xE3o":"Add condition","Sensor do Browser Mod":"Browser Mod sensor","Escolha um tablet \xE0 esquerda.":"Pick a tablet on the left.","Cancelar registro":"Unregister","Registrar como tablet":"Register as tablet",Esquecer:"Forget","bloqueado agora":"blocked now","modo for\xE7ado agora":"forced mode now",usu\u00E1rio:"user",Geral:"General","Descanso de tela autom\xE1tico":"Automatic screensaver",Tela:"Screen",Padr\u00E3o:"Default","Testar no tablet":"Test on the tablet","Ativar agora":"Activate now",Sair:"Exit",Identificar:"Identify","Mensagem de teste do Smart Screensaver":"Smart Screensaver test message",Mensagem:"Message",Recarregar:"Reload",Ativa\u00E7\u00E3o:"Activation","Tamb\xE9m \xE9 poss\xEDvel ativar por automa\xE7\xF5es: servi\xE7o smart_screensaver.activate, bot\xF5es e interruptores do dispositivo.":"You can also activate it from automations: smart_screensaver.activate service, device buttons and switches.","Movimento e entidades":"Motion and entities",Comportamento:"Behavior","N\xE3o ativar nestas p\xE1ginas (uma por linha)":"Do not activate on these pages (one per line)","Tela f\xEDsica (opcional)":"Physical screen (optional)",Usar:"Use","Nenhuma entidade de tela do Browser Mod para este navegador.":"No Browser Mod screen entity for this browser.","Browser Mod instalado, mas este navegador n\xE3o est\xE1 registrado nele. O Smart Screensaver funciona do mesmo jeito.":"Browser Mod is installed, but this browser is not registered in it. Smart Screensaver works the same way.","Browser Mod n\xE3o detectado. Ele \xE9 opcional: sem ele, tudo funciona; s\xF3 n\xE3o h\xE1 controle da tela f\xEDsica por ele.":"Browser Mod not detected. It is optional: everything works without it; you just don't get physical screen control through it.","Altera\xE7\xF5es n\xE3o salvas":"Unsaved changes",Descartar:"Discard",Salvar:"Save","Este navegador abriu o Home Assistant, mas ainda n\xE3o \xE9 um tablet do Smart Screensaver. Registre-o para configurar o descanso de tela e criar as entidades no Home Assistant.":"This browser opened Home Assistant but is not a Smart Screensaver tablet yet. Register it to configure the screensaver and create its entities in Home Assistant.","Ativar por inatividade":"Activate on inactivity","Tempo sem toque (segundos)":"Time without touch (seconds)","Ativar por toque (gesto no painel)":"Activate by touch (gesture on the dashboard)",Canto:"Corner","Como sair do descanso":"How to leave the screensaver","O toque que encerra o descanso nunca \xE9 repassado ao painel.":"The touch that ends the screensaver is never passed to the dashboard.","Transi\xE7\xE3o de entrada":"Entrance transition","Dura\xE7\xE3o da entrada (ms)":"Entrance duration (ms)","Transi\xE7\xE3o de sa\xEDda":"Exit transition","Dura\xE7\xE3o da sa\xEDda (ms)":"Exit duration (ms)","Ao entrar em descanso, deixar pronto o painel":"When entering screensaver, get this dashboard ready","Vazio: volta para a p\xE1gina em que estava. Ex.: /lovelace/0":"Empty: returns to the page it was on. E.g. /lovelace/0","Escurecer a tela":"Dim the screen","Prote\xE7\xE3o contra marcas na tela (move o conte\xFAdo aos poucos)":"Burn-in protection (slowly moves the content)","Impedir que a tela do tablet apague (Wake Lock)":"Keep the tablet screen from turning off (Wake Lock)","Requer HTTPS.":"Requires HTTPS.","Recarregar a p\xE1gina a cada (horas, 0 = nunca)":"Reload the page every (hours, 0 = never)","Entidade da tela (Browser Mod, Fully Kiosk...)":"Screen entity (Browser Mod, Fully Kiosk...)","Opcional. Liga/desliga a tela f\xEDsica do tablet.":"Optional. Turns the tablet's physical screen on/off.","Desligar a tela ap\xF3s (minutos em descanso, 0 = nunca)":"Turn the screen off after (minutes in screensaver, 0 = never)","Religar a tela ao sair do descanso":"Turn the screen back on when leaving the screensaver",Modo:"Mode",Dias:"Days",In\u00EDcio:"Start",Fim:"End","Escurecer neste hor\xE1rio":"Dim during this time","30 segundos":"30 seconds","1 minuto":"1 minute","2 minutos":"2 minutes","5 minutos":"5 minutes","10 minutos":"10 minutes","15 minutos":"15 minutes","30 minutos":"30 minutes","1 hora":"1 hour",Descer:"Slide down",Desfocar:"Blur",Desligado:"Off","Segurar 1,5 s num canto":"Hold 1.5 s in a corner","Toque duplo num canto":"Double tap in a corner","Superior direito":"Top right","Superior esquerdo":"Top left","Inferior direito":"Bottom right","Inferior esquerdo":"Bottom left","Um toque (mais r\xE1pido)":"One tap (fastest)","Toque duplo":"Double tap","Tocar e segurar":"Tap and hold","Deslizar o dedo":"Swipe","Permitir descanso s\xF3 neste hor\xE1rio":"Allow screensaver only during this time","Manter em descanso (modo noturno)":"Keep in screensaver (night mode)","Manter o painel vis\xEDvel (bloquear)":"Keep the dashboard visible (block)","\xE9 igual a":"equals","\xE9 diferente de":"is not","\xE9 menor que":"is less than","\xE9 maior que":"is greater than",vazio:"empty",Limpar:"Clear",Opacidade:"Opacity","\u2601 = fonte do Google, precisa de internet no tablet":"\u2601 = Google font, the tablet needs internet","Entidade n\xE3o encontrada":"Entity not found","Adicionar\u2026":"Add\u2026","Duplicar (Ctrl+D)":"Duplicate (Ctrl+D)","Excluir (Del)":"Delete (Del)","Trazer para frente":"Bring forward","Enviar para tr\xE1s":"Send backward",Destravar:"Unlock","Travar posi\xE7\xE3o":"Lock position",Mostrar:"Show",Ocultar:"Hide",Modelo:"Preset",Personalizada:"Custom",Largura:"Width",Altura:"Height","Ao mudar a resolu\xE7\xE3o, os elementos s\xE3o reposicionados proporcionalmente.":"When the resolution changes, elements are repositioned proportionally.","Clique num elemento para edit\xE1-lo, ou arraste um item da paleta para a tela.":"Click an element to edit it, or drag an item from the palette onto the screen.","Rota\xE7\xE3o (\xB0)":"Rotation (\xB0)","Tipo de fundo":"Background type","Cor de fundo":"Background color","Gradiente: cor inicial":"Gradient: start color","Gradiente: cor do meio (opcional)":"Gradient: middle color (optional)","Gradiente: cor final":"Gradient: end color","Forma do gradiente":"Gradient shape",\u00C2ngulo:"Angle","Imagem de fundo":"Background image","Movimento lento (Ken Burns)":"Slow motion (Ken Burns)","V\xEDdeo de fundo":"Background video","Enquadramento do fundo":"Background fit",Escurecer:"Dim","Desfoque (px)":"Blur (px)","Nome na lista de camadas":"Name in the layers list","Nome da tela":"Screen name","Em telas com outra propor\xE7\xE3o":"On screens with another aspect ratio","Cor s\xF3lida":"Solid color",Gradiente:"Gradient","Apresenta\xE7\xE3o de fotos":"Photo slideshow",V\u00EDdeo:"Video","Preencher a tela":"Fill the screen","Mostrar inteiro":"Show whole","Encaixar sem cortar (recomendado)":"Fit without cropping (recommended)","Preencher, podendo cortar as bordas":"Fill, may crop the edges",Esticar:"Stretch","Tela salva":"Screen saved",c\u00F3pia:"copy",'Excluir a tela "{name}"?':'Delete the screen "{name}"?',"Pr\xE9via enviada ao tablet":"Preview sent to the tablet",Telas:"Screens","Nova tela":"New screen","Duplicar tela":"Duplicate screen","Excluir tela":"Delete screen",Elementos:"Elements","Arraste para a tela ou clique para adicionar":"Drag onto the screen or click to add",Camadas:"Layers","Nenhum elemento ainda.":"No elements yet.","Desfazer (Ctrl+Z)":"Undo (Ctrl+Z)","Refazer (Ctrl+Y)":"Redo (Ctrl+Y)","Diminuir zoom":"Zoom out",Ajustar:"Fit","Aumentar zoom":"Zoom in","Mostrar grade":"Show grid","Guias inteligentes (segure Alt para ignorar)":"Smart guides (hold Alt to ignore)",Grade:"Grid","sem grade":"no grid","Ver como no tablet (toque para sair)":"View as on the tablet (tap to exit)",Pr\u00E9via:"Preview","Mostrar esta tela num tablet sem salvar":"Show this screen on a tablet without saving","Enviar ao tablet":"Send to tablet","Ex.: Sala de estar":"E.g. Living room",Cancelar:"Cancel",Criar:"Create","Enviar pr\xE9via ao tablet":"Send preview to tablet","A tela aparece no tablet como descanso, sem ser salva. Toque no tablet para sair.":"The screen shows on the tablet as a screensaver, without being saved. Tap the tablet to exit.","Nenhum tablet registrado ainda. Veja a aba Tablets.":"No tablet registered yet. See the Tablets tab.","Dura\xE7\xE3o (segundos)":"Duration (seconds)",Enviar:"Send","Carregando\u2026":"Loading\u2026","Telas e elementos":"Screens and elements",Propriedades:"Properties",'"{name}" \xE9 usado em: {layouts}. Essas telas ficar\xE3o sem a imagem. Apagar mesmo assim?':'"{name}" is used in: {layouts}. Those screens will lose the image. Delete anyway?','Apagar "{name}"?':'Delete "{name}"?',"Biblioteca de m\xEDdia":"Media library","{n} arquivos \xB7 {size}":"{n} files \xB7 {size}","Enviar arquivos":"Upload files","Arraste fotos e v\xEDdeos para c\xE1":"Drag photos and videos here","JPG, PNG, WebP, GIF, AVIF (at\xE9 25 MB) \xB7 MP4, WebM (at\xE9 200 MB). Os arquivos ficam em /config/smart_screensaver/media.":"JPG, PNG, WebP, GIF, AVIF (up to 25 MB) \xB7 MP4, WebM (up to 200 MB). Files are kept in /config/smart_screensaver/media.",Renomear:"Rename",v\u00EDdeo:"video",imagem:"image","em uso ({n})":"in use ({n})",Apagar:"Delete","Nenhum arquivo ainda.":"No files yet.","Voc\xEA tamb\xE9m pode usar fotos da M\xEDdia do Home Assistant (media-source) ou endere\xE7os da internet nos elementos.":"You can also use photos from Home Assistant Media (media-source) or internet addresses in the elements.",Tudo:"All",Imagens:"Images",V\u00EDdeos:"Videos",Enviando:"Uploading","ou arraste para c\xE1":"or drag here","Escolher fotos":"Choose photos","Escolher m\xEDdia":"Choose media",Fechar:"Close",Biblioteca:"Library","Endere\xE7o (URL)":"Address (URL)","Media Source do HA":"HA Media Source","Endere\xE7o da imagem ou v\xEDdeo":"Image or video address","Identificador do Media Source":"Media Source identifier","{n} selecionadas":"{n} selected","Arquivo removido":"File removed","{n} fotos":"{n} photos",Escolher:"Choose","N\xE3o foi poss\xEDvel carregar o Smart Screensaver":"Could not load Smart Screensaver","Tentar de novo":"Try again","Configura\xE7\xF5es salvas":"Settings saved","Registrar automaticamente novos navegadores":"Automatically register new browsers","Desligado (recomendado): s\xF3 os tablets que voc\xEA registrar entram em descanso. Ligado: qualquer navegador que abrir o Home Assistant vira um tablet.":"Off (recommended): only the tablets you register go into screensaver. On: any browser that opens Home Assistant becomes a tablet.","Tela padr\xE3o (para tablets sem tela escolhida)":"Default screen (for tablets without a chosen screen)","Nunca ativar nestas p\xE1ginas (todos os tablets, uma por linha)":"Never activate on these pages (all tablets, one per line)","Prefixos de endere\xE7o. O pr\xF3prio editor nunca ativa o descanso.":"Address prefixes. The editor itself never activates the screensaver.",Vers\u00E3o:"Version","Conectados agora":"Connected now","detectado (opcional)":"detected (optional)","n\xE3o instalado \u2014 n\xE3o \xE9 necess\xE1rio":"not installed \u2014 not required","Este navegador":"This browser","O m\xF3dulo do tablet n\xE3o carregou nesta p\xE1gina. Recarregue com Ctrl+F5 (cache).":"The tablet module did not load on this page. Reload with Ctrl+F5 (cache).","Como funciona":"How it works","Abra o Home Assistant no tablet uma vez e registre-o na aba Tablets.":"Open Home Assistant on the tablet once and register it in the Tablets tab.","Crie telas na aba Telas e escolha qual cada tablet mostra, inclusive por hor\xE1rio.":"Create screens in the Screens tab and choose which one each tablet shows, including by schedule.","O descanso cobre o painel sem fech\xE1-lo: o toque devolve o painel na hora, sem recarregar.":"The screensaver covers the dashboard without closing it: a touch brings the dashboard back instantly, without reloading.","O toque que encerra o descanso n\xE3o \xE9 repassado ao painel (n\xE3o liga nada por engano).":"The touch that ends the screensaver is not passed to the dashboard (nothing gets switched by accident).","Cada tablet ganha um dispositivo no Home Assistant com sensor, interruptor, sele\xE7\xE3o de tela e bot\xF5es.":"Each tablet gets a device in Home Assistant with a sensor, switch, screen select and buttons.","Endere\xE7os \xFAteis":"Useful addresses","desliga o descanso nesta aba do navegador (ex.: no computador)":"turns the screensaver off in this browser tab (e.g. on the computer)","liga de novo":"turns it back on","fixa o ID deste navegador (\xFAtil em kiosks que apagam os dados)":"pins this browser's ID (useful on kiosks that wipe their data)","Com o Browser Mod instalado, o ID dele \xE9 adotado automaticamente quando o navegador ainda n\xE3o tem um.":"With Browser Mod installed, its ID is adopted automatically when the browser does not have one yet.",Automa\u00E7\u00F5es:"Automations","Servi\xE7os: smart_screensaver.activate, deactivate, toggle, show_message, set_layout e reload_browser. Eventos: smart_screensaver_activated e smart_screensaver_deactivated.":"Services: smart_screensaver.activate, deactivate, toggle, show_message, set_layout and reload_browser. Events: smart_screensaver_activated and smart_screensaver_deactivated.",Lembrete:"Reminder","Em branco":"Blank","Rel\xF3gio e clima":"Clock and weather","Porta-retratos":"Photo frame",C\u00E2meras:"Cameras",Noturno:"Night",Hoje:"Today",Amanh\u00E3:"Tomorrow","Escolha um calend\xE1rio":"Choose a calendar","Nenhum evento":"No events","C\xE2mera n\xE3o encontrada":"Camera not found","Escolha uma c\xE2mera":"Choose a camera","C\xE2mera indispon\xEDvel":"Camera unavailable","Escolha uma entidade":"Choose an entity","Informe o endere\xE7o da p\xE1gina":"Enter the page address","Escolha uma imagem":"Choose an image","Escolha um reprodutor de m\xEDdia":"Choose a media player","Nada tocando agora":"Nothing playing now",Parado:"Stopped","Erro no template":"Template error","Escolha uma entidade de clima":"Choose a weather entity","Nenhuma imagem na origem escolhida":"No images in the chosen source",Erro:"Error",Sistema:"System","Erro desconhecido":"Unknown error","C\xE9u limpo":"Clear night",Nublado:"Cloudy",Excepcional:"Exceptional",Neblina:"Fog",Granizo:"Hail",Raios:"Lightning",Tempestade:"Thunderstorm","Parcialmente nublado":"Partly cloudy","Chuva forte":"Pouring",Chuva:"Rainy",Neve:"Snowy","Neve e chuva":"Snow and rain",Ensolarado:"Sunny",Ventania:"Windy","Vento e nuvens":"Wind and clouds",Seg:"Mon",Ter:"Tue",Qua:"Wed",Qui:"Thu",Sex:"Fri",S\u00E1b:"Sat",Dom:"Sun",inatividade:"inactivity",toque:"touch",hor\u00E1rio:"schedule",entidade:"entity",comando:"command",pr\u00E9via:"preview","Fundo preto, sem elementos":"Black background, no elements","Hora grande, data e previs\xE3o sobre um gradiente":"Large time, date and forecast over a gradient","Fotos em tela cheia com rel\xF3gio discreto":"Full-screen photos with a discreet clock","At\xE9 quatro c\xE2meras com a hora no topo":"Up to four cameras with the time on top","Rel\xF3gio anal\xF3gico suave, ideal para a madrugada":"Soft analog clock, ideal for late night",'Tablet 10" paisagem (1280\xD7800)':'Tablet 10" landscape (1280\xD7800)','Tablet 10" retrato (800\xD71280)':'Tablet 10" portrait (800\xD71280)',"iPad cl\xE1ssico 4:3 (1024\xD7768)":"Classic iPad 4:3 (1024\xD7768)","Ativar o descanso quando":"Activate the screensaver when","Acordar (voltar ao painel) quando":"Wake up (back to the dashboard) when","Impedir o descanso enquanto":"Prevent the screensaver while","Ex.: sensor de presen\xE7a desligado por 5 minutos.":"E.g. presence sensor off for 5 minutes.","Ex.: movimento detectado ou campainha tocando. Tamb\xE9m religa a tela.":"E.g. motion detected or doorbell ringing. Also turns the screen back on.","Ex.: TV ligada ou alarme disparado.":"E.g. TV on or alarm triggered.","Posi\xE7\xE3o e tamanho":"Position and size","Caixa e efeitos":"Box and effects",Anima\u00E7\u00E3o:"Animation","Ao tocar":"On tap",Resolu\u00E7\u00E3o:"Resolution","Papel de parede":"Wallpaper","Alinhar \xE0 esquerda":"Align left","Centralizar na horizontal":"Center horizontally","Alinhar \xE0 direita":"Align right","Alinhar ao topo":"Align top","Centralizar na vertical":"Center vertically","Alinhar \xE0 base":"Align bottom",M\u00EDdia:"Media",Configura\u00E7\u00F5es:"Settings","12 horas (sem AM/PM)":"12 hours (no AM/PM)","14 de dezembro":"December 14","Dezembro de 2026":"December 2026","Seg., 14 de dez.":"Mon, Dec 14","Seg., 14/12":"Mon, 12/14",Abaixo:"Below",Acima:"Above","Ajustar ao tamanho da caixa":"Fit to box size","O conte\xFAdo cresce e diminui junto com a caixa, por qualquer al\xE7a.":"The content grows and shrinks with the box, from any handle.","Ligue para que o conte\xFAdo, \xEDcones inclu\xEDdos, cres\xE7a e diminua junto com a caixa.":"Turn on so the content, icons included, grows and shrinks with the box.","Algarismos romanos":"Roman numerals",An\u00E9is:"Rings",Barra:"Bar","Brilho (efeito neon)":"Glow (neon effect)","Buscar (ex.: porta, temperatura, door)":"Search (e.g. door, temperature)","Casas decimais":"Decimal places","Chance de chuva":"Chance of rain","Chance de chuva na previs\xE3o":"Chance of rain in forecast","Cl\xE1ssico (marcas)":"Classic (marks)","Cor abaixo do limite":"Color below the limit","Cor acima do limite":"Color above the limit","Cor do anel das horas":"Hours ring color","Cor do anel dos minutos":"Minutes ring color","Cor do medidor/barra":"Gauge/bar color","Cor dos cart\xF5es":"Card color","Cor dos segundos":"Seconds color","Cor quando ligado / aberto / em casa":"Color when on / open / home",Cores:"Colors",Detalhes:"Details","Dois-pontos piscando":"Blinking colon","Em coluna (\xEDcone em cima)":"Column (icon on top)","Em linha (\xEDcone, nome e valor)":"Row (icon, name and value)","Estilo dos \xEDcones":"Icon style","Flip (cart\xF5es)":"Flip (cards)","LED (7 segmentos)":"LED (7 segments)","Ilustrados (parados)":"Illustrated (still)","Ilustrados e animados":"Illustrated and animated","Linhas coloridas":"Colored outlines","Linhas na cor do texto":"Outlines in text color",Medidor:"Gauge",Minimalista:"Minimal",Mostrador:"Dial","Mostrar a data":"Show date","Mostrar valor":"Show value","Mostrar \xEDcone":"Show icon","M\xE1xima e m\xEDnima de hoje":"Today's high and low",M\u00E1ximo:"Maximum",M\u00EDnimo:"Minimum","Nenhum \xEDcone encontrado":"No icons found","N\xFAmeros (12, 3, 6, 9)":"Numbers (12, 3, 6, 9)","Pelo nome":"By name","Pintar o valor com a mesma cor":"Paint the value with the same color",Pontos:"Dots","Por extenso":"In words","Posi\xE7\xE3o da data":"Date position",Press\u00E3o:"Pressure",Sensa\u00E7\u00E3o:"Feels like","Sensa\xE7\xE3o t\xE9rmica":"Feels like","Sensor / entidade":"Sensor / entity","S\xF3 o \xEDcone":"Icon only",Umidade:"Humidity","Unidade (substitui a do sensor)":"Unit (replaces the sensor's)","Valor abaixo de":"Value below","Valor acima de":"Value above","Vazio = \xEDcone do Home Assistant, que muda com o estado (porta aberta/fechada...)":"Empty = Home Assistant icon, which changes with the state (door open/closed...)",Vento:"Wind",Visibilidade:"Visibility","Zero \xE0 esquerda (08:05)":"Leading zero (08:05)",autom\u00E1tico:"automatic","\xCDcone ao lado":"Icon beside","\xCDcone em cima":"Icon on top","\xCDndice UV":"UV index","Clima e ambiente":"Weather and environment",Energia:"Energy","Portas, janelas e seguran\xE7a":"Doors, windows and security","Luzes e aparelhos":"Lights and appliances","Rede e sistema":"Network and system","Casa e outros":"Home and more"};var Z2=globalThis.__smartScreensaverI18n||={lang:"pt"};function u2(V){let C=String(V||"").toLowerCase();Z2.lang=C.startsWith("pt")||!C?"pt":"en"}function x(V,C){let H=Z2.lang==="pt"?V:x2[V]??V;if(C)for(let[L,M]of Object.entries(C))H=H.replaceAll(`{${L}}`,String(M));return H}function c2(V){return V?.locale?.language||V?.language||navigator.language||"pt-BR"}function S2(V=""){let C=new Uint8Array(6);return(globalThis.crypto||window.crypto).getRandomValues(C),V+Array.from(C,H=>H.toString(16).padStart(2,"0")).join("")}var d1=(V,C)=>JSON.stringify(V)===JSON.stringify(C);function c(V,C){customElements.get(V)||customElements.define(V,C)}function R1(V,C=!1){V&&(C?history.replaceState(history.state,"",V):history.pushState(null,"",V),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:C}})))}var E1=V=>typeof V=="string"&&/\{\{|\{%/.test(V);function D1(V){let C=[...V];for(let H=C.length-1;H>0;H--){let L=Math.floor(Math.random()*(H+1));[C[H],C[L]]=[C[L],C[H]]}return C}function $1(V,C=250,H=0){return new Promise((L,M)=>{let e=Date.now(),r=()=>{let o;try{o=V()}catch{o=void 0}if(o)return L(o);if(H&&Date.now()-e>H)return M(new Error("timeout"));setTimeout(r,C)};r()})}var k={IDLE:"idle",TOUCH:"touch",SCHEDULE:"schedule",ENTITY:"entity",COMMAND:"command",PREVIEW:"preview"},n1=class{constructor({now:C=()=>Date.now(),setTimeout:H=(t,a)=>setTimeout(t,a),clearTimeout:L=t=>clearTimeout(t),show:M=()=>{},hide:e=()=>{},report:r=()=>{},isExcluded:o=()=>!1}={}){this._now=C,this._setTimer=H,this._clearTimer=L,this._show=M,this._hide=e,this._report=r,this._isExcluded=o,this.config=null,this.active=!1,this.reason=null,this.override=null,this.lastInteraction=C(),this._idleTimer=null,this._durationTimer=null}get context(){return this.config?.context||{}}get layout(){return this.override?.layout||this.config?.layout||null}setConfig(C){let H=this.context;this.config=C;let L=this.context;if(this.active){let M=this.reason===k.COMMAND||this.reason===k.PREVIEW;if(L.blocked_by_schedule&&!H.blocked_by_schedule&&!M){this.deactivate(k.SCHEDULE);return}if(!L.enabled&&!M){this.deactivate(k.COMMAND);return}this._show(this.layout,{reason:this.reason,refresh:!0})}else if(L.forced&&!H.forced&&!this._isExcluded()){this.activate(k.SCHEDULE);return}this._scheduleIdle()}interaction(){this.active||(this.lastInteraction=this._now(),this._scheduleIdle())}canIdle(){let C=this.context;return!!(this.config&&!this.active&&C.enabled&&C.allowed&&C.idle_enabled&&Number(C.idle_timeout)>0)}_scheduleIdle(){if(this._idleTimer!==null&&this._clearTimer(this._idleTimer),this._idleTimer=null,!this.canIdle())return;let C=this.lastInteraction+Number(this.context.idle_timeout)*1e3,H=Math.max(0,C-this._now());this._idleTimer=this._setTimer(()=>this._idleElapsed(),H)}_idleElapsed(){if(this._idleTimer=null,!!this.canIdle()){if(this._isExcluded()){this.lastInteraction=this._now(),this._scheduleIdle();return}this.activate(k.IDLE)}}activate(C,H={}){let L=this.context;if(!this.config||!H.force&&(!L.enabled||L.blocked))return!1;H.layout?this.override={layout:H.layout}:this.active||(this.override=null),this._durationTimer!==null&&this._clearTimer(this._durationTimer),this._durationTimer=null,H.duration&&(this._durationTimer=this._setTimer(()=>{this._durationTimer=null,this.deactivate(C)},Number(H.duration)*1e3)),this._idleTimer!==null&&this._clearTimer(this._idleTimer),this._idleTimer=null;let M=this.active;return this.active=!0,this.reason=C,this._show(this.layout,{reason:C,refresh:M}),M||this._report(!0,C),!0}deactivate(C){return this._durationTimer!==null&&this._clearTimer(this._durationTimer),this._durationTimer=null,this.lastInteraction=this._now(),this.active?(this.active=!1,this.reason=null,this.override=null,this._hide({reason:C}),this._report(!1,C),this._scheduleIdle(),!0):(this._scheduleIdle(),!1)}toggle(C,H){return this.active?this.deactivate(C):this.activate(C,H)}command(C){let H=C.reason||k.COMMAND,L={force:!!C.force,layout:C.layout,duration:C.duration};switch(C.command){case"activate":return this.activate(H,L);case"deactivate":return this.deactivate(H);case"toggle":return this.toggle(H,L);case"preview":return this.activate(k.PREVIEW,{force:!0,layout:C.layout,duration:C.duration||30});default:return!1}}destroy(){this._idleTimer!==null&&this._clearTimer(this._idleTimer),this._durationTimer!==null&&this._clearTimer(this._durationTimer),this._idleTimer=null,this._durationTimer=null}};var m1=globalThis,p1=m1.ShadowRoot&&(m1.ShadyCSS===void 0||m1.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,N1=Symbol(),h2=new WeakMap,K=class{constructor(C,H,L){if(this._$cssResult$=!0,L!==N1)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=C,this.t=H}get styleSheet(){let C=this.o,H=this.t;if(p1&&C===void 0){let L=H!==void 0&&H.length===1;L&&(C=h2.get(H)),C===void 0&&((this.o=C=new CSSStyleSheet).replaceSync(this.cssText),L&&h2.set(H,C))}return C}toString(){return this.cssText}},f2=V=>new K(typeof V=="string"?V:V+"",void 0,N1),Z=(V,...C)=>{let H=V.length===1?V[0]:C.reduce((L,M,e)=>L+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(M)+V[e+1],V[0]);return new K(H,V,N1)},O2=(V,C)=>{if(p1)V.adoptedStyleSheets=C.map(H=>H instanceof CSSStyleSheet?H:H.styleSheet);else for(let H of C){let L=document.createElement("style"),M=m1.litNonce;M!==void 0&&L.setAttribute("nonce",M),L.textContent=H.cssText,V.appendChild(L)}},I1=p1?V=>V:V=>V instanceof CSSStyleSheet?(C=>{let H="";for(let L of C.cssRules)H+=L.cssText;return f2(H)})(V):V;var{is:d0,defineProperty:n0,getOwnPropertyDescriptor:m0,getOwnPropertyNames:p0,getOwnPropertySymbols:l0,getPrototypeOf:v0}=Object,l1=globalThis,g2=l1.trustedTypes,s0=g2?g2.emptyScript:"",x0=l1.reactiveElementPolyfillSupport,j=(V,C)=>V,W1={toAttribute(V,C){switch(C){case Boolean:V=V?s0:null;break;case Object:case Array:V=V==null?V:JSON.stringify(V)}return V},fromAttribute(V,C){let H=V;switch(C){case Boolean:H=V!==null;break;case Number:H=V===null?null:Number(V);break;case Object:case Array:try{H=JSON.parse(V)}catch{H=null}}return H}},k2=(V,C)=>!d0(V,C),y2={attribute:!0,type:String,converter:W1,reflect:!1,useDefault:!1,hasChanged:k2};Symbol.metadata??=Symbol("metadata"),l1.litPropertyMetadata??=new WeakMap;var b=class extends HTMLElement{static addInitializer(C){this._$Ei(),(this.l??=[]).push(C)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(C,H=y2){if(H.state&&(H.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(C)&&((H=Object.create(H)).wrapped=!0),this.elementProperties.set(C,H),!H.noAccessor){let L=Symbol(),M=this.getPropertyDescriptor(C,L,H);M!==void 0&&n0(this.prototype,C,M)}}static getPropertyDescriptor(C,H,L){let{get:M,set:e}=m0(this.prototype,C)??{get(){return this[H]},set(r){this[H]=r}};return{get:M,set(r){let o=M?.call(this);e?.call(this,r),this.requestUpdate(C,o,L)},configurable:!0,enumerable:!0}}static getPropertyOptions(C){return this.elementProperties.get(C)??y2}static _$Ei(){if(this.hasOwnProperty(j("elementProperties")))return;let C=v0(this);C.finalize(),C.l!==void 0&&(this.l=[...C.l]),this.elementProperties=new Map(C.elementProperties)}static finalize(){if(this.hasOwnProperty(j("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(j("properties"))){let H=this.properties,L=[...p0(H),...l0(H)];for(let M of L)this.createProperty(M,H[M])}let C=this[Symbol.metadata];if(C!==null){let H=litPropertyMetadata.get(C);if(H!==void 0)for(let[L,M]of H)this.elementProperties.set(L,M)}this._$Eh=new Map;for(let[H,L]of this.elementProperties){let M=this._$Eu(H,L);M!==void 0&&this._$Eh.set(M,H)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(C){let H=[];if(Array.isArray(C)){let L=new Set(C.flat(1/0).reverse());for(let M of L)H.unshift(I1(M))}else C!==void 0&&H.push(I1(C));return H}static _$Eu(C,H){let L=H.attribute;return L===!1?void 0:typeof L=="string"?L:typeof C=="string"?C.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(C=>this.enableUpdating=C),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(C=>C(this))}addController(C){(this._$EO??=new Set).add(C),this.renderRoot!==void 0&&this.isConnected&&C.hostConnected?.()}removeController(C){this._$EO?.delete(C)}_$E_(){let C=new Map,H=this.constructor.elementProperties;for(let L of H.keys())this.hasOwnProperty(L)&&(C.set(L,this[L]),delete this[L]);C.size>0&&(this._$Ep=C)}createRenderRoot(){let C=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return O2(C,this.constructor.elementStyles),C}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(C=>C.hostConnected?.())}enableUpdating(C){}disconnectedCallback(){this._$EO?.forEach(C=>C.hostDisconnected?.())}attributeChangedCallback(C,H,L){this._$AK(C,L)}_$ET(C,H){let L=this.constructor.elementProperties.get(C),M=this.constructor._$Eu(C,L);if(M!==void 0&&L.reflect===!0){let e=(L.converter?.toAttribute!==void 0?L.converter:W1).toAttribute(H,L.type);this._$Em=C,e==null?this.removeAttribute(M):this.setAttribute(M,e),this._$Em=null}}_$AK(C,H){let L=this.constructor,M=L._$Eh.get(C);if(M!==void 0&&this._$Em!==M){let e=L.getPropertyOptions(M),r=typeof e.converter=="function"?{fromAttribute:e.converter}:e.converter?.fromAttribute!==void 0?e.converter:W1;this._$Em=M;let o=r.fromAttribute(H,e.type);this[M]=o??this._$Ej?.get(M)??o,this._$Em=null}}requestUpdate(C,H,L,M=!1,e){if(C!==void 0){let r=this.constructor;if(M===!1&&(e=this[C]),L??=r.getPropertyOptions(C),!((L.hasChanged??k2)(e,H)||L.useDefault&&L.reflect&&e===this._$Ej?.get(C)&&!this.hasAttribute(r._$Eu(C,L))))return;this.C(C,H,L)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(C,H,{useDefault:L,reflect:M,wrapped:e},r){L&&!(this._$Ej??=new Map).has(C)&&(this._$Ej.set(C,r??H??this[C]),e!==!0||r!==void 0)||(this._$AL.has(C)||(this.hasUpdated||L||(H=void 0),this._$AL.set(C,H)),M===!0&&this._$Em!==C&&(this._$Eq??=new Set).add(C))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(H){Promise.reject(H)}let C=this.scheduleUpdate();return C!=null&&await C,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[M,e]of this._$Ep)this[M]=e;this._$Ep=void 0}let L=this.constructor.elementProperties;if(L.size>0)for(let[M,e]of L){let{wrapped:r}=e,o=this[M];r!==!0||this._$AL.has(M)||o===void 0||this.C(M,void 0,e,o)}}let C=!1,H=this._$AL;try{C=this.shouldUpdate(H),C?(this.willUpdate(H),this._$EO?.forEach(L=>L.hostUpdate?.()),this.update(H)):this._$EM()}catch(L){throw C=!1,this._$EM(),L}C&&this._$AE(H)}willUpdate(C){}_$AE(C){this._$EO?.forEach(H=>H.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(C)),this.updated(C)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(C){return!0}update(C){this._$Eq&&=this._$Eq.forEach(H=>this._$ET(H,this[H])),this._$EM()}updated(C){}firstUpdated(C){}};b.elementStyles=[],b.shadowRootOptions={mode:"open"},b[j("elementProperties")]=new Map,b[j("finalized")]=new Map,x0?.({ReactiveElement:b}),(l1.reactiveElementVersions??=[]).push("2.1.2");var G1=globalThis,w2=V=>V,v1=G1.trustedTypes,b2=v1?v1.createPolicy("lit-html",{createHTML:V=>V}):void 0,z1="$lit$",B=`lit$${Math.random().toFixed(9).slice(2)}$`,Q1="?"+B,Z0=`<${Q1}>`,E=document,Y=()=>E.createComment(""),J=V=>V===null||typeof V!="object"&&typeof V!="function",q1=Array.isArray,R2=V=>q1(V)||typeof V?.[Symbol.iterator]=="function",U1=`[ 	
\f\r]`,X=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,B2=/-->/g,T2=/>/g,F=RegExp(`>|${U1}(?:([^\\s"'>=/]+)(${U1}*=${U1}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),P2=/'/g,_2=/"/g,E2=/^(?:script|style|textarea|title)$/i,K1=V=>(C,...H)=>({_$litType$:V,strings:C,values:H}),i=K1(1),p=K1(2),D2=K1(3),w=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),F2=new WeakMap,R=E.createTreeWalker(E,129);function $2(V,C){if(!q1(V)||!V.hasOwnProperty("raw"))throw Error("invalid template strings array");return b2!==void 0?b2.createHTML(C):C}var N2=(V,C)=>{let H=V.length-1,L=[],M,e=C===2?"<svg>":C===3?"<math>":"",r=X;for(let o=0;o<H;o++){let t=V[o],a,n,A=-1,m=0;for(;m<t.length&&(r.lastIndex=m,n=r.exec(t),n!==null);)m=r.lastIndex,r===X?n[1]==="!--"?r=B2:n[1]!==void 0?r=T2:n[2]!==void 0?(E2.test(n[2])&&(M=RegExp("</"+n[2],"g")),r=F):n[3]!==void 0&&(r=F):r===F?n[0]===">"?(r=M??X,A=-1):n[1]===void 0?A=-2:(A=r.lastIndex-n[2].length,a=n[1],r=n[3]===void 0?F:n[3]==='"'?_2:P2):r===_2||r===P2?r=F:r===B2||r===T2?r=X:(r=F,M=void 0);let l=r===F&&V[o+1].startsWith("/>")?" ":"";e+=r===X?t+Z0:A>=0?(L.push(a),t.slice(0,A)+z1+t.slice(A)+B+l):t+B+(A===-2?o:l)}return[$2(V,e+(V[H]||"<?>")+(C===2?"</svg>":C===3?"</math>":"")),L]},C1=class V{constructor({strings:C,_$litType$:H},L){let M;this.parts=[];let e=0,r=0,o=C.length-1,t=this.parts,[a,n]=N2(C,H);if(this.el=V.createElement(a,L),R.currentNode=this.el.content,H===2||H===3){let A=this.el.content.firstChild;A.replaceWith(...A.childNodes)}for(;(M=R.nextNode())!==null&&t.length<o;){if(M.nodeType===1){if(M.hasAttributes())for(let A of M.getAttributeNames())if(A.endsWith(z1)){let m=n[r++],l=M.getAttribute(A).split(B),u=/([.?@])?(.*)/.exec(m);t.push({type:1,index:e,name:u[2],strings:l,ctor:u[1]==="."?x1:u[1]==="?"?Z1:u[1]==="@"?u1:$}),M.removeAttribute(A)}else A.startsWith(B)&&(t.push({type:6,index:e}),M.removeAttribute(A));if(E2.test(M.tagName)){let A=M.textContent.split(B),m=A.length-1;if(m>0){M.textContent=v1?v1.emptyScript:"";for(let l=0;l<m;l++)M.append(A[l],Y()),R.nextNode(),t.push({type:2,index:++e});M.append(A[m],Y())}}}else if(M.nodeType===8)if(M.data===Q1)t.push({type:2,index:e});else{let A=-1;for(;(A=M.data.indexOf(B,A+1))!==-1;)t.push({type:7,index:e}),A+=B.length-1}e++}}static createElement(C,H){let L=E.createElement("template");return L.innerHTML=C,L}};function D(V,C,H=V,L){if(C===w)return C;let M=L!==void 0?H._$Co?.[L]:H._$Cl,e=J(C)?void 0:C._$litDirective$;return M?.constructor!==e&&(M?._$AO?.(!1),e===void 0?M=void 0:(M=new e(V),M._$AT(V,H,L)),L!==void 0?(H._$Co??=[])[L]=M:H._$Cl=M),M!==void 0&&(C=D(V,M._$AS(V,C.values),M,L)),C}var s1=class{constructor(C,H){this._$AV=[],this._$AN=void 0,this._$AD=C,this._$AM=H}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(C){let{el:{content:H},parts:L}=this._$AD,M=(C?.creationScope??E).importNode(H,!0);R.currentNode=M;let e=R.nextNode(),r=0,o=0,t=L[0];for(;t!==void 0;){if(r===t.index){let a;t.type===2?a=new I(e,e.nextSibling,this,C):t.type===1?a=new t.ctor(e,t.name,t.strings,this,C):t.type===6&&(a=new c1(e,this,C)),this._$AV.push(a),t=L[++o]}r!==t?.index&&(e=R.nextNode(),r++)}return R.currentNode=E,M}p(C){let H=0;for(let L of this._$AV)L!==void 0&&(L.strings!==void 0?(L._$AI(C,L,H),H+=L.strings.length-2):L._$AI(C[H])),H++}},I=class V{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(C,H,L,M){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=C,this._$AB=H,this._$AM=L,this.options=M,this._$Cv=M?.isConnected??!0}get parentNode(){let C=this._$AA.parentNode,H=this._$AM;return H!==void 0&&C?.nodeType===11&&(C=H.parentNode),C}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(C,H=this){C=D(this,C,H),J(C)?C===d||C==null||C===""?(this._$AH!==d&&this._$AR(),this._$AH=d):C!==this._$AH&&C!==w&&this._(C):C._$litType$!==void 0?this.$(C):C.nodeType!==void 0?this.T(C):R2(C)?this.k(C):this._(C)}O(C){return this._$AA.parentNode.insertBefore(C,this._$AB)}T(C){this._$AH!==C&&(this._$AR(),this._$AH=this.O(C))}_(C){this._$AH!==d&&J(this._$AH)?this._$AA.nextSibling.data=C:this.T(E.createTextNode(C)),this._$AH=C}$(C){let{values:H,_$litType$:L}=C,M=typeof L=="number"?this._$AC(C):(L.el===void 0&&(L.el=C1.createElement($2(L.h,L.h[0]),this.options)),L);if(this._$AH?._$AD===M)this._$AH.p(H);else{let e=new s1(M,this),r=e.u(this.options);e.p(H),this.T(r),this._$AH=e}}_$AC(C){let H=F2.get(C.strings);return H===void 0&&F2.set(C.strings,H=new C1(C)),H}k(C){q1(this._$AH)||(this._$AH=[],this._$AR());let H=this._$AH,L,M=0;for(let e of C)M===H.length?H.push(L=new V(this.O(Y()),this.O(Y()),this,this.options)):L=H[M],L._$AI(e),M++;M<H.length&&(this._$AR(L&&L._$AB.nextSibling,M),H.length=M)}_$AR(C=this._$AA.nextSibling,H){for(this._$AP?.(!1,!0,H);C!==this._$AB;){let L=w2(C).nextSibling;w2(C).remove(),C=L}}setConnected(C){this._$AM===void 0&&(this._$Cv=C,this._$AP?.(C))}},$=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(C,H,L,M,e){this.type=1,this._$AH=d,this._$AN=void 0,this.element=C,this.name=H,this._$AM=M,this.options=e,L.length>2||L[0]!==""||L[1]!==""?(this._$AH=Array(L.length-1).fill(new String),this.strings=L):this._$AH=d}_$AI(C,H=this,L,M){let e=this.strings,r=!1;if(e===void 0)C=D(this,C,H,0),r=!J(C)||C!==this._$AH&&C!==w,r&&(this._$AH=C);else{let o=C,t,a;for(C=e[0],t=0;t<e.length-1;t++)a=D(this,o[L+t],H,t),a===w&&(a=this._$AH[t]),r||=!J(a)||a!==this._$AH[t],a===d?C=d:C!==d&&(C+=(a??"")+e[t+1]),this._$AH[t]=a}r&&!M&&this.j(C)}j(C){C===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,C??"")}},x1=class extends ${constructor(){super(...arguments),this.type=3}j(C){this.element[this.name]=C===d?void 0:C}},Z1=class extends ${constructor(){super(...arguments),this.type=4}j(C){this.element.toggleAttribute(this.name,!!C&&C!==d)}},u1=class extends ${constructor(C,H,L,M,e){super(C,H,L,M,e),this.type=5}_$AI(C,H=this){if((C=D(this,C,H,0)??d)===w)return;let L=this._$AH,M=C===d&&L!==d||C.capture!==L.capture||C.once!==L.once||C.passive!==L.passive,e=C!==d&&(L===d||M);M&&this.element.removeEventListener(this.name,this,L),e&&this.element.addEventListener(this.name,this,C),this._$AH=C}handleEvent(C){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,C):this._$AH.handleEvent(C)}},c1=class{constructor(C,H,L){this.element=C,this.type=6,this._$AN=void 0,this._$AM=H,this.options=L}get _$AU(){return this._$AM._$AU}_$AI(C){D(this,C)}},I2={M:z1,P:B,A:Q1,C:1,L:N2,R:s1,D:R2,V:D,I,H:$,N:Z1,U:u1,B:x1,F:c1},u0=G1.litHtmlPolyfillSupport;u0?.(C1,I),(G1.litHtmlVersions??=[]).push("3.3.3");var W2=(V,C,H)=>{let L=H?.renderBefore??C,M=L._$litPart$;if(M===void 0){let e=H?.renderBefore??null;L._$litPart$=M=new I(C.insertBefore(Y(),e),e,void 0,H??{})}return M._$AI(V),M};var j1=globalThis,f=class extends b{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let C=super.createRenderRoot();return this.renderOptions.renderBefore??=C.firstChild,C}update(C){let H=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(C),this._$Do=W2(H,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return w}};f._$litElement$=!0,f.finalized=!0,j1.litElementHydrateSupport?.({LitElement:f});var c0=j1.litElementPolyfillSupport;c0?.({LitElement:f});(j1.litElementVersions??=[]).push("4.2.2");function X1(V,C){if(!C)return"\u2014";try{if(V?.formatEntityState)return V.formatEntityState(C)}catch{}let H=C.attributes?.unit_of_measurement;return H?`${C.state} ${H}`:C.state}function W(V,C,H=""){return C&&(C.attributes?.friendly_name||C.entity_id)||H}function Y1(V,C,H,L={},M){return V?V.callService(C,H,L,M):Promise.reject(new Error("hass indispon\xEDvel"))}function T(V){return V?.locale?.language||V?.language||navigator.language||"pt-BR"}function U2(V,C){if(C)return C==="server"?V?.config?.time_zone||void 0:C}var S0={"clear-night":"C\xE9u limpo",cloudy:"Nublado",exceptional:"Excepcional",fog:"Neblina",hail:"Granizo",lightning:"Raios","lightning-rainy":"Tempestade",partlycloudy:"Parcialmente nublado",pouring:"Chuva forte",rainy:"Chuva",snowy:"Neve","snowy-rainy":"Neve e chuva",sunny:"Ensolarado",windy:"Ventania","windy-variant":"Vento e nuvens"},G2=V=>x(S0[V]||V||"\u2014");var S1={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},U=V=>(...C)=>({_$litDirective$:V,values:C}),P=class{constructor(C){}get _$AU(){return this._$AM._$AU}_$AT(C,H,L){this._$Ct=C,this._$AM=H,this._$Ci=L}_$AS(C,H){return this.update(C,H)}update(C,H){return this.render(...H)}};var{I:h0}=I2,z2=V=>V;var Q2=()=>document.createComment(""),G=(V,C,H)=>{let L=V._$AA.parentNode,M=C===void 0?V._$AB:C._$AA;if(H===void 0){let e=L.insertBefore(Q2(),M),r=L.insertBefore(Q2(),M);H=new h0(e,r,V,V.options)}else{let e=H._$AB.nextSibling,r=H._$AM,o=r!==V;if(o){let t;H._$AQ?.(V),H._$AM=V,H._$AP!==void 0&&(t=V._$AU)!==r._$AU&&H._$AP(t)}if(e!==M||o){let t=H._$AA;for(;t!==e;){let a=z2(t).nextSibling;z2(L).insertBefore(t,M),t=a}}}return H},_=(V,C,H=V)=>(V._$AI(C,H),V),f0={},h1=(V,C=f0)=>V._$AH=C,q2=V=>V._$AH,f1=V=>{V._$AR(),V._$AA.remove()};var K2=(V,C,H)=>{let L=new Map;for(let M=C;M<=H;M++)L.set(V[M],M);return L},j2=U(class extends P{constructor(V){if(super(V),V.type!==S1.CHILD)throw Error("repeat() can only be used in text expressions")}dt(V,C,H){let L;H===void 0?H=C:C!==void 0&&(L=C);let M=[],e=[],r=0;for(let o of V)M[r]=L?L(o,r):r,e[r]=H(o,r),r++;return{values:e,keys:M}}render(V,C,H){return this.dt(V,C,H).values}update(V,[C,H,L]){let M=q2(V),{values:e,keys:r}=this.dt(C,H,L);if(!Array.isArray(M))return this.ut=r,e;let o=this.ut??=[],t=[],a,n,A=0,m=M.length-1,l=0,u=e.length-1;for(;A<=m&&l<=u;)if(M[A]===null)A++;else if(M[m]===null)m--;else if(o[A]===r[l])t[l]=_(M[A],e[l]),A++,l++;else if(o[m]===r[u])t[u]=_(M[m],e[u]),m--,u--;else if(o[A]===r[u])t[u]=_(M[A],e[u]),G(V,t[u+1],M[A]),A++,u--;else if(o[m]===r[l])t[l]=_(M[m],e[l]),G(V,M[A],M[m]),m--,l++;else if(a===void 0&&(a=K2(r,l,u),n=K2(o,A,m)),a.has(o[A]))if(a.has(o[m])){let O=n.get(r[l]),h=O!==void 0?M[O]:null;if(h===null){let S=G(V,M[A]);_(S,e[l]),t[l]=S}else t[l]=_(h,e[l]),G(V,M[A],h),M[O]=null;l++}else f1(M[m]),m--;else f1(M[A]),A++;for(;l<=u;){let O=G(V,t[u+1]);_(O,e[l]),t[l++]=O}for(;A<=m;){let O=M[A++];O!==null&&f1(O)}return this.ut=r,h1(V,t),w}});var X2="important",O0=" !"+X2,J1=U(class extends P{constructor(V){if(super(V),V.type!==S1.ATTRIBUTE||V.name!=="style"||V.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(V){return Object.keys(V).reduce((C,H)=>{let L=V[H];return L==null?C:C+`${H=H.includes("-")?H:H.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${L};`},"")}update(V,[C]){let{style:H}=V.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(C)),this.render(C);for(let L of this.ft)C[L]==null&&(this.ft.delete(L),L.includes("-")?H.removeProperty(L):H[L]=null);for(let L in C){let M=C[L];if(M!=null){this.ft.add(L);let e=typeof M=="string"&&M.endsWith(O0);L.includes("-")||e?H.setProperty(L,e?M.slice(0,-11):M,e?X2:""):H[L]=M}}return w}});var J2=Symbol.for(""),g0=V=>{if(V?.r===J2)return V?._$litStatic$},C5=V=>({_$litStatic$:V,r:J2});var Y2=new Map,C2=V=>(C,...H)=>{let L=H.length,M,e,r=[],o=[],t,a=0,n=!1;for(;a<L;){for(t=C[a];a<L&&(e=H[a],(M=g0(e))!==void 0);)t+=M+C[++a],n=!0;a!==L&&o.push(e),r.push(t),a++}if(a===L&&r.push(C[L]),n){let A=r.join("$$lit$$");(C=Y2.get(A))===void 0&&(r.raw=r,Y2.set(A,C=r)),H=o}return V(C,...H)},H5=C2(i),Z4=C2(p),u4=C2(D2);var V5=new Map,H2=168*3600,y0=6*3600*1e3,k0=V=>`media:${V}`,V2=V=>typeof V=="string"&&V.startsWith("media:"),w0=V=>V2(V)?V.slice(6):null;async function z(V,C){if(!C||typeof C!="string")return"";if(!V2(C)&&!C.startsWith("media-source://"))return C;let H=V5.get(C);if(H&&H.expires-Date.now()>y0)return H.url;if(!V?.callWS)return"";let L="";return V2(C)?L=(await V.callWS({type:"auth/sign_path",path:`/api/smart_screensaver/media/${encodeURIComponent(w0(C))}`,expires:H2})).path:L=(await V.callWS({type:"media_source/resolve_media",media_content_id:C,expires:H2})).url,V5.set(C,{url:L,expires:Date.now()+H2*1e3}),L}var L5=new Map;async function M5(V,C,H=1){let L=L5.get(C);if(L&&Date.now()-L.at<1800*1e3)return L.items;let M=await V.callWS({type:"media_source/browse_media",media_content_id:C}),e=[];for(let r of M.children||[]){let o=r.media_content_type||"";if(r.media_class==="image"||o.startsWith("image/"))e.push(r.media_content_id);else if(r.can_expand&&H>0)try{e=e.concat(await M5(V,r.media_content_id,H-1))}catch{}}return L5.set(C,{items:e,at:Date.now()}),e}async function e5(V,C={}){let H=C.source||"media";if(H==="media")return(C.media_ids||[]).map(k0);if(H==="urls")return(C.urls||[]).filter(Boolean);if(H==="folder"&&C.folder)try{return await M5(V,C.folder)}catch(L){return console.warn("[Smart Screensaver] pasta de m\xEDdia indispon\xEDvel",C.folder,L),[]}return[]}function r5(V){return new Promise(C=>{if(!V)return C(!1);let H=new Image;H.decoding="async",H.onload=()=>{(H.decode?H.decode():Promise.resolve()).then(()=>C(!0),()=>C(!0))},H.onerror=()=>C(!1),H.src=V})}var Q=U(class extends P{constructor(){super(...arguments),this.key=d}render(V,C){return this.key=V,C}update(V,[C,H]){return C!==this.key&&(h1(V),this.key=C),H}});var t5=["0% 0%","100% 0%","0% 100%","100% 100%","50% 50%","30% 70%","70% 30%"],H1=class extends f{constructor(){super(),this._layers=[null,null],this._active=0,this._refs=[],this._index=-1}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._timer),this._timer=void 0}connectedCallback(){super.connectedCallback(),this._refs.length&&this._schedule(0)}willUpdate(C){C.has("spec")&&!d1(C.get("spec"),this.spec)?this._load():C.has("hass")&&!C.get("hass")&&this.spec&&this._load()}async _load(){if(!this.hass)return;let C=this._loadToken=Symbol("load"),H=await e5(this.hass,this.spec||{});C===this._loadToken&&(this.spec?.shuffle&&(H=D1(H)),this._refs=H,this._index=-1,this._empty=H.length===0,clearTimeout(this._timer),H.length&&this._next())}_schedule(C){clearTimeout(this._timer),!(!this.isConnected||this._refs.length<2)&&(this._timer=setTimeout(()=>this._next(),C))}get _interval(){return Math.max(3,Number(this.spec?.interval)||20)*1e3}async _next(){if(!this._refs.length)return;let C=0;for(;C<Math.min(this._refs.length,5);){C++,this._index=(this._index+1)%this._refs.length,this._index===0&&this.spec?.shuffle&&this._refs.length>2&&(this._refs=D1(this._refs));let H;try{H=await z(this.hass,this._refs[this._index])}catch{continue}if(!H||!await r5(H))continue;if(!this.isConnected)return;let L=this._layers[this._active]?1-this._active:this._active,M=[...this._layers];M[L]={url:H,key:`${this._index}-${Date.now()}`,origin:t5[Math.floor(Math.random()*t5.length)]},this._layers=M,this._previous=this._active,this._active=L;break}this._schedule(this._interval)}render(){let C=this.spec||{};if(this._empty)return i`<div class="empty">${this.editor?x("Nenhuma imagem na origem escolhida"):""}</div>`;let H=C.transition||"fade",L=H==="none"?0:Math.max(0,Number(C.transition_ms)||1500),M=C.kenburns||H==="kenburns",e=C.fit||"cover";return i`<div class=${`${H==="slide"?"slide":""} ${M?"kb":""}`}>
      ${this._layers.map((r,o)=>r?Q(r.key,i`<div
                class=${`layer ${o===this._active?"on":"off"}`}
                style="--dur:${L}ms"
              >
                <img
                  src=${r.url}
                  alt=""
                  style="object-fit:${e};transform-origin:${r.origin};--kb-duration:${(this._interval+L)/1e3}s"
                />
              </div>`):"")}
    </div>`}};v(H1,"properties",{hass:{attribute:!1},spec:{attribute:!1},editor:{type:Boolean},_layers:{state:!0},_active:{state:!0},_empty:{state:!0}}),v(H1,"styles",Z`
    :host {
      position: relative;
      display: block;
      width: 100%;
      height: 100%;
      overflow: hidden;
      border-radius: inherit;
    }
    .layer {
      position: absolute;
      inset: 0;
      z-index: 0;
    }
    .layer.on {
      z-index: 1;
      animation: fadeIn var(--dur, 1500ms) ease-in-out both;
    }
    .slide .layer.on {
      animation-name: slideIn;
    }
    .slide .layer.off {
      animation: slideOut var(--dur, 1500ms) ease-in-out both;
    }
    .layer img {
      width: 100%;
      height: 100%;
      display: block;
    }
    @keyframes fadeIn {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }
    @keyframes slideIn {
      from {
        transform: translateX(100%);
      }
      to {
        transform: none;
      }
    }
    @keyframes slideOut {
      from {
        transform: none;
      }
      to {
        transform: translateX(-100%);
      }
    }
    .kb img {
      animation: kenburns var(--kb-duration, 20s) ease-in-out forwards;
    }
    @keyframes kenburns {
      from {
        transform: scale(1);
      }
      to {
        transform: scale(1.18);
      }
    }
    .empty {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: rgba(255, 255, 255, 0.75);
      font: 500 16px system-ui, sans-serif;
      background: repeating-linear-gradient(
        45deg,
        rgba(255, 255, 255, 0.06) 0 10px,
        rgba(255, 255, 255, 0.12) 10px 20px
      );
      text-align: center;
    }
  `);c("ssv-slideshow",H1);function b0(V={}){let C=[V.from||"#0f2027",V.via,V.to||"#2c5364"].filter(Boolean);return V.kind==="radial"?`radial-gradient(circle at center, ${C.join(", ")})`:`linear-gradient(${Number(V.angle??135)}deg, ${C.join(", ")})`}var V1=class extends f{willUpdate(C){if(!C.has("background")&&!(C.has("hass")&&!C.get("hass")))return;let H=this.background||{},L=H.type==="image"?H.src:H.type==="video"?H.video:void 0;L!==this._ref&&(this._ref=L,this._url=void 0,L&&this.hass&&z(this.hass,L).then(M=>{this._ref===L&&(this._url=M)}).catch(()=>{}))}shouldUpdate(C){return!(C.size===1&&C.has("hass")&&C.get("hass"))}_content(C){let H=C.fit||"cover",L=Number(C.blur)||0,M=L?`filter:blur(${L}px);transform:scale(1.05)`:"";switch(C.type){case"gradient":return i`<div class="fill" style="background:${b0(C.gradient)}"></div>`;case"image":return this._url?i`<img class=${C.kenburns?"kb":""} src=${this._url} alt="" style="object-fit:${H};${M}" />`:i``;case"slideshow":return i`<ssv-slideshow
          style=${M}
          .hass=${this.hass}
          .spec=${{fit:H,...C.slideshow||{}}}
          ?editor=${this.editor}
        ></ssv-slideshow>`;case"video":return this._url?i`<video
              src=${this._url}
              autoplay
              muted
              loop
              playsinline
              disablepictureinpicture
              style="object-fit:${H};${M}"
            ></video>`:i``;default:return i``}}render(){let C=this.background||{type:"color",color:"#000000"},H=Math.min(.95,Math.max(0,Number(C.dim)||0));return i`<div class="fill" style="background:${C.color||"#000"}"></div>
      ${this._content(C)}
      ${H?i`<div class="dim" style="opacity:${H}"></div>`:""}`}};v(V1,"properties",{hass:{attribute:!1},background:{attribute:!1},editor:{type:Boolean},_url:{state:!0}}),v(V1,"styles",Z`
    :host {
      position: absolute;
      inset: 0;
      overflow: hidden;
      display: block;
    }
    .fill,
    img,
    video,
    ssv-slideshow {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .kb {
      animation: kb 40s ease-in-out infinite alternate;
    }
    @keyframes kb {
      from {
        transform: scale(1) translate(0, 0);
      }
      to {
        transform: scale(1.15) translate(-2%, -1%);
      }
    }
    .dim {
      position: absolute;
      inset: 0;
      background: #000;
      pointer-events: none;
    }
  `);c("ssv-background",V1);var B0=new Set(["clock","weather","entity","text"]),T0={clock:V=>["analog","ring"].includes(V?.style),text:V=>!!V?.scroll};function P0(V){return!V||!B0.has(V.type)?!1:!T0[V.type]?.(V.props)}function i5(V){return P0(V)&&V.style?.auto_fit===!0}var _0=4,F0=2e3;function o5(V,C,H,L,M){if(!V||!H||!L||!M||C===0||C===void 0)return;let e=C===null?M/H:Math.min(L/C,M/H),r=Math.max(_0,Math.min(F0,V*e));return Math.abs(r-V)<.25?void 0:r}var s=class extends f{get props(){return this.config?.props||{}}get styleConfig(){return this.config?.style||{}}constructor(){super(),this._onFonts=()=>this._fit()}connectedCallback(){super.connectedCallback(),this._fitObserver=new ResizeObserver(()=>this._fit()),this._fitObserver.observe(this),document.fonts?.addEventListener?.("loadingdone",this._onFonts)}disconnectedCallback(){super.disconnectedCallback(),this._fitObserver?.disconnect(),this._fitObserver=void 0,document.fonts?.removeEventListener?.("loadingdone",this._onFonts)}fitAxis(){return"both"}update(C){super.update(C),i5(this.config)?this.setAttribute("fit",this.fitAxis()):this.removeAttribute("fit"),this._fit()}_fit(){let C=this.renderRoot?.querySelector?.(".fit");if(!C)return;if(!this.hasAttribute("fit")){C.style.fontSize="";return}let H=this.clientWidth,L=this.clientHeight,M=this.getAttribute("fit")==="height";for(let e=0;e<4;e++){let r=parseFloat(C.style.fontSize)||parseFloat(getComputedStyle(this).fontSize)||32,o=M?null:C.offsetWidth,t=o5(r,o,C.offsetHeight,H,L);if(t===void 0)return;C.style.fontSize=`${t}px`}}watchedEntities(){return[]}shouldUpdate(C){if(C.size===1&&C.has("hass")){let H=C.get("hass");return!H||!this.hass?!0:this.watchedEntities().some(L=>H.states?.[L]!==this.hass.states?.[L])}return!0}};v(s,"properties",{hass:{attribute:!1},config:{attribute:!1},editor:{type:Boolean}}),v(s,"baseStyles",Z`
    :host {
      display: block;
      width: 100%;
      height: 100%;
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;
    }
    .empty {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      font: 500 16px system-ui, sans-serif;
      color: rgba(255, 255, 255, 0.75);
      background: repeating-linear-gradient(
        45deg,
        rgba(255, 255, 255, 0.06) 0 10px,
        rgba(255, 255, 255, 0.12) 10px 20px
      );
      border: 1px dashed rgba(255, 255, 255, 0.4);
      border-radius: 8px;
      text-align: center;
      padding: 8px;
      box-sizing: border-box;
      text-shadow: none;
    }
    /* Ajuste à caixa: o conteúdo (.fit) fica no tamanho natural e a fonte é
       recalculada para ele caber na caixa, alinhado como o texto. */
    :host([fit]) {
      display: flex;
      flex-direction: row;
      justify-content: inherit;
      align-items: inherit;
    }
    :host([fit]) .fit {
      flex: none;
      width: max-content;
      max-width: none;
    }
    :host([fit="height"]) .fit {
      flex: 1 1 auto;
      width: auto;
      min-width: 0;
    }
  `);var R0=600*1e3;function L2(V){let C=V.start;return new Date(C.length===10?`${C}T00:00:00`:C)}var L1=class extends s{connectedCallback(){super.connectedCallback(),this._timer=setInterval(()=>this._fetch(),R0)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._timer)}willUpdate(C){C.has("config")&&!d1(C.get("config")?.props,this.props)?this._fetch():C.has("hass")&&!C.get("hass")&&this._fetch()}get _entities(){let C=this.props.entities;return Array.isArray(C)?C.filter(Boolean):C?String(C).split(",").map(H=>H.trim()).filter(Boolean):[]}async _fetch(){let C=this._entities;if(!this.hass||!C.length){this._events=[];return}let H=Math.max(1,Math.min(31,Number(this.props.days)||3));try{let M=(await this.hass.callWS({type:"call_service",domain:"calendar",service:"get_events",target:{entity_id:C},service_data:{duration:{hours:H*24}},return_response:!0}))?.response||{},e=[];C.forEach((r,o)=>{for(let t of M[r]?.events||[])e.push({...t,color:o})}),e.sort((r,o)=>L2(r)-L2(o)),this._events=e,this._error=void 0}catch(L){this._error=L?.message||String(L)}}_when(C,H){let L=L2(C),M=C.start.length===10,e=new Date,r=new Date(e.getTime()+864e5),o=(n,A)=>n.toDateString()===A.toDateString(),t;if(o(L,e)?t=x("Hoje"):o(L,r)?t=x("Amanh\xE3"):t=new Intl.DateTimeFormat(H,{weekday:"short",day:"numeric"}).format(L),M)return t;let a=new Intl.DateTimeFormat(H,{hour:"2-digit",minute:"2-digit"}).format(L);return o(L,e)?a:`${t} ${a}`}render(){if(!this._entities.length)return i`<div class="empty">${x("Escolha um calend\xE1rio")}</div>`;if(this._error&&this.editor)return i`<div class="empty">${this._error}</div>`;let C=T(this.hass),H=Math.max(1,Number(this.props.max_events)||5),L=(this._events||[]).slice(0,H),M=["#4fc3f7","#ffb74d","#81c784","#f06292","#ba68c8"];return i`${this.props.title?i`<div class="title">${this.props.title}</div>`:""}
      ${L.length?L.map(e=>i`<div class="event">
              <span class="bar" style="--c:${M[e.color%M.length]}"></span>
              <span class="when">${this._when(e,C)}</span>
              <span class="what">${e.summary}</span>
            </div>`):i`<div class="what" style="opacity:.7">${x("Nenhum evento")}</div>`}`}};v(L1,"properties",{...s.properties,_events:{state:!0},_error:{state:!0}}),v(L1,"styles",[s.baseStyles,Z`
      :host {
        display: flex;
        flex-direction: column;
        gap: 0.35em;
        overflow: hidden;
        font-size: 1em;
      }
      .title {
        font-size: 0.8em;
        opacity: 0.75;
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }
      .event {
        display: flex;
        gap: 0.6em;
        align-items: baseline;
        min-width: 0;
      }
      .when {
        flex: none;
        opacity: 0.75;
        font-size: 0.8em;
        min-width: 5.5em;
        font-variant-numeric: tabular-nums;
      }
      .what {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .bar {
        width: 0.25em;
        align-self: stretch;
        border-radius: 0.2em;
        background: var(--c, #4fc3f7);
        flex: none;
      }
    `]);c("ssv-el-calendar",L1);var E0=12e3;function a5(V,C=0){let H=V.shadowRoot;if(!H||C>6)return!1;for(let L of H.querySelectorAll("*"))if(L.tagName==="VIDEO"&&L.readyState>=2||L.tagName==="IMG"&&L.naturalWidth>0||L.shadowRoot&&a5(L,C+1))return!0;return!1}var M1=class extends s{watchedEntities(){return this.props.entity?[this.props.entity]:[]}connectedCallback(){super.connectedCallback(),this._restart()}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._timer),clearTimeout(this._watchdog),this._timer=void 0}updated(C){C.has("config")?(this._streamFailed=!1,this._restart()):C.has("hass")&&(!this._src||this._failed)&&!this._hls&&this._restart()}get _mode(){return this.props.mode||"snapshot"}_restart(){clearInterval(this._timer),clearTimeout(this._watchdog),this._timer=void 0,this._failed=!1;let C=this.hass?.states?.[this.props.entity];if(!C){this._src=void 0;return}let H=this._mode;if(H==="mjpeg"||H==="live"&&!this._canStream()){if(H==="live"&&this._canHls()){this._startHls();return}let M=C.attributes.access_token;this._src=`/api/camera_proxy_stream/${C.entity_id}?token=${M}`;return}if(H==="live"){this._watchStream();return}this._refreshSnapshot();let L=Math.max(1,Number(this.props.refresh)||5);this._timer=setInterval(()=>this._refreshSnapshot(),L*1e3)}_canStream(){return!this._streamFailed&&!!customElements.get("ha-camera-stream")}_watchStream(){this._watchdog=setTimeout(()=>{let C=this.renderRoot.querySelector("ha-camera-stream");!C||a5(C)||(this._streamFailed=!0,this._restart(),this.requestUpdate())},E0)}_canHls(){return!!document.createElement("video").canPlayType("application/vnd.apple.mpegurl")}async _startHls(){try{let C=await this.hass.callWS({type:"camera/stream",entity_id:this.props.entity});this._hls=C.url}catch{let H=this.hass?.states?.[this.props.entity];this._src=`/api/camera_proxy_stream/${this.props.entity}?token=${H?.attributes?.access_token}`}}_refreshSnapshot(){let H=this.hass?.states?.[this.props.entity]?.attributes?.entity_picture;if(!H)return;let L=`${H}${H.includes("?")?"&":"?"}t=${Date.now()}`,M=new Image;M.onload=()=>{this._src=L,this._failed=!1},M.onerror=()=>{this._failed=!0},M.src=L}render(){let C=this.props,H=this.hass?.states?.[C.entity];if(!H)return i`<div class="empty">${C.entity?x("C\xE2mera n\xE3o encontrada"):x("Escolha uma c\xE2mera")}</div>`;let L=C.fit||"cover",M;return this._mode==="live"&&this._canStream()?M=i`<ha-camera-stream
        .hass=${this.hass}
        .stateObj=${H}
        muted
        style="object-fit:${L}"
      ></ha-camera-stream>`:this._hls?M=i`<video
        src=${this._hls}
        autoplay
        muted
        playsinline
        style="object-fit:${L}"
      ></video>`:this._src?M=i`<img
        src=${this._src}
        alt=""
        style="object-fit:${L}"
        @error=${()=>this._failed=!0}
      />`:M=i`<div class="empty">${this._failed?x("C\xE2mera indispon\xEDvel"):x("Carregando\u2026")}</div>`,i`${M}
      ${C.show_name?i`<div class="label">${C.name||W(this.hass,H)}</div>`:""}`}};v(M1,"properties",{...s.properties,_src:{state:!0},_hls:{state:!0},_failed:{state:!0}}),v(M1,"styles",[s.baseStyles,Z`
      :host {
        position: relative;
        overflow: hidden;
        border-radius: inherit;
        background: #000;
      }
      img,
      video,
      ha-camera-stream {
        display: block;
        width: 100%;
        height: 100%;
        border-radius: inherit;
      }
      ha-camera-stream {
        --video-max-height: 100%;
      }
      .label {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        padding: 0.4em 0.7em;
        font-size: 0.45em;
        background: linear-gradient(transparent, rgba(0, 0, 0, 0.65));
        color: #fff;
        text-align: left;
      }
    `]);c("ssv-el-camera",M1);var A5=["meia-noite","uma","duas","tr\xEAs","quatro","cinco","seis","sete","oito","nove","dez","onze","meio-dia"],d5=["zero","um","dois","tr\xEAs","quatro","cinco","seis","sete","oito","nove","dez","onze","doze","treze","catorze","quinze","dezesseis","dezessete","dezoito","dezenove"],n5={20:"vinte",30:"trinta",40:"quarenta",50:"cinquenta"},m5=["midnight","one","two","three","four","five","six","seven","eight","nine","ten","eleven","noon"],p5=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"],l5={20:"twenty",30:"thirty",40:"forty",50:"fifty"};function O1(V,C,H,L){if(V<20)return C[V];let M=Math.floor(V/10)*10;return V%10?`${H[M]}${L}${C[V%10]}`:H[M]}var g1=V=>V===0||V===12?V:V%12;function D0(V,C){let H=A5[g1(V)];if(C===0)return V===0||V===12?H:`${H} ${V%12===1?"hora":"horas"}`;if(C===30)return`${H} e meia`;if(C>=40&&C%5===0){let L=(V+1)%24,M=g1(L),e=M===12?"o":M===1||M===0?"a":"as";return`${O1(60-C,d5,n5," e ")} para ${e} ${A5[M]}`}return`${H} e ${O1(C,d5,n5," e ")}`}function $0(V,C){let H=m5[g1(V)],L=V===0||V===12;if(C===0)return L?H:`${H} o'clock`;if(C===30)return`half past ${H}`;if(C>30){let M=m5[g1((V+1)%24)],e=60-C;return`${e===15?"quarter":O1(e,p5,l5,"-")} to ${M}`}return`${C===15?"quarter":O1(C,p5,l5,"-")} past ${H}`}function v5(V,C,H="pt"){let L=String(H).toLowerCase().startsWith("pt")?D0(V,C):$0(V,C);return L.charAt(0).toUpperCase()+L.slice(1)}var s5={weekday_long:{weekday:"long",day:"numeric",month:"long"},long:{day:"numeric",month:"long",year:"numeric"},full:{weekday:"long",day:"numeric",month:"long",year:"numeric"},short:{day:"2-digit",month:"2-digit",year:"numeric"},weekday:{weekday:"long"},day_month:{day:"numeric",month:"short"},day_month_long:{day:"numeric",month:"long"},weekday_short:{weekday:"short",day:"numeric",month:"short"},weekday_numeric:{weekday:"short",day:"2-digit",month:"2-digit"},month_year:{month:"long",year:"numeric"}},N0=V=>V.charAt(0).toUpperCase()+V.slice(1);function k1(V,C){if(!C)return{h:V.getHours(),m:V.getMinutes(),s:V.getSeconds()};let H=new Intl.DateTimeFormat("en-US",{timeZone:C,hour:"numeric",minute:"numeric",second:"numeric",hourCycle:"h23"}).formatToParts(V),L=M=>Number(H.find(e=>e.type===M)?.value||0);return{h:L("hour"),m:L("minute"),s:L("second")}}function I0(V,{lang:C,hour12:H,seconds:L,timeZone:M}){return new Intl.DateTimeFormat(C,{hour:"2-digit",minute:"2-digit",second:L?"2-digit":void 0,hour12:H,timeZone:M}).format(V)}function W0(V,{format:C="24h",leadingZero:H=!0,timeZone:L}={}){let{h:M,m:e,s:r}=k1(V,L),o=C==="12h"||C==="12h_plain",t=o?M%12||12:M,a=n=>String(n).padStart(2,"0");return{hh:H&&!o?a(t):String(t),mm:a(e),ss:a(r),ampm:C==="12h"?M<12?"AM":"PM":""}}function M2(V,{lang:C,preset:H,timeZone:L}){if(H==="iso"){let e=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:L}).formatToParts(V),r=o=>e.find(t=>t.type===o)?.value;return`${r("year")}-${r("month")}-${r("day")}`}let M=s5[H]||s5.weekday_long;return N0(new Intl.DateTimeFormat(C,{...M,timeZone:L}).format(V))}var U0={0:"abcdef",1:"bc",2:"abged",3:"abgcd",4:"fgbc",5:"afgcd",6:"afgedc",7:"abc",8:"abcdefg",9:"abcdfg"},e2=(V,C=11,H=49)=>`${C},${V} ${C+5},${V-5} ${H-5},${V-5} ${H},${V} ${H-5},${V+5} ${C+5},${V+5}`,y1=(V,C,H)=>`${V},${C} ${V+5},${C+5} ${V+5},${H-5} ${V},${H} ${V-5},${H-5} ${V-5},${C+5}`,G0={a:e2(7),g:e2(50),d:e2(93),f:y1(8,10,47),b:y1(52,10,47),e:y1(8,53,90),c:y1(52,53,90)};function z0(V){let C=U0[V]||"";return i`<svg class="seg" viewBox="0 0 60 100" aria-hidden="true">
    ${Object.entries(G0).map(([H,L])=>p`<polygon points=${L} class=${C.includes(H)?"on":"off"}></polygon>`)}
  </svg>`}var x5=()=>i`<svg class="seg colon" viewBox="0 0 20 100" aria-hidden="true">
    <circle cx="10" cy="32" r="5.5" class="on"></circle>
    <circle cx="10" cy="70" r="5.5" class="on"></circle>
  </svg>`,Q0=["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"],q0={left:"flex-start",center:"center",right:"flex-end"},e1=class extends s{constructor(){super(),this._now=new Date}connectedCallback(){super.connectedCallback(),this._timer=setInterval(()=>{this._now=new Date},1e3)}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._timer)}render(){let C=this.props,H=T(this.hass),L=U2(this.hass,C.timezone),M=C.style||"digital";if(M==="analog")return this._analog(L);if(M==="ring")return this._ring(L,H);let e=q0[this.styleConfig.text_align||"left"];if(M==="date")return i`<div class="fit">${M2(this._now,{lang:H,preset:C.date_format,timeZone:L})}</div>`;if(M==="words"){let{h:t,m:a}=k1(this._now,L);return i`<div class="fit words" style="align-items:${e}">
        <div>${v5(t,a,H)}</div>
        ${this._date(H,L)}
      </div>`}let r=C.date_position==="above",o;return M==="flip"?o=this._flip(L):M==="led"?o=this._led(L):o=this._digital(H,L),i`<div class="fit" style="align-items:${e}">
      ${r?this._date(H,L,!0):d} ${o} ${r?d:this._date(H,L)}
    </div>`}_date(C,H,L=!1){return this.props.show_date?i`<div class="date ${L?"above":""}">
      ${M2(this._now,{lang:C,preset:this.props.date_format,timeZone:H})}
    </div>`:d}_digits(C){let H=this.props;return W0(this._now,{format:H.format,leadingZero:H.leading_zero!==!1,timeZone:C})}_digital(C,H){let L=this.props;if(!L.blink&&L.leading_zero!==!1&&(L.format||"24h")!=="12h_plain"){let r=L.format==="12h",o=I0(this._now,{lang:C,hour12:r,seconds:L.show_seconds,timeZone:H}),t="";if(r){let a=o.match(/\s?([AaPp]\.?\s?[Mm]\.?)$/);a&&(t=a[1],o=o.slice(0,-a[0].length))}return i`<div class="time">${o}${t?i`<span class="ampm">${t}</span>`:d}</div>`}let M=this._digits(H),e=i`<span class="sep">:</span>`;return i`<div class="time ${L.blink?"blink":""}">
      ${M.hh}${e}${M.mm}${L.show_seconds?i`${e}${M.ss}`:d}
      ${M.ampm?i`<span class="ampm">${M.ampm}</span>`:d}
    </div>`}_flip(C){let H=this.props,L=this._digits(C),M=(r,o)=>Q(`${o}${r}`,i`<span class="card">${r}</span>`),e=i`<span class="sep">:</span>`;return i`<div class="flip ${H.blink?"blink":""}" style=${H.card_color?`--ssv-flip-card:${H.card_color}`:""}>
      ${M(L.hh,"h")}${e}${M(L.mm,"m")}${H.show_seconds?i`${e}${M(L.ss,"s")}`:d}
      ${L.ampm?i`<span class="ampm">${L.ampm}</span>`:d}
    </div>`}_led(C){let H=this.props,L=this._digits(C),M=e=>[...e].map(r=>z0(r));return i`<div class="led ${H.blink?"blink":""} ${H.glow!==!1?"glow":""}">
      ${M(L.hh)}<span class="sep">${x5()}</span>${M(L.mm)}
      ${H.show_seconds?i`<span class="sep">${x5()}</span>${M(L.ss)}`:d}
      ${L.ampm?i`<span class="ampm">${L.ampm}</span>`:d}
    </div>`}_ring(C,H){let L=this.props,{h:M,m:e,s:r}=k1(this._now,C),o=this._digits(C),t=[{r:46,value:(M%12+e/60)/12,color:L.ring_hours||"#4fc3f7"},{r:39,value:(e+r/60)/60,color:L.ring_minutes||"#81c784"}];L.show_seconds!==!1&&t.push({r:32,value:r/60,color:L.accent||"#ffb74d"});let a=({r:A,value:m,color:l})=>{let u=2*Math.PI*A;return p`<circle cx="50" cy="50" r=${A} fill="none" stroke=${l} stroke-width="5" opacity="0.18"></circle>
        <circle cx="50" cy="50" r=${A} fill="none" stroke=${l} stroke-width="5" stroke-linecap="round"
          stroke-dasharray="${Math.max(.01,m)*u} ${u}" transform="rotate(-90 50 50)"></circle>`},n=L.show_date?M2(this._now,{lang:H,preset:L.date_format||"day_month",timeZone:C}):"";return i`<svg class="face" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
      ${t.map(a)}
      ${p`<text x="50" y=${n?52:55.5} text-anchor="middle" font-size="15" fill="currentColor"
        style="font-variant-numeric:tabular-nums">${o.hh}:${o.mm}</text>`}
      ${n?p`<text x="50" y="62" text-anchor="middle" font-size="5" fill="currentColor" opacity="0.8">${n}</text>`:""}
      ${o.ampm?p`<text x="50" y=${n?69:64} text-anchor="middle" font-size="5" fill="currentColor" opacity="0.8">${o.ampm}</text>`:""}
    </svg>`}_analog(C){let H=this.props,L=H.face||"classic",{h:M,m:e,s:r}=k1(this._now,C),o=M%12*30+e*.5,t=e*6+r*.1,a=r*6,n="currentColor",A=H.accent||"#ff5252",m=L==="minimal",l=[];if(L==="classic")for(let h=0;h<60;h++){let S=h%5===0;!S&&!H.minute_ticks||l.push(p`<line x1="50" y1=${S?4:5} x2="50" y2=${S?11:8}
            stroke=${n} stroke-width=${S?2.2:.8} stroke-linecap="round"
            transform="rotate(${h*6} 50 50)" opacity=${S?1:.6}></line>`)}else if(L==="dots")for(let h=0;h<12;h++){let S=h*30*Math.PI/180;l.push(p`<circle cx=${50+Math.sin(S)*42} cy=${50-Math.cos(S)*42} r=${h%3===0?2.6:1.4} fill=${n}></circle>`)}else if(L==="numbers"||L==="roman"){let h=L==="roman";for(let S=0;S<12;S++){let s2=S*30*Math.PI/180;l.push(p`<text x=${50+Math.sin(s2)*38} y=${50-Math.cos(s2)*38+(h?3:3.6)} text-anchor="middle"
            font-size=${h?8:10} fill=${n} style="text-shadow:none"
            font-family=${h?"Georgia, 'Times New Roman', serif":"inherit"}>${h?Q0[S]:String(S||12)}</text>`)}}let u=L==="classic"&&H.show_numbers?[12,3,6,9].map(h=>{let S=h%12*30*Math.PI/180;return p`<text x=${50+Math.sin(S)*33} y=${50-Math.cos(S)*33+4}
              text-anchor="middle" font-size="11" fill=${n} style="text-shadow:none">${h}</text>`}):"",O=!m&&H.ring!==!1;return i`<svg class="face" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
      ${p`
        <circle cx="50" cy="50" r="48" fill=${H.face_color||"transparent"}
          stroke=${n} stroke-width=${O?1.5:0} opacity="0.9"></circle>
        ${l}
        ${u}
        <line x1="50" y1="50" x2="50" y2=${m?24:26} stroke=${n} stroke-width=${m?3:4}
          stroke-linecap="round" transform="rotate(${o} 50 50)"></line>
        <line x1="50" y1="50" x2="50" y2=${m?10:14} stroke=${n} stroke-width=${m?1.8:2.6}
          stroke-linecap="round" transform="rotate(${t} 50 50)"></line>
        ${H.show_seconds!==!1?p`<line x1="50" y1="58" x2="50" y2="10" stroke=${A} stroke-width="1"
              stroke-linecap="round" transform="rotate(${a} 50 50)"></line>`:""}
        <circle cx="50" cy="50" r=${m?2:2.6} fill=${A}></circle>
      `}
    </svg>`}};v(e1,"properties",{...s.properties,_now:{state:!0}}),v(e1,"styles",[s.baseStyles,Z`
      /* Sem o ajuste à caixa, a mesma disposição das versões anteriores
         (para telas antigas não mudarem); com ele, vale a da base. */
      :host {
        display: flex;
        flex-direction: column;
        justify-content: inherit;
        white-space: nowrap;
      }
      .fit {
        display: flex;
        flex-direction: column;
        min-width: 0;
        line-height: 1;
      }
      .time {
        display: flex;
        align-items: baseline;
        font-variant-numeric: tabular-nums;
        line-height: 1;
      }
      .ampm {
        font-size: 0.35em;
        margin-left: 0.15em;
        opacity: 0.8;
      }
      .date {
        font-size: 0.28em;
        margin-top: 0.25em;
        opacity: 0.85;
      }
      .date.above {
        margin: 0 0 0.25em;
      }
      .blink .sep {
        animation: blink 1s steps(1) infinite;
      }
      @keyframes blink {
        50% {
          opacity: 0.15;
        }
      }
      /* Flip */
      .flip {
        display: flex;
        gap: 0.08em;
        align-items: center;
      }
      .card {
        position: relative;
        display: inline-block;
        padding: 0.06em 0.12em;
        border-radius: 0.1em;
        background: var(--ssv-flip-card, #1d1d1fe6);
        box-shadow: 0 0.04em 0.12em rgba(0, 0, 0, 0.45);
        font-variant-numeric: tabular-nums;
        animation: flip 0.45s ease-out;
        text-shadow: none;
      }
      .card::after {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        top: 50%;
        height: 0.025em;
        min-height: 1px;
        background: rgba(0, 0, 0, 0.55);
      }
      .flip .sep {
        font-size: 0.7em;
        opacity: 0.8;
        padding: 0 0.04em;
      }
      @keyframes flip {
        from {
          transform: perspective(4em) rotateX(-80deg);
          opacity: 0.4;
        }
      }
      /* LED */
      .led {
        display: flex;
        gap: 0.07em;
        align-items: center;
      }
      .seg {
        height: 1em;
        width: 0.6em;
        transform: skewX(-6deg);
        overflow: visible;
      }
      .seg.colon {
        width: 0.2em;
      }
      .seg .on {
        fill: currentColor;
      }
      .seg .off {
        fill: currentColor;
        opacity: 0.08;
      }
      .glow .seg .on {
        filter: drop-shadow(0 0 0.06em currentColor);
      }
      .led .ampm {
        align-self: flex-end;
      }
      .words {
        line-height: 1.1;
      }
      svg.face {
        width: 100%;
        height: 100%;
        overflow: visible;
      }
    `]);c("ssv-el-clock",e1);var Z5="M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z";var u5="M11 2H13V7H21V10H13V14H18V17H13V22H11V17H6V14H11V10H3V7H11V2Z";var c5="M4 22H2V2H4V22M22 7H6V10H22V7M16 14H6V17H16V14Z",S5="M20 2H22V22H20V2M2 10H18V7H2V10M8 17H18V14H8V17Z",h5="M22 22H2V20H22V22M10 2H7V18H10V2M17 8H14V18H17V8Z",f5="M22 11H17V6H14V11H10V3H7V11H1.8V13H7V21H10V13H14V18H17V13H22V11Z";var O5="M22 2V4H2V2H22M7 22H10V6H7V22M14 16H17V6H14V16Z";var g5="M2,2H16V16H2V2M22,8V22H8V18H10V20H20V10H18V8H22Z";var y5="M2,2H16V16H2V2M22,8V22H8V18H18V8H22M4,4V14H14V4H4Z";var k5="M9,10V12H7V10H9M13,10V12H11V10H13M17,10V12H15V10H17M19,3A2,2 0 0,1 21,5V19A2,2 0 0,1 19,21H5C3.89,21 3,20.1 3,19V5A2,2 0 0,1 5,3H6V1H8V3H16V1H18V3H19M19,19V8H5V19H19M9,14V16H7V14H9M13,14V16H11V14H13M17,14V16H15V14H17Z";var w5="M1,10V12A9,9 0 0,1 10,21H12C12,14.92 7.07,10 1,10M1,14V16A5,5 0 0,1 6,21H8A7,7 0 0,0 1,14M1,18V21H4A3,3 0 0,0 1,18M21,3H3C1.89,3 1,3.89 1,5V8H3V5H21V19H14V21H21A2,2 0 0,0 23,19V5C23,3.89 22.1,3 21,3Z";var b5="M6.03 12.03L8.03 15.5L5.5 18.68L2 12.62L6.03 12.03M17 18V15.29C17.88 14.9 18.5 14.03 18.5 13C18.5 12.43 18.3 11.9 17.97 11.5L19.94 10.35C20.95 9.76 21.3 8.47 20.71 7.46L19.33 5.06C18.74 4.05 17.45 3.7 16.44 4.28L8.31 9C7.36 9.53 7.03 10.75 7.58 11.71L9.08 14.31C9.63 15.26 10.86 15.59 11.81 15.04L13.69 13.96C13.94 14.55 14.41 15.03 15 15.29V18C15 19.1 15.9 20 17 20H22V18H17Z";var B5="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z";var T5="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z";var P5="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z";var _5="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z";var F5="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z";var R5="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z";var E5="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z";var D5="M15,9H5V5H15M12,19A3,3 0 0,1 9,16A3,3 0 0,1 12,13A3,3 0 0,1 15,16A3,3 0 0,1 12,19M17,3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V7L17,3Z";var $5="M13,6V11H18V7.75L22.25,12L18,16.25V13H13V18H16.25L12,22.25L7.75,18H11V13H6V16.25L1.75,12L6,7.75V11H11V6H7.75L12,1.75L16.25,6H13Z";var N5="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z";var I5="M12,16A2,2 0 0,1 14,18A2,2 0 0,1 12,20A2,2 0 0,1 10,18A2,2 0 0,1 12,16M12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12A2,2 0 0,1 12,10M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8A2,2 0 0,1 10,6A2,2 0 0,1 12,4Z";var W5="M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17M12,4.5C7,4.5 2.73,7.61 1,12C2.73,16.39 7,19.5 12,19.5C17,19.5 21.27,16.39 23,12C21.27,7.61 17,4.5 12,4.5Z";var U5="M11.83,9L15,12.16C15,12.11 15,12.05 15,12A3,3 0 0,0 12,9C11.94,9 11.89,9 11.83,9M7.53,9.8L9.08,11.35C9.03,11.56 9,11.77 9,12A3,3 0 0,0 12,15C12.22,15 12.44,14.97 12.65,14.92L14.2,16.47C13.53,16.8 12.79,17 12,17A5,5 0 0,1 7,12C7,11.21 7.2,10.47 7.53,9.8M2,4.27L4.28,6.55L4.73,7C3.08,8.3 1.78,10 1,12C2.73,16.39 7,19.5 12,19.5C13.55,19.5 15.03,19.2 16.38,18.66L16.81,19.08L19.73,22L21,20.73L3.27,3M12,7A5,5 0 0,1 17,12C17,12.64 16.87,13.26 16.64,13.82L19.57,16.75C21.07,15.5 22.27,13.86 23,12C21.27,7.61 17,4.5 12,4.5C10.6,4.5 9.26,4.75 8,5.2L10.17,7.35C10.74,7.13 11.35,7 12,7Z";var G5="M12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9M12,4.5C17,4.5 21.27,7.61 23,12C21.27,16.39 17,19.5 12,19.5C7,19.5 2.73,16.39 1,12C2.73,7.61 7,4.5 12,4.5M3.18,12C4.83,15.36 8.24,17.5 12,17.5C15.76,17.5 19.17,15.36 20.82,12C19.17,8.64 15.76,6.5 12,6.5C8.24,6.5 4.83,8.64 3.18,12Z";var z5="M14,2L20,8V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V4A2,2 0 0,1 6,2H14M18,20V9H13V4H6V20H18M17,13V19H7L12,14L14,16M10,10.5A1.5,1.5 0 0,1 8.5,12A1.5,1.5 0 0,1 7,10.5A1.5,1.5 0 0,1 8.5,9A1.5,1.5 0 0,1 10,10.5Z";var Q5="M5,5H10V7H7V10H5V5M14,5H19V10H17V7H14V5M17,14H19V19H14V17H17V14M10,17V19H5V14H7V17H10Z",q5="M14,14H19V16H16V19H14V14M5,14H10V19H8V16H5V14M8,5H10V10H5V8H8V5M19,8V10H14V5H16V8H19Z";var K5="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12C20,14.4 19,16.5 17.3,18C15.9,16.7 14,16 12,16C10,16 8.2,16.7 6.7,18C5,16.5 4,14.4 4,12A8,8 0 0,1 12,4M14,5.89C13.62,5.9 13.26,6.15 13.1,6.54L11.81,9.77L11.71,10C11,10.13 10.41,10.6 10.14,11.26C9.73,12.29 10.23,13.45 11.26,13.86C12.29,14.27 13.45,13.77 13.86,12.74C14.12,12.08 14,11.32 13.57,10.76L13.67,10.5L14.96,7.29L14.97,7.26C15.17,6.75 14.92,6.17 14.41,5.96C14.28,5.91 14.15,5.89 14,5.89M10,6A1,1 0 0,0 9,7A1,1 0 0,0 10,8A1,1 0 0,0 11,7A1,1 0 0,0 10,6M7,9A1,1 0 0,0 6,10A1,1 0 0,0 7,11A1,1 0 0,0 8,10A1,1 0 0,0 7,9M17,9A1,1 0 0,0 16,10A1,1 0 0,0 17,11A1,1 0 0,0 18,10A1,1 0 0,0 17,9Z";var j5="M10,4V8H14V4H10M16,4V8H20V4H16M16,10V14H20V10H16M16,16V20H20V16H16M14,20V16H10V20H14M8,20V16H4V20H8M8,14V10H4V14H8M8,8V4H4V8H8M10,14H14V10H10V14M4,2H20A2,2 0 0,1 22,4V20A2,2 0 0,1 20,22H4C2.92,22 2,21.1 2,20V4A2,2 0 0,1 4,2Z";var X5="M11,18H13V16H11V18M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,6A4,4 0 0,0 8,10H10A2,2 0 0,1 12,8A2,2 0 0,1 14,10C14,12 11,11.75 11,15H13C13,12.75 16,12.5 16,10A4,4 0 0,0 12,6Z";var Y5="M8.5,13.5L11,16.5L14.5,12L19,18H5M21,19V5C21,3.89 20.1,3 19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19Z";var J5="M22,16V4A2,2 0 0,0 20,2H8A2,2 0 0,0 6,4V16A2,2 0 0,0 8,18H20A2,2 0 0,0 22,16M11,12L13.03,14.71L16,11L20,16H8M2,6V20A2,2 0 0,0 4,22H18V20H4V6";var C3="M12,2A7,7 0 0,1 19,9C19,11.38 17.81,13.47 16,14.74V17A1,1 0 0,1 15,18H9A1,1 0 0,1 8,17V14.74C6.19,13.47 5,11.38 5,9A7,7 0 0,1 12,2M9,21V20H15V21A1,1 0 0,1 14,22H10A1,1 0 0,1 9,21M12,4A5,5 0 0,0 7,9C7,11.05 8.23,12.81 10,13.58V16H14V13.58C15.77,12.81 17,11.05 17,9A5,5 0 0,0 12,4Z";var H3="M12,17A2,2 0 0,0 14,15C14,13.89 13.1,13 12,13A2,2 0 0,0 10,15A2,2 0 0,0 12,17M18,8A2,2 0 0,1 20,10V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V10C4,8.89 4.9,8 6,8H7V6A5,5 0 0,1 12,1A5,5 0 0,1 17,6V8H18M12,3A3,3 0 0,0 9,6V8H15V6A3,3 0 0,0 12,3Z";var V3="M18 1C15.24 1 13 3.24 13 6V8H4C2.9 8 2 8.89 2 10V20C2 21.11 2.9 22 4 22H16C17.11 22 18 21.11 18 20V10C18 8.9 17.11 8 16 8H15V6C15 4.34 16.34 3 18 3C19.66 3 21 4.34 21 6V8H23V6C23 3.24 20.76 1 18 1M10 13C11.1 13 12 13.89 12 15C12 16.11 11.11 17 10 17C8.9 17 8 16.11 8 15C8 13.9 8.9 13 10 13Z";var L3="M3,7V13A9,9 0 0,0 12,22A9,9 0 0,0 21,13V7H17V13A5,5 0 0,1 12,18A5,5 0 0,1 7,13V7M17,5H21V2H17M3,5H7V2H3";var M3="M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z";var e3="M15.5,14H14.71L14.43,13.73C15.41,12.59 16,11.11 16,9.5A6.5,6.5 0 0,0 9.5,3A6.5,6.5 0 0,0 3,9.5A6.5,6.5 0 0,0 9.5,16C11.11,16 12.59,15.41 13.73,14.43L14,14.71V15.5L19,20.5L20.5,19L15.5,14M9.5,14C7,14 5,12 5,9.5C5,7 7,5 9.5,5C12,5 14,7 14,9.5C14,12 12,14 9.5,14M7,9H12V10H7V9Z";var r3="M15.5,14L20.5,19L19,20.5L14,15.5V14.71L13.73,14.43C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.43,13.73L14.71,14H15.5M9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14M12,10H10V12H9V10H7V9H9V7H10V9H12V10Z";var t3="M21 16H3V4H21M21 2H3C1.89 2 1 2.89 1 4V16C1 17.11 1.9 18 3 18H10V20H8V22H16V20H14V18H21C22.11 18 23 17.11 23 16V4C23 2.89 22.1 2 21 2M15 5.5L14.38 6.87L13 7.5L14.38 8.13L15 9.5L15.63 8.13L17 7.5L15.63 6.87L15 5.5M10.5 7.5L9.41 9.91L7 11L9.41 12.09L10.5 14.5L11.6 12.09L14 11L11.6 9.91L10.5 7.5";var i3="M21,3V15.5A3.5,3.5 0 0,1 17.5,19A3.5,3.5 0 0,1 14,15.5A3.5,3.5 0 0,1 17.5,12C18.04,12 18.55,12.12 19,12.34V6.47L9,8.6V17.5A3.5,3.5 0 0,1 5.5,21A3.5,3.5 0 0,1 2,17.5A3.5,3.5 0 0,1 5.5,14C6.04,14 6.55,14.12 7,14.34V6L21,3Z";var o3="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z";var a3="M8,5.14V19.14L19,12.14L8,5.14Z";var A3="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z";var d3="M18.4,10.6C16.55,9 14.15,8 11.5,8C6.85,8 2.92,11.03 1.54,15.22L3.9,16C4.95,12.81 7.95,10.5 11.5,10.5C13.45,10.5 15.23,11.22 16.62,12.38L13,16H22V7L18.4,10.6Z";var n3="M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z";var m3="M11,13.5V21.5H3V13.5H11M9,15.5H5V19.5H9V15.5M12,2L17.5,11H6.5L12,2M12,5.86L10.08,9H13.92L12,5.86M17.5,13C20,13 22,15 22,17.5C22,20 20,22 17.5,22C15,22 13,20 13,17.5C13,15 15,13 17.5,13M17.5,15A2.5,2.5 0 0,0 15,17.5A2.5,2.5 0 0,0 17.5,20A2.5,2.5 0 0,0 20,17.5A2.5,2.5 0 0,0 17.5,15Z";var p3="M12,16A3,3 0 0,1 9,13C9,11.88 9.61,10.9 10.5,10.39L20.21,4.77L14.68,14.35C14.18,15.33 13.17,16 12,16M12,3C13.81,3 15.5,3.5 16.97,4.32L14.87,5.53C14,5.19 13,5 12,5A8,8 0 0,0 4,13C4,15.21 4.89,17.21 6.34,18.65H6.35C6.74,19.04 6.74,19.67 6.35,20.06C5.96,20.45 5.32,20.45 4.93,20.07V20.07C3.12,18.26 2,15.76 2,13A10,10 0 0,1 12,3M22,13C22,15.76 20.88,18.26 19.07,20.07V20.07C18.68,20.45 18.05,20.45 17.66,20.06C17.27,19.67 17.27,19.04 17.66,18.65V18.65C19.11,17.2 20,15.21 20,13C20,12 19.81,11 19.46,10.1L20.67,8C21.5,9.5 22,11.18 22,13Z";var l3="M11 6C13.76 6 16 8.24 16 11S13.76 16 11 16 6 13.76 6 11 8.24 6 11 6M11 1L13.39 4.42C12.65 4.15 11.84 4 11 4S9.35 4.15 8.61 4.42L11 1M2.34 6L6.5 5.65C5.9 6.16 5.36 6.78 4.94 7.5C4.5 8.24 4.25 9 4.11 9.79L2.34 6M2.36 16L4.12 12.23C4.26 13 4.53 13.78 4.95 14.5C5.37 15.24 5.91 15.86 6.5 16.37L2.36 16M19.65 6L17.88 9.79C17.74 9 17.47 8.23 17.05 7.5C16.63 6.78 16.1 6.15 15.5 5.64L19.65 6M23 13H21C21 15.05 20.22 17.1 18.66 18.66C17.09 20.23 15.05 21 13 21V23C15.56 23 18.12 22 20.07 20.07S23 15.56 23 13M19 13H17C17 14 16.61 15.05 15.83 15.83C15.05 16.61 14 17 13 17V19C14.54 19 16.08 18.41 17.25 17.24C18.41 16.08 19 14.54 19 13";var v3="M19,18H5V6H19M21,4H3C1.89,4 1,4.89 1,6V18A2,2 0 0,0 3,20H21A2,2 0 0,0 23,18V6C23,4.89 22.1,4 21,4M7,8H13V13H7V8M14,8H17V10H14V8M17,11V16H14V11H17M7,14H13V16H7V14Z";var s3="M14,17H7V15H14M17,13H7V11H17M17,9H7V7H17M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3Z";var x3="M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z";var Z3="M12,4C8.9,4 6.18,6.03 5.3,9H18.7C17.82,6.04 15.09,4 12,4M12,2A9,9 0 0,1 21,11H13V19A3,3 0 0,1 10,22A3,3 0 0,1 7,19V18H9V19A1,1 0 0,0 10,20A1,1 0 0,0 11,19V11H3A9,9 0 0,1 12,2Z";var u3="M12.5,8C9.85,8 7.45,9 5.6,10.6L2,7V16H11L7.38,12.38C8.77,11.22 10.54,10.5 12.5,10.5C16.04,10.5 19.05,12.81 20.1,16L22.47,15.22C21.08,11.03 17.15,8 12.5,8Z";var c3="M9,16V10H5L12,3L19,10H15V16H9M5,20V18H19V20H5Z";var S3="M17,10.5V7A1,1 0 0,0 16,6H4A1,1 0 0,0 3,7V17A1,1 0 0,0 4,18H16A1,1 0 0,0 17,17V13.5L21,17.5V6.5L17,10.5Z";var h3="M2,5V19H8V5H2M9,5V10H15V5H9M16,5V14H22V5H16M9,11V19H15V11H9M16,15V19H22V15H16Z";var f3="M12,3.25C12,3.25 6,10 6,14C6,17.32 8.69,20 12,20A6,6 0 0,0 18,14C18,10 12,3.25 12,3.25M14.47,9.97L15.53,11.03L9.53,17.03L8.47,15.97M9.75,10A1.25,1.25 0 0,1 11,11.25A1.25,1.25 0 0,1 9.75,12.5A1.25,1.25 0 0,1 8.5,11.25A1.25,1.25 0 0,1 9.75,10M14.25,14.5A1.25,1.25 0 0,1 15.5,15.75A1.25,1.25 0 0,1 14.25,17A1.25,1.25 0 0,1 13,15.75A1.25,1.25 0 0,1 14.25,14.5Z";var O3="M6,19A5,5 0 0,1 1,14A5,5 0 0,1 6,9C7,6.65 9.3,5 12,5C15.43,5 18.24,7.66 18.5,11.03L19,11A4,4 0 0,1 23,15A4,4 0 0,1 19,19H6M19,13H17V12A5,5 0 0,0 12,7C9.5,7 7.45,8.82 7.06,11.19C6.73,11.07 6.37,11 6,11A3,3 0 0,0 3,14A3,3 0 0,0 6,17H19A2,2 0 0,0 21,15A2,2 0 0,0 19,13Z";var g3="M3,15H13A1,1 0 0,1 14,16A1,1 0 0,1 13,17H3A1,1 0 0,1 2,16A1,1 0 0,1 3,15M16,15H21A1,1 0 0,1 22,16A1,1 0 0,1 21,17H16A1,1 0 0,1 15,16A1,1 0 0,1 16,15M1,12A5,5 0 0,1 6,7C7,4.65 9.3,3 12,3C15.43,3 18.24,5.66 18.5,9.03L19,9C21.19,9 22.97,10.76 23,13H21A2,2 0 0,0 19,11H17V10A5,5 0 0,0 12,5C9.5,5 7.45,6.82 7.06,9.19C6.73,9.07 6.37,9 6,9A3,3 0 0,0 3,12C3,12.35 3.06,12.69 3.17,13H1.1L1,12M3,19H5A1,1 0 0,1 6,20A1,1 0 0,1 5,21H3A1,1 0 0,1 2,20A1,1 0 0,1 3,19M8,19H21A1,1 0 0,1 22,20A1,1 0 0,1 21,21H8A1,1 0 0,1 7,20A1,1 0 0,1 8,19Z",y3="M6,14A1,1 0 0,1 7,15A1,1 0 0,1 6,16A5,5 0 0,1 1,11A5,5 0 0,1 6,6C7,3.65 9.3,2 12,2C15.43,2 18.24,4.66 18.5,8.03L19,8A4,4 0 0,1 23,12A4,4 0 0,1 19,16H18A1,1 0 0,1 17,15A1,1 0 0,1 18,14H19A2,2 0 0,0 21,12A2,2 0 0,0 19,10H17V9A5,5 0 0,0 12,4C9.5,4 7.45,5.82 7.06,8.19C6.73,8.07 6.37,8 6,8A3,3 0 0,0 3,11A3,3 0 0,0 6,14M10,18A2,2 0 0,1 12,20A2,2 0 0,1 10,22A2,2 0 0,1 8,20A2,2 0 0,1 10,18M14.5,16A1.5,1.5 0 0,1 16,17.5A1.5,1.5 0 0,1 14.5,19A1.5,1.5 0 0,1 13,17.5A1.5,1.5 0 0,1 14.5,16M10.5,12A1.5,1.5 0 0,1 12,13.5A1.5,1.5 0 0,1 10.5,15A1.5,1.5 0 0,1 9,13.5A1.5,1.5 0 0,1 10.5,12Z";var k3="M6,16A5,5 0 0,1 1,11A5,5 0 0,1 6,6C7,3.65 9.3,2 12,2C15.43,2 18.24,4.66 18.5,8.03L19,8A4,4 0 0,1 23,12A4,4 0 0,1 19,16H18A1,1 0 0,1 17,15A1,1 0 0,1 18,14H19A2,2 0 0,0 21,12A2,2 0 0,0 19,10H17V9A5,5 0 0,0 12,4C9.5,4 7.45,5.82 7.06,8.19C6.73,8.07 6.37,8 6,8A3,3 0 0,0 3,11A3,3 0 0,0 6,14H7A1,1 0 0,1 8,15A1,1 0 0,1 7,16H6M12,11H15L13,15H15L11.25,22L12,17H9.5L12,11Z",w3="M4.5,13.59C5,13.87 5.14,14.5 4.87,14.96C4.59,15.44 4,15.6 3.5,15.33V15.33C2,14.47 1,12.85 1,11A5,5 0 0,1 6,6C7,3.65 9.3,2 12,2C15.43,2 18.24,4.66 18.5,8.03L19,8A4,4 0 0,1 23,12A4,4 0 0,1 19,16A1,1 0 0,1 18,15A1,1 0 0,1 19,14A2,2 0 0,0 21,12A2,2 0 0,0 19,10H17V9A5,5 0 0,0 12,4C9.5,4 7.45,5.82 7.06,8.19C6.73,8.07 6.37,8 6,8A3,3 0 0,0 3,11C3,12.11 3.6,13.08 4.5,13.6V13.59M9.5,11H12.5L10.5,15H12.5L8.75,22L9.5,17H7L9.5,11M17.5,18.67C17.5,19.96 16.5,21 15.25,21C14,21 13,19.96 13,18.67C13,17.12 15.25,14.5 15.25,14.5C15.25,14.5 17.5,17.12 17.5,18.67Z";var b3="M17.75,4.09L15.22,6.03L16.13,9.09L13.5,7.28L10.87,9.09L11.78,6.03L9.25,4.09L12.44,4L13.5,1L14.56,4L17.75,4.09M21.25,11L19.61,12.25L20.2,14.23L18.5,13.06L16.8,14.23L17.39,12.25L15.75,11L17.81,10.95L18.5,9L19.19,10.95L21.25,11M18.97,15.95C19.8,15.87 20.69,17.05 20.16,17.8C19.84,18.25 19.5,18.67 19.08,19.07C15.17,23 8.84,23 4.94,19.07C1.03,15.17 1.03,8.83 4.94,4.93C5.34,4.53 5.76,4.17 6.21,3.85C6.96,3.32 8.14,4.21 8.06,5.04C7.79,7.9 8.75,10.87 10.95,13.06C13.14,15.26 16.1,16.22 18.97,15.95M17.33,17.97C14.5,17.81 11.7,16.64 9.53,14.5C7.36,12.31 6.2,9.5 6.04,6.68C3.23,9.82 3.34,14.64 6.35,17.66C9.37,20.67 14.19,20.78 17.33,17.97Z",B3="M22,10.28C21.74,10.3 21.5,10.31 21.26,10.31C19.32,10.31 17.39,9.57 15.91,8.09C14.25,6.44 13.5,4.19 13.72,2C13.77,1.53 13.22,1 12.71,1C12.57,1 12.44,1.04 12.32,1.12C12,1.36 11.66,1.64 11.36,1.94C9.05,4.24 8.55,7.66 9.84,10.46C8.31,11.11 7.13,12.43 6.69,14.06L6,14A4,4 0 0,0 2,18A4,4 0 0,0 6,22H19A3,3 0 0,0 22,19A3,3 0 0,0 19,16C18.42,16 17.88,16.16 17.42,16.45L17.5,15.5C17.5,15.28 17.5,15.05 17.46,14.83C19.14,14.67 20.77,13.94 22.06,12.64C22.38,12.34 22.64,12 22.88,11.68C23.27,11.13 22.65,10.28 22.04,10.28M19,18A1,1 0 0,1 20,19A1,1 0 0,1 19,20H6A2,2 0 0,1 4,18A2,2 0 0,1 6,16H8.5V15.5C8.5,13.94 9.53,12.64 10.94,12.18C11.1,12.13 11.26,12.09 11.43,12.06C11.61,12.03 11.8,12 12,12C12.23,12 12.45,12.03 12.66,12.07C12.73,12.08 12.8,12.1 12.87,12.13C13,12.16 13.15,12.2 13.28,12.25C13.36,12.28 13.44,12.32 13.5,12.36C13.63,12.41 13.74,12.47 13.84,12.54C13.92,12.59 14,12.64 14.07,12.7C14.17,12.77 14.25,12.84 14.34,12.92C14.41,13 14.5,13.05 14.55,13.12C14.63,13.2 14.69,13.29 14.76,13.37C14.82,13.45 14.89,13.53 14.94,13.62C15,13.71 15.04,13.8 15.09,13.9C15.14,14 15.2,14.08 15.24,14.18C15.41,14.59 15.5,15.03 15.5,15.5V18M16.83,12.86C15.9,11.16 14.08,10 12,10H11.87C11.41,9.19 11.14,8.26 11.14,7.29C11.14,6.31 11.39,5.37 11.86,4.55C12.21,6.41 13.12,8.14 14.5,9.5C15.86,10.88 17.58,11.79 19.45,12.14C18.66,12.6 17.76,12.84 16.83,12.86Z",T3="M12.74,5.47C15.1,6.5 16.35,9.03 15.92,11.46C17.19,12.56 18,14.19 18,16V16.17C18.31,16.06 18.65,16 19,16A3,3 0 0,1 22,19A3,3 0 0,1 19,22H6A4,4 0 0,1 2,18A4,4 0 0,1 6,14H6.27C5,12.45 4.6,10.24 5.5,8.26C6.72,5.5 9.97,4.24 12.74,5.47M11.93,7.3C10.16,6.5 8.09,7.31 7.31,9.07C6.85,10.09 6.93,11.22 7.41,12.13C8.5,10.83 10.16,10 12,10C12.7,10 13.38,10.12 14,10.34C13.94,9.06 13.18,7.86 11.93,7.3M13.55,3.64C13,3.4 12.45,3.23 11.88,3.12L14.37,1.82L15.27,4.71C14.76,4.29 14.19,3.93 13.55,3.64M6.09,4.44C5.6,4.79 5.17,5.19 4.8,5.63L4.91,2.82L7.87,3.5C7.25,3.71 6.65,4.03 6.09,4.44M18,9.71C17.91,9.12 17.78,8.55 17.59,8L19.97,9.5L17.92,11.73C18.03,11.08 18.05,10.4 18,9.71M3.04,11.3C3.11,11.9 3.24,12.47 3.43,13L1.06,11.5L3.1,9.28C3,9.93 2.97,10.61 3.04,11.3M19,18H16V16A4,4 0 0,0 12,12A4,4 0 0,0 8,16H6A2,2 0 0,0 4,18A2,2 0 0,0 6,20H19A1,1 0 0,0 20,19A1,1 0 0,0 19,18Z";var P3="M9,12C9.53,12.14 9.85,12.69 9.71,13.22L8.41,18.05C8.27,18.59 7.72,18.9 7.19,18.76C6.65,18.62 6.34,18.07 6.5,17.54L7.78,12.71C7.92,12.17 8.47,11.86 9,12M13,12C13.53,12.14 13.85,12.69 13.71,13.22L11.64,20.95C11.5,21.5 10.95,21.8 10.41,21.66C9.88,21.5 9.56,20.97 9.7,20.43L11.78,12.71C11.92,12.17 12.47,11.86 13,12M17,12C17.53,12.14 17.85,12.69 17.71,13.22L16.41,18.05C16.27,18.59 15.72,18.9 15.19,18.76C14.65,18.62 14.34,18.07 14.5,17.54L15.78,12.71C15.92,12.17 16.47,11.86 17,12M17,10V9A5,5 0 0,0 12,4C9.5,4 7.45,5.82 7.06,8.19C6.73,8.07 6.37,8 6,8A3,3 0 0,0 3,11C3,12.11 3.6,13.08 4.5,13.6V13.59C5,13.87 5.14,14.5 4.87,14.96C4.59,15.43 4,15.6 3.5,15.32V15.33C2,14.47 1,12.85 1,11A5,5 0 0,1 6,6C7,3.65 9.3,2 12,2C15.43,2 18.24,4.66 18.5,8.03L19,8A4,4 0 0,1 23,12C23,13.5 22.2,14.77 21,15.46V15.46C20.5,15.73 19.91,15.57 19.63,15.09C19.36,14.61 19.5,14 20,13.72V13.73C20.6,13.39 21,12.74 21,12A2,2 0 0,0 19,10H17Z",_3="M6,14.03A1,1 0 0,1 7,15.03C7,15.58 6.55,16.03 6,16.03C3.24,16.03 1,13.79 1,11.03C1,8.27 3.24,6.03 6,6.03C7,3.68 9.3,2.03 12,2.03C15.43,2.03 18.24,4.69 18.5,8.06L19,8.03A4,4 0 0,1 23,12.03C23,14.23 21.21,16.03 19,16.03H18C17.45,16.03 17,15.58 17,15.03C17,14.47 17.45,14.03 18,14.03H19A2,2 0 0,0 21,12.03A2,2 0 0,0 19,10.03H17V9.03C17,6.27 14.76,4.03 12,4.03C9.5,4.03 7.45,5.84 7.06,8.21C6.73,8.09 6.37,8.03 6,8.03A3,3 0 0,0 3,11.03A3,3 0 0,0 6,14.03M12,14.15C12.18,14.39 12.37,14.66 12.56,14.94C13,15.56 14,17.03 14,18C14,19.11 13.1,20 12,20A2,2 0 0,1 10,18C10,17.03 11,15.56 11.44,14.94C11.63,14.66 11.82,14.4 12,14.15M12,11.03L11.5,11.59C11.5,11.59 10.65,12.55 9.79,13.81C8.93,15.06 8,16.56 8,18A4,4 0 0,0 12,22A4,4 0 0,0 16,18C16,16.56 15.07,15.06 14.21,13.81C13.35,12.55 12.5,11.59 12.5,11.59",F3="M6,14A1,1 0 0,1 7,15A1,1 0 0,1 6,16A5,5 0 0,1 1,11A5,5 0 0,1 6,6C7,3.65 9.3,2 12,2C15.43,2 18.24,4.66 18.5,8.03L19,8A4,4 0 0,1 23,12A4,4 0 0,1 19,16H18A1,1 0 0,1 17,15A1,1 0 0,1 18,14H19A2,2 0 0,0 21,12A2,2 0 0,0 19,10H17V9A5,5 0 0,0 12,4C9.5,4 7.45,5.82 7.06,8.19C6.73,8.07 6.37,8 6,8A3,3 0 0,0 3,11A3,3 0 0,0 6,14M7.88,18.07L10.07,17.5L8.46,15.88C8.07,15.5 8.07,14.86 8.46,14.46C8.85,14.07 9.5,14.07 9.88,14.46L11.5,16.07L12.07,13.88C12.21,13.34 12.76,13.03 13.29,13.17C13.83,13.31 14.14,13.86 14,14.4L13.41,16.59L15.6,16C16.14,15.86 16.69,16.17 16.83,16.71C16.97,17.24 16.66,17.79 16.12,17.93L13.93,18.5L15.54,20.12C15.93,20.5 15.93,21.15 15.54,21.54C15.15,21.93 14.5,21.93 14.12,21.54L12.5,19.93L11.93,22.12C11.79,22.66 11.24,22.97 10.71,22.83C10.17,22.69 9.86,22.14 10,21.6L10.59,19.41L8.4,20C7.86,20.14 7.31,19.83 7.17,19.29C7.03,18.76 7.34,18.21 7.88,18.07Z";var R3="M18.5,18.67C18.5,19.96 17.5,21 16.25,21C15,21 14,19.96 14,18.67C14,17.12 16.25,14.5 16.25,14.5C16.25,14.5 18.5,17.12 18.5,18.67M4,17.36C3.86,16.82 4.18,16.25 4.73,16.11L7,15.5L5.33,13.86C4.93,13.46 4.93,12.81 5.33,12.4C5.73,12 6.4,12 6.79,12.4L8.45,14.05L9.04,11.8C9.18,11.24 9.75,10.92 10.29,11.07C10.85,11.21 11.17,11.78 11,12.33L10.42,14.58L12.67,14C13.22,13.83 13.79,14.15 13.93,14.71C14.08,15.25 13.76,15.82 13.2,15.96L10.95,16.55L12.6,18.21C13,18.6 13,19.27 12.6,19.67C12.2,20.07 11.54,20.07 11.15,19.67L9.5,18L8.89,20.27C8.75,20.83 8.18,21.14 7.64,21C7.08,20.86 6.77,20.29 6.91,19.74L7.5,17.5L5.26,18.09C4.71,18.23 4.14,17.92 4,17.36M1,11A5,5 0 0,1 6,6C7,3.65 9.3,2 12,2C15.43,2 18.24,4.66 18.5,8.03L19,8A4,4 0 0,1 23,12A4,4 0 0,1 19,16A1,1 0 0,1 18,15A1,1 0 0,1 19,14A2,2 0 0,0 21,12A2,2 0 0,0 19,10H17V9A5,5 0 0,0 12,4C9.5,4 7.45,5.82 7.06,8.19C6.73,8.07 6.37,8 6,8A3,3 0 0,0 3,11C3,11.85 3.35,12.61 3.91,13.16C4.27,13.55 4.26,14.16 3.88,14.54C3.5,14.93 2.85,14.93 2.47,14.54C1.56,13.63 1,12.38 1,11Z",E3="M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M20.65,7L18.88,10.79C18.74,10 18.47,9.23 18.05,8.5C17.63,7.78 17.1,7.15 16.5,6.64L20.65,7M20.64,17L16.5,17.36C17.09,16.85 17.62,16.22 18.04,15.5C18.46,14.77 18.73,14 18.87,13.21L20.64,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56L12,22Z",D3="M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7M12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56M19,13V7H21V13H19M19,17V15H21V17";var r2="M4,10A1,1 0 0,1 3,9A1,1 0 0,1 4,8H12A2,2 0 0,0 14,6A2,2 0 0,0 12,4C11.45,4 10.95,4.22 10.59,4.59C10.2,5 9.56,5 9.17,4.59C8.78,4.2 8.78,3.56 9.17,3.17C9.9,2.45 10.9,2 12,2A4,4 0 0,1 16,6A4,4 0 0,1 12,10H4M19,12A1,1 0 0,0 20,11A1,1 0 0,0 19,10C18.72,10 18.47,10.11 18.29,10.29C17.9,10.68 17.27,10.68 16.88,10.29C16.5,9.9 16.5,9.27 16.88,8.88C17.42,8.34 18.17,8 19,8A3,3 0 0,1 22,11A3,3 0 0,1 19,14H5A1,1 0 0,1 4,13A1,1 0 0,1 5,12H19M18,18H4A1,1 0 0,1 3,17A1,1 0 0,1 4,16H18A3,3 0 0,1 21,19A3,3 0 0,1 18,22C17.17,22 16.42,21.66 15.88,21.12C15.5,20.73 15.5,20.1 15.88,19.71C16.27,19.32 16.9,19.32 17.29,19.71C17.47,19.89 17.72,20 18,20A1,1 0 0,0 19,19A1,1 0 0,0 18,18Z",$3="M6,6L6.69,6.06C7.32,3.72 9.46,2 12,2A5.5,5.5 0 0,1 17.5,7.5L17.42,8.45C17.88,8.16 18.42,8 19,8A3,3 0 0,1 22,11A3,3 0 0,1 19,14H6A4,4 0 0,1 2,10A4,4 0 0,1 6,6M6,8A2,2 0 0,0 4,10A2,2 0 0,0 6,12H19A1,1 0 0,0 20,11A1,1 0 0,0 19,10H15.5V7.5A3.5,3.5 0 0,0 12,4A3.5,3.5 0 0,0 8.5,7.5V8H6M18,18H4A1,1 0 0,1 3,17A1,1 0 0,1 4,16H18A3,3 0 0,1 21,19A3,3 0 0,1 18,22C17.17,22 16.42,21.66 15.88,21.12C15.5,20.73 15.5,20.1 15.88,19.71C16.27,19.32 16.9,19.32 17.29,19.71C17.47,19.89 17.72,20 18,20A1,1 0 0,0 19,19A1,1 0 0,0 18,18Z",N3="M16.36,14C16.44,13.34 16.5,12.68 16.5,12C16.5,11.32 16.44,10.66 16.36,10H19.74C19.9,10.64 20,11.31 20,12C20,12.69 19.9,13.36 19.74,14M14.59,19.56C15.19,18.45 15.65,17.25 15.97,16H18.92C17.96,17.65 16.43,18.93 14.59,19.56M14.34,14H9.66C9.56,13.34 9.5,12.68 9.5,12C9.5,11.32 9.56,10.65 9.66,10H14.34C14.43,10.65 14.5,11.32 14.5,12C14.5,12.68 14.43,13.34 14.34,14M12,19.96C11.17,18.76 10.5,17.43 10.09,16H13.91C13.5,17.43 12.83,18.76 12,19.96M8,8H5.08C6.03,6.34 7.57,5.06 9.4,4.44C8.8,5.55 8.35,6.75 8,8M5.08,16H8C8.35,17.25 8.8,18.45 9.4,19.56C7.57,18.93 6.03,17.65 5.08,16M4.26,14C4.1,13.36 4,12.69 4,12C4,11.31 4.1,10.64 4.26,10H7.64C7.56,10.66 7.5,11.32 7.5,12C7.5,12.68 7.56,13.34 7.64,14M12,4.03C12.83,5.23 13.5,6.57 13.91,8H10.09C10.5,6.57 11.17,5.23 12,4.03M18.92,8H15.97C15.65,6.75 15.19,5.55 14.59,4.44C16.43,5.07 17.96,6.34 18.92,8M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z";var K0={add:A3,alert:Z5,alignLeft:c5,alignCenter:u5,alignRight:S5,alignTop:O5,alignMiddle:f5,alignBottom:h5,forward:g5,backward:y5,calendar:k5,cast:w5,camera:b5,check:B5,chevronDown:T5,chevronRight:P5,clock:_5,close:F5,cog:R5,copy:E5,save:D5,move:$5,delete:N5,more:I5,eye:W5,eyeOff:U5,file:z5,fullscreen:Q5,fullscreenExit:q5,grid:j5,help:X5,image:Y5,photos:J5,entity:C3,lock:H3,unlock:V3,magnet:L3,zoomOut:e3,zoomIn:r3,logo:t3,music:i3,edit:o3,play:a3,redo:d3,refresh:n3,shape:m3,tablet:v3,text:s3,thermometer:x3,undo:u3,upload:c3,video:S3,layouts:h3,web:N3,humidity:f3,wind:r2,pressure:K5,uv:l3,visibility:G5,precipitation:Z3,search:M3,sensor:p3},q={"clear-night":b3,cloudy:O3,exceptional:D3,fog:g3,hail:y3,lightning:k3,"lightning-rainy":w3,partlycloudy:T3,"partlycloudy-night":B3,pouring:P3,rainy:_3,snowy:F3,"snowy-rainy":R3,sunny:E3,windy:r2,"windy-variant":$3},I3={sunny:"#ffca28","clear-night":"#b0bec5",partlycloudy:"#ffd54f",cloudy:"#cfd8dc",rainy:"#64b5f6",pouring:"#42a5f5",lightning:"#fff176","lightning-rainy":"#fff176",snowy:"#e3f2fd","snowy-rainy":"#90caf9",fog:"#b0bec5",hail:"#b3e5fc",windy:"#b2dfdb","windy-variant":"#b2dfdb",exceptional:"#ff8a65"};function g(V,C=24,H="currentColor"){let L=K0[V]||q[V]||V;return i`<svg
    class="icon"
    viewBox="0 0 24 24"
    width=${C}
    height=${C}
    style="fill:${H};flex:none"
    aria-hidden="true"
  >
    ${p`<path d=${L}></path>`}
  </svg>`}var j0=new Set(["off","closed","locked","not_home","idle","standby","disarmed","unavailable","unknown","none",""]);function X0(V){if(!V)return!1;let C=String(V.state),H=V.entity_id?.split(".")[0];return["unavailable","unknown"].includes(C)?!1:H==="climate"||H==="water_heater"?C!=="off":H==="media_player"?["playing","on","buffering"].includes(C):H==="lock"?C!=="locked":H==="person"||H==="device_tracker"?C==="home":H==="alarm_control_panel"?C!=="disarmed":H==="sensor"||H==="number"||H==="input_number"?!1:!j0.has(C)}function i2(V,C){if(V)return C?V.attributes?.[C]:V.state}function o2(V,C){let H=i2(V,C);if(H==null||H===""||typeof H=="boolean")return;let L=Number(H);return Number.isFinite(L)?L:void 0}var t2=V=>V!=null&&V!=="";function W3(V,C){let H=o2(C,V.attribute);if(H!==void 0){if(t2(V.high_above)&&H>Number(V.high_above))return V.high_color||"#ff5252";if(t2(V.low_below)&&H<Number(V.low_below))return V.low_color||"#42a5f5"}return V.active_color&&X0(C)?V.active_color:V.icon_color||void 0}function a2(V,C=0,H=100){let L=Number(C),M=Number(H);return V===void 0||!Number.isFinite(L)||!Number.isFinite(M)||M===L?0:Math.max(0,Math.min(1,(V-L)/(M-L)))}function A2(V,C,H){let L=t2(H)?Math.max(0,Math.min(6,Number(H))):void 0;return new Intl.NumberFormat(C,{minimumFractionDigits:L??0,maximumFractionDigits:L??(Math.abs(V)>=100?0:1)}).format(V)}var Y0={temperature:"thermometer",humidity:"humidity",pressure:"pressure",precipitation:"precipitation"};function U3(V,C,H,L){let M=L?`--ssv-icon-color:${L}`:"";if(H&&customElements.get("ha-icon"))return i`<ha-icon class="ent-icon" style=${M} .icon=${H}></ha-icon>`;if(C&&customElements.get("ha-state-icon"))return i`<ha-state-icon class="ent-icon" style=${M} .hass=${V} .stateObj=${C} .icon=${H||void 0}></ha-state-icon>`;let e=Y0[C?.attributes?.device_class]||"entity";return g(e,"1em",L||"currentColor")}var J0=new Set(["row","column","icon","gauge","bar"]),C7={left:"flex-start",center:"center",right:"flex-end"},z3={cx:50,cy:50,r:40,start:150,sweep:240};function G3(V,C){let{cx:H,cy:L,r:M}=z3,e=o=>{let t=o*Math.PI/180;return`${(H+M*Math.cos(t)).toFixed(2)} ${(L+M*Math.sin(t)).toFixed(2)}`},r=C-V>180?1:0;return`M${e(V)}A${M} ${M} 0 ${r} 1 ${e(C)}`}var w1=class extends s{watchedEntities(){return this.props.entity?[this.props.entity]:[]}fitAxis(){return this.props.layout==="bar"?"height":"both"}get _layout(){return J0.has(this.props.layout)?this.props.layout:"row"}_value(C){let H=this.props,L=T(this.hass),M=o2(C,H.attribute),e=H.unit??(H.attribute?H.suffix||"":C.attributes?.unit_of_measurement||""),r=H.decimals!==void 0&&H.decimals!==""||H.unit!==void 0;if(M!==void 0&&r){let t=A2(M,L,H.decimals);return{text:`${t}${e?` ${e}`:""}`,number:t,unit:e,n:M}}if(H.attribute){let t=i2(C,H.attribute);return{text:t===void 0?"\u2014":`${t}${H.suffix||""}`,number:t===void 0?"\u2014":String(t),unit:H.suffix||"",n:M}}let o=M!==void 0?A2(M,L):X1(this.hass,C);return{text:X1(this.hass,C),number:o,unit:M!==void 0?e:"",n:M}}render(){let C=this.props,H=this.hass?.states?.[C.entity];if(!H)return i`<div class="empty">${C.entity?x("Entidade n\xE3o encontrada"):x("Escolha uma entidade")}</div>`;let L=this._layout,M=W3(C,H),e=this._value(H),r=C.name||W(this.hass,H),o=C.color_value&&M?`color:${M}`:"",t=()=>U3(this.hass,H,C.icon,M);if(L==="gauge")return this._gauge(H,e,r,M,o,t);if(L==="bar")return this._bar(e,r,M,o,t);let a=L==="icon"||C.show_icon!==!1,n=C.show_name!==!1,A=L==="icon"?C.show_state===!0:C.show_state!==!1,m=C7[this.styleConfig.text_align||"left"];return L==="row"?i`<div class="fit row">
        ${a?t():d}
        <div class="text" style="align-items:${m}">
          ${n?i`<div class="name">${r}</div>`:d}
          ${A?i`<div class="state" style=${o}>${e.text}</div>`:d}
        </div>
      </div>`:i`<div class="fit ${L}" style="align-items:${m}">
      ${a?t():d}
      ${A?i`<div class="state" style=${o}>${e.text}</div>`:d}
      ${n&&L==="column"?i`<div class="name">${r}</div>`:d}
      ${n&&L==="icon"&&C.show_name===!0?i`<div class="name">${r}</div>`:d}
    </div>`}_gauge(C,H,L,M,e,r){let o=this.props,t=o.min??0,a=o.max??100,n=a2(H.n,t,a),{start:A,sweep:m}=z3,l=M||o.bar_color||"#4fc3f7";return i`<div class="fit gauge">
      <div class="dial">
        <svg viewBox="0 0 100 82" aria-hidden="true">
          ${p`<path d=${G3(A,A+m)} fill="none" stroke="currentColor" stroke-opacity="0.18"
            stroke-width="9" stroke-linecap="round"></path>`}
          ${H.n!==void 0&&n>0?p`<path d=${G3(A,A+Math.max(.5,m*n))} fill="none" stroke=${l}
                stroke-width="9" stroke-linecap="round"></path>`:d}
        </svg>
        <div class="center">
          ${o.show_icon!==!1?r():d}
          <div class="value" style=${e}>${H.number}${H.unit?i`<span class="unit">${H.unit}</span>`:d}</div>
        </div>
      </div>
      ${o.show_name!==!1?i`<div class="name">${L}</div>`:d}
    </div>`}_bar(C,H,L,M,e){let r=this.props,o=a2(C.n,r.min??0,r.max??100),t=L||r.bar_color||"#4fc3f7";return i`<div class="fit bar">
      ${r.show_icon!==!1?e():d}
      <div class="bar-body">
        <div class="bar-top">
          <span class="name">${r.show_name!==!1?H:""}</span>
          <span class="value" style=${M}>${C.number}${C.unit?i`<span class="unit">${C.unit}</span>`:d}</span>
        </div>
        <div class="track"><div style="width:${o*100}%;--ssv-bar:${t}"></div></div>
      </div>
    </div>`}};v(w1,"styles",[s.baseStyles,Z`
      /* Sem o ajuste à caixa, a disposição das versões anteriores. */
      :host {
        display: flex;
        align-items: center;
        min-width: 0;
      }
      .fit {
        display: flex;
        align-items: center;
        gap: 0.3em;
        min-width: 0;
      }
      .fit.column,
      .fit.icon {
        flex-direction: column;
        gap: 0.08em;
      }
      .text {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .name {
        font-size: 0.42em;
        opacity: 0.8;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .state {
        white-space: nowrap;
        line-height: 1.05;
      }
      .column .state {
        font-size: 0.6em;
      }
      .column .name,
      .icon .name {
        font-size: 0.3em;
      }
      .icon .state {
        font-size: 0.35em;
      }
      .ent-icon,
      ha-state-icon,
      ha-icon {
        --mdc-icon-size: 1em;
        width: 1em;
        height: 1em;
        flex: none;
        display: inline-flex;
        color: var(--ssv-icon-color, currentColor);
      }
      /* O tamanho do ícone muda pela fonte do próprio ícone: assim o "1em"
         vale o mesmo dentro dos componentes do HA. */
      .column .ent-icon {
        font-size: 0.9em;
      }
      /* Medidor */
      .fit.gauge {
        flex-direction: column;
        gap: 0;
      }
      .dial {
        position: relative;
        width: 4em;
        height: 3.3em;
      }
      .dial svg {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        overflow: visible;
      }
      .dial .center {
        position: absolute;
        inset: 0.55em 0 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.04em;
        line-height: 1;
      }
      .dial .ent-icon {
        font-size: 0.55em;
      }
      .dial .value {
        font-size: 0.75em;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      .dial .unit,
      .bar .unit {
        font-size: 0.5em;
        opacity: 0.75;
        margin-left: 0.1em;
      }
      .gauge .name {
        font-size: 0.32em;
        max-width: 12em;
        margin-top: -0.2em;
        text-align: center;
      }
      /* Barra */
      .fit.bar {
        gap: 0.25em;
      }
      .bar-body {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.12em;
      }
      .bar-top {
        display: flex;
        align-items: baseline;
        gap: 0.4em;
        line-height: 1.1;
      }
      .bar-top .name {
        flex: 1 1 auto;
      }
      .bar-top .value {
        font-size: 0.55em;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      .track {
        height: 0.2em;
        border-radius: 0.1em;
        background: rgba(255, 255, 255, 0.18);
        overflow: hidden;
      }
      .track > div {
        height: 100%;
        border-radius: inherit;
        background: var(--ssv-bar, #4fc3f7);
        transition: width 0.6s ease;
      }
    `]);c("ssv-el-entity",w1);var r1=class extends s{constructor(){super(),this._nonce=0}connectedCallback(){super.connectedCallback(),this._arm()}disconnectedCallback(){super.disconnectedCallback(),clearInterval(this._timer)}updated(C){C.has("config")&&this._arm()}_arm(){clearInterval(this._timer);let C=Number(this.props.refresh_minutes)||0;C>0&&(this._timer=setInterval(()=>this._nonce++,C*6e4))}render(){let C=this.props.url;return!C||!/^(https?:\/\/|\/)/.test(C)?i`<div class="empty">${x("Informe o endere\xE7o da p\xE1gina")}</div>`:Q(this._nonce,i`<iframe
      src=${C}
      loading="lazy"
      referrerpolicy="no-referrer"
      sandbox="allow-scripts allow-same-origin allow-forms"
      style="pointer-events:${this.props.interactive?"auto":"none"}"
    ></iframe>`)}};v(r1,"properties",{...s.properties,_nonce:{state:!0}}),v(r1,"styles",[s.baseStyles,Z`
      :host {
        overflow: hidden;
        border-radius: inherit;
      }
      iframe {
        width: 100%;
        height: 100%;
        border: 0;
        display: block;
        border-radius: inherit;
        background: transparent;
      }
    `]);c("ssv-el-iframe",r1);var t1=class extends s{willUpdate(C){let H=this.props.src;(C.has("config")||C.has("hass"))&&H!==this._resolved&&this.hass&&(this._resolved=H,z(this.hass,H).then(L=>{this._resolved===H&&(this._url=L)}).catch(()=>this._url=""))}render(){return!this.props.src||!this._url?i`<div class="empty">${this.props.src?"":x("Escolha uma imagem")}</div>`:i`<img src=${this._url} alt="" style="object-fit:${this.props.fit||"cover"}" />`}};v(t1,"properties",{...s.properties,_url:{state:!0}}),v(t1,"styles",[s.baseStyles,Z`
      :host {
        overflow: hidden;
        border-radius: inherit;
      }
      img {
        width: 100%;
        height: 100%;
        display: block;
        border-radius: inherit;
      }
    `]);c("ssv-el-image",t1);var b1=class extends s{watchedEntities(){return this.props.entity?[this.props.entity]:[]}render(){let C=this.props,H=this.hass?.states?.[C.entity];if(!H)return i`<div class="empty">${C.entity?x("Entidade n\xE3o encontrada"):x("Escolha um reprodutor de m\xEDdia")}</div>`;let L=["playing","paused","buffering"].includes(H.state);if(!L&&C.hide_when_idle!==!1)return this.editor?i`<div class="empty">${x("Nada tocando agora")}</div>`:i``;let M=H.attributes,e=M.entity_picture;return i`${C.show_artwork!==!1?e?i`<img class="art" src=${e} alt="" />`:i`<div class="art">${g("music","50%")}</div>`:""}
      <div class="text">
        <div class="title">${M.media_title||(L?"":x("Parado"))}</div>
        ${M.media_artist||M.media_album_name?i`<div class="artist">${M.media_artist||M.media_album_name}</div>`:""}
        ${C.show_source?i`<div class="source">${W(this.hass,H)}</div>`:""}
      </div>`}};v(b1,"styles",[s.baseStyles,Z`
      :host {
        display: flex;
        align-items: center;
        gap: 0.6em;
        overflow: hidden;
      }
      .art {
        height: 100%;
        aspect-ratio: 1;
        border-radius: 0.3em;
        object-fit: cover;
        flex: none;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
        background: rgba(255, 255, 255, 0.08);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .text {
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.15em;
      }
      .title,
      .artist {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .artist {
        font-size: 0.7em;
        opacity: 0.8;
      }
      .source {
        font-size: 0.5em;
        opacity: 0.6;
      }
    `]);c("ssv-el-media",b1);var B1=class extends s{render(){return i`<ssv-slideshow .hass=${this.hass} .spec=${this.props} ?editor=${this.editor}></ssv-slideshow>`}};v(B1,"styles",[s.baseStyles,Z`
      :host {
        overflow: hidden;
        border-radius: inherit;
      }
    `]);c("ssv-el-photos",B1);var T1=class extends s{render(){let C=this.props,H=C.gradient_to?`linear-gradient(${Number(C.gradient_angle)||135}deg, ${C.fill||"#ffffff22"}, ${C.gradient_to})`:C.fill||"transparent";return i`<div
      class="fill"
      style="background:${H};${C.kind==="circle"?"border-radius:50%":""}"
    ></div>`}};v(T1,"styles",[s.baseStyles,Z`
      .fill {
        width: 100%;
        height: 100%;
        border-radius: inherit;
      }
    `]);c("ssv-el-shape",T1);var i1=class extends s{updated(C){(C.has("config")||C.has("hass"))&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe()}_subscribe(){let C=this.props.text||"",H=this.hass?.connection;if(!E1(C)||!H){this._unsubscribe();return}this._template===C&&this._unsub||(this._unsubscribe(),this._template=C,clearTimeout(this._debounce),this._debounce=setTimeout(()=>{this._unsub=H.subscribeMessage(L=>{L.error?this._error=L.error:(this._error=void 0,this._result=L.result)},{type:"render_template",template:C,report_errors:this.editor}).catch(L=>{this._error=L?.message||String(L),this._unsub=void 0})},this.editor?400:0))}_unsubscribe(){if(clearTimeout(this._debounce),this._unsub){let C=this._unsub;this._unsub=void 0,C.then(H=>H&&H()).catch(()=>{})}this._template=void 0}render(){let C=this.props.text??"";if(!C&&this.editor)return i`<div class="empty">${x("Texto")}</div>`;let H=C;if(E1(C)){if(this._error&&this.editor)return i`<div class="error">${x("Erro no template")}: ${this._error}</div>`;H=this._result===void 0?"":String(this._result)}if(this.props.scroll){let L=Math.max(4,Number(this.props.scroll_seconds)||20);return i`<div class="marquee" style="--ssv-marquee:${L}s">${H}</div>`}return i`<div class="fit text">${H}</div>`}};v(i1,"properties",{...s.properties,_result:{state:!0},_error:{state:!0}}),v(i1,"styles",[s.baseStyles,Z`
      :host {
        display: block;
        overflow: hidden;
      }
      .text {
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        width: 100%;
      }
      :host([fit]) .text {
        white-space: pre;
        overflow-wrap: normal;
      }
      .marquee {
        white-space: nowrap;
        display: inline-block;
        padding-left: 100%;
        animation: marquee var(--ssv-marquee, 20s) linear infinite;
      }
      @keyframes marquee {
        to {
          transform: translateX(-100%);
        }
      }
      .error {
        font-size: 14px;
        color: #ffab91;
      }
    `]);c("ssv-el-text",i1);var H7="#ffc93c",V7="#ffb300",L7="#f6e7a8",N="#f3f6fa",d2="#c5d0dc",n2="#8a96a6",M7="#4fa3f7",e7="#e3f2fd",r7="#ffd43b";function y(V,C,H,L,M="drift"){return p`<g class=${M}><g transform="translate(${V-21*H} ${C-12.5*H}) scale(${H})" fill=${L}>
    <circle cx="12" cy="16" r="8"></circle>
    <circle cx="21" cy="11" r="10"></circle>
    <circle cx="30" cy="16" r="8"></circle>
    <rect x="12" y="14" width="18" height="10"></rect>
  </g></g>`}function Q3(V,C,H){let L=[];for(let M=0;M<8;M++){let e=M*Math.PI/4,r=V+Math.cos(e)*(H+3.5),o=C+Math.sin(e)*(H+3.5),t=V+Math.cos(e)*(H+8),a=C+Math.sin(e)*(H+8);L.push(p`<line x1=${r} y1=${o} x2=${t} y2=${a}></line>`)}return p`<g class="spin" style="transform-origin:${V}px ${C}px" stroke=${V7} stroke-width="2.6" stroke-linecap="round">${L}</g>
    <circle cx=${V} cy=${C} r=${H} fill=${H7}></circle>`}function q3(V=32,C=32,H=1){return p`<g class="rock" style="transform-origin:${V}px ${C}px">
    <path transform="translate(${V-32*H} ${C-32*H}) scale(${H})" fill=${L7}
      d="M29.69 16.01A16 16 0 1 0 45.27 36.77 13 13 0 0 1 29.69 16.01Z"></path>
  </g>`}function P1(V,C,H,L){let M=H*.28,e=`M${V} ${C-H}L${V+M} ${C-M}L${V+H} ${C}L${V+M} ${C+M}L${V} ${C+H}L${V-M} ${C+M}L${V-H} ${C}L${V-M} ${C-M}Z`;return p`<path class="twinkle" style="transform-origin:${V}px ${C}px;animation-delay:${L}s" fill="#fff8d6" d=${e}></path>`}var _1=(V,C=42,H=.35)=>V.map((L,M)=>p`<line class="drop" style="animation-delay:${M*H}s" x1=${L} y1=${C} x2=${L-2} y2=${C+7}
      stroke=${M7} stroke-width="2.6" stroke-linecap="round"></line>`),K3=(V,C=44)=>V.map((H,L)=>p`<g class="flake" style="animation-delay:${L*.8}s;transform-origin:${H}px ${C}px">
      <circle cx=${H} cy=${C} r="3" fill=${e7}></circle>
    </g>`),t7=(V,C=44)=>V.map((H,L)=>p`<circle class="hail" style="animation-delay:${L*.3}s" cx=${H} cy=${C} r="2.4"
      fill="#ffffff" stroke="#9cc9f5" stroke-width="1"></circle>`),j3=(V=31,C=32)=>p`<path class="bolt" fill=${r7} stroke="#f2b705" stroke-width="0.8" stroke-linejoin="round"
    d="M${V+5} ${C}L${V-5} ${C+15}H${V+1}L${V-3} ${C+28}L${V+11} ${C+10}H${V+4}L${V+9} ${C}Z"></path>`,i7=()=>[44,50,56].map((V,C)=>p`<line class="fogline" style="animation-delay:${C*.7}s" x1=${12+C%2*6} y1=${V} x2=${50-C%2*4} y2=${V}
      stroke="#d5dde6" stroke-width="3" stroke-linecap="round"></line>`),X3=(V=22,C=3)=>[`M8 ${V}H38a6 6 0 1 0-6-6`,`M8 ${V+10}H48a6 6 0 1 1-6 6`,`M14 ${V+20}H34a5 5 0 1 1-5 5`].slice(0,C).map((H,L)=>p`<path class="gust" style="animation-delay:${L*.6}s" d=${H} fill="none"
        stroke="#d6e8f3" stroke-width="3.4" stroke-linecap="round"></path>`),Y3={sunny:()=>Q3(32,32,12),"clear-night":()=>p`${q3()}${P1(51,15,5,0)}${P1(12,48,3.5,1.1)}${P1(54,44,3,.5)}`,partlycloudy:()=>p`${Q3(24,24,9)}${y(36,40,1.05,N)}`,"partlycloudy-night":()=>p`${q3(26,26,.7)}${P1(51,13,4,.4)}${y(36,40,1.05,N)}`,cloudy:()=>p`${y(40,25,.9,d2,"drift slow")}${y(28,37,1.2,N)}`,fog:()=>p`${y(32,24,1.1,d2)}${i7()}`,rainy:()=>p`${_1([22,32,42])}${y(32,26,1.2,N)}`,pouring:()=>p`${_1([18,26,34,42,50],42,.2)}${y(32,26,1.25,n2)}`,lightning:()=>p`${y(32,24,1.2,n2)}${j3()}`,"lightning-rainy":()=>p`${_1([20,44])}${y(32,24,1.2,n2)}${j3()}`,snowy:()=>p`${K3([22,32,42])}${y(32,26,1.2,N)}`,"snowy-rainy":()=>p`${_1([22,42])}${K3([32])}${y(32,26,1.2,N)}`,hail:()=>p`${t7([22,32,42])}${y(32,26,1.2,d2)}`,windy:()=>X3(),"windy-variant":()=>p`${y(30,22,1,N)}${X3(38,2)}`,exceptional:()=>p`<path d="M32 8L58 54H6Z" fill="#ff8a65" stroke="#ff7043" stroke-width="3" stroke-linejoin="round"></path>
      <rect x="29.5" y="24" width="5" height="16" rx="2.5" fill="#fff"></rect><circle cx="32" cy="46" r="3" fill="#fff"></circle>`};function o7(V,C){return C&&V==="sunny"?"clear-night":C&&V==="partlycloudy"?"partlycloudy-night":Y3[V]?V:"cloudy"}function J3(V,C,H,L=!0){let M=Y3[o7(V,C)];return i`<svg class="wa ${L?"":"still"}" viewBox="0 0 64 64" width=${H} height=${H} aria-hidden="true">
    ${M()}
  </svg>`}var C0=Z`
  svg.wa {
    flex: none;
    overflow: visible;
    filter: drop-shadow(0 0.03em 0.06em rgba(0, 0, 0, 0.25));
  }
  .wa .spin {
    animation: wa-spin 24s linear infinite;
  }
  .wa .drift {
    animation: wa-drift 7s ease-in-out infinite alternate;
  }
  .wa .drift.slow {
    animation-duration: 11s;
    animation-direction: alternate-reverse;
  }
  .wa .rock {
    animation: wa-rock 8s ease-in-out infinite alternate;
  }
  .wa .twinkle {
    animation: wa-twinkle 2.6s ease-in-out infinite;
  }
  .wa .drop {
    animation: wa-drop 1.1s linear infinite;
  }
  .wa .flake {
    animation: wa-flake 3.2s linear infinite;
  }
  .wa .hail {
    animation: wa-hail 0.9s ease-in infinite;
  }
  .wa .bolt {
    animation: wa-flash 2.8s ease-in-out infinite;
  }
  .wa .fogline {
    animation: wa-fog 5s ease-in-out infinite alternate;
  }
  .wa .gust {
    animation: wa-gust 3s ease-in-out infinite alternate;
  }
  .wa.still *,
  .wa.still {
    animation: none !important;
  }
  @media (prefers-reduced-motion: reduce) {
    .wa * {
      animation: none !important;
    }
  }
  @keyframes wa-spin {
    to {
      transform: rotate(360deg);
    }
  }
  @keyframes wa-drift {
    from {
      transform: translateX(-1.5px);
    }
    to {
      transform: translateX(1.5px);
    }
  }
  @keyframes wa-rock {
    from {
      transform: rotate(-6deg);
    }
    to {
      transform: rotate(6deg);
    }
  }
  @keyframes wa-twinkle {
    50% {
      transform: scale(0.4);
      opacity: 0.4;
    }
  }
  @keyframes wa-drop {
    from {
      transform: translate(0, -4px);
      opacity: 0;
    }
    30% {
      opacity: 1;
    }
    to {
      transform: translate(-3px, 12px);
      opacity: 0;
    }
  }
  @keyframes wa-flake {
    from {
      transform: translate(0, -4px) rotate(0);
      opacity: 0;
    }
    25% {
      opacity: 1;
    }
    to {
      transform: translate(2px, 14px) rotate(180deg);
      opacity: 0;
    }
  }
  @keyframes wa-hail {
    from {
      transform: translateY(-4px);
      opacity: 0;
    }
    30% {
      opacity: 1;
    }
    to {
      transform: translateY(12px);
      opacity: 0;
    }
  }
  @keyframes wa-flash {
    0%,
    40%,
    100% {
      opacity: 1;
    }
    45%,
    55% {
      opacity: 0.55;
    }
    50% {
      opacity: 1;
    }
  }
  @keyframes wa-fog {
    from {
      transform: translateX(-3px);
    }
    to {
      transform: translateX(3px);
    }
  }
  @keyframes wa-gust {
    from {
      transform: translateX(-2.5px);
      opacity: 0.7;
    }
    to {
      transform: translateX(2.5px);
      opacity: 1;
    }
  }
`;var a7=1,A7=2,d7=4,n7={left:"flex-start",center:"center",right:"flex-end"},m7=["N","NE","E","SE","S","SO","O","NO"],p7=["N","NE","E","SE","S","SW","W","NW"];function l7(V,C){return V==="partlycloudy"&&C?q["partlycloudy-night"]:V==="sunny"&&C?q["clear-night"]:q[V]||q.cloudy}function v7(V={}){return V.icon_style?V.icon_style:V.colored_icons===!1?"mono":"colored"}function H0(V={}){return Array.isArray(V.details)?V.details:V.show_details?["humidity","wind"]:[]}function s7(V,C){return typeof V!="number"?typeof V=="string"?V:"":(String(C).startsWith("pt")?m7:p7)[Math.round((V%360+360)%360/45)%8]}var o1=class extends s{watchedEntities(){return this.props.entity?[this.props.entity]:[]}updated(C){(C.has("config")||C.has("hass"))&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe()}_forecastType(C){let H=C?.attributes?.supported_features||0,L=this.props.show_forecast&&this.props.forecast_type||"daily",M={daily:a7,hourly:A7,twice_daily:d7};return H&M[L]?L:["daily","twice_daily","hourly"].find(e=>H&M[e])}_subscribe(){let C=this.props.entity,H=this.hass?.states?.[C],M=this.props.show_forecast||this.props.show_range||H0(this.props).includes("precipitation")?this._forecastType(H):void 0,e=M?`${C}|${M}`:void 0;e!==this._key&&(this._unsubscribe(),this._key=e,!(!e||!this.hass?.connection)&&(this._unsub=this.hass.connection.subscribeMessage(r=>this._forecast=r.forecast||[],{type:"weather/subscribe_forecast",forecast_type:M,entity_id:C}).catch(()=>this._unsub=void 0)))}_unsubscribe(){this._unsub&&this._unsub.then(C=>C&&C()).catch(()=>{}),this._unsub=void 0,this._key=void 0,this._forecast=void 0}_icon(C,H,L){let M=v7(this.props);if(M==="animated"||M==="illustrated")return J3(C,L,H,M==="animated");let e=M==="colored"&&I3[C]||"currentColor";return g(l7(C,L),H,e)}_details(C,H){let L={feels_like:()=>C.apparent_temperature!==void 0?[g("thermometer","1.1em"),`${x("Sensa\xE7\xE3o")} ${Math.round(C.apparent_temperature)}\xB0`]:void 0,humidity:()=>C.humidity!==void 0?[g("humidity","1.1em"),`${Math.round(C.humidity)}%`]:void 0,wind:()=>C.wind_speed!==void 0?[g("wind","1.1em"),`${Math.round(C.wind_speed)} ${C.wind_speed_unit||""} ${s7(C.wind_bearing,H)}`.trim()]:void 0,pressure:()=>C.pressure!==void 0?[g("pressure","1.1em"),`${Math.round(C.pressure)} ${C.pressure_unit||""}`.trim()]:void 0,uv:()=>C.uv_index!==void 0?[g("uv","1.1em"),`UV ${Math.round(C.uv_index)}`]:void 0,visibility:()=>C.visibility!==void 0?[g("visibility","1.1em"),`${C.visibility} ${C.visibility_unit||""}`.trim()]:void 0,precipitation:()=>{let e=this._forecast?.[0]?.precipitation_probability;return e!=null?[g("precipitation","1.1em"),`${Math.round(e)}%`]:void 0}},M=H0(this.props).map(e=>L[e]?.()).filter(Boolean);return M.length?i`<div class="details">${M.map(([e,r])=>i`<span>${e}${r}</span>`)}</div>`:d}render(){let C=this.props,H=this.hass?.states?.[C.entity];if(!H)return i`<div class="empty">${C.entity?x("Entidade n\xE3o encontrada"):x("Escolha uma entidade de clima")}</div>`;let L=H.attributes,M=this.hass.states["sun.sun"]?.state==="below_horizon",e=L.temperature_unit||"\xB0",r=L.temperature!==void 0?Math.round(L.temperature):"\u2014",o=n7[this.styleConfig.text_align||"left"],t=C.layout==="column"?"column":"row",a=T(this.hass),n=Math.max(1,Math.min(10,Number(C.days)||4)),A=C.show_forecast?(this._forecast||[]).slice(0,n):[],m=this._key?.endsWith("|hourly"),l=m?void 0:this._forecast?.[0];return i`<div class="fit wrap ${t}" style="--ssv-align:${t==="column"?"center":o}">
      <div class="main">
        ${C.show_icon!==!1?this._icon(H.state,t==="column"?"1.25em":"1.1em",M):d}
        <span class="temp">${r}<span class="unit">${e}</span></span>
      </div>
      ${C.show_condition!==!1?i`<div class="cond">${G2(H.state)}</div>`:d}
      ${C.show_range&&l?.temperature!==void 0?i`<div class="range">
            ↑ ${Math.round(l.temperature)}°${l.templow!==void 0&&l.templow!==null?i` &nbsp;↓ ${Math.round(l.templow)}°`:d}
          </div>`:d}
      ${this._details(L,a)}
      ${A.length?i`<div class="forecast">
            ${A.map(u=>{let O=new Date(u.datetime),h=m?new Intl.DateTimeFormat(a,{hour:"2-digit",minute:"2-digit"}).format(O):new Intl.DateTimeFormat(a,{weekday:"short"}).format(O).replace(".",""),S=u.precipitation_probability;return i`<div class="day">
                <span>${h}</span>
                ${this._icon(u.condition,"1.75em",u.is_daytime===!1)}
                <span
                  >${Math.round(u.temperature)}°${u.templow!==void 0&&u.templow!==null?i` <span class="low">${Math.round(u.templow)}°</span>`:d}</span
                >
                ${C.forecast_precip&&S!==void 0&&S!==null?i`<span class="pop">${Math.round(S)}%</span>`:d}
              </div>`})}
          </div>`:d}
    </div>`}};v(o1,"properties",{...s.properties,_forecast:{state:!0}}),v(o1,"styles",[s.baseStyles,C0,Z`
      /* Sem o ajuste à caixa, a disposição das versões anteriores. */
      :host {
        display: flex;
        flex-direction: column;
        gap: 0.12em;
        align-items: inherit;
      }
      .wrap {
        display: flex;
        flex-direction: column;
        align-items: var(--ssv-align, flex-start);
        gap: 0.04em;
        width: 100%;
        min-width: 0;
      }
      .main {
        display: flex;
        align-items: center;
        gap: 0.15em;
        line-height: 1;
      }
      .column .main {
        flex-direction: column;
        gap: 0.05em;
      }
      .temp {
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .unit {
        font-size: 0.5em;
        vertical-align: top;
        opacity: 0.8;
      }
      .cond {
        font-size: 0.3em;
        opacity: 0.9;
        white-space: nowrap;
      }
      .range {
        font-size: 0.26em;
        opacity: 0.85;
        white-space: nowrap;
      }
      .details {
        font-size: 0.24em;
        opacity: 0.85;
        display: flex;
        flex-wrap: wrap;
        justify-content: var(--ssv-align, flex-start);
        gap: 0.2em 0.8em;
        align-items: center;
        margin-top: 0.15em;
      }
      .details span {
        display: inline-flex;
        align-items: center;
        gap: 0.2em;
        white-space: nowrap;
      }
      .forecast {
        display: flex;
        gap: 0.5em;
        margin-top: 0.25em;
        font-size: 0.24em;
      }
      .day {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.15em;
        min-width: 2.6em;
        white-space: nowrap;
      }
      .low,
      .pop {
        opacity: 0.65;
      }
      .pop {
        font-size: 0.8em;
        color: #8ecbff;
        opacity: 0.9;
      }
      svg.icon {
        filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.3));
      }
    `]);c("ssv-el-weather",o1);var x7=[{value:"system-ui",label:"Sistema"},{value:"Roboto",label:"Roboto"},{value:"Inter",label:"Inter",google:"100..900"},{value:"Montserrat",label:"Montserrat",google:"100..900"},{value:"Poppins",label:"Poppins",google:"100;200;300;400;500;600;700;800;900"},{value:"Lato",label:"Lato",google:"100;300;400;700;900"},{value:"Oswald",label:"Oswald",google:"200..700"},{value:"Bebas Neue",label:"Bebas Neue",google:!0},{value:"Playfair Display",label:"Playfair Display",google:"400..900"},{value:"Merriweather",label:"Merriweather",google:"300;400;700;900"},{value:"Orbitron",label:"Orbitron",google:"400..900"},{value:"Space Grotesk",label:"Space Grotesk",google:"300..700"},{value:"JetBrains Mono",label:"JetBrains Mono",google:"100..800"},{value:"Georgia",label:"Georgia"},{value:"Courier New",label:"Courier New"}],V0=new Set;function L0(V){if(!V||V==="system-ui")return"system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";let C=["Playfair Display","Merriweather","Georgia"].includes(V),L=["JetBrains Mono","Courier New"].includes(V)?"monospace":C?"serif":"sans-serif";return`'${V}', ${L}`}function M0(V){let C=x7.find(M=>M.value===V);if(!C?.google||V0.has(V))return;V0.add(V);let H=document.createElement("link");H.rel="stylesheet";let L=typeof C.google=="string"?`:wght@${C.google}`:"";H.href=`https://fonts.googleapis.com/css2?family=${encodeURIComponent(V)}${L}&display=swap`,document.head.appendChild(H)}var Z7="0 2px 4px rgba(0,0,0,.35), 0 4px 18px rgba(0,0,0,.35)";function e0(V={}){return V.font_family&&M0(V.font_family),{color:V.color||"#ffffff","font-family":L0(V.font_family),"font-size":`${Number(V.font_size)||32}px`,"font-weight":String(V.font_weight||400),"font-style":V.italic?"italic":"normal","text-align":V.text_align||"left","letter-spacing":V.letter_spacing?`${V.letter_spacing}px`:"normal","line-height":V.line_height?String(V.line_height):"1.15","text-transform":V.uppercase?"uppercase":"none","text-shadow":V.shadow?Z7:"none"}}var u7={left:"flex-start",center:"center",right:"flex-end"},c7={top:"flex-start",center:"center",bottom:"flex-end"};function r0(V={}){let C={"justify-content":u7[V.text_align||"left"],"align-items":c7[V.v_align||"center"]};if(V.background&&(C.background=V.background),V.radius&&(C["border-radius"]=`${V.radius}px`),V.padding&&(C.padding=`${V.padding}px`),V.border_width&&(C.border=`${V.border_width}px solid ${V.border_color||"#ffffff55"}`),V.backdrop_blur){let H=`blur(${V.backdrop_blur}px)`;C["backdrop-filter"]=H,C["-webkit-backdrop-filter"]=H}return V.box_shadow&&(C["box-shadow"]="0 10px 40px rgba(0,0,0,.35)"),C}var S7={clock:"ssv-el-clock",text:"ssv-el-text",weather:"ssv-el-weather",camera:"ssv-el-camera",photos:"ssv-el-photos",image:"ssv-el-image",entity:"ssv-el-entity",media:"ssv-el-media",shape:"ssv-el-shape",iframe:"ssv-el-iframe",calendar:"ssv-el-calendar"},h7=new Set(["camera","photos","image","iframe","media","shape","calendar"]);function f7(V,C,H,L="contain"){let M=V?.width||1280,e=V?.height||800;if(!C||!H)return{sx:1,sy:1,ox:0,oy:0};let r,o;if(L==="stretch")r=C/M,o=H/e;else{let t=L==="cover"?Math.max(C/M,H/e):Math.min(C/M,H/e);r=t,o=t}return{sx:r,sy:o,ox:(C-M*r)/2,oy:(H-e*o)/2}}var a1=class extends f{constructor(){super(),this.mode="runtime",this.scale=1,this._size={width:0,height:0}}connectedCallback(){super.connectedCallback(),this._observer=new ResizeObserver(C=>{let H=C[0].contentRect;(H.width!==this._size.width||H.height!==this._size.height)&&(this._size={width:H.width,height:H.height})}),this._observer.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._observer?.disconnect(),this._observer=void 0}get metrics(){return this.mode==="editor"?{sx:this.scale,sy:this.scale,ox:0,oy:0}:f7(this.layout,this._size.width,this._size.height,this.fit||this.layout?.fit)}_element(C,H){let L=this.mode==="editor";if(C.hidden&&!L)return d;let M=S7[C.type];if(!M)return d;let e={left:`${C.x}px`,top:`${C.y}px`,width:`${C.w}px`,height:`${C.h}px`,"z-index":String(H+1),opacity:String(C.opacity??1),...e0(C.style),...r0(C.style)};C.rotation&&(e.transform=`rotate(${C.rotation}deg)`);let r=["el"];(h7.has(C.type)||C.style?.radius)&&r.push("clip"),C.hidden&&r.push("ghost");let o=C.animation||{};this.animate&&o.type&&o.type!=="none"&&(r.push("anim",`anim-${o.type}`),o.type!=="float"&&(e["animation-duration"]=`${Number(o.duration)||900}ms`,e["animation-delay"]=`${Number(o.delay)||0}ms`));let t=C5(M);return i`<div
      class=${r.join(" ")}
      style=${J1(e)}
      data-id=${C.id}
      data-action=${C.tap_action?.action||"default"}
    >
      ${H5`<${t} .hass=${this.hass} .config=${C} ?editor=${L}></${t}>`}
    </div>`}render(){let C=this.layout;if(!C)return i``;let{sx:H,sy:L,ox:M,oy:e}=this.metrics,r=this.shift||{x:0,y:0},o={width:`${C.width}px`,height:`${C.height}px`,transform:`translate(${M+r.x}px, ${e+r.y}px) scale(${H}, ${L})`};return i`<ssv-background
        .hass=${this.hass}
        .background=${C.background}
        ?editor=${this.mode==="editor"}
      ></ssv-background>
      <div class="box" style=${J1(o)}>
        ${j2(C.elements||[],t=>t.id,(t,a)=>this._element(t,a))}
      </div>`}updated(C){C.has("mode")&&this.setAttribute("mode",this.mode)}};v(a1,"properties",{hass:{attribute:!1},layout:{attribute:!1},mode:{type:String},scale:{type:Number},fit:{type:String},shift:{attribute:!1},animate:{type:Boolean},_size:{state:!0}}),v(a1,"styles",Z`
    :host {
      position: relative;
      display: block;
      overflow: hidden;
      width: 100%;
      height: 100%;
      background: #000;
      contain: strict;
      user-select: none;
      -webkit-user-select: none;
    }
    .box {
      position: absolute;
      left: 0;
      top: 0;
      transform-origin: 0 0;
      transition: transform 3s ease-in-out;
    }
    :host([mode="editor"]) .box,
    :host([mode="thumb"]) .box {
      transition: none;
    }
    .el {
      position: absolute;
      display: flex;
      box-sizing: border-box;
      min-width: 0;
      min-height: 0;
    }
    .el > * {
      flex: 1 1 auto;
    }
    .clip {
      overflow: hidden;
    }
    :host([mode="editor"]) .el,
    :host([mode="thumb"]) .el {
      pointer-events: none;
    }
    .ghost {
      opacity: 0.25 !important;
      outline: 1px dashed rgba(255, 255, 255, 0.6);
    }
    .anim {
      animation-fill-mode: both;
      animation-timing-function: cubic-bezier(0.2, 0.7, 0.2, 1);
    }
    .anim-fade {
      animation-name: a-fade;
    }
    .anim-slide_up {
      animation-name: a-slide-up;
    }
    .anim-slide_left {
      animation-name: a-slide-left;
    }
    .anim-zoom {
      animation-name: a-zoom;
    }
    .anim-float {
      animation: a-float 9s ease-in-out infinite alternate;
    }
    @keyframes a-fade {
      from {
        opacity: 0;
      }
    }
    @keyframes a-slide-up {
      from {
        opacity: 0;
        translate: 0 40px;
      }
    }
    @keyframes a-slide-left {
      from {
        opacity: 0;
        translate: 60px 0;
      }
    }
    @keyframes a-zoom {
      from {
        opacity: 0;
        scale: 0.85;
      }
    }
    @keyframes a-float {
      from {
        translate: 0 -6px;
      }
      to {
        translate: 0 6px;
      }
    }
  `);c("ssv-stage",a1);var O7="cubic-bezier(.2,.7,.2,1)",t0={none:null,fade:[{opacity:0},{opacity:1}],slide_up:[{transform:"translateY(100%)"},{transform:"translateY(0)"}],slide_down:[{transform:"translateY(-100%)"},{transform:"translateY(0)"}],zoom:[{opacity:0,transform:"scale(1.08)"},{opacity:1,transform:"scale(1)"}],blur:[{opacity:0,filter:"blur(24px)"},{opacity:1,filter:"blur(0)"}]},g7={double_tap:"Toque duas vezes para voltar ao painel",hold:"Mantenha pressionado para voltar ao painel",swipe:"Deslize para voltar ao painel"},A1=class extends f{constructor(){super(),this._visible=!1,this._shift={x:0,y:0},this.dim=0,this.behavior={},this._shield=!1,this._leaving=null}get visible(){return this._visible}async show(C,{refresh:H}={}){if(this.layout=C,this._visible&&!this._leaving)return;this._cancelLeave();let L=this._visible;if(this._visible=!0,this._startTimers(),await this.updateComplete,H||L)return;let M=this.renderRoot.querySelector(".screen"),e=t0[this.behavior?.transition_in||"fade"],r=Number(this.behavior?.duration_in??900);M&&e&&r>0&&await M.animate(e,{duration:r,easing:O7,fill:"none"}).finished.catch(()=>{}),this._afterShown()}hide(){if(!this._visible||this._leaving)return;this._stopTimers();let C=this.renderRoot.querySelector(".screen"),H=t0[this.behavior?.transition_out||"fade"],L=Number(this.behavior?.duration_out??250);if(C&&H&&L>0){let M=C.animate([...H].reverse(),{duration:L,easing:"ease-in",fill:"forwards"});this._leaving=M,M.finished.then(()=>this._finishLeave(M),()=>{})}else C&&(C.style.opacity="0"),this._leaving=!0,this._finishLeave(!0)}_finishLeave(C){if(this._leaving===C){if(this._shield){this._pendingFinish=C;return}this._leaving=null,this._visible=!1,this.layout=void 0}}_cancelLeave(){this._leaving&&this._leaving!==!0&&this._leaving.cancel(),this._leaving=null,this._pendingFinish=null}_afterShown(){let C=this.behavior?.return_path;C&&this._visible&&!this._leaving&&location.pathname!==C&&R1(C,!0),this.behavior?.wake_lock&&this._requestWakeLock()}_startTimers(){clearInterval(this._shiftTimer),this.behavior?.burn_in_shift!==!1&&(this._shiftTimer=setInterval(()=>{this._shift={x:Math.round((Math.random()-.5)*24),y:Math.round((Math.random()-.5)*24)}},6e4))}_stopTimers(){clearInterval(this._shiftTimer),this._releaseWakeLock()}async _requestWakeLock(){try{navigator.wakeLock&&!this._wakeLock&&(this._wakeLock=await navigator.wakeLock.request("screen"),this._wakeLock.addEventListener("release",()=>this._wakeLock=null))}catch{this._wakeLock=null}}_releaseWakeLock(){this._wakeLock?.release().catch(()=>{}),this._wakeLock=null}toast(C,H,L=10){clearTimeout(this._toastTimer),this._toast={title:C,message:H},this._toastTimer=setTimeout(()=>this._toast=null,Math.max(1,L)*1e3)}identify(C,H){clearTimeout(this._identifyTimer),this._identify={name:C,detail:H},this._identifyTimer=setTimeout(()=>this._identify=null,6e3)}_showHint(){let C=g7[this.behavior?.dismiss];C&&(clearTimeout(this._hintTimer),this._hint=x(C),this._hintTimer=setTimeout(()=>this._hint=null,2200))}_dismiss(C){this._shield=!0,clearTimeout(this._shieldTimer),this._shieldTimer=setTimeout(()=>this._releaseShield(),1500),this.dispatchEvent(new CustomEvent("ssv-dismiss",{detail:{then:C}}))}_releaseShield(){if(clearTimeout(this._shieldTimer),this._shield=!1,this._pendingFinish){let C=this._pendingFinish;this._pendingFinish=null,this._finishLeave(C)}}_elementFor(C){for(let H of C.composedPath()){if(H===this)break;let L=H?.dataset?.id;if(L&&H.dataset.action&&H.dataset.action!=="default")return(this.layout?.elements||[]).find(M=>M.id===L)||null}return null}_onPointerDown(C){if(this._leaving){C.preventDefault();return}let H=this._elementFor(C),L=H?.tap_action?.action;if(L==="none")return;if(L==="toggle"||L==="call_service"){this._pendingAction={element:H,x:C.clientX,y:C.clientY};return}if(L==="dismiss"||L==="navigate"){C.preventDefault();let r=L==="navigate"?H.tap_action.navigation_path:null;this._dismiss(r?()=>R1(r):null);return}let M=this.behavior?.dismiss||"tap",e=Date.now();if(M==="tap")C.preventDefault(),this._dismiss();else if(M==="double_tap"){let r=this._lastTap;this._lastTap={t:e,x:C.clientX,y:C.clientY},r&&e-r.t<450&&Math.hypot(C.clientX-r.x,C.clientY-r.y)<80?(C.preventDefault(),this._lastTap=null,this._dismiss()):this._showHint()}else M==="hold"?(clearTimeout(this._holdTimer),this._holdStart={x:C.clientX,y:C.clientY},this._holdTimer=setTimeout(()=>{this._holdStart=null,this._dismiss()},650)):M==="swipe"&&(this._swipeStart={x:C.clientX,y:C.clientY})}_onPointerMove(C){this._swipeStart&&Math.hypot(C.clientX-this._swipeStart.x,C.clientY-this._swipeStart.y)>80&&(this._swipeStart=null,this._dismiss()),this._holdStart&&Math.hypot(C.clientX-this._holdStart.x,C.clientY-this._holdStart.y)>30&&(clearTimeout(this._holdTimer),this._holdStart=null)}_onPointerUp(C){if(this._holdStart&&(clearTimeout(this._holdTimer),this._holdStart=null,this._showHint()),this._swipeStart&&(this._swipeStart=null,this._showHint()),this._pendingAction){let{element:H,x:L,y:M}=this._pendingAction;this._pendingAction=null,Math.hypot(C.clientX-L,C.clientY-M)<20&&this._runAction(H)}this._shield&&setTimeout(()=>this._releaseShield(),400)}_runAction(C){let H=C.tap_action||{};if(H.action==="toggle"&&H.entity_id)Y1(this.hass,"homeassistant","toggle",{entity_id:H.entity_id}).catch(L=>this.toast(x("Erro"),L?.message||String(L),5));else if(H.action==="call_service"&&H.service){let[L,M]=H.service.split(".");Y1(this.hass,L,M,H.data||{}).catch(e=>this.toast(x("Erro"),e?.message||String(e),5))}}_onTouchStart(C){(this._shield||this._leaving)&&C.preventDefault()}render(){return i`${this._visible?i`<div
          class="screen ${this._leaving&&this._shield?"shield":""}"
          @pointerdown=${this._onPointerDown}
          @pointermove=${this._onPointerMove}
          @pointerup=${this._onPointerUp}
          @pointercancel=${this._onPointerUp}
          @touchstart=${{handleEvent:C=>this._onTouchStart(C),passive:!1}}
          @click=${C=>C.stopPropagation()}
          @contextmenu=${C=>C.preventDefault()}
        >
          ${this.layout?i`<ssv-stage
                .hass=${this.hass}
                .layout=${this.layout}
                .shift=${this._shift}
                mode="runtime"
                animate
              ></ssv-stage>`:d}
          <div class="dim" style="opacity:${Math.min(.95,Number(this.dim)||0)}"></div>
          ${this._hint?i`<div class="hint">${this._hint}</div>`:d}
        </div>`:d}
    ${this._toast?i`<div class="toast" @click=${()=>this._toast=null}>
          ${this._toast.title?i`<b>${this._toast.title}</b>`:d}${this._toast.message}
        </div>`:d}
    ${this._identify?i`<div class="identify">
          ${this._identify.name}<small>${this._identify.detail||""}</small>
        </div>`:d}`}};v(A1,"properties",{hass:{attribute:!1},layout:{attribute:!1},behavior:{attribute:!1},dim:{type:Number},_visible:{state:!0},_shift:{state:!0},_toast:{state:!0},_identify:{state:!0},_hint:{state:!0}}),v(A1,"styles",Z`
    :host {
      position: fixed;
      inset: 0;
      z-index: 2147483000;
      pointer-events: none;
      contain: layout style;
    }
    .screen {
      position: absolute;
      inset: 0;
      pointer-events: auto;
      background: #000;
      touch-action: none;
      cursor: none;
      overflow: hidden;
    }
    .screen.shield {
      background: transparent;
    }
    ssv-stage {
      position: absolute;
      inset: 0;
    }
    .dim {
      position: absolute;
      inset: 0;
      background: #000;
      pointer-events: none;
      transition: opacity 2s ease;
    }
    .toast {
      position: absolute;
      left: 50%;
      bottom: 6vh;
      transform: translateX(-50%);
      min-width: min(420px, 80vw);
      max-width: 90vw;
      padding: 18px 24px;
      border-radius: 18px;
      background: rgba(20, 22, 28, 0.82);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      color: #fff;
      font: 400 20px/1.35 system-ui, sans-serif;
      box-shadow: 0 16px 50px rgba(0, 0, 0, 0.45);
      pointer-events: auto;
      animation: rise 0.35s ease-out both;
    }
    .toast b {
      display: block;
      font-size: 1.1em;
      margin-bottom: 4px;
    }
    .identify {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      gap: 12px;
      background: rgba(3, 169, 244, 0.9);
      color: #fff;
      font: 600 clamp(28px, 7vw, 96px) / 1.1 system-ui, sans-serif;
      text-align: center;
      animation: rise 0.3s ease-out both;
    }
    .identify small {
      font-size: 0.3em;
      font-weight: 400;
      opacity: 0.9;
    }
    .hint {
      position: absolute;
      left: 50%;
      bottom: 4vh;
      transform: translateX(-50%);
      padding: 10px 18px;
      border-radius: 999px;
      background: rgba(0, 0, 0, 0.6);
      color: #fff;
      font: 500 16px system-ui, sans-serif;
      pointer-events: none;
      animation: rise 0.25s ease-out both;
    }
    @keyframes rise {
      from {
        opacity: 0;
        translate: 0 16px;
      }
    }
  `);c("ssv-overlay",A1);var o0="1.0.3",m2="smart_screensaver_device_id",p2="smart_screensaver_resume",l2="smart_screensaver_disabled",i0=/^[A-Za-z0-9_-]{3,64}$/,F1="[Smart Screensaver]";function y7(V=localStorage,C=location.search){let L=new URLSearchParams(C).get("ssv_device");if(L&&i0.test(L))return V.setItem(m2,L),L;let M=V.getItem(m2);if(M&&i0.test(M))return M;let e=V.getItem("browser_mod-browser-id");if(e){let r=e.replace(/[^A-Za-z0-9_-]/g,"_").slice(0,64);r.length>=3&&(M=r)}return M||(M=S2("ssv_")),V.setItem(m2,M),M}function k7(){try{return window.browser_mod?.browserID||localStorage.getItem("browser_mod-browser-id")||""}catch{return""}}function w7(){return{user_agent:navigator.userAgent.slice(0,500),screen_width:Math.round(window.screen?.width||window.innerWidth),screen_height:Math.round(window.screen?.height||window.innerHeight),pixel_ratio:window.devicePixelRatio||1,browser_mod_id:k7().slice(0,128),language:navigator.language||"",version:o0}}function b7(){let V=new URLSearchParams(location.search);return V.get("ssv")==="off"&&sessionStorage.setItem(l2,"1"),V.get("ssv")==="on"&&sessionStorage.removeItem(l2),sessionStorage.getItem(l2)==="1"}var v2=class{constructor(C,H){this.root=C,this.deviceId=H,this.loadedAt=Date.now(),this.config=null,this.overlay=document.createElement("ssv-overlay"),this._mount(),this.overlay.addEventListener("ssv-dismiss",L=>{this.controller.deactivate(k.TOUCH),L.detail?.then?.()}),this.controller=new n1({show:(L,M)=>this._show(L,M),hide:()=>this.overlay.hide(),report:(L,M)=>this._report(L,M),isExcluded:()=>this._isExcluded()})}get hass(){return this.overlay.hass}_mount(){let C=this.root.shadowRoot||document.body;this.overlay.parentNode!==C&&C.appendChild(this.overlay)}start(){this._watchHass(),this._listen(),this._connect(),setInterval(()=>this._maintenance(),6e4)}_watchHass(){this.overlay.hass=this.root.hass,u2(c2(this.root.hass));try{this.root.provideHass(this.overlay)}catch{}setInterval(()=>{this._mount(),this.root.hass&&this.root.hass!==this.overlay.hass&&(this.overlay.hass=this.root.hass)},2e3)}async _connect(){clearTimeout(this._retry);let C=this.root.hass?.connection;if(!C){this._retry=setTimeout(()=>this._connect(),5e3);return}try{this._unsub=await C.subscribeMessage(H=>this._onMessage(H),{type:"smart_screensaver/runtime/connect",device_id:this.deviceId,info:w7()}),this._failures=0}catch(H){this._failures=(this._failures||0)+1;let L=Math.min(3e5,5e3*2**Math.min(this._failures,6));H?.code!=="unknown_command"&&console.warn(F1,"falha ao conectar",H),this._retry=setTimeout(()=>this._connect(),L)}}async _reconnect(C=4e3){let H=this._unsub;this._unsub=void 0;try{await H?.()}catch{}clearTimeout(this._retry),this._retry=setTimeout(()=>this._connect(),C)}_onMessage(C){try{C.type==="config"?this._applyConfig(C):C.type==="command"?this._onCommand(C):C.type==="reload"&&this._reconnect()}catch(H){console.error(F1,H)}}_applyConfig(C){let H=!this.config;this.config=C;let L=C.device?.behavior||{};this.overlay.behavior=L,this.overlay.dim=C.context?.dim||0,this.controller.setConfig(C),H&&sessionStorage.getItem(p2)&&(sessionStorage.removeItem(p2),this.controller.activate(k.IDLE))}_onCommand(C){switch(C.command){case"message":this.overlay.toast(C.title||"",C.message||"",C.duration||10);break;case"identify":this.overlay.identify(this.config?.device?.name||this.deviceId,this.deviceId);break;case"reload":location.reload();break;default:this.controller.command(C)}}_report(C,H){let L=this.hass?.connection;!L||!this.config||L.sendMessagePromise({type:"smart_screensaver/runtime/report",device_id:this.deviceId,active:C,reason:H||void 0}).catch(()=>{})}_show(C,H){this.overlay.dim=this.config?.context?.dim||0,this.overlay.show(C,H)}_isExcluded(){let C=location.pathname;return(this.config?.excluded_paths||[]).some(H=>H&&(C===H||C.startsWith(H.endsWith("/")?H:`${H}/`)))}_listen(){let C={capture:!0,passive:!0},H=()=>this.controller.interaction();for(let M of["pointerdown","keydown","wheel","touchstart"])window.addEventListener(M,H,C);let L={x:0,y:0,t:0};window.addEventListener("pointermove",M=>{let e=Date.now();e-L.t<1e3||Math.hypot(M.clientX-L.x,M.clientY-L.y)<8||(L={x:M.clientX,y:M.clientY,t:e},H())},C),window.addEventListener("pointerdown",M=>this._cornerGesture(M),C);for(let M of["pointerup","pointercancel"])window.addEventListener(M,()=>clearTimeout(this._cornerTimer),C);window.addEventListener("pointermove",M=>{this._cornerStart&&Math.hypot(M.clientX-this._cornerStart.x,M.clientY-this._cornerStart.y)>20&&clearTimeout(this._cornerTimer)},C)}_cornerGesture(C){let H=this.config?.device?.activation||{},L=H.touch_gesture||"none";if(L==="none"||this.controller.active||!this.config?.context?.enabled)return;let M=Math.max(60,Math.min(110,window.innerWidth*.1)),e=H.touch_corner||"top_right",r=C.clientX<=M,o=C.clientX>=window.innerWidth-M,t=C.clientY<=M,a=C.clientY>=window.innerHeight-M;if(!(e==="top_left"&&t&&r||e==="top_right"&&t&&o||e==="bottom_left"&&a&&r||e==="bottom_right"&&a&&o))return;let A=()=>this.controller.activate(k.TOUCH,{force:!0});if(L==="corner_hold")clearTimeout(this._cornerTimer),this._cornerStart={x:C.clientX,y:C.clientY},this._cornerTimer=setTimeout(A,1500);else if(L==="corner_double_tap"){let m=Date.now();this._cornerTap&&m-this._cornerTap<500?(this._cornerTap=0,A()):this._cornerTap=m}}_maintenance(){let C=Number(this.config?.device?.behavior?.reload_hours)||0;C>0&&this.controller.active&&Date.now()-this.loadedAt>C*36e5&&(sessionStorage.setItem(p2,"1"),location.reload())}};async function B7(){if(window.__smartScreensaver)return;if(window.__smartScreensaver={version:o0},b7()){console.info(F1,"desativado nesta aba (?ssv=on para reativar)");return}let V=await $1(()=>document.querySelector("home-assistant"),300);await $1(()=>V.hass?.connection&&V.hass?.states&&V.hass?.user,500);let C=new v2(V,y7());window.__smartScreensaver.runtime=C,window.__smartScreensaver.deviceId=C.deviceId,C.start()}typeof window<"u"&&typeof document<"u"&&!globalThis.__SSV_TEST__&&B7().catch(V=>console.error(F1,V));export{y7 as resolveDeviceId};
