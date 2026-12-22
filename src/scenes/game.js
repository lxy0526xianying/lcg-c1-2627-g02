const COLORE_PERSONAGGIO = "0xE44A4A";

const QUADRATO = 120;
const QUADRATINO = 40;   
const L_LIVELLO = 232 * QUADRATO;   
const A_LIVELLO = 12 * QUADRATO;   
const SPAZIO_SOPRA = 600;   

const Y_TERRENO = 600;
const ANTICIPO_CAMERA = 200;

const X_PERSONAGGIO = 180;
// Misure della parte solida del personaggio, prese dal disegno (32x32 ingrandito 3,75): largo circa 19 pixel, alto 28 角色实心部分的大小，按画来量（32×32 放大 3.75）：大约宽 19 像素、高 28 //
const L_PERSONAGGIO = 72;
const A_PERSONAGGIO = 105;

// Accovacciarsi 蹲下 //
const A_ACCOVACCIATO = 60;      // altezza quando è accovacciato 蹲下时的高度 //
const VEL_ACCOVACCIATO = 150;   // velocità quando è accovacciato (più lento) 蹲着走的速度（更慢） //
let accovacciato = false;       // adesso è accovacciato? 现在是不是蹲着 //
let a_attuale = A_PERSONAGGIO;  // altezza attuale del personaggio 角色现在的高度 //

// Tubo 管子 //
const A_PASSAGGIO = 2 * QUADRATINO;   // altezza del passaggio dentro il tubo (80) 管子里通道的高度（80） //
let tubi = [];

// Piattaforme a tempo 限时平台 //
const TEMPO_SOPRA = 500;         // dopo 0,5 secondi la piattaforma si rompe 踩上去 0.5 秒后平台碎掉 //
const TEMPO_CADUTA = 700;        // i pezzi rotti cadono per 0,7 secondi, poi spariscono 碎块掉落 0.7 秒，然后消失 //
const GRAVITA_PEZZI = 1500;      // quanto accelerano i pezzi mentre cadono (px/s²) 碎块往下掉的加速度 //
const VEL_PEZZI_X = 60;          // velocità con cui i due pezzi si allontanano (px/s) 两块碎片往两边分开的速度 //
let piattaforme_a_tempo = [];

// Ossa che sprofondano nell'acqua tossica 会沉进毒水的骨头 //
const VEL_AFFONDA_OSSA = 100;    // velocità con cui scendono quando ci sei sopra (px/s) 站在上面时往下沉的速度 //
const MAX_AFFONDA_OSSA = 100;    // di quanto possono scendere al massimo (px) 最多能沉多深 //
let ossa_elenco = [];

// Punti di ripartenza (checkpoint) 复活点 //
// attiva_da: il punto vale per le morti che avvengono dopo questa x 死在这个 x 后面，就用这个复活点 //
// x, y: dove riappare il personaggio (centro del personaggio, appoggiato su un terreno sicuro) 复活的位置（角色中心，站在安全的地面上） //
// colonna, riga = dove sta il quadrato con la lampadina del punto di ripartenza (in quadrati grandi) colonna、riga 是复活点灯泡方块的位置（大格） //
// Solo i punti che servono davvero: il tutorial (vite o acqua finite prima della scala), il sotterraneo (caduta nel vuoto) e l'acqua tossica 只留真正用得到的：教学段（台阶前血或水没了）、地牢（掉进空洞）、毒水 //
// (Altrove, se finiscono vite o acqua, è game over e si ricomincia dall'inizio) （其他地方血或水没了就是 game over，从头开始） //
const PUNTI_RIPARTENZA = [
    { attiva_da: 0,     x: 180,   y: 540  },   // inizio del livello (senza lampadina) 关卡开头（没有灯） //
    { attiva_da: 1200,  x: 1300,  y: 540,  colonna: 11,  riga: 5 },   // dopo la prima pozza (fine del tutorial dell'acqua) 第一个水坑后面（喝水教学结束的地方） //
    { attiva_da: 9720,  x: 10220, y: 1020, colonna: 85,  riga: 9 },   // inizio del sotterraneo 地下开头 //
    { attiva_da: 18720, x: 19440, y: 300,  colonna: 162, riga: 3 }    // prima dell'acqua tossica, sul gradino più alto 毒水前，最高的台阶上 //
];
// Il punto di ripartenza si vede: un quadrato di terreno con una lampadina, spenta finché non ci arrivi, poi accesa 复活点看得见：一块带灯泡的地面，没走到时是灭的，走到以后亮起来 //
let img_rinascita_spento;
let img_rinascita_acceso;
// Dopo una ripartenza il personaggio lampeggia per un secondo: si capisce che è appena morto 复活后角色闪烁一秒：让人明白刚刚死过 //
let fine_lampeggio_personaggio = 0;
            // elenco di tutte le ossa 所有骨头的清单 //              // elenco delle piattaforme a tempo 所有限时平台的清单 //                         // elenco dei tetti dei tubi 所有管顶的清单 //
const VEL_CORSA = 300;
const ATTRITO = 1200;

// Doppio salto
const SALTI_MAX = 2;
let salti = 0;
const VEL_SALTO = 1000;

// Vite (cuori) 命（爱心） //
const VITE_MAX = 5;
let vite = VITE_MAX;
let cuori_vita = []; 
const X_INIZIO_BARRA_VITA = 20;   // bordo sinistro, come la barra dell'acqua 左边缘，和水量条对齐 //

let tempo_ultimo_danno = 0;

// Tasti
const TASTO_SX = PP.key_codes.LEFT;
const TASTO_DX = PP.key_codes.RIGHT;
const TASTO_SALTO = PP.key_codes.UP;
const TASTO_E = PP.key_codes.E; 
const TASTO_GIU = PP.key_codes.DOWN;   // tasto per accovacciarsi 蹲下的键 //
const TASTO_INVIO = PP.key_codes.ENTER;
const TASTO_SPAZIO = PP.key_codes.SPACE;

// Acqua 水 //
const ACQUA_MAX = 100;
const X_INIZIO_BARRA_ACQUA = 20;

// Si parte con poca acqua: la barra si illumina subito e il giocatore capisce che deve bere 一开始水就不多：水条马上会亮起来，玩家就明白要喝水 //
const ACQUA_INIZIALE = 25;   // uguale alla soglia: la barra è già illuminata appena parte il gioco 和亮起的界限一样：游戏一开始水条就在亮 //
// Sotto questa quantità la barra dell'acqua si illumina. 25 = un quarto della barra = 25 secondi (scende di 1 al secondo) 水少于这个数时水条会亮起来。25 = 四分之一 = 还剩 25 秒（每秒少 1） //
const SOGLIA_ACQUA = 25;
let acqua = ACQUA_INIZIALE;
let barra_acqua;
let luce_acqua;   // copia della barra blu sopra di lei, che la fa diventare più chiara 叠在蓝色水条上面的一份拷贝，用来让它变亮 //

let personaggio;
let pozze = [];
// La pozza in cui si trova il personaggio adesso (null = in nessuna) 角色现在泡在哪块水里（null = 不在水里） //
let pozza_attuale = null;
let offset_camera_y = 180;
// Fuori dal sotterraneo la camera non segue il personaggio in alto e in basso: resta ferma 地下以外，镜头不跟着角色上下动：保持不动 //
let y_camera = 0;                       // dove sta il bordo alto della camera (scroll y) 镜头上边缘的位置（scroll y） //
let camera_da_sincronizzare = true;     // true = prima leggi dove è la camera adesso (dopo il sotterraneo, il dialogo...) true = 先读一下镜头现在在哪（从地下、对话出来时） //
// Caduta nel vuoto del sotterraneo: la camera segue il personaggio anche sotto il livello 地下掉进空洞：镜头跟着角色一直往下，超出关卡底部 //
const PROFONDITA_CADUTA = 1100;         // di quanto la camera può scendere sotto il livello 镜头最多能比关卡底部再往下多少 //
const Y_MORTE_VUOTO = A_LIVELLO + 700;  // più in basso di così: perde una vita 掉到这里以下：掉一条命 //

let img_tasto_e;
// Tasti freccia che appaiono sopra la testa per insegnare i comandi (tutorial) 教学用：出现在头顶的方向键 //
let img_tasto_sx;
let img_tasto_dx;
let img_tasto_su;
let tasto_sx;
let tasto_dx;
let tasto_su;
let tasto_su_2;   // secondo ↑, per mostrare il doppio salto (↑ ↑) 第二个 ↑，用来表示二段跳（↑ ↑） //
// Diventano true quando il giocatore ha usato il tasto: quel tasto non appare più 玩家用过这个键后变成 true：这个键不再出现 //
let usato_frecce = false;   // ← o → (basta uno dei due: ha capito come camminare) ← 或 →（按了其中一个就算学会走路） //
let usato_su = false;
let tempo_frecce = 0;      // quando ha usato ← o → la prima volta 第一次按 ← 或 → 的时间 //
let tempo_su = 0;          // quando ha usato ↑ la prima volta 第一次按 ↑ 的时间 //
const DURATA_DOPO_USO = 1000;   // i tasti restano ancora 1 secondo dopo averli usati 用过以后按键还会再显示 1 秒 //
let imparato_doppio_salto = false;
let superato_prima_pozza = false;   // true quando è arrivato dall'altra parte della prima pozza: il ↑ della pozza non serve più 跳到第一个水坑对面后变成 true：水坑的 ↑ 不再需要 //
// Zone dove appaiono i suggerimenti (in pixel del mondo) 提示出现的范围（世界像素） //
const X_INIZIO_ZONA_DOPPIO = 13 * QUADRATO;  // sul gradino basso (colonne 13-18), davanti alla parte alta 在低台阶上（第 13～18 列），高的那块前面 //
const Y_GRADINO = 4 * QUADRATO;              // il bordo alto del gradino basso (y 480) 低台阶的上边（y 480） //
const X_FINE_ZONA_DOPPIO = 19 * QUADRATO;    // fino alla fine della scala del doppio salto 到二段跳台阶结束 //
// (Niente suggerimento per ↓: il giocatore deve capire da solo che sotto al tubo si passa abbassandosi) （↓ 不提示：让玩家自己发现管子下面要蹲着过） //
let img_tubo_dentro;   // colore dell'interno del tubo 管子里面的颜色 //
let img_sfondo_inizio;
let img_cartello_pericolo;   // cartello di pericolo prima dell'acqua tossica 毒水前面的危险警示牌 //
let img_cartello_direzione;  // cartello con la freccia prima del tubo 管子前面的箭头指示牌 //   // sfondo della prima parte del livello 关卡第一段的背景 //

// Sfondo 背景 //
const L_IMG_SFONDO = 2237;               // larghezza dell'immagine nel file (px) 图片文件的宽度（像素） //
const X_FINE_SFONDO = 72 * QUADRATO;     // lo sfondo finisce prima del tubo (colonna 72) 背景在管子前面结束（第 72 列） //
// Ingrandiamo l'immagine finché è larga da 0 fino al tubo (stessa scala in orizzontale e in verticale) 把图片放大到从 0 一直铺到管子（横竖放大一样多，像素不变形） //
const SCALA_SFONDO = X_FINE_SFONDO / L_IMG_SFONDO;   // circa 3,86 约 3.86 倍 //
let tasto_e_sprite; 
let img_casa_npc;   // casa del villager (disegno 96x96) 村民的房子（96×96 的小图） //
const SCALA_PIXEL = QUADRATO / 32;   // 120 / 32 = 3,75: stessa grandezza dei pixel del villager 和村民一样大的像素块 //
const COLONNA_VILLAGER = 63;   // colonna del villager: la casa si sposta insieme a lui 村民所在的列：房子跟着他一起移动 //
// ===== Finale 结尾 =====
const TESTO_FINALE = "Finalmente... acqua pulita.\nForse c'è ancora speranza.";   // pensiero all'oasi (provvisorio) 到绿洲时的想法（临时） //
// Tutorial: se le vite o l'acqua finiscono prima della scala, niente game over: si riparte dopo la prima pozza 教学：在台阶之前血或水没了，不会 game over，而是从第一个水坑后面重新开始 //
const X_FINE_TUTORIAL = 13 * QUADRATO;                          // fino all'inizio della scala (x 1560) 到台阶开始的地方（x 1560） //
const PUNTO_DOPO_PRIMA_POZZA = { x: 10 * QUADRATO + 100, y: 540 };   // sulla riva dopo la prima pozza 第一个水坑后面的岸上 //
let ha_gia_bevuto = false;   // diventa true dopo la prima bevuta: da lì in poi il tasto E non si mostra più 第一次喝水后变成 true：之后不再显示 E 键 //
let elementi_popup = [];       // riquadro + testo del messaggio 提示框 + 文字 //
let testo_popup;
let tempo_fine_popup = 0;      // quando il messaggio sparisce 提示什么时候消失 //
let finale_mostrato = false;   // il pensiero finale appare una volta sola 结尾的想法只出现一次 //

const X_INIZIO_SOTTERRANEO = 81 * QUADRATO;    
const X_FINE_SOTTERRANEO   = 122 * QUADRATO;   

// Dialogo con il villager 和村民的对话 //
const ZOOM_DIALOGO = 1.4;          // quanto si avvicina la camera durante il dialogo 对话时镜头拉近多少 //
const CENTRO_X = 1280 / 2;         // centro dello schermo 屏幕中心 //
const CENTRO_Y = 720 / 2;
const SCALA_RITRATTO = 3;          // il ritratto 106x126 diventa 318x378 半身像 106×126 放大成 318×378 //
const DISTANZA_DIALOGO = 180;      // quanto deve essere vicino il personaggio al villager 角色要离村民多近才能对话 //
const NOME_VILLAGER = "Villager";
// Ogni elemento è una frase. Va a capo da solo quando non ci sta nel riquadro 每一项是一句话。放不下时会自动换行 //
const FRASI_VILLAGER = [
    "Who’s walking on my land?! Get off my property!! You must be crazy coming so close to the industries!",
    "What do you want? WATER?!?!? There is no water to find here, only chemicals.",
    "HA! They called me crazy preparing for the end of the world, who’s laughing now? Not them, they’re dead."
];
// Secondo NPC: la casa scura in cui si aprono due occhi 第二个 NPC：黑房子，里面会睁开一双眼睛 //
const COLONNA_CASA_OCCHI = 141;     // colonna dell'angolo sinistro della casa 房子左边在第几列 //
const NOME_OCCHI = "???";
const FRASI_OCCHI = [
    "I’m gonna die, i’m gonna die, no water, i’m gonna die… ",
    "Stop! Don’t go any further! It’s not safe! I came here with my friend hoping to bring water back to my village and become a hero.",
    "He died a slow death, I still remember his screams… Stay here, it’s safer. Don’t be a fool, only death waits ahead…"
];
const DURATA_OCCHI = 500;           // aprire o chiudere gli occhi: 3 fotogrammi a 6 al secondo = 0,5 secondi 睁眼或闭眼：3 帧，每秒 6 帧 = 0.5 秒 //
const SCALA_RITRATTO_OCCHI = 12;    // il ritratto degli occhi 26x20 diventa 312x240 眼睛头像 26×20 放大成 312×240 //
let img_casa_occhi;                 // casa con gli occhi: 5 fotogrammi da 96x96 有眼睛的房子：5 帧，每帧 96×96 //
let img_ritratto_occhi;
let casa_occhi;                     // lo sprite della casa 房子的精灵 //
// Le informazioni di ogni NPC (nome, frasi, dove si trova...). Si riempiono in prepara_npc 每个 NPC 的信息（名字、句子、位置……），在 prepara_npc 里填好 //
let npc_villager;
let npc_occhi;
let npc_attuale = null;             // con quale NPC si sta parlando 正在和哪个 NPC 对话 //
let tempo_dialogo = 0;              // quando sono partiti gli occhi (0 = non ancora) 眼睛动画什么时候开始的（0 = 还没开始） //
let testo_nome;                     // il nome nella targhetta (cambia a seconda dell'NPC) 名字牌上的名字（根据 NPC 改变） //
let img_ritratto;
let img_deserto_sopra;
let img_deserto_sopra_sx;
let img_deserto_sopra_dx;
let img_deserto_base;
let img_deserto_sinistra;   // bordo laterale sinistro 左边的侧边 //
let img_deserto_destra;     // bordo laterale destro 右边的侧边 //
let img_deserto_angolo_sx;  // sabbia con l'angolo scuro in alto a sinistra 左上角有深色斜角的沙子 //
let img_deserto_angolo_dx;  // sabbia con l'angolo scuro in alto a destra 右上角有深色斜角的沙子 //
let img_luce;                // lampada che lampeggia (22 fotogrammi da 128x128, ognuno dura 0,1 s) 会闪的灯（22 帧，每帧 128×128，每帧 0.1 秒） //
let img_buio;                // colore nero per scurire il sotterraneo 用来把地下变暗的黑色 //
const BUIO_SOTTERRANEO = 0.55;   // quanto è scuro il sotterraneo (0 = normale, 1 = nero) 地下有多暗（0 = 正常，1 = 全黑） //
// Lampade appese al soffitto del sotterraneo: il cono di luce arriva fino a un tubo e lo illumina 挂在地下天花板上的灯：光锥一直照到下面的水管上 //
// [colonna del tubo, riga del tubo, quanto più a destra (px)] —— in quadratini, come in crea_mappa [水管的列, 水管的行, 往右多少像素] —— 用小格，和 crea_mappa 一样 //
const LUCI = [
    [261, 24, 80],    // tubo dritto 直管 //
    [288, 23, 80],    // tubo che si rompe 会碎的水管 //
    [321, 22, 100],   // tubo a gomito 弯管 //
    [341, 23, 60]     // tubo lungo 长弯管 //
];
const ALTEZZA_CONO = 106;   // il cono di luce nel disegno è alto 106 pixel 图里的光锥高 106 像素 //
let img_muro_angolo;        // pezzo di muro con la ragnatela, all'uscita del sotterraneo 地下出口那格带蜘蛛网的墙 //

// Sotterraneo: muro, tubi (piattaforme) e ragnatele. Disegni piccoli ingranditi 3,75 volte, come il deserto 地下：墙、水管（平台）和蜘蛛网。小图放大 3.75 倍，和沙漠一样 //
let img_muro_sotterraneo;
// Tre tipi di tubo: "dritto", "gomito" (curva corta in giù), "lungo" (curva lunga in giù) 三种水管："dritto" 直管、"gomito" 短弯管、"lungo" 长弯管 //
// img_tubi["gomito"][4] = tubo a gomito largo 4 quadratini img_tubi["gomito"][4] = 宽 4 小格的短弯管 //
const TIPI_TUBO = ["dritto", "gomito", "lungo"];
// Quante righe del disegno ci sono sopra il tubo vero (i bordi delle giunture): servono per allineare il tubo alla piattaforma 小图里水管本体上面还有几行（接口的边）：用来让水管和平台对齐 //
const RIGHE_SOPRA_TUBO = { dritto: 2, gomito: 1, lungo: 0 };
let img_tubi = {};      // tubo intero 整根水管 //
let img_tubi_sx = {};   // metà sinistra, per quando si rompe 左半截，碎掉时用 //
let img_tubi_dx = {};   // metà destra 右半截 //

// Sprite del personaggio 角色的精灵 //
let img_protagonista;
let sprite_personaggio;
let animazione_attuale = "";   // quale animazione sta andando adesso 现在正在播哪个动画 //
let direzione = 1;             // 1 = guarda a destra, -1 = guarda a sinistra 1 = 朝右，-1 = 朝左 //
let era_a_terra = true;        // nel frame prima era a terra? (serve per capire quando atterra) 上一帧是不是在地上（用来判断什么时候落地） //
let tempo_atterraggio = -1000; // quando è atterrato l'ultima volta 最后一次落地的时间 //
let tempo_ultimo_a_terra = 0;  // l'ultima volta che toccava terra 最后一次碰到地面的时间 //
const DURATA_ATTERRAGGIO = 270;   // l'animazione di atterraggio dura 0,27 secondi (4 fotogrammi a 15 al secondo) 落地动画 0.27 秒（4 帧，每秒 15 帧） //

// Barra dell'acqua e cuori (disegni piccoli, ingranditi 5 volte) 水瓶和爱心（小图，放大 5 倍） //
const SCALA_HUD = 5;
let img_fiala, img_acqua_hud, img_acqua_vuota, img_cuore_vuoto, img_cuore_pieno, img_cuore_mezzo;
let elementi_hud = [];   // tutti i pezzi della barra, per mostrarli o nasconderli insieme 血条水条的所有部件，一起显示或隐藏 //
// Piattaforme della città: pavimento e ringhiera, in due larghezze (3 e 6 quadratini) 城市平台：底面和扶手，两种宽度（3 和 6 小格） //
let img_citta_base = {};
let img_citta_ringhiera = {};
// Piattaforma vecchia e arrugginita della città (quella che si rompe): disegno 48x14 con ringhiera e pavimento, più le due metà 城市里旧的、生锈的平台（会碎的那种）：48×14 的图，扶手和底面在一起，还有左右两半 //
let img_citta_vecchia;
let img_citta_vecchia_sx;
let img_citta_vecchia_dx;
let img_tubo_acqua;     // tubo aperto con l'acqua dentro (la piattaforma con la pozza) 装着水的开口水管（带水洼的平台） //
let img_ragnatele = [];
let villager_npc;                  // lo sprite del villager 村民的精灵 //
// "libero" = nessun dialogo, "apertura" = la camera si avvicina (e gli occhi si aprono), "aperto" = si leggono le frasi, "chiusura" = gli occhi si chiudono 对话的阶段： //
// "libero" 没有对话，"apertura" 镜头拉近（眼睛睁开），"aperto" 在读句子，"chiusura" 眼睛闭上 //
let stato_dialogo = "libero";
let frase_attuale = 0;             // quale frase si sta leggendo 正在读第几句 //
let tasto_e_npc;                   // tasto E sopra la testa quando si è vicini al villager 靠近村民时头上的 E 键 //
let elementi_dialogo = [];         // tutti i pezzi del riquadro, per mostrarli/nasconderli insieme 对话框的所有部件，一起显示/隐藏 //
let testo_dialogo;                 // il testo che cambia 会变的文字 //
let freccia_dialogo;               // la freccetta che lampeggia 闪烁的小箭头 //
let offset_camera_x = -ANTICIPO_CAMERA;


// Schermata di game over 游戏结束画面 //
const ZOOM_MORTE = 1.6;            // quanto si avvicina la camera al personaggio morto 镜头往死掉的角色拉近多少 //
const DURATA_FOCUS = 1500;         // quanto dura la camera sul personaggio prima della schermata nera (1,5 secondi) 黑屏出现前镜头对着角色多久（1.5 秒） //
let game_over = false;             // siamo nel game over? 现在是不是在游戏结束流程里 //
let fase_game_over = "";           // "focus" = camera sul personaggio, "schermo" = schermata nera, si aspetta E "focus" 镜头对着角色，"schermo" 黑屏、等按 E //
let tempo_game_over = 0;           // quando è iniziato il game over 游戏结束是什么时候开始的 //
let fondo_camera_morte = 0;        // dove era il bordo basso dello schermo quando è morto 死的时候画面下边在哪 //
let elementi_game_over = [];       // sfondo nero e scritte 黑色背景和文字 //

function preload(s) {
    img_cartello_pericolo = PP.assets.image.load(s, "./assets/images/dangersign.png");
    img_cartello_direzione = PP.assets.image.load(s, "./assets/images/directionsign.png");
    img_sfondo_inizio = PP.assets.image.load(s, "./assets/images/sfondo_inizio.png");
    img_terreno = PP.assets.image.load(s, "./assets/images/testterrano.png");   
    img_verde = PP.assets.image.load_color(s, "0x76B08A", 120, 120);  
    img_piattaforma = PP.assets.image.load_color(s, "0xE36BD6", 120, 40);
    img_piattaforma_tempo = PP.assets.image.load_color(s, "0x9C60F6", 40, 40);
    // Piattaforme della città (disegni 64x7 e 32x7, ingranditi 3,75 = 240 e 120 px) 城市平台（小图 64×7 和 32×7，放大 3.75 倍 = 240 和 120 像素） //
    img_citta_base[6] = PP.assets.image.load(s, "./assets/images/citta_base_6.png");
    img_citta_base[3] = PP.assets.image.load(s, "./assets/images/citta_base_3.png");
    img_citta_ringhiera[6] = PP.assets.image.load(s, "./assets/images/citta_ringhiera_6.png");
    img_citta_ringhiera[3] = PP.assets.image.load(s, "./assets/images/citta_ringhiera_3.png");
    img_citta_vecchia = PP.assets.image.load(s, "./assets/images/citta_vecchia.png");
    img_citta_vecchia_sx = PP.assets.image.load(s, "./assets/images/citta_vecchia_sx.png");
    img_citta_vecchia_dx = PP.assets.image.load(s, "./assets/images/citta_vecchia_dx.png");
    // Spritesheet del villager: 2 fotogrammi da 120x120 村民的精灵图：2 帧，每帧 120×120 //
    img_villager = PP.assets.sprite.load_spritesheet(s, "./assets/images/NPC.png", 120, 120);
    img_tubo = PP.assets.image.load_color(s, "0x8EAB4E", 120, 120);
    img_tubo_dentro = PP.assets.image.load_color(s, "0x5E7A33", 120, 120);   // interno del tubo, più scuro 管子里面，颜色深一点 //
    img_edificio = PP.assets.image.load_color(s, "0x968C8C", 120, 120);
    img_acqua_tossica = PP.assets.image.load_color(s, "0x1E3529", 120, 120);  
    img_ossa = PP.assets.image.load_color(s, "0xF2DFB0", 40, 40);  
    img_casa_occhi = PP.assets.sprite.load_spritesheet(s, "./assets/images/casa_npc2.png", 96, 96);
    img_ritratto_occhi = PP.assets.image.load(s, "./assets/images/ritratto_occhi.png");
    img_oasi = PP.assets.image.load_color(s, "0xA3EAE2", 120, 120);  
    img_tasto_e = PP.assets.image.load(s, "./assets/images/tasto_e.png");
    img_fumetto_debole = PP.assets.image.load(s, "./assets/images/fumetto_debole.png");
    img_fumetto_male = PP.assets.image.load(s, "./assets/images/fumetto_male.png");
    img_rinascita_spento = PP.assets.image.load(s, "./assets/images/rinascita_spento.png");
    img_rinascita_acceso = PP.assets.image.load(s, "./assets/images/rinascita_acceso.png");
    img_tasto_sx = PP.assets.image.load(s, "./assets/images/tasto_sinistra.png");
    img_tasto_dx = PP.assets.image.load(s, "./assets/images/tasto_destra.png");
    img_tasto_su = PP.assets.image.load(s, "./assets/images/tasto_su.png");
    img_casa_npc = PP.assets.image.load(s, "./assets/images/casa_npc_96x96.png");
    img_ritratto = PP.assets.image.load(s, "./assets/images/ritratto_elder.png");
    // Terreno del deserto: disegni 32x32, nel gioco ingranditi 3,75 volte (= 120) 沙漠地面：32×32 的小图，游戏里放大 3.75 倍（= 120） //
    img_deserto_sopra = PP.assets.image.load(s, "./assets/images/deserto_sopra.png");         // superficie 表面 //
    img_deserto_sopra_sx = PP.assets.image.load(s, "./assets/images/deserto_sopra_sx.png");   // superficie con bordo a sinistra 左边有边的表面 //
    img_deserto_sopra_dx = PP.assets.image.load(s, "./assets/images/deserto_sopra_dx.png");   // superficie con bordo a destra 右边有边的表面 //
    img_deserto_base = PP.assets.image.load(s, "./assets/images/deserto_base.png");           // sabbia sotto 下面的沙子 //
    img_deserto_sinistra = PP.assets.image.load(s, "./assets/images/deserto_sinistra.png");
    img_deserto_destra = PP.assets.image.load(s, "./assets/images/deserto_destra.png");
    img_deserto_angolo_sx = PP.assets.image.load(s, "./assets/images/deserto_angolo_sx.png");
    img_deserto_angolo_dx = PP.assets.image.load(s, "./assets/images/deserto_angolo_dx.png");
    // Sotterraneo 地下 //
    img_muro_sotterraneo = PP.assets.image.load(s, "./assets/images/muro_sotterraneo.png");
    img_muro_angolo = PP.assets.image.load(s, "./assets/images/muro_angolo.png");
    img_luce = PP.assets.sprite.load_spritesheet(s, "./assets/images/luce.png", 128, 128);
    img_buio = PP.assets.image.load_color(s, "0x000000", 40, 40);
    // Per ogni tipo e ogni larghezza (3-6): tubo intero e le due metà, es. "tubo_gomito_4.png" 每种水管、每种宽度（3～6）：整根和两半截，比如 "tubo_gomito_4.png" //
    for (let i = 0; i < TIPI_TUBO.length; i++) {
        let tipo = TIPI_TUBO[i];
        img_tubi[tipo] = {};
        img_tubi_sx[tipo] = {};
        img_tubi_dx[tipo] = {};
        for (let larghezza = 3; larghezza <= 6; larghezza++) {
            let nome = "./assets/images/tubo_" + tipo + "_" + larghezza;
            img_tubi[tipo][larghezza] = PP.assets.image.load(s, nome + ".png");
            img_tubi_sx[tipo][larghezza] = PP.assets.image.load(s, nome + "_sx.png");
            img_tubi_dx[tipo][larghezza] = PP.assets.image.load(s, nome + "_dx.png");
        }
    }
    // Personaggio: 37 fotogrammi da 32x32 (fermo 0-7, cammina 8-19, si abbassa 20-26, cammina abbassato 27-36) 角色：37 帧，每帧 32×32（站立 0～7，走路 8～19，蹲下 20～26，蹲着走 27～36） //
    img_protagonista = PP.assets.sprite.load_spritesheet(s, "./assets/images/protagonista.png", 32, 32);
    // Barra dell'acqua e cuori 水瓶和爱心 //
    img_fiala = PP.assets.image.load(s, "./assets/images/hud_fiala.png");
    img_acqua_hud = PP.assets.image.load(s, "./assets/images/hud_acqua.png");
    img_acqua_vuota = PP.assets.image.load(s, "./assets/images/hud_acqua_vuota.png");
    img_cuore_vuoto = PP.assets.image.load(s, "./assets/images/cuore_vuoto.png");
    img_cuore_pieno = PP.assets.image.load(s, "./assets/images/cuore_pieno.png");
    img_cuore_mezzo = PP.assets.image.load(s, "./assets/images/cuore_mezzo.png");
    img_tubo_acqua = PP.assets.image.load(s, "./assets/images/tubo_acqua.png");
    for (let i = 1; i <= 4; i++) {
        img_ragnatele.push(PP.assets.image.load(s, "./assets/images/ragnatela_" + i + ".png"));
    }   // la scala del doppio salto, disegnata intera (320x192) 二段跳的台阶，整张画好的（320×192） //   // ritratto del villager per il dialogo (106x126) 对话框里的村民半身像（106×126） //
}

// Sfondo: piccolo nel file, ingrandito qui nel codice 背景：文件里是小图，在代码里放大 //
function crea_sfondo(s) {
    // Pivot (0, 1) = angolo in basso a sinistra, appoggiato sulla linea del terreno: così il terreno non copre il disegno 锚点 (0, 1) = 左下角，贴在地面那条线上：这样地面就不会挡住画 //
    let sfondo = PP.assets.image.add(s, img_sfondo_inizio, 0, Y_TERRENO, 0, 1);
    sfondo.geometry.scale_x = SCALA_SFONDO;
    sfondo.geometry.scale_y = SCALA_SFONDO;
    // Nessuna parallasse: si muove insieme al livello, come è disegnato in Figma 不做视差：跟关卡一起移动，跟 Figma 里画的位置一致 //
}

// Cartello decorativo (senza fisica): il personaggio ci passa davanti 装饰用的牌子（没有物理）：角色从它前面走过 //
// "immagine" dice quale cartello usare, così la stessa funzione va bene per tutti i cartelli "immagine" 决定用哪个牌子，这样一个函数可以放所有的牌子 //
function crea_cartello(s, immagine, colonna, riga) {
    PP.assets.image.add(s, immagine, colonna * QUADRATO, riga * QUADRATO, 0, 0);
}

function create(s) {
    crea_sfondo(s);   // per primo, così sta dietro a tutto 第一个画，这样它在所有东西后面 //
    crea_muro_sotterraneo(s);   // anche il muro del sotterraneo sta dietro a tutto 地下的墙也在所有东西后面 //
    // Cartello di pericolo prima della scala che porta all'acqua tossica (prima del personaggio, così sta dietro) 毒水前台阶下面的危险警示牌（在角色之前创建，所以在角色后面） //
    crea_cartello(s, img_cartello_pericolo, 152, 4);
    // Cartello con la freccia prima del tubo: indica di andare avanti (abbassandosi) 管子前面的箭头牌：提示往前走（蹲下钻过去） //
    crea_cartello(s, img_cartello_direzione, 70, 4);
    crea_casa_npc(s, COLONNA_VILLAGER);   // prima del villager, così la casa sta dietro di lui 在村民之前创建，房子就在他后面 //
    crea_villager(s, COLONNA_VILLAGER, 4);   // davanti al muro chiaro della casa 站在房子浅色的墙前面 //   
    crea_casa_occhi(s, COLONNA_CASA_OCCHI);   // prima del personaggio, così sta dietro di lui 在角色之前创建，所以在角色后面 //
    prepara_npc();
    crea_personaggio(s);
    crea_mappa(s);
    crea_lampade_rinascita(s);   // dopo la mappa, così coprono il quadrato di terreno sotto 在地图之后创建，这样能盖住下面那块地面 //
    crea_camera(s);
    crea_barra_acqua(s);
    crea_barra_vita(s); 

    // Creazione pulita dello sprite nascosto fuori dallo schermo
    tasto_e_sprite = PP.assets.image.add(s, img_tasto_e, -500, -500, 0.5, 0.5);
    tasto_e_sprite.visibility.hidden = true;     // nascondi 隐藏

    // Tasto E per parlare con il villager (separato da quello dell'acqua) 和村民对话用的 E 键（和喝水的分开） //
    tasto_e_npc = PP.assets.image.add(s, img_tasto_e, -500, -500, 0.5, 0.5);
    tasto_e_npc.visibility.hidden = true;
    crea_suggerimenti(s);
    crea_fumetto(s);
    crea_popup(s);       // prima del dialogo e del game over, così loro stanno sopra 在对话框和游戏结束之前创建，它们会盖在上面 //
    crea_dialogo(s);
    crea_game_over(s);   // per ultimo, così sta sopra a tutto (anche al dialogo) 最后创建，这样在所有东西上面（包括对话框） //

    // Ogni 1000 ms (1 secondo) l'acqua scende di 1 每 1000 毫秒（1 秒）水减少 1 //
    PP.timers.add_timer(
        s,
        1000,
        consuma_acqua,
        true
    );
}

// Rettangolo di un solo colore: una piccola immagine ingrandita (scale) invece di una tilesprite. 单色矩形：用一张小图放大，代替 tilesprite。 //
// Una tilesprite crea una tela grande quanto lei (es. 6120x1080 px) e rallenta l'avvio; l'immagine ingrandita no. tilesprite 会创建一张跟它一样大的画布（比如 6120×1080），开头会卡；放大的图片不会。 //
function crea_rettangolo(s, immagine, x, y, larghezza, altezza) {
    let r = PP.assets.image.add(s, immagine, x, y, 0, 0);
    r.geometry.scale_x = larghezza / r.geometry.display_width;    // display_width all'inizio = larghezza dell'immagine 一开始 display_width = 图片本身的宽 //
    r.geometry.scale_y = altezza / r.geometry.display_height;
    return r;
}

// Il terreno ha un disegno che si ripete: serve la tilesprite. I colori pieni invece usano crea_rettangolo 地面的图案要重复：要用 tilesprite。纯色的东西用 crea_rettangolo //
function crea_superficie(s, immagine, x, y, larghezza, altezza) {
    if (immagine == img_terreno) {
        return PP.assets.tilesprite.add(s, immagine, x, y, larghezza, altezza, 0, 0);
    } else {
        return crea_rettangolo(s, immagine, x, y, larghezza, altezza);
    }
}

function crea_blocco(s, immagine, colonna, riga, larghezza, altezza) {
    let blocco = crea_superficie(
        s,
        immagine,
        colonna * QUADRATO,    
        riga * QUADRATO,        
        larghezza * QUADRATO,   
        altezza * QUADRATO
    );
    PP.physics.add(s, blocco, PP.physics.type.STATIC);
    PP.physics.add_collider(s, personaggio, blocco);
}

function crea_piattaforma_fissa(s, colonna, riga, larghezza) {
    let piattaforma = crea_rettangolo(s, img_piattaforma, colonna * QUADRATINO, riga * QUADRATINO, larghezza * QUADRATINO, QUADRATINO);
    piattaforma.visibility.hidden = true;   // la parte solida non si vede, si vede il disegno della città 实心部分看不见，看到的是城市平台的图 //
    PP.physics.add(s, piattaforma, PP.physics.type.STATIC);
    PP.physics.add_collider(s, personaggio, piattaforma);
    disegna_piattaforma_citta(s, colonna, riga, larghezza);
}

// Disegna una piattaforma della città a pezzi da 6 quadratini (e uno da 3 se avanza): 用 6 小格的段拼城市平台（剩下 3 格就用 3 格的段）： //
// es. larghezza 12 = 6 + 6, larghezza 9 = 6 + 3. La larghezza deve essere un multiplo di 3 例如宽 12 = 6 + 6，宽 9 = 6 + 3。宽度要是 3 的倍数 //
function disegna_piattaforma_citta(s, colonna, riga, larghezza) {
    let c = colonna;
    let resto = larghezza;   // quanti quadratini mancano da disegnare 还剩几个小格没画 //
    while (resto > 0) {
        let pezzo = 6;
        if (resto < 6) {
            pezzo = 3;
        }
        let x = c * QUADRATINO;
        let y = riga * QUADRATINO;   // il bordo alto della piattaforma, dove appoggia il personaggio 平台的上边，也就是角色踩的地方 //

        // Pavimento: il bordo alto del disegno è dove si cammina 底面：图片的上边就是走路的地方 //
        let base = PP.assets.image.add(s, img_citta_base[pezzo], x, y, 0, 0);
        base.geometry.scale_x = SCALA_PIXEL;
        base.geometry.scale_y = SCALA_PIXEL;

        // Ringhiera: appoggiata sopra il pavimento (pivot in basso). È creata dopo il personaggio, quindi gli sta davanti 扶手：放在底面上面（锚点在下边）。它比角色后创建，所以挡在角色前面 //
        let ringhiera = PP.assets.image.add(s, img_citta_ringhiera[pezzo], x, y, 0, 1);
        ringhiera.geometry.scale_x = SCALA_PIXEL;
        ringhiera.geometry.scale_y = SCALA_PIXEL;

        c += pezzo;
        resto -= pezzo;
    }
}

function crea_piattaforma_a_tempo(s, colonna, riga, larghezza) {
    let piattaforma = crea_rettangolo(s, img_piattaforma_tempo, colonna * QUADRATINO, riga * QUADRATINO, larghezza * QUADRATINO, QUADRATINO);
    PP.physics.add(s, piattaforma, PP.physics.type.STATIC);
    // Salviamo il collider: ci servirà per toglierlo quando la piattaforma sparisce 把碰撞保存下来：平台消失时要用它把碰撞去掉 //
    piattaforma.collider = PP.physics.add_collider(s, personaggio, piattaforma);
    // Stato: "ferma" (normale), "attesa" (trema per 0,5 s), "rotta" (i pezzi cadono), "sparita" 状态：正常 / 抖动 0.5 秒 / 碎掉（碎块在掉） / 消失 //
    piattaforma.stato = "ferma";
    piattaforma.x_iniziale = piattaforma.geometry.x;   // posizione di partenza, per farla tremare 原来的位置，抖动时要用 //
    piattaforma.tempo_inizio = 0;   // quando è iniziato lo stato attuale 当前状态开始的时间 //
    piattaforme_a_tempo.push(piattaforma);
}

// Il personaggio sta in piedi sopra questa piattaforma? 角色是不是站在这块平台上 //
function sta_sopra(piattaforma) {
    let bordo_sx = personaggio.geometry.x - L_PERSONAGGIO / 2;
    let bordo_dx = personaggio.geometry.x + L_PERSONAGGIO / 2;
    let piedi = personaggio.geometry.y + a_attuale / 2;
    let sinistra = piattaforma.geometry.x;
    let destra = piattaforma.geometry.x + piattaforma.geometry.display_width;
    let sopra = piattaforma.geometry.y;

    return PP.physics.is_on_ground(personaggio)
        && Math.abs(piedi - sopra) < 5                 // i piedi toccano il bordo alto 脚贴着平台上边 //
        && bordo_dx > sinistra && bordo_sx < destra;  // in orizzontale è sopra 横向在平台范围里 //
}

// La piattaforma si rompe: sparisce e al suo posto appaiono due metà che cadono 平台碎掉：原来的平台消失，换成两半往下掉 //
function rompi_piattaforma(s, p) {
    PP.physics.remove_collider_or_overlap(s, p.collider);   // il personaggio non ci sta più sopra 角色不能再站在上面 //
    p.visibility.hidden = true;

    let meta = p.geometry.display_width / 2;    // larghezza di ogni metà 每一半的宽度 //
    let altezza = p.geometry.display_height;
    p.pezzi = [];

    // Due metà: la prima va a sinistra (-1), la seconda a destra (+1) 两半：第一块往左（-1），第二块往右（+1） //
    let direzioni = [-1, 1];
    for (let k = 0; k < 2; k++) {
        // Pivot al centro (0,5): così ruota intorno al suo centro 锚点在中心（0.5）：这样它绕着自己的中心转 //
        let cx = p.geometry.x + meta * k + meta / 2;
        let cy = p.geometry.y + altezza / 2;
        let pezzo;
        if (p.disegno) {
            // Tubo o piattaforma vecchia: le due metà del disegno (p.img_sx e p.img_dx) 水管或旧平台：用小图的左右两半（p.img_sx 和 p.img_dx） //
            p.disegno.visibility.hidden = true;
            let immagine = p.img_sx;
            if (k == 1) {
                immagine = p.img_dx;
            }
            cy = p.disegno.geometry.y + p.disegno.geometry.display_height / 2;   // centro del disegno 图片的中心 //
            pezzo = PP.assets.image.add(s, immagine, cx, cy, 0.5, 0.5);
            pezzo.geometry.scale_x = meta / pezzo.geometry.display_width;
            pezzo.geometry.scale_y = SCALA_PIXEL;
        } else {
            pezzo = PP.assets.tilesprite.add(s, img_piattaforma_tempo, cx, cy, meta, altezza, 0.5, 0.5);
        }
        pezzo.x0 = cx;
        pezzo.y0 = cy;
        pezzo.direzione = direzioni[k];
        p.pezzi.push(pezzo);
    }
}

// Ogni frame aggiorna tutte le piattaforme a tempo 每一帧更新所有限时平台 //
function aggiorna_piattaforme_a_tempo(s) {
    let adesso = PP.timers.get_time(s);

    for (let i = 0; i < piattaforme_a_tempo.length; i++) {
        let p = piattaforme_a_tempo[i];
        let passato = adesso - p.tempo_inizio;   // da quanto tempo è nello stato attuale 当前状态已经过了多久 //

        if (p.stato == "ferma") {
            // Il personaggio ci sale sopra: parte il conto alla rovescia 角色站上去：开始倒数 //
            if (sta_sopra(p)) {
                p.stato = "attesa";
                p.tempo_inizio = adesso;
            }
        } else if (p.stato == "attesa") {
            // Trema a destra e sinistra di 2 pixel: avvisa che si sta per rompere 左右抖 2 像素：提醒它快碎了 //
            if (Math.floor(passato / 50) % 2 == 0) {
                p.geometry.x = p.x_iniziale + 2;
            } else {
                p.geometry.x = p.x_iniziale - 2;
            }
            if (p.disegno) {
                p.disegno.geometry.x = p.geometry.x;   // se è un tubo, trema anche il disegno 如果是水管，图片也一起抖 //
            }
            // Dopo 0,5 secondi si rompe 0.5 秒后碎掉 //
            if (passato > TEMPO_SOPRA) {
                p.geometry.x = p.x_iniziale;
                rompi_piattaforma(s, p);
                p.stato = "rotta";
                p.tempo_inizio = adesso;
            }
        } else if (p.stato == "rotta") {
            // I due pezzi cadono sempre più veloci, si allontanano, ruotano e diventano trasparenti 两块碎片越掉越快、往两边分开、旋转、变透明 //
            let secondi = passato / 1000;
            for (let k = 0; k < p.pezzi.length; k++) {
                let pezzo = p.pezzi[k];
                pezzo.geometry.x = pezzo.x0 + pezzo.direzione * VEL_PEZZI_X * secondi;
                pezzo.geometry.y = pezzo.y0 + 0.5 * GRAVITA_PEZZI * secondi * secondi;   // caduta con accelerazione 加速下落 //
                pezzo.geometry.angle = pezzo.direzione * 90 * secondi;                    // ruota 旋转 //
                pezzo.visibility.alpha = Math.max(0, 1 - passato / TEMPO_CADUTA);
            }
            // Finito: togliamo i pezzi dal gioco 结束：把碎块从游戏里删掉 //
            if (passato > TEMPO_CADUTA) {
                for (let k = 0; k < p.pezzi.length; k++) {
                    PP.assets.destroy(p.pezzi[k]);
                }
                p.pezzi = [];
                p.stato = "sparita";
            }
        }
        // Stato "sparita": non succede più niente, la piattaforma non ricompare 状态 "sparita"：什么都不做，平台不会再出现 //
    }
}

// Casa del villager: piccola nel file (96x96), ingrandita qui come il villager (x3,75 = 360x360, cioè 3x3 quadrati) 村民的房子：文件里是小图（96×96），在这里和村民一样放大（×3.75 = 360×360，也就是 3×3 格） //
function crea_casa_npc(s, colonna_villager) {
    // Nel disegno il villager sta 40 pixel dal bordo sinistro della casa: 40 x 3,75 = 150 在画里村民离房子左边 40 像素：40 × 3.75 = 150 //
    let x = colonna_villager * QUADRATO - 40 * SCALA_PIXEL;
    // Pivot (0, 1) = angolo in basso a sinistra, appoggiato sul terreno 锚点 (0, 1) = 左下角，贴在地面上 //
    let casa = PP.assets.image.add(s, img_casa_npc, x, Y_TERRENO, 0, 1);
    casa.geometry.scale_x = SCALA_PIXEL;
    casa.geometry.scale_y = SCALA_PIXEL;
}

function crea_villager(s, colonna, riga) {
    // Sprite invece di immagine, così può animarsi 用精灵代替图片，才能动 //
    let villager = PP.assets.sprite.add(s, img_villager, colonna * QUADRATO, riga * QUADRATO, 0, 0);
    villager_npc = villager;   // lo ricordiamo per sapere dove si trova 记下来，才知道村民在哪 //
    // Animazione "fermo": fotogrammi 0 e 1, 2 al secondo, ripetuta all'infinito (-1) 待机动画：第 0、1 帧，每秒 2 帧，无限循环（-1） //
    PP.assets.sprite.animation_add(villager, "fermo", 0, 1, 2, -1);
    PP.assets.sprite.animation_play(villager, "fermo");
}

// Tubo: sopra un tetto solido, sotto un passaggio basso 管子：上面是实心的管顶，下面是矮通道 //
function crea_tubo(s, colonna, riga, larghezza) {
    let x = colonna * QUADRATO;
    let y = riga * QUADRATO;
    let l = larghezza * QUADRATO;

    // Tetto solido: alto 120 - 80 = 40 pixel 实心管顶：高 120 - 80 = 40 像素 //
    let tetto = crea_rettangolo(s, img_tubo, x, y, l, QUADRATO - A_PASSAGGIO);
    PP.physics.add(s, tetto, PP.physics.type.STATIC);
    PP.physics.add_collider(s, personaggio, tetto);
    tubi.push(tetto);   // aggiungi il tetto all'elenco 把管顶放进清单 //

    // Passaggio: solo immagine, semitrasparente così si vede il personaggio dentro 通道：只有图片，半透明，才能看到里面的角色 //
    let dentro = crea_rettangolo(s, img_tubo_dentro, x, y + QUADRATO - A_PASSAGGIO, l, A_PASSAGGIO);
    dentro.visibility.alpha = 0.5;
}

function crea_ossa(s, colonna, riga, larghezza) {
    let ossa = crea_rettangolo(s, img_ossa, colonna * QUADRATINO, riga * QUADRATINO, larghezza * QUADRATINO, 2 * QUADRATINO);
    // DYNAMIC e non STATIC: un oggetto STATIC non si può muovere 用 DYNAMIC 不用 STATIC：STATIC 的东西是动不了的 //
    PP.physics.add(s, ossa, PP.physics.type.DYNAMIC);
    PP.physics.set_immovable(ossa, true);       // il personaggio non lo spinge via 角色推不动它 //
    PP.physics.set_allow_gravity(ossa, false);  // non cade da solo per la gravità 不会自己因为重力掉下去 //
    PP.physics.add_collider(s, personaggio, ossa);
    ossa.y_iniziale = ossa.geometry.y;          // ricordiamo la posizione di partenza 记住原来的位置 //
    ossa_elenco.push(ossa);
}

// Il personaggio è sopra alle ossa? Più "largo" di sta_sopra: 角色是不是站在骨头上？比 sta_sopra 宽松： //
// mentre le ossa scendono, il personaggio per un attimo si stacca (cade dietro di loro) e is_on_ground diventa false. 骨头往下沉时，角色会有一瞬间离开骨头（跟在后面往下掉），is_on_ground 会变成 false。 //
// Se usassimo sta_sopra le ossa si fermerebbero e ripartirebbero ogni frame (tremolio). 如果用 sta_sopra，骨头会每一帧停一下、动一下（就会抽搐）。 //
function sopra_le_ossa(ossa) {
    let bordo_sx = personaggio.geometry.x - L_PERSONAGGIO / 2;
    let bordo_dx = personaggio.geometry.x + L_PERSONAGGIO / 2;
    let piedi = personaggio.geometry.y + a_attuale / 2;
    let sopra = ossa.geometry.y;
    let non_sale = PP.physics.get_velocity_y(personaggio) >= 0;   // se sta saltando verso l'alto non conta 正在往上跳就不算 //

    return non_sale
        && piedi >= sopra - 15 && piedi <= sopra + 5             // i piedi sono vicini al bordo alto (anche un po' staccati) 脚在骨头上边附近（离开一点点也算） //
        && bordo_dx > ossa.geometry.x && bordo_sx < ossa.geometry.x + ossa.geometry.display_width;
}

// Ogni frame: le ossa scendono se ci sei sopra, risalgono se scendi 每一帧：站在上面骨头就下沉，离开就浮回来 //
function aggiorna_ossa(s) {
    for (let i = 0; i < ossa_elenco.length; i++) {
        let ossa = ossa_elenco[i];
        let y_massima = ossa.y_iniziale + MAX_AFFONDA_OSSA;   // posizione più bassa 最低位置 //

        if (sopra_le_ossa(ossa)) {
            // Il personaggio è sopra: affonda 角色站在上面：下沉 //
            if (ossa.geometry.y < y_massima) {
                PP.physics.set_velocity_y(ossa, VEL_AFFONDA_OSSA);
            } else {
                PP.physics.set_velocity_y(ossa, 0);
                ossa.geometry.y = y_massima;
            }
        } else {
            // Nessuno sopra: si ferma dove si trova, non risale più 上面没人：停在原地，不再浮回来 //
            PP.physics.set_velocity_y(ossa, 0);
        }
    }
}

// Casa scura del secondo NPC: disegno 96x96 ingrandito 3,75 = 360x360 (3x3 quadrati), appoggiato sul terreno 第二个 NPC 的黑房子：96×96 放大 3.75 倍 = 360×360（3×3 格），立在地面上 //
function crea_casa_occhi(s, colonna) {
    casa_occhi = PP.assets.sprite.add(s, img_casa_occhi, colonna * QUADRATO, Y_TERRENO, 0, 1);   // pivot (0, 1) = angolo in basso a sinistra 左下角 //
    casa_occhi.geometry.scale_x = SCALA_PIXEL;
    casa_occhi.geometry.scale_y = SCALA_PIXEL;
    // Fotogrammi: 0 chiusi, 1 a metà, 2 aperti, 3 a metà, 4 chiusi 帧：0 闭着，1 半睁，2 睁开，3 半睁，4 闭着 //
    PP.assets.sprite.animation_add(casa_occhi, "chiusi", 0, 0, 1, 0);
    PP.assets.sprite.animation_add(casa_occhi, "apri", 0, 2, 6, 0);     // si aprono e restano aperti 睁开并保持睁开 //
    PP.assets.sprite.animation_add(casa_occhi, "chiudi", 2, 4, 6, 0);   // il contrario: si chiudono 反过来：闭上 //
    PP.assets.sprite.animation_play(casa_occhi, "chiusi");
}

// Le informazioni dei due NPC, così le stesse funzioni del dialogo vanno bene per tutti e due 两个 NPC 的信息，这样同一套对话函数两个都能用 //
// x, y = il punto a cui ci si deve avvicinare; sprite = chi ha l'animazione degli occhi (null = nessuna) x、y 是要靠近的位置；sprite 是有眼睛动画的那个（null = 没有） //
function prepara_npc() {
    npc_villager = {
        nome: NOME_VILLAGER,
        frasi: FRASI_VILLAGER,
        x: villager_npc.geometry.x + QUADRATO / 2,
        y: villager_npc.geometry.y + QUADRATO / 2,
        distanza: DISTANZA_DIALOGO,
        sprite: null,
        stato: "libero"   // "libero" = si può parlare, "finito" = già parlato "libero" 可以对话，"finito" 已经说过了 //
    };
    npc_occhi = {
        nome: NOME_OCCHI,
        frasi: FRASI_OCCHI,
        x: COLONNA_CASA_OCCHI * QUADRATO + 38 * SCALA_PIXEL,   // centro della porta: 38 pixel dal bordo sinistro del disegno 门的中间：离图左边 38 像素 //
        y: Y_TERRENO - QUADRATO / 2,
        distanza: 200,
        sprite: casa_occhi,
        stato: "libero"
    };
}

// tipo: "verde" (bevibile, toglie vita), "tossica" (uccide subito, non bevibile), "oasi" (bevibile, non fa male) //
// tipo（种类）："verde" 绿水（能喝，会扣血）、"tossica" 毒水（一碰就死，不能喝）、"oasi" 绿洲水（能喝，不伤人） //
function crea_acqua(s, colonna, riga, larghezza, altezza, tipo) {
    // Scegli l'immagine in base al tipo 根据种类选图片 //
    let immagine = img_verde;
    if (tipo == "tossica") {
        immagine = img_acqua_tossica;
    } else if (tipo == "oasi") {
        immagine = img_oasi;
    }

    let pozza = crea_rettangolo(s, immagine, colonna * QUADRATO, riga * QUADRATO, larghezza * QUADRATO, altezza * QUADRATO);
    // Salva il tipo dentro la pozza, così gestisci_pozze sa come comportarsi 把种类存进这块水里，gestisci_pozze 才知道该怎么处理 //
    pozza.tipo = tipo;
    // Nessuna fisica: il personaggio non sta sopra l'acqua, ci entra dentro 不加碰撞：角色不会站在水面上，而是会掉进水里 //
    pozze.push(pozza);
    // Fondo invisibile sotto la pozza: il personaggio si ferma dentro l'acqua e non cade fuori dal mondo 水下面放一块看不见的底：角色停在水里，不会掉出地图 //
    let fondo = crea_rettangolo(s, img_verde, colonna * QUADRATO, (riga + altezza) * QUADRATO, larghezza * QUADRATO, QUADRATO);   // subito sotto l'acqua 紧贴在水的下面 //
    fondo.visibility.hidden = true;    // non si vede, ma blocca lo stesso 看不见，但照样能挡住角色 //
    PP.physics.add(s, fondo, PP.physics.type.STATIC);
    PP.physics.add_collider(s, personaggio, fondo);
}

function crea_acqua_piccola(s, colonna, riga, larghezza, nascosta) {
    let pozza = crea_rettangolo(s, img_verde, colonna * QUADRATINO, riga * QUADRATINO, larghezza * QUADRATINO, 26);
    if (nascosta) {
        pozza.visibility.hidden = true;   // c'è, ma non si vede (l'acqua è già disegnata) 水还在，只是看不见（水已经画在图上了） //
    }
    pozza.tipo = "verde";   // anche questa è acqua verde 这片也是绿水 //
    pozze.push(pozza);

    // Fondo invisibile sotto l'acqua: il personaggio affonda di 26 pixel e poi si ferma 水下面看不见的底：角色沉下 26 像素后停住 //
    let fondo = crea_rettangolo(s, img_verde, colonna * QUADRATINO, riga * QUADRATINO + 26, larghezza * QUADRATINO, QUADRATINO);   // subito sotto l'acqua 紧贴在水的下面 //
    fondo.visibility.hidden = true;    // non si vede, ma blocca lo stesso 看不见，但照样能挡住角色 //
    PP.physics.add(s, fondo, PP.physics.type.STATIC);
    PP.physics.add_collider(s, personaggio, fondo);
}

// Solo immagine, senza fisica: il personaggio non si ferma sopra (in quadratini) 只有图片、没有物理：角色不会被它挡住（用小格子算） //
function crea_immagine_piccola(s, immagine, colonna, riga, larghezza, altezza) {
    crea_superficie(s, immagine, colonna * QUADRATINO, riga * QUADRATINO, larghezza * QUADRATINO, altezza * QUADRATINO);
}

// Blocco invisibile che ferma il personaggio (in quadratini) 看不见但能挡住角色的方块（用小格子算） //
function crea_solido_invisibile(s, colonna, riga, larghezza, altezza) {
    let solido = crea_rettangolo(s, img_verde, colonna * QUADRATINO, riga * QUADRATINO, larghezza * QUADRATINO, altezza * QUADRATINO);
    solido.visibility.hidden = true;
    PP.physics.add(s, solido, PP.physics.type.STATIC);
    PP.physics.add_collider(s, personaggio, solido);
}

// Disegna un pezzo di terreno del deserto, quadrato per quadrato (solo immagine, senza fisica) 一格一格画沙漠地面（只有图片，没有碰撞） //
// superficie = true: la prima riga ha il bordo marrone sopra superficie = true：第一行上面有棕色的边 //
// bordo_sx / bordo_dx = true: il bordo laterale, dove il terreno finisce (vicino all'acqua) bordo_sx / bordo_dx = true：地面结束的地方（挨着水）画侧边 //
function crea_terreno_deserto(s, colonna, riga, larghezza, altezza, superficie, bordo_sx, bordo_dx) {
    for (let r = 0; r < altezza; r++) {
        for (let c = 0; c < larghezza; c++) {
            let immagine = img_deserto_base;
            if (r == 0 && superficie) {
                immagine = img_deserto_sopra;
                if (c == 0 && bordo_sx) {
                    immagine = img_deserto_sopra_sx;
                }
                if (c == larghezza - 1 && bordo_dx) {
                    immagine = img_deserto_sopra_dx;
                }
            } else {
                // Righe sotto la superficie: ai lati il bordo laterale 表面下面的几行：两边画侧边 //
                if (c == 0 && bordo_sx) {
                    immagine = img_deserto_sinistra;
                }
                if (c == larghezza - 1 && bordo_dx) {
                    immagine = img_deserto_destra;
                }
            }
            let quadrato = PP.assets.image.add(s, immagine, (colonna + c) * QUADRATO, (riga + r) * QUADRATO, 0, 0);
            quadrato.geometry.scale_x = SCALA_PIXEL;   // 32 x 3,75 = 120 //
            quadrato.geometry.scale_y = SCALA_PIXEL;
        }
    }
}

// Un solo quadrato del deserto (solo immagine) 单独一格沙漠方块（只有图片） //
function quadrato_deserto(s, immagine, colonna, riga) {
    let quadrato = PP.assets.image.add(s, immagine, colonna * QUADRATO, riga * QUADRATO, 0, 0);
    quadrato.geometry.scale_x = SCALA_PIXEL;
    quadrato.geometry.scale_y = SCALA_PIXEL;
}

// Blocco solido ma invisibile, misurato in quadrati grandi (120) 看不见但是实心的块，用大格（120）计算 //
function crea_blocco_invisibile(s, colonna, riga, larghezza, altezza) {
    // Un quadrato grande = 3 quadratini (120 = 3 x 40): usiamo la funzione che c'è già 一个大格 = 3 个小格（120 = 3 × 40）：直接用已有的函数 //
    crea_solido_invisibile(s, colonna * 3, riga * 3, larghezza * 3, altezza * 3);
}

// Blocco di terreno del deserto: solido come crea_blocco, ma disegnato con i quadrati del deserto 沙漠地面块：和 crea_blocco 一样实心，但用沙漠地砖来画 //
function crea_blocco_deserto(s, colonna, riga, larghezza, altezza, bordo_sx, bordo_dx) {
    crea_blocco_invisibile(s, colonna, riga, larghezza, altezza);
    crea_terreno_deserto(s, colonna, riga, larghezza, altezza, true, bordo_sx, bordo_dx);
}

// ===== Sotterraneo 地下 =====

// Muro di mattoni dietro a tutto il sotterraneo: dalla colonna 80 alla 123, dalla riga 4 fin sotto il livello (per la caduta nel vuoto) 地下全部的砖墙背景：从第 80 列到第 123 列，从第 4 行一直到关卡下面（掉进空洞时能看到） //
// Il disegno è 64x32, ingrandito 3,75 volte = 240x120 (2 quadrati x 1) 小图 64×32，放大 3.75 倍 = 240×120（2 格宽 1 格高） //
function crea_muro_sotterraneo(s) {
    for (let x = 80 * QUADRATO; x < 124 * QUADRATO; x += 2 * QUADRATO) {
        for (let y = 4 * QUADRATO; y < A_LIVELLO + PROFONDITA_CADUTA; y += QUADRATO) {
            let mattoni = PP.assets.image.add(s, img_muro_sotterraneo, x, y, 0, 0);
            mattoni.geometry.scale_x = SCALA_PIXEL;
            mattoni.geometry.scale_y = SCALA_PIXEL;
        }
    }
    // Il pezzo che mancava: colonna 122, riga 4, all'uscita (disegno 32x32 x 3,75 = 120) 补上缺的那一格：第 122 列第 4 行，出口那里（32×32 × 3.75 = 120） //
    let angolo = PP.assets.image.add(s, img_muro_angolo, 122 * QUADRATO, 4 * QUADRATO, 0, 0);
    angolo.geometry.scale_x = SCALA_PIXEL;
    angolo.geometry.scale_y = SCALA_PIXEL;

    // Ragnatele sul muro, sotto i tubi fissi e negli angoli in alto (in pixel del mondo) 墙上的蜘蛛网：挂在固定水管下面和上面的角落（世界像素） //
    crea_ragnatela(s, 0, 122 * QUADRATO - 64, 4 * QUADRATO, false);   // angolo in alto a destra 右上角 //
    crea_ragnatela(s, 0, 81 * QUADRATO, 4 * QUADRATO, true);          // angolo in alto a sinistra (girata) 左上角（左右翻转） //
    crea_ragnatela(s, 1, 276 * QUADRATINO + 60, 27 * QUADRATINO, false);   // sotto il tubo della colonna 276 挂在第 276 列水管下面 //
    crea_ragnatela(s, 1, 321 * QUADRATINO + 120, 23 * QUADRATINO, false);  // sotto il tubo della colonna 321 挂在第 321 列水管下面 //
    crea_ragnatela(s, 2, 261 * QUADRATINO + 40, 25 * QUADRATINO, false);   // sotto il tubo della colonna 261 挂在第 261 列水管下面 //
    crea_ragnatela(s, 3, 341 * QUADRATINO + 100, 24 * QUADRATINO, false);  // sotto il tubo della colonna 341 挂在第 341 列水管下面 //

    // Buio: un rettangolo nero semitrasparente sopra il muro (ma sotto a personaggio e piattaforme) 变暗：在墙上面盖一个半透明的黑色矩形（但在角色和平台下面） //
    let buio = crea_rettangolo(s, img_buio, 80 * QUADRATO, 4 * QUADRATO, 44 * QUADRATO, A_LIVELLO + PROFONDITA_CADUTA - 4 * QUADRATO);
    buio.visibility.alpha = BUIO_SOTTERRANEO;

    // Lampade sul soffitto (riga 4), sopra al buio così si vedono bene 灯在天花板上（第 4 行），在变暗层上面，所以会很亮 //
    for (let i = 0; i < LUCI.length; i++) {
        let x = LUCI[i][0] * QUADRATINO + LUCI[i][2];
        let y_tubo = LUCI[i][1] * QUADRATINO;   // bordo alto del tubo 水管的上边 //
        crea_luce(s, x, 4 * QUADRATO, y_tubo);
    }
}

// Una lampada che lampeggia. x = centro, y = soffitto (la lampadina è in alto al centro del disegno), 一盏会闪的灯。x 是中心，y 是天花板（灯泡在图的上方中间）， //
// y_fine = dove deve arrivare la luce: allunghiamo il disegno in verticale così il cono finisce lì y_fine = 光要照到的地方：把图竖着拉长，让光锥正好在那里结束 //
function crea_luce(s, x, y, y_fine) {
    let luce = PP.assets.sprite.add(s, img_luce, x, y, 0.5, 0);
    luce.geometry.scale_x = SCALA_PIXEL;   // 128 x 3,75 = 480 px //
    luce.geometry.scale_y = (y_fine - y) / ALTEZZA_CONO;
    // 22 fotogrammi a 10 al secondo = il ciclo dura 2,2 secondi, poi ricomincia 22 帧，每秒 10 帧 = 一轮 2.2 秒，然后重新开始 //
    PP.assets.sprite.animation_add(luce, "lampeggia", 0, 21, 10, -1);
    PP.assets.sprite.animation_play(luce, "lampeggia");
    // Fusione "ADD" di Phaser (PoliPhaser non ce l'ha): la luce schiarisce i colori sotto, come una luce vera Phaser 的 "ADD" 混合（PoliPhaser 没有）：光会把下面的颜色变亮，像真的光一样 //
    luce.ph_obj.setBlendMode(Phaser.BlendModes.ADD);
}

// Una ragnatela: numero = quale disegno (0-3), x e y = angolo in alto a sinistra, girata = specchiata 一个蜘蛛网：numero 是第几张图（0～3），x、y 是左上角，girata 表示左右翻转 //
function crea_ragnatela(s, numero, x, y, girata) {
    let ragnatela = PP.assets.image.add(s, img_ragnatele[numero], x, y, 0, 0);
    ragnatela.geometry.scale_x = SCALA_PIXEL;
    ragnatela.geometry.scale_y = SCALA_PIXEL;
    ragnatela.geometry.flip_x = girata;
}

// Disegna un tubo largo "larghezza_px" con la piattaforma che parte da (x, y) 画一根宽 larghezza_px 的水管，平台从 (x, y) 开始 //
// righe_sopra: nel disegno il tubo vero comincia qualche riga più in basso (sopra ci sono i bordi delle giunture): alziamo il disegno di righe_sopra x 3,75
// righe_sopra：小图里水管本体要往下几行才开始（上面是接口的边）：把图往上挪 righe_sopra × 3.75，水管就刚好和平台对齐 //
function disegna_tubo(s, immagine, x, y, larghezza_px, righe_sopra) {
    let tubo = PP.assets.image.add(s, immagine, x, y - righe_sopra * SCALA_PIXEL, 0, 0);
    tubo.geometry.scale_x = larghezza_px / tubo.geometry.display_width;   // display_width all'inizio = larghezza del disegno 一开始 display_width = 小图的宽 //
    tubo.geometry.scale_y = SCALA_PIXEL;
    return tubo;
}

// Piattaforma fissa a forma di tubo (misure in quadratini, come crea_piattaforma_fissa) 水管样子的固定平台（按小格算，和 crea_piattaforma_fissa 一样） //
// tipo: "dritto", "gomito" o "lungo" tipo：水管的种类 //
function crea_tubo_fisso(s, colonna, riga, larghezza, tipo) {
    crea_solido_invisibile(s, colonna, riga, larghezza, 1);   // la parte solida non si vede, si vede il tubo 实心部分看不见，看到的是水管 //
    disegna_tubo(s, img_tubi[tipo][larghezza], colonna * QUADRATINO, riga * QUADRATINO, larghezza * QUADRATINO, RIGHE_SOPRA_TUBO[tipo]);
}

// Piattaforma che si rompe, a forma di tubo 会碎的水管平台 //
function crea_tubo_a_tempo(s, colonna, riga, larghezza, tipo) {
    crea_piattaforma_a_tempo(s, colonna, riga, larghezza);
    let p = piattaforme_a_tempo[piattaforme_a_tempo.length - 1];   // quella appena creata 刚刚创建的那个 //
    p.visibility.hidden = true;
    p.disegno = disegna_tubo(s, img_tubi[tipo][larghezza], colonna * QUADRATINO, riga * QUADRATINO, larghezza * QUADRATINO, RIGHE_SOPRA_TUBO[tipo]);
    // Le due metà da usare quando si rompe 碎掉时用的左右两半 //
    p.img_sx = img_tubi_sx[tipo][larghezza];
    p.img_dx = img_tubi_dx[tipo][larghezza];
}

// Piattaforma della città che si rompe: vecchia e arrugginita. Larga 4,5 quadratini = 180 px (48 x 3,75) 城市里会碎的平台：又旧又生锈。宽 4.5 小格 = 180 像素（48 × 3.75） //
function crea_piattaforma_vecchia(s, colonna, riga) {
    crea_piattaforma_a_tempo(s, colonna, riga, 4.5);
    let p = piattaforme_a_tempo[piattaforme_a_tempo.length - 1];   // quella appena creata 刚刚创建的那个 //
    p.visibility.hidden = true;   // la parte solida non si vede 实心部分看不见 //
    // Disegno: la ringhiera è alta 7 pixel sopra al pavimento (7 x 3,75 = 26,25 px), così si cammina sul pavimento 图：扶手在底面上方 7 像素（7 × 3.75 = 26.25 像素），这样角色走在底面上 //
    // Creato dopo il personaggio, quindi la ringhiera gli sta davanti 比角色后创建，所以扶手挡在角色前面 //
    p.disegno = PP.assets.image.add(s, img_citta_vecchia, colonna * QUADRATINO, riga * QUADRATINO - 7 * SCALA_PIXEL, 0, 0);
    p.disegno.geometry.scale_x = SCALA_PIXEL;
    p.disegno.geometry.scale_y = SCALA_PIXEL;
    p.img_sx = img_citta_vecchia_sx;
    p.img_dx = img_citta_vecchia_dx;
}

function crea_mappa(s) {
    // Zona del deserto: terreno disegnato con i quadrati del deserto 沙漠区：地面用沙漠地砖画 //
    // gli ultimi due valori: bordo a sinistra? bordo a destra? (dove c'è l'acqua) 最后两个值：左边有边吗？右边有边吗？（挨着水的地方） //
    crea_blocco_deserto(s,         0,  5,  8,  1, false, true);   
    crea_acqua(s,                  8,  5,  2,  1, "verde");   
    pozze[pozze.length - 1].prima = true;   // la prima pozza: solo qui appare la E sopra la testa 第一个水坑：只有这里头上会出现 E //
    crea_blocco_deserto(s,        10,  5, 12,  1, true, true);   
    // Scala del doppio salto, tutta a quadrati 二段跳的台阶，全部是方块 //
    crea_blocco_deserto(s,        13,  4,  6,  1, true, true);
    // Cima della scala alta 3 quadrati (360 px sopra il gradino): con un salto solo (~250 px) non ci si arriva, serve il doppio salto 台阶顶部高 3 格（比下面的台阶高 360 像素）：跳一次（约 250 像素）上不去，必须二段跳 //
    crea_blocco_deserto(s,        15,  1,  3,  3, true, true);
    // Dove un blocco poggia sull'altro il bordo non si deve vedere: sopra ci disegniamo sabbia normale, così sembrano un pezzo unico 两个方块叠在一起的地方不应该有边：在上面画普通的沙子，看起来就是连在一起的一整块 //
    crea_terreno_deserto(s, 15, 4, 3, 1, false, false, false);   // sotto la cima (colonne 15-17) 高台下面（第 15～17 列） //
    crea_terreno_deserto(s, 13, 5, 6, 1, false, false, false);   // sotto il gradino (colonne 13-18) 台阶下面（第 13～18 列） //
    // Negli angoli dove il bordo in alto incontra il bordo laterale: quadrato con l'angolo scuro, così i bordi si collegano 上面的边和侧边相遇的角落：用带深色斜角的方块，让两条边连起来 //
    quadrato_deserto(s, img_deserto_angolo_sx, 15, 4);   // sotto l'angolo sinistro della cima 高台左下角 //
    quadrato_deserto(s, img_deserto_angolo_dx, 17, 4);   // sotto l'angolo destro della cima 高台右下角 //
    quadrato_deserto(s, img_deserto_angolo_sx, 13, 5);   // sotto l'angolo sinistro del gradino 台阶左下角 //
    quadrato_deserto(s, img_deserto_angolo_dx, 18, 5);   // sotto l'angolo destro del gradino 台阶右下角 //
    crea_acqua(s,                 22,  5, 16,  1, "verde");   
    crea_blocco_deserto(s,        38,  5,  4,  1, true, true);
    // Prima pozza allungata (da 4 a 8 quadrati): sotto la prima piattaforma che sprofonda 第一块水加长（4 格→8 格）：在第一个会下沉的平台下面 //
    crea_acqua(s,                 42,  5,  8,  1, "verde");   
    crea_blocco_deserto(s,        50,  5, 31,  1, true, true);   // il terreno dopo inizia 4 quadrati più avanti 后面的地面往后挪 4 格 //
    // Terreno solo da vedere (senza fisica) sotto tutto il deserto, anche sotto l'acqua, fino al fondo del livello (colonne 0-80, righe 6-11): 整个沙漠下面只用来看的地面（没有碰撞），水下面也填，一直到关卡最底下（第 0～80 列，第 6～11 行）： //
    // così non si vede il vuoto azzurro sotto il terreno 这样地面下面不会露出蓝色 //
    // bordo_dx = true: a destra (colonna 80) il bordo laterale, sotto l'angolo della superficie 右边（第 80 列）画侧边，接在地面的右上角下面 //
    crea_terreno_deserto(s, 0, 6, 81, 6, false, false, true);
    crea_blocco(s, img_terreno,  81,  6,  1,  3);   
    crea_blocco(s, img_terreno,  82,  8,  1,  1);   
    crea_blocco(s, img_terreno,  82,  9,  4,  1);  
    crea_blocco(s, img_terreno,  85, 10,  1,  2);   

    crea_blocco(s, img_terreno, 121,  6,  1,  3);   
    crea_blocco(s, img_terreno, 120,  8,  1,  1);   
    crea_blocco(s, img_terreno, 117,  9,  4,  1);   
    crea_blocco(s, img_terreno, 117, 10,  1,  2);

    crea_tubo(s, 72,  4, 9);

    crea_piattaforma_fissa(s,  70, 11, 3);
    crea_piattaforma_fissa(s,  78,  8, 3);
    crea_piattaforma_fissa(s,  85, 14, 6);
    crea_piattaforma_fissa(s,  96,  9, 6);
    crea_piattaforma_fissa(s, 107, 12, 3);
    crea_piattaforma_fissa(s, 216, 11, 12);
    // Tubi del sotterraneo: l'ultimo valore è il tipo, così si alternano i disegni 地下的水管：最后一个值是种类，让不同的水管轮流出现 //
    crea_tubo_fisso(s,        261, 24,  4, "dritto");
    crea_tubo_fisso(s,        276, 26,  6, "lungo");
    // Piattaforma con la pozza: l'immagine è intera, ma è solida solo ai lati (dove non c'è acqua) 带水洼的平台：图片是完整的，但只有两边（没水的地方）是实心的 //
    disegna_tubo(s, img_tubo_acqua, 297 * QUADRATINO, 29 * QUADRATINO, 12 * QUADRATINO, 2);   // tubo intero con l'acqua dentro 装着水的整根水管 //
    crea_solido_invisibile(s, 297, 29,  2, 1);                   // lato sinistro solido 左边实心 //
    crea_solido_invisibile(s, 307, 29,  2, 1);                   // lato destro solido 右边实心 //
    crea_tubo_fisso(s,        321, 22,  6, "gomito");
    crea_tubo_fisso(s,        341, 23,  4, "lungo");

    // Pozza un po' più corta: 8 quadratini, centrata sulla piattaforma 水洼稍微缩短：8 小格，放在平台正中间 //
    crea_acqua_piccola(s, 299, 29,  8, true);   // true: l'acqua verde non si vede, c'è già quella del tubo true：绿色的水不显示，水管里已经画了水 //

    // Prima piattaforma che si rompe: divisa in 3 pezzi, ognuno si rompe da solo. Mentre sei sul secondo vedi rompersi il primo e capisci 第一组会碎的平台：拆成 3 块，每块各自碎。站在第二块上时能看到第一块碎掉，玩家就明白了 //
    // Sfalsate in altezza (basso, alto, basso): il giocatore deve saltare dall'una all'altra 高低错开（低、高、低）：玩家要从一块跳到下一块 //
    crea_piattaforma_vecchia(s, 129,  9);   // bassa: 240 px sopra il terreno, un salto basta 低：离地 240 像素，跳一次就够 //
    crea_piattaforma_vecchia(s, 135,  6);   // alta: 120 px più su della prima 高：比第一块高 120 像素 //
    crea_piattaforma_vecchia(s, 141,  9);   // di nuovo bassa: si scende 又变低：往下跳 //
    crea_tubo_a_tempo(s,        268, 21, 5, "gomito");
    crea_tubo_a_tempo(s,        288, 23, 4, "dritto");
    crea_tubo_a_tempo(s,        315, 26, 3, "lungo");
    crea_tubo_a_tempo(s,        332, 26, 4, "gomito");
    crea_tubo_a_tempo(s,        333, 18, 4, "dritto");
    crea_tubo_a_tempo(s,        347, 27, 3, "gomito");

    // Edificio: parte da riga -5 (cioè -600 px, il bordo alto del mondo) così non c'è spazio sopra per saltarci 厂房：从第 -5 行开始（-600 像素，世界的最上边），上面没有空隙，就跳不上去了 //
    crea_blocco(s, img_edificio, 76, -SPAZIO_SOPRA / QUADRATO, 51, 4 + SPAZIO_SOPRA / QUADRATO);

    // Tubo accorciato di un quadrato: la colonna 122 resta libera per salire dal sotterraneo 管子缩短一格：第 122 列空出来，才能从地下爬上来 //
    crea_tubo(s,                   123,  4,  8);      
    crea_blocco(s, img_terreno,    122,  5, 12,  1);      
    // Terreno solo da vedere (senza fisica) sotto l'uscita del sotterraneo: dal sotterraneo non si vede più il vuoto azzurro a destra 地下出口下面只用来看的地面（没有碰撞）：在地下时右边不会再露出蓝色的空白 //
    crea_superficie(s, img_terreno, 122 * QUADRATO, 6 * QUADRATO, 12 * QUADRATO, 6 * QUADRATO);
    crea_piattaforma_fissa(s, 381, 11, 12);               
    crea_acqua(s,                  134,  5,  3,  1, "verde");      
    crea_blocco(s, img_terreno,    137,  5, 24,  1);      
    // Terreno solo da vedere (senza fisica) sotto la pozza e sotto questo pezzo di terreno, fino al fondo del livello: 水坑和这段地面下面只用来看的地面（没有碰撞），一直到关卡最底下： //
    // così con lo zoom del dialogo vicino alla casa scura non si vede il vuoto azzurro 这样在黑房子旁边对话放大镜头时，不会露出下面的蓝色 //
    crea_superficie(s, img_terreno, 134 * QUADRATO, 6 * QUADRATO, 27 * QUADRATO, 6 * QUADRATO);

    crea_blocco(s, img_terreno,    156,  4,  5,  1);      
    crea_blocco(s, img_terreno,    158,  3,  5,  1);      
    crea_acqua(s,                  161,  5, 30,  1, "tossica");   // acqua tossica 毒水 //    

    // Ossa più in alto (riga 12 = y 480, prima 14 = y 560): anche quando affondano di 100 px restano sopra l'acqua (y 600) 骨头抬高了（第 12 行 = y 480，原来第 14 行 = y 560）：就算沉下 100 像素也还在水面（y 600）上面 //
    crea_ossa(s,              495, 12, 15);
    crea_ossa(s,              520, 12,  6);
    crea_ossa(s,              532, 12,  3);
    crea_ossa(s,              546, 12,  3);
    crea_ossa(s,              554, 12,  1);
    crea_ossa(s,              564, 12,  7);

    // Gradino con la pozza: immagine intera, solido solo ai lati 带水洼的台阶：图片完整，只有两边是实心的 //
    crea_immagine_piccola(s, img_terreno, 570,  9, 15, 3);       // immagine gialla intera (= 5 quadrati grandi) 完整的黄色图片（= 5 个大格） //
    crea_solido_invisibile(s, 570,  9,  2, 3);                   // lato sinistro solido 左边实心 //
    crea_solido_invisibile(s, 583,  9,  2, 3);                   // lato destro solido 右边实心 //
    crea_acqua_piccola(s, 572,  9, 11);   
    crea_blocco(s, img_terreno,    192,  4,  5,  1);      
    crea_blocco(s, img_terreno,    191,  5, 31,  1);      
    crea_acqua(s,                  222,  5,  8,  1, "oasi");      // acqua dell'oasi 绿洲水 //      
    crea_blocco(s, img_terreno,    230,  5,  2,  1);      
}

// Un pezzo della barra: immagine fissa sullo schermo, ingrandita 5 volte 血条水条的一个部件：固定在屏幕上的图片，放大 5 倍 //
function pezzo_hud(s, immagine, x, y) {
    let pezzo = PP.assets.image.add(s, immagine, x, y, 0, 0);
    pezzo.geometry.scale_x = SCALA_HUD;
    pezzo.geometry.scale_y = SCALA_HUD;
    pezzo.tile_geometry.scroll_factor_x = 0;   // non si muove con la camera 不跟着镜头动 //
    pezzo.tile_geometry.scroll_factor_y = 0;
    elementi_hud.push(pezzo);
    return pezzo;
}

// Fiala dell'acqua: dietro l'acqua scura (vuota), sopra l'acqua blu che si accorcia, davanti il vetro 水瓶：最后面是深色（空的），上面是会变短的蓝色水，最前面是玻璃 //
// La fiala è larga 48 pixel x 5 = 240, come la vecchia barra 水瓶宽 48 像素 × 5 = 240，和原来的水条一样长 //
function crea_barra_acqua(s) {
    pezzo_hud(s, img_acqua_vuota, X_INIZIO_BARRA_ACQUA + SCALA_HUD, 20);
    barra_acqua = pezzo_hud(s, img_acqua_hud, X_INIZIO_BARRA_ACQUA + SCALA_HUD, 20);
    luce_acqua = pezzo_hud(s, img_acqua_hud, X_INIZIO_BARRA_ACQUA + SCALA_HUD, 20);
    // Fusione "ADD" di Phaser (come le lampade): somma i colori, quindi la barra diventa più luminosa Phaser 的 "ADD" 混合（和灯一样）：颜色相加，水条就会变亮 //
    luce_acqua.ph_obj.setBlendMode(Phaser.BlendModes.ADD);
    luce_acqua.visibility.alpha = 0;
    pezzo_hud(s, img_fiala, X_INIZIO_BARRA_ACQUA, 20);
    aggiorna_barra_acqua();   // subito della lunghezza giusta (si parte con poca acqua) 马上显示正确的长度（一开始水不多） //
}

// Ogni frame: se l'acqua è poca, la barra si illumina e si spegne piano piano 每一帧：水少的时候，水条慢慢地一亮一暗 //
function aggiorna_luce_acqua(s) {
    if (acqua <= SOGLIA_ACQUA) {
        // Math.sin va da -1 a 1: la luce va da 0 a 0,9, un ciclo ogni 0,6 secondi circa Math.sin 在 -1 到 1 之间：光的强度在 0 到 0.9 之间变化，大约 0.6 秒一轮 //
        luce_acqua.visibility.alpha = 0.45 + 0.45 * Math.sin(PP.timers.get_time(s) / 100);
    } else {
        luce_acqua.visibility.alpha = 0;   // acqua sufficiente: niente luce 水够：不亮 //
    }
}

// Cinque cuori: sempre il contorno scuro, sopra il cuore pieno o mezzo 五颗心：深色轮廓一直在，上面盖满心或半颗心 //
function crea_barra_vita(s) {
    cuori_vita = [];
    for (let i = 0; i < VITE_MAX; i++) {
        // nel disegno i cuori sono larghi 7 pixel, uno ogni 9 pixel (9 x 5 = 45) 画里每颗心宽 7 像素，每隔 9 像素一颗（9 × 5 = 45） //
        let x = X_INIZIO_BARRA_VITA + 10 + i * 9 * SCALA_HUD;
        let y = 70;
        pezzo_hud(s, img_cuore_vuoto, x, y);
        let cuore = {
            pieno: pezzo_hud(s, img_cuore_pieno, x, y),
            mezzo: pezzo_hud(s, img_cuore_mezzo, x, y)
        };
        cuori_vita.push(cuore);
    }
    aggiorna_barra_vita();
}

function aggiorna_barra_vita() {
    for (let i = 0; i < cuori_vita.length; i++) {
        let cuore = cuori_vita[i];
        // vite = 3.5: cuori 0, 1, 2 pieni, il cuore 3 a metà, il 4 vuoto vite = 3.5：第 0、1、2 颗满，第 3 颗半颗，第 4 颗空 //
        cuore.pieno.visibility.hidden = !(vite >= i + 1);
        cuore.mezzo.visibility.hidden = !(vite >= i + 0.5 && vite < i + 1);
    }
}

function consuma_acqua(s) {
    if (stato_dialogo != "libero" || game_over) {
        return;   // mentre si parla o durante il game over l'acqua non scende 对话时或游戏结束画面时水不减少 //
    }
    if (acqua > 0) {
        acqua -= 1;
    }
    aggiorna_barra_acqua();
}

function aggiorna_barra_acqua() {
    // L'acqua blu si accorcia da destra: larghezza = 5 x (quanta acqua è rimasta) 蓝色的水从右边变短：宽度 = 5 × 剩下的比例 //
    barra_acqua.geometry.scale_x = SCALA_HUD * (acqua / ACQUA_MAX);
    luce_acqua.geometry.scale_x = barra_acqua.geometry.scale_x;   // la luce è lunga quanto l'acqua 光和水一样长 //
}

function crea_personaggio(s) {
    // Parte solida: un rettangolo invisibile, è lui che si muove e tocca le cose 实心部分：一个看不见的矩形，是它在移动、碰东西 //
    personaggio = PP.shapes.rectangle_add(s, X_PERSONAGGIO, Y_TERRENO - A_PERSONAGGIO / 2, L_PERSONAGGIO, A_PERSONAGGIO, COLORE_PERSONAGGIO, 1);
    personaggio.visibility.hidden = true;
    PP.physics.add(s, personaggio, PP.physics.type.DYNAMIC);
    PP.physics.set_collide_world_bounds(personaggio, true);
    PP.physics.set_drag_x(personaggio, ATTRITO);

    // Disegno: lo sprite segue il rettangolo. Pivot (0.5, 1) = in mezzo ai piedi 画面：精灵跟着矩形走。锚点 (0.5, 1) = 两脚中间 //
    sprite_personaggio = PP.assets.sprite.add(s, img_protagonista, X_PERSONAGGIO, Y_TERRENO, 0.5, 1);
    sprite_personaggio.geometry.scale_x = SCALA_PIXEL;   // 32 x 3,75 = 120 //
    sprite_personaggio.geometry.scale_y = SCALA_PIXEL;
    // Animazioni: nome, primo fotogramma, ultimo, fotogrammi al secondo, ripetizioni (-1 = sempre, 0 = una volta) 动画：名字、第一帧、最后一帧、每秒几帧、重复次数（-1 = 一直循环，0 = 只播一次） //
    PP.assets.sprite.animation_add(sprite_personaggio, "fermo", 0, 7, 8, -1);
    PP.assets.sprite.animation_add(sprite_personaggio, "cammina", 8, 19, 12, -1);
    PP.assets.sprite.animation_add(sprite_personaggio, "abbassa", 20, 26, 20, 0);
    PP.assets.sprite.animation_add(sprite_personaggio, "abbassato", 26, 26, 1, 0);
    PP.assets.sprite.animation_add(sprite_personaggio, "abbassato_cammina", 27, 36, 10, -1);
    // Salto (fotogrammi 37-60 = JUMP.aseprite) 跳跃（第 37～60 帧 = JUMP.aseprite） //
    PP.assets.sprite.animation_add(sprite_personaggio, "salto", 39, 41, 10, 0);          // sale: si stacca da terra e si ferma in aria 往上：离地，停在空中的姿势 //
    PP.assets.sprite.animation_add(sprite_personaggio, "caduta", 42, 42, 1, 0);          // scende 往下掉 //
    PP.assets.sprite.animation_add(sprite_personaggio, "atterra", 43, 46, 15, 0);        // tocca terra 落地 //
    PP.assets.sprite.animation_add(sprite_personaggio, "doppio_salto", 51, 54, 12, 0);   // secondo salto in aria 空中的第二跳 //
    PP.assets.sprite.animation_add(sprite_personaggio, "caduta_doppio", 55, 55, 1, 0);   // scende dopo il doppio salto 二段跳之后往下掉 //
    cambia_animazione("fermo");
}

// Fa partire un'animazione solo se è diversa da quella che sta già andando (altrimenti ricomincerebbe ogni frame) 只有换了动画才重新播放（不然每一帧都会从头开始） //
function cambia_animazione(nome) {
    if (animazione_attuale != nome) {
        PP.assets.sprite.animation_play(sprite_personaggio, nome);
        animazione_attuale = nome;
    }
}

// Ogni frame: lo sprite va dove è il personaggio e sceglie l'animazione giusta 每一帧：精灵移到角色的位置，并选对动画 //
function aggiorna_sprite_personaggio(s) {
    // Posizione: in mezzo, sotto i piedi 位置：横向中间，竖向在脚底 //
    sprite_personaggio.geometry.x = personaggio.geometry.x;
    sprite_personaggio.geometry.y = personaggio.geometry.y + a_attuale / 2;

    // Direzione: guarda dove si sta muovendo 方向：朝着移动的方向 //
    let vel_x = PP.physics.get_velocity_x(personaggio);
    if (vel_x > 20) {
        direzione = 1;
    } else if (vel_x < -20) {
        direzione = -1;
    }
    sprite_personaggio.geometry.flip_x = (direzione == -1);   // il disegno guarda a destra: a sinistra lo specchiamo 画是朝右的：朝左时左右翻转 //

    // Appena ripartito: mezzo trasparente e normale, a turno ogni 0,1 secondi 刚复活：每 0.1 秒在半透明和正常之间切换 //
    let adesso_sprite = PP.timers.get_time(s);
    if (adesso_sprite < fine_lampeggio_personaggio && Math.floor(adesso_sprite / 100) % 2 == 0) {
        sprite_personaggio.visibility.alpha = 0.3;
    } else {
        sprite_personaggio.visibility.alpha = 1;
    }

    let si_muove = Math.abs(vel_x) > 20;
    let adesso = PP.timers.get_time(s);
    if (PP.physics.is_on_ground(personaggio)) {
        tempo_ultimo_a_terra = adesso;
    }
    // "A terra" per l'animazione: anche se si è staccato da meno di 0,1 secondi (es. sulle ossa che affondano), 动画用的"在地上"：离开地面不到 0.1 秒也算（比如在下沉的骨头上）， //
    // ma non se sta salendo (ha appena saltato) 但是正在往上（刚起跳）就不算 //
    let sta_salendo = PP.physics.get_velocity_y(personaggio) < -100;
    let a_terra = (adesso - tempo_ultimo_a_terra < 100) && !sta_salendo;
    // Nel frame prima era in aria e adesso è a terra: è appena atterrato 上一帧在空中、这一帧在地上：刚刚落地 //
    if (a_terra && !era_a_terra) {
        tempo_atterraggio = adesso;
    }
    era_a_terra = a_terra;

    if (accovacciato) {
        if (si_muove) {
            cambia_animazione("abbassato_cammina");
        } else if (animazione_attuale == "abbassato_cammina") {
            cambia_animazione("abbassato");   // si ferma da abbassato 蹲着停下来 //
        } else if (animazione_attuale != "abbassato") {
            cambia_animazione("abbassa");     // si sta abbassando: si ferma sull'ultimo fotogramma 正在蹲下：播完停在最后一帧 //
        }
    } else if (!a_terra) {
        // In aria: velocità y negativa = sale, positiva = scende 在空中：y 速度是负数 = 往上，正数 = 往下 //
        let sale = PP.physics.get_velocity_y(personaggio) < 0;
        if (salti == 2) {
            if (sale) {
                cambia_animazione("doppio_salto");
            } else {
                cambia_animazione("caduta_doppio");
            }
        } else {
            if (sale) {
                cambia_animazione("salto");
            } else {
                cambia_animazione("caduta");
            }
        }
    } else if (si_muove) {
        cambia_animazione("cammina");
    } else if (adesso - tempo_atterraggio < DURATA_ATTERRAGGIO) {
        cambia_animazione("atterra");   // appena atterrato e fermo 刚落地、没在走 //
    } else {
        cambia_animazione("fermo");
    }
}

// Accovacciarsi: il personaggio diventa alto la metà 蹲下：角色变成一半高 //
function accovacciati() {
    accovacciato = true;
    a_attuale = A_ACCOVACCIATO;
    personaggio.geometry.scale_y = A_ACCOVACCIATO / A_PERSONAGGIO;   // 60 / 120 = 0.5 //
    // si rimpicciolisce verso il centro: lo spostiamo giù di 30 così i piedi restano a terra 它会往中心缩：往下挪 30，脚才会留在地上 //
    personaggio.geometry.y = personaggio.geometry.y + (A_PERSONAGGIO - A_ACCOVACCIATO) / 2;
}

// Alzarsi: torna alto 120 站起来：回到 120 高 //
function alzati() {
    accovacciato = false;
    a_attuale = A_PERSONAGGIO;
    personaggio.geometry.scale_y = 1;
    personaggio.geometry.y = personaggio.geometry.y - (A_PERSONAGGIO - A_ACCOVACCIATO) / 2;
}

// Controlla se sopra la testa c'è il tetto di un tubo 检查头上是不是有管顶 //
function sotto_un_tubo() {
    let bordo_sx = personaggio.geometry.x - L_PERSONAGGIO / 2;
    let bordo_dx = personaggio.geometry.x + L_PERSONAGGIO / 2;
    let testa = personaggio.geometry.y - a_attuale / 2;

    for (let i = 0; i < tubi.length; i++) {
        let tetto = tubi[i];
        let sinistra = tetto.geometry.x;
        let destra = tetto.geometry.x + tetto.geometry.display_width;
        let sotto_tetto = tetto.geometry.y + tetto.geometry.display_height;   // bordo basso del tetto 管顶的下边缘 //

        let dentro_x = bordo_dx > sinistra && bordo_sx < destra;              // in orizzontale è sotto il tubo 横向在管子范围里 //
        let dentro_y = testa >= sotto_tetto - 1 && testa < tetto.geometry.y + QUADRATO;   // la testa è nel passaggio 头在通道里 //

        if (dentro_x && dentro_y) {
            return true;
        }
    }
    return false;
}

// Gestisce l'accovacciarsi ogni frame 每一帧处理蹲下 //
function gestisci_accovacciamento(s) {
    let tasto_giu = PP.interactive.kb.is_key_down(s, TASTO_GIU);

    if (tasto_giu && !accovacciato && PP.physics.is_on_ground(personaggio)) {
        // tiene premuto giù, è in piedi e a terra: si accovaccia 按着↓、站着、在地上：蹲下 //
        accovacciati();
    } else if (!tasto_giu && accovacciato && !sotto_un_tubo()) {
        // ha lasciato giù, è accovacciato e sopra non c'è un tubo: si alza 松开↓、蹲着、头上没管子：站起来 //
        alzati();
    }
}

function salta(s) {
    if (PP.physics.is_on_ground(personaggio)) {
        salti = 0;
    }

    if (
        PP.interactive.kb.is_key_just_down(s, TASTO_SALTO)
        && salti < SALTI_MAX
        && !accovacciato          // da accovacciato non si salta 蹲着不能跳 //
    ) {
        PP.physics.set_velocity_y(personaggio, -VEL_SALTO);
        salti += 1;
    }
}

function cammina(s) {
    let vel = VEL_CORSA;
    if (accovacciato) {
        vel = VEL_ACCOVACCIATO;   // accovacciato: più lento 蹲着：慢一点 //
    }
    if (PP.interactive.kb.is_key_down(s, TASTO_SX)) {
        PP.physics.set_velocity_x(personaggio, -vel);
    } else if (PP.interactive.kb.is_key_down(s, TASTO_DX)) {
        PP.physics.set_velocity_x(personaggio, vel);
    } 
}

function gestisci_pozze(s) {
    let vicino_a_una_pozza = false;
    let fumetto_visibile = false;
    pozza_attuale = null;   // all'inizio di ogni frame: non è in nessuna pozza 每一帧开始时先当作不在水里 //
    let tempo_corrente = PP.timers.get_time(s);

    for (let i = 0; i < pozze.length; i++) {
        let pozza = pozze[i];
        
        let pozza_x = pozza.geometry.x;
        let pozza_y = pozza.geometry.y;
        let pozza_l = pozza.geometry.display_width;    // larghezza della pozza 水的宽
        let pozza_a = pozza.geometry.display_height;   // altezza della pozza 水的高

        let pers_x = personaggio.geometry.x;
        let pers_y = personaggio.geometry.y;

        // Bordi del personaggio (il rettangolo si posiziona dal centro) 角色的左右边和脚底（矩形按中心定位） //
        let bordo_sx = pers_x - L_PERSONAGGIO / 2;
        let bordo_dx = pers_x + L_PERSONAGGIO / 2;
        let piedi = pers_y + a_attuale / 2;

        // Sulla riva o su una piattaforma appoggiata sull'acqua: 在岸上，或者站在贴着水面的平台上： //
        // i piedi sono al massimo 45 pixel sopra la superficie (una piattaforma è alta 40) e non sotto 脚最多比水面高 45 像素（平台厚 40），也不能低于水面 //
        // e il personaggio sta fermo su qualcosa (non mentre salta) 而且角色要站在东西上（跳在空中不算） //
        let sulla_riva = piedi <= pozza_y + 5
            && piedi >= pozza_y - 45
            && PP.physics.is_on_ground(personaggio);
        // Vicino in orizzontale: al massimo 90 pixel dal bordo sinistro o destro della pozza 横向靠近：离水的左边或右边不超过 90 像素 //
        let vicino_x = bordo_dx > pozza_x - 90 && bordo_sx < pozza_x + pozza_l + 90;

        // Controllo vicinanza e se l'acqua non è al massimo
        // L'acqua tossica non si può bere 毒水不能喝 //
        let bevibile = pozza.tipo != "tossica";

        if (bevibile && sulla_riva && vicino_x) {
            let puo_bere = acqua < ACQUA_MAX;   // con l'acqua piena non serve bere 水是满的就不用喝 //

            if (puo_bere) {
                vicino_a_una_pozza = true;
                
                // Il tasto E appare sopra la testa del personaggio E 图标出现在角色头顶 //
                tasto_e_sprite.geometry.x = pers_x;
                tasto_e_sprite.geometry.y = pers_y - a_attuale / 2 - 40;
                // La E appare solo nella prima pozza e solo finché non ha mai bevuto 只在第一个水坑、而且还没喝过水时显示 E //
                if (pozza.prima && !ha_gia_bevuto) {
                    tasto_e_sprite.visibility.hidden = false;    // mostra 显示
                    fumetto_visibile = true;                     // e anche il fumetto 还有对话气泡 //
                }
            }

            // Se il giocatore preme "E", ricarica l'acqua e nasconde subito il tasto
            if (PP.interactive.kb.is_key_just_down(s, TASTO_E) && puo_bere) {
                acqua = ACQUA_MAX;
                aggiorna_barra_acqua();
                // La prima volta che beve l'acqua verde: fumetto "it hurt..." 第一次喝绿水：出现「it hurt...」气泡 //
                if (!ha_gia_bevuto && pozza.tipo == "verde") {
                    fine_fumetto_male = PP.timers.get_time(s) + DURATA_FUMETTO_MALE;
                }
                ha_gia_bevuto = true;   // ha imparato a bere: la E non serve più 学会喝水了：以后不再显示 E //
                // Solo l'acqua verde toglie mezza vita; l'oasi no 只有绿水喝了扣半条命，绿洲水不扣 //
                if (pozza.tipo == "verde") {
                    vite = Math.max(0, vite - 0.5);   // senza scendere sotto 0 最少扣到 0 //
                    aggiorna_barra_vita();
                    fai_lampeggiare_vita(s);          // i cuori lampeggiano: si capisce che fa male 爱心闪烁：让人明白喝了会受伤 //
                }
                tasto_e_sprite.visibility.hidden = true;     // nascondi 隐藏
            }
        }

        // Controllo sprofondamento e danno
        let pers_sinistra = pers_x - (L_PERSONAGGIO / 2);
        let pers_destra = pers_x + (L_PERSONAGGIO / 2);
        let pers_fondo = pers_y + (a_attuale / 2);

        // ">" e non ">=": se il personaggio tocca solo il bordo (sulla riva) non è dentro 用 ">" 不用 ">="：只是贴着水边（站在岸上）不算在水里 //
        let dentro_x = pers_destra > pozza_x && pers_sinistra < (pozza_x + pozza_l);
        // "+ 5": i piedi devono entrare davvero nell'acqua, non solo toccarla 加 5：脚要真的进到水里，只碰到水面不算 //
        let dentro_y = pers_fondo > pozza_y + 5 && pers_y < (pozza_y + pozza_a);

        if (dentro_x && dentro_y) {
            pozza_attuale = pozza;   // ricorda in quale pozza si trova 记住角色在哪块水里 //
            // Affonda lentamente, ma si può ancora saltare fuori 慢慢往下沉，但还能跳出来 //
            if (PP.physics.get_velocity_y(personaggio) > 40) {
                PP.physics.set_velocity_y(personaggio, 40);
            }

            if (pozza.tipo == "tossica") {
                // Acqua tossica: perdi una vita e torni al punto di ripartenza prima dell'acqua 毒水：掉一条命，回到毒水前的复活点 //
                ripartenza(s, "Sei caduto nell'acqua tossica!");
            } else if (pozza.tipo == "verde") {
                // Acqua verde: una vita ogni 1,5 secondi 绿水：每 1.5 秒扣一条命 //
                if (vite > 0 && (tempo_corrente - tempo_ultimo_danno > 1500)) {
                    vite = Math.max(0, vite - 1);   // senza scendere sotto 0 最少扣到 0 //
                    tempo_ultimo_danno = tempo_corrente;
                    aggiorna_barra_vita(); 
                    console.log("Sei sprofondato nella pozza! Vite rimaste: " + vite);
                }
            }
            // Oasi: si affonda, ma non fa male 绿洲水：会沉下去，但不扣血 //
        }

        // Arrivato all'oasi (sulla riva o dentro): appare il pensiero finale, una volta sola 到了绿洲（岸上或水里）：出现结尾的想法，只出现一次 //
        if (pozza.tipo == "oasi" && !finale_mostrato && vicino_x && (sulla_riva || (dentro_x && dentro_y))) {
            finale_mostrato = true;
            mostra_popup(s, TESTO_FINALE, 6000);
        }
    }

    // Il fumetto si vede solo vicino alla prima pozza, prima di bere, e non durante un dialogo 气泡只在第一个水坑旁边、喝水之前出现，对话时不出现 //
    mostra_fumetto(fumetto_visibile && stato_dialogo == "libero");
    if (fumetto_visibile) {
        sposta_fumetto(fumetto_debole);
    }

    // Se non siamo vicini a nessuna pozza o l'acqua è piena, nasconde il tasto E
    if (!vicino_a_una_pozza) {
        tasto_e_sprite.visibility.hidden = true;     // nascondi 隐藏
    }
}

// Trova il punto di ripartenza giusto: l'ultimo che sta prima del punto in cui il personaggio è morto 找到合适的复活点：死掉的位置前面、最近的那一个 //
function trova_punto_ripartenza(x) {
    let scelto = PUNTI_RIPARTENZA[0];
    for (let i = 0; i < PUNTI_RIPARTENZA.length; i++) {
        if (x > PUNTI_RIPARTENZA[i].attiva_da) {
            scelto = PUNTI_RIPARTENZA[i];   // l'elenco è in ordine, quindi alla fine resta il più vicino 清单是按顺序排的，最后留下的就是最近的 //
        }
    }
    return scelto;
}

// Il personaggio perde una vita e riappare all'ultimo punto di ripartenza 角色掉一条命，回到最后的复活点 //
function ripartenza(s, motivo) {
    vite = Math.max(0, vite - 1);
    aggiorna_barra_vita();
    console.log(motivo + " Vite rimaste: " + vite);
    if (vite <= 0) {
        return;   // era l'ultima vita: resta lì, ci pensa il game over 最后一条命：留在原地，交给游戏结束流程 //
    }
    riporta_al_punto(s);
}

// Sposta il personaggio sull'ultimo punto di ripartenza (senza togliere vite) 把角色送回最近的复活点（不扣命） //
// punto: se non lo diamo, si usa quello più vicino a dove è morto 如果没给 punto，就用离死掉位置最近的那个 //
function riporta_al_punto(s, punto) {
    if (punto == undefined) {
        punto = trova_punto_ripartenza(personaggio.geometry.x);   // in base a dove è morto 根据死掉的位置 //
    }
    if (accovacciato) {
        alzati();   // riappare in piedi 复活时是站着的 //
    }
    // Teletrasporto: usiamo reset di Phaser (PoliPhaser non ce l'ha). 传送：用 Phaser 的 reset（PoliPhaser 里没有）。 //
    // Se cambiassimo solo x e y, la fisica penserebbe che il personaggio è salito di colpo dal basso 如果只改 x 和 y，物理引擎会以为角色是从下面一下子冲上来的， //
    // e lo spingerebbe dentro al blocco sotto il punto di ripartenza. reset lo mette lì da fermo, senza "viaggio". 就会把它推进复活点下面的方块里。reset 会让它直接静止地出现在那里，没有"移动过程"。 //
    personaggio.ph_obj.body.reset(punto.x, punto.y);
    fine_lampeggio_personaggio = PP.timers.get_time(s) + 1000;   // lampeggia per 1 secondo 闪烁 1 秒 //
    PP.physics.set_velocity_x(personaggio, 0);
    PP.physics.set_velocity_y(personaggio, 0);
    direzione = 1;   // riappare girato in avanti (verso destra) 复活时朝前（朝右） //

    // Le ossa tornano alla posizione di partenza, così si può riprovare 骨头回到原来的位置，玩家可以再试一次 //
    for (let i = 0; i < ossa_elenco.length; i++) {
        PP.physics.set_velocity_y(ossa_elenco[i], 0);
        ossa_elenco[i].geometry.y = ossa_elenco[i].y_iniziale;
    }
}

//  Gestione della caduta nel vuoto solo nel tratto centrale del sotterraneo ===
function gestisci_caduta_vuoto(s) {
    let x = personaggio.geometry.x;
    let y = personaggio.geometry.y;

    // Tratto esatto nel sotterraneo: dalla fine delle scale a sinistra (10320 px) all'inizio di quelle a destra (14040 px)
    let X_INIZIO_VUOTO = 10320;
    let X_FINE_VUOTO = 14040;

    if (x > X_INIZIO_VUOTO && x < X_FINE_VUOTO) {
        // Disattiva i confini del mondo inferiori solo in questo tratto per permettere la caduta
        PP.physics.set_collide_world_bounds(personaggio, false);
        // La camera può scendere sotto il livello, così segue il personaggio che cade 镜头可以低于关卡底部，这样会跟着角色往下掉 //
        PP.camera.set_bounds(s, 0, 0, L_LIVELLO, A_LIVELLO + PROFONDITA_CADUTA);

        // Se il personaggio cade troppo in basso rispetto alle piattaforme 角色掉得太深 //
        if (y > Y_MORTE_VUOTO) {
            // Perde una vita e torna all'ultimo punto di ripartenza 掉一条命，回到最后的复活点 //
            ripartenza(s, "Sei caduto nel vuoto nel sotterraneo!");
        }
    } else {
        // Fuori da questo tratto specifico, riattiva normalmente i confini del mondo
        PP.physics.set_collide_world_bounds(personaggio, true);
        PP.camera.set_bounds(s, 0, 0, L_LIVELLO, A_LIVELLO);   // camera di nuovo dentro al livello 镜头回到关卡范围内 //
    }
}

function crea_camera(s) {
    PP.physics.set_world_bounds(s, 0, -SPAZIO_SOPRA, L_LIVELLO, A_LIVELLO + SPAZIO_SOPRA);
    PP.camera.set_bounds(s, 0, 0, L_LIVELLO, A_LIVELLO);
    PP.camera.start_follow(s, personaggio, -ANTICIPO_CAMERA, 180);
}

function aggiorna_camera(s) {
    let x = personaggio.geometry.x;
    let obiettivo;

    if (fase_game_over == "focus") {
        // Camera sul personaggio, ma il bordo basso dello schermo non scende sotto quello di prima (altrimenti sotto l'acqua si vede il vuoto azzurro)
        // 镜头对准角色，但画面下边不能比死之前更低（不然水下面会露出蓝色的空白） //
        let zoom = s.cameras.main.zoom;
        let meta_schermo = 360 / zoom;   // metà altezza dello schermo, in pixel del mondo 半个屏幕高度（世界像素） //
        let centro_y = Math.min(personaggio.geometry.y, fondo_camera_morte - meta_schermo);
        offset_camera_x = offset_camera_x + (0 - offset_camera_x) * 0.1;
        offset_camera_y = personaggio.geometry.y - centro_y;
        PP.camera.set_follow_offset(s, offset_camera_x, offset_camera_y);
        camera_da_sincronizzare = true;
        return;
    }

    if (stato_dialogo != "libero") {
        // Camera a metà tra personaggio e NPC, un po' più in basso (sopra il riquadro) 镜头放在角色和 NPC 中间，并让他们出现在对话框上面 //
        let obiettivo_x = -(npc_attuale.x - x) / 2;
        // i piedi (60 sotto il centro) appaiono a 110 px sotto il centro dello schermo 脚（中心往下 60）出现在屏幕中心往下 110 像素 //
        let obiettivo_y = -A_PERSONAGGIO / 2 + 110 / ZOOM_DIALOGO;
        offset_camera_x = offset_camera_x + (obiettivo_x - offset_camera_x) * 0.1;
        offset_camera_y = offset_camera_y + (obiettivo_y - offset_camera_y) * 0.1;
        PP.camera.set_follow_offset(s, offset_camera_x, offset_camera_y);
        camera_da_sincronizzare = true;
        return;
    }
    // Fuori dal dialogo la camera torna piano alla posizione normale 对话结束后镜头慢慢回到原来的位置 //
    offset_camera_x = offset_camera_x + (-ANTICIPO_CAMERA - offset_camera_x) * 0.1;

    let nel_sotterraneo = x > X_INIZIO_SOTTERRANEO && x < X_FINE_SOTTERRANEO;
    if (!nel_sotterraneo) {
        // Deserto: la camera resta in alto (scroll y = 0) anche quando il personaggio salta, così il terreno non si muove 沙漠：角色跳起来镜头也停在最上面（scroll y = 0），地面就不会上下动 //
        if (camera_da_sincronizzare) {
            y_camera = s.cameras.main.scrollY;   // parte da dove è adesso, così non salta di colpo 从现在的位置开始，不会突然跳 //
            camera_da_sincronizzare = false;
        }
        y_camera = y_camera + (0 - y_camera) * 0.08;   // scivola piano verso 0 慢慢滑到 0 //
        // Il bordo basso dei confini della camera è y_camera + 720: la camera non può scendere più in basso di y_camera 镜头范围的下边 = y_camera + 720：镜头不能比 y_camera 更往下 //
        PP.camera.set_bounds(s, 0, 0, L_LIVELLO, y_camera + 720);
        // L'offset chiede alla camera di stare 200 px più in basso: i confini la fermano esattamente a y_camera 偏移让镜头想再往下 200 像素：范围把它正好挡在 y_camera //
        // (così anche quando il personaggio salta o cade la camera non si muove) （这样角色跳起来或掉下来，镜头都不动） //
        offset_camera_y = personaggio.geometry.y - 360 - (y_camera + 200);   // 360 = metà altezza dello schermo 360 = 屏幕高度的一半 //
        PP.camera.set_follow_offset(s, offset_camera_x, offset_camera_y);
        return;
    }
    // Sotterraneo: la camera segue il personaggio 地下：镜头跟着角色 //
    camera_da_sincronizzare = true;   // quando si esce, si riparte da dove è la camera 出去的时候，从镜头当时的位置开始 //
    obiettivo = 0;

    if (pozza_attuale != null) {
        // Nell'acqua la camera non scende: aumentiamo l'offset di quanto il personaggio è affondato 在水里镜头不往下跟：角色沉下去多少，偏移就加多少 //
        let y_in_superficie = pozza_attuale.geometry.y - a_attuale / 2;   // centro del personaggio quando sta sulla superficie 角色站在水面高度时的中心 y //
        let affondato = personaggio.geometry.y - y_in_superficie;            // quanto è sceso 沉下去了多少 //
        offset_camera_y = obiettivo + affondato;   // subito, senza rallentare, così la camera resta ferma 直接设定，不做缓动，镜头就完全不动 //
    } else {
        offset_camera_y = offset_camera_y + (obiettivo - offset_camera_y) * 0.08;
    }

    // Da accovacciato il centro del personaggio scende di 30: aggiungiamo 30 all'offset, così la camera non si muove 蹲下时角色中心往下 30：偏移也加 30，镜头就不动 //
    let abbassato = A_PERSONAGGIO / 2 - a_attuale / 2;   // 0 in piedi, 30 accovacciato 站着是 0，蹲着是 30 //
    PP.camera.set_follow_offset(s, offset_camera_x, offset_camera_y + abbassato);
}

// ===== Dialogo con il villager 和村民的对话 =====

// Con lo zoom anche gli oggetti fissi (scroll factor 0) si ingrandiscono intorno al centro dello schermo.
// Queste due funzioni calcolano dove metterli perché, a zoom fatto, appaiano nel punto giusto.
// 镜头放大时，固定在屏幕上的东西也会以屏幕中心为准一起放大。
// 这两个函数算出要把它们放在哪，放大以后才会出现在正确的位置。 //
function ui_x(x) {
    return CENTRO_X + (x - CENTRO_X) / ZOOM_DIALOGO;
}
function ui_y(y) {
    return CENTRO_Y + (y - CENTRO_Y) / ZOOM_DIALOGO;
}

// Rettangolo fisso sullo schermo: x, y = angolo in alto a sinistra (coordinate dello schermo) 固定在屏幕上的矩形：x、y 是左上角（屏幕坐标） //
function rettangolo_ui(s, x, y, larghezza, altezza, colore) {
    let r = PP.shapes.rectangle_add(s, ui_x(x + larghezza / 2), ui_y(y + altezza / 2),
        larghezza / ZOOM_DIALOGO, altezza / ZOOM_DIALOGO, colore, 1);
    r.tile_geometry.scroll_factor_x = 0;
    r.tile_geometry.scroll_factor_y = 0;
    elementi_dialogo.push(r);
    return r;
}

// Testo fisso sullo schermo 固定在屏幕上的文字 //
function testo_ui(s, x, y, testo, grandezza, pivot_x) {
    let t = PP.shapes.text_styled_add(s, ui_x(x), ui_y(y), testo, grandezza, "monospace", "bold", "0xFFFFFF", null, pivot_x, 0);
    t.geometry.scale_x = 1 / ZOOM_DIALOGO;   // rimpicciolito, poi lo zoom lo riporta alla grandezza giusta 先缩小，镜头放大后刚好是正常大小 //
    t.geometry.scale_y = 1 / ZOOM_DIALOGO;
    t.tile_geometry.scroll_factor_x = 0;
    t.tile_geometry.scroll_factor_y = 0;
    elementi_dialogo.push(t);
    return t;
}

// Crea il riquadro del dialogo (nascosto) 创建对话框（先隐藏） //
function crea_dialogo(s) {
    let x_riquadro = 300;   // il riquadro lascia spazio a sinistra per il ritratto 框的左边留出半身像的位置 //
    // Riquadro nero con bordo grigio chiaro: fino a x 1250, da y 520 a 700 黑色框加浅灰色边：到 x 1250，y 从 520 到 700 //
    rettangolo_ui(s, x_riquadro, 520, 1250 - x_riquadro, 180, "0xC8C8C8");   // bordo 边框 //
    rettangolo_ui(s, x_riquadro + 4, 524, 1250 - x_riquadro - 8, 172, "0x000000");   // interno nero 黑色里面 //

    // Un ritratto per ogni NPC: si vede solo quello dell'NPC con cui si parla 每个 NPC 一个头像：只显示正在对话的那个 //
    npc_villager.ritratto = crea_ritratto(s, img_ritratto, SCALA_RITRATTO);
    npc_occhi.ritratto = crea_ritratto(s, img_ritratto_occhi, SCALA_RITRATTO_OCCHI);

    // Targhetta con il nome, sopra il bordo del riquadro 名字牌，压在框的上边 //
    rettangolo_ui(s, x_riquadro + 70, 480, 190, 50, "0xC8C8C8");
    rettangolo_ui(s, x_riquadro + 74, 484, 182, 42, "0x000000");
    testo_nome = testo_ui(s, x_riquadro + 165, 490, NOME_VILLAGER, 26, 0.5);

    // Testo della frase 句子的文字 //
    testo_dialogo = testo_ui(s, x_riquadro + 80, 550, FRASI_VILLAGER[0], 26, 0);
    // Va a capo da solo quando la riga è più larga di 800 px, così il testo non esce mai dal riquadro 一行超过 800 像素就自动换行，这样文字永远不会超出对话框 //
    // (funzione di Phaser: PoliPhaser non ce l'ha) （Phaser 的功能，PoliPhaser 里没有） //
    testo_dialogo.ph_obj.setWordWrapWidth(800, true);

    // Freccetta in basso: "premi E per continuare" 下面的小箭头：表示“按 E 继续” //
    freccia_dialogo = testo_ui(s, 1215, 655, "\u25BC", 22, 0.5);

    mostra_dialogo(false);
}

// Ritratto a sinistra, davanti al riquadro. Il bordo basso va un po' oltre lo schermo (724 > 720), così sotto non resta nessuno spazio 头像放在左边，挡在框前面。底边稍微超出屏幕（724 > 720），下面就不会留空隙 //
function crea_ritratto(s, immagine, scala) {
    let ritratto = PP.assets.image.add(s, immagine, ui_x(20), ui_y(724), 0, 1);
    ritratto.geometry.scale_x = scala / ZOOM_DIALOGO;
    ritratto.geometry.scale_y = scala / ZOOM_DIALOGO;
    ritratto.tile_geometry.scroll_factor_x = 0;
    ritratto.tile_geometry.scroll_factor_y = 0;
    ritratto.visibility.hidden = true;
    return ritratto;
}

function mostra_dialogo(visibile) {
    for (let i = 0; i < elementi_dialogo.length; i++) {
        elementi_dialogo[i].visibility.hidden = !visibile;
    }
    // Ritratti: si vede solo quello dell'NPC con cui si parla 头像：只显示正在对话的 NPC 的 //
    npc_villager.ritratto.visibility.hidden = !(visibile && npc_attuale == npc_villager);
    npc_occhi.ritratto.visibility.hidden = !(visibile && npc_attuale == npc_occhi);
}

// Nasconde o mostra le barre di acqua e vita (con lo zoom uscirebbero dallo schermo) 隐藏或显示水量条和血量条（放大时它们会跑出屏幕） //
function mostra_barre(visibile) {
    for (let i = 0; i < elementi_hud.length; i++) {
        elementi_hud[i].visibility.hidden = !visibile;
    }
    if (visibile) {
        aggiorna_barra_vita();   // i cuori pieni o mezzi giusti 再按血量显示满心或半颗心 //
    }
}

// È stato premuto uno dei tasti per andare avanti? E, Invio, Spazio o freccia giù 有没有按"继续"的键：E、回车、空格或 ↓ //
function premuto_avanti(s) {
    return PP.interactive.kb.is_key_just_down(s, TASTO_E)
        || PP.interactive.kb.is_key_just_down(s, TASTO_INVIO)
        || PP.interactive.kb.is_key_just_down(s, TASTO_SPAZIO)
        || PP.interactive.kb.is_key_just_down(s, TASTO_GIU);
}

// Il personaggio è abbastanza vicino a questo NPC per parlare? 角色离这个 NPC 够不够近，能不能对话 //
function vicino_a(npc) {
    let dx = Math.abs(personaggio.geometry.x - npc.x);
    let dy = Math.abs(personaggio.geometry.y - npc.y);
    return dx < npc.distanza && dy < QUADRATO && PP.physics.is_on_ground(personaggio) && !accovacciato;
}

function apri_dialogo(s, npc) {
    npc_attuale = npc;
    stato_dialogo = "apertura";
    tempo_dialogo = 0;   // gli occhi non sono ancora partiti 眼睛动画还没开始 //
    PP.physics.set_velocity_x(personaggio, 0);   // il personaggio si ferma 角色停下来 //
    tasto_e_npc.visibility.hidden = true;
    mostra_barre(false);
    // PoliPhaser non ha una funzione per lo zoom: usiamo quella di Phaser (0,4 secondi) PoliPhaser 没有缩放镜头的函数，所以直接用 Phaser 的（0.4 秒） //
    s.cameras.main.zoomTo(ZOOM_DIALOGO, 400);
}

// Appare il riquadro con la prima frase 出现对话框和第一句话 //
function mostra_prima_frase() {
    stato_dialogo = "aperto";
    frase_attuale = 0;
    PP.shapes.text_change(testo_nome, npc_attuale.nome);
    PP.shapes.text_change(testo_dialogo, npc_attuale.frasi[0]);
    mostra_dialogo(true);
}

function chiudi_dialogo(s) {
    npc_attuale.stato = "finito";   // con questo NPC non si può più parlare 之后不能再和这个 NPC 对话 //
    stato_dialogo = "libero";
    mostra_dialogo(false);
    s.cameras.main.zoomTo(1, 400);   // la camera torna normale 镜头恢复 //
}

function gestisci_dialogo(s) {
    let zoom = s.cameras.main.zoom;
    let adesso = PP.timers.get_time(s);

    if (stato_dialogo == "libero") {
        // Cerca un NPC vicino con cui non si è ancora parlato 找一个附近、还没说过话的 NPC //
        let npc = null;
        if (npc_villager.stato == "libero" && vicino_a(npc_villager)) {
            npc = npc_villager;
        } else if (npc_occhi.stato == "libero" && vicino_a(npc_occhi)) {
            npc = npc_occhi;
        }
        if (npc != null) {
            // Tasto E sopra la testa del personaggio 角色头上出现 E 键 //
            tasto_e_npc.geometry.x = personaggio.geometry.x;
            tasto_e_npc.geometry.y = personaggio.geometry.y - a_attuale / 2 - 40;
            tasto_e_npc.visibility.hidden = false;
            if (PP.interactive.kb.is_key_just_down(s, TASTO_E)) {
                apri_dialogo(s, npc);
            }
        } else {
            tasto_e_npc.visibility.hidden = true;
        }
    } else if (stato_dialogo == "apertura") {
        PP.physics.set_velocity_x(personaggio, 0);
        // Aspettiamo che lo zoom sia finito 等镜头放大完 //
        if (zoom >= ZOOM_DIALOGO - 0.01) {
            if (npc_attuale.sprite == null) {
                mostra_prima_frase();   // il villager non ha animazione: subito il riquadro 村民没有动画：马上出现对话框 //
            } else if (tempo_dialogo == 0) {
                PP.assets.sprite.animation_play(npc_attuale.sprite, "apri");   // gli occhi si aprono 眼睛睁开 //
                tempo_dialogo = adesso;
            } else if (adesso - tempo_dialogo > DURATA_OCCHI) {
                mostra_prima_frase();   // occhi aperti: appare il riquadro 眼睛睁开了：出现对话框 //
            }
        }
    } else if (stato_dialogo == "aperto") {
        PP.physics.set_velocity_x(personaggio, 0);
        // La freccetta lampeggia: mezzo secondo sì, mezzo secondo no 小箭头闪烁：半秒显示、半秒隐藏 //
        freccia_dialogo.visibility.hidden = Math.floor(adesso / 500) % 2 == 0;
        // Ogni E (o Invio, Spazio, ↓) passa alla frase dopo; dopo l'ultima il dialogo finisce 每按一次 E（或回车、空格、↓）到下一句；最后一句之后对话结束 //
        if (premuto_avanti(s)) {
            frase_attuale += 1;
            if (frase_attuale < npc_attuale.frasi.length) {
                PP.shapes.text_change(testo_dialogo, npc_attuale.frasi[frase_attuale]);
            } else if (npc_attuale.sprite == null) {
                chiudi_dialogo(s);
            } else {
                // Prima si chiudono gli occhi (l'animazione al contrario), poi la camera torna normale 先闭眼（动画倒过来），然后镜头恢复 //
                mostra_dialogo(false);
                PP.assets.sprite.animation_play(npc_attuale.sprite, "chiudi");
                tempo_dialogo = adesso;
                stato_dialogo = "chiusura";
            }
        }
    } else if (stato_dialogo == "chiusura") {
        PP.physics.set_velocity_x(personaggio, 0);
        if (adesso - tempo_dialogo > DURATA_OCCHI) {
            chiudi_dialogo(s);
        }
    }

    // Dialogo chiuso: le barre tornano quando lo zoom è di nuovo normale 对话结束后：镜头恢复正常，血量条和水量条再出现 //
    if (stato_dialogo == "libero" && barra_acqua.visibility.hidden && zoom <= 1.01) {
        mostra_barre(true);
    }
}

// ===== Suggerimenti dei tasti (tutorial) 方向键提示（教学） =====
// Come la E: un tasto appare sopra la testa dove serve, e sparisce quando il giocatore lo usa 和 E 一样：需要的时候头上出现按键，玩家按了就消失 //

function crea_suggerimenti(s) {
    tasto_sx = PP.assets.image.add(s, img_tasto_sx, -500, -500, 0.5, 0.5);
    tasto_dx = PP.assets.image.add(s, img_tasto_dx, -500, -500, 0.5, 0.5);
    tasto_su = PP.assets.image.add(s, img_tasto_su, -500, -500, 0.5, 0.5);
    tasto_su_2 = PP.assets.image.add(s, img_tasto_su, -500, -500, 0.5, 0.5);
    nascondi_suggerimenti();
}

function nascondi_suggerimenti() {
    tasto_sx.visibility.hidden = true;
    tasto_dx.visibility.hidden = true;
    tasto_su.visibility.hidden = true;
    tasto_su_2.visibility.hidden = true;
}

// Mette un tasto sopra la testa 把一个键放在头顶 //
// spostamento = quanto più a destra (es. -34 per il tasto sinistro), alzato = quanto più in alto (es. 34 per la riga sopra) spostamento 是往右挪多少（比如左键 -34），alzato 是往上挪多少（比如上面一排 34） //
function mostra_tasto(s, tasto, spostamento, alzato) {
    // Su e giù di 3 pixel, piano piano, così si nota di più 慢慢上下浮动 3 像素，更显眼 //
    let onda = Math.sin(PP.timers.get_time(s) / 200) * 3;
    tasto.geometry.x = personaggio.geometry.x + spostamento;
    tasto.geometry.y = personaggio.geometry.y - a_attuale / 2 - 40 - alzato + onda;
    tasto.visibility.hidden = false;
}

function aggiorna_suggerimenti(s) {
    nascondi_suggerimenti();   // prima nascondiamo tutto, poi mostriamo solo quello che serve 先全部隐藏，再只显示需要的 //
    if (stato_dialogo != "libero") {
        return;   // durante il dialogo nessun suggerimento 对话时不显示提示 //
    }
    let x = personaggio.geometry.x;

    // 1. All'inizio: ← ↑ → tutti insieme, messi come sulla tastiera (↑ sopra, ← e → sotto) 1. 一开始：← ↑ → 一起出现，像键盘上那样摆（↑ 在上，← → 在下） //
    // ← e → spariscono quando cammina, ↑ quando salta. Dopo il tutorial (la scala) non appaiono più 走了以后 ← → 消失，跳了以后 ↑ 消失。过了教学段（台阶）就不再出现 //
    let adesso = PP.timers.get_time(s);
    if (!usato_frecce && (PP.interactive.kb.is_key_down(s, TASTO_SX) || PP.interactive.kb.is_key_down(s, TASTO_DX))) {
        usato_frecce = true;
        tempo_frecce = adesso;
    }
    if (!usato_su && PP.interactive.kb.is_key_down(s, TASTO_SALTO)) {
        usato_su = true;
        tempo_su = adesso;
    }
    // Un tasto si vede se non è ancora stato usato, oppure se è stato usato da meno di 3 secondi 按键显示的条件：还没用过，或者用过还不到 3 秒 //
    let mostra_frecce = !usato_frecce || adesso - tempo_frecce < DURATA_DOPO_USO;
    let mostra_su = !usato_su || adesso - tempo_su < DURATA_DOPO_USO;
    if (x < X_FINE_TUTORIAL) {
        if (mostra_frecce) {
            mostra_tasto(s, tasto_sx, -34, 0);
            mostra_tasto(s, tasto_dx, 34, 0);
        }
        // ↑ sparisce insieme a ← e → (non resta da solo): tornerà vicino alla prima pozza ↑ 和 ← → 一起消失（不单独留着）：到第一个水坑旁边再出现 //
        if (mostra_su && mostra_frecce) {
            mostra_tasto(s, tasto_su, 0, 34);
        }
    }

    // 2. Davanti alla prima pozza (colonne 8-9), dopo aver bevuto: ↑ per saltarla 2. 第一个水坑前面（第 8～9 列），喝完水以后：↑ 提示跳过去 //
    if (x >= 10 * QUADRATO) {
        superato_prima_pozza = true;   // è arrivato dall'altra parte 到对面了 //
    }
    let vicino_prima_pozza = x > 6 * QUADRATO && x < 10 * QUADRATO;
    let ha_finito_di_bere = ha_gia_bevuto || acqua >= ACQUA_MAX;   // così non si sovrappone alla E 这样不会和 E 叠在一起 //
    if (!superato_prima_pozza && vicino_prima_pozza && ha_finito_di_bere && salti == 0) {
        mostra_tasto(s, tasto_su, 0, 0);
    }
    // Se c'è anche la E della prima pozza, la mettiamo in mezzo tra ← e → 如果第一个水坑的 E 也在，就放在 ← 和 → 中间 //

    // 3. Sul gradino, davanti alla parte alta: ↑ ↑ per il doppio salto. In aria, dopo il primo salto, resta un ↑: "premi ancora" 3. 高台阶前面：↑ ↑ 提示二段跳。跳起来以后在空中只剩一个 ↑，意思是"再按一次" //
    // Solo quando è salito sul gradino: i piedi sono all'altezza del gradino o più in alto 只有站上低台阶以后：脚在台阶的高度或更高 //
    let sul_gradino = personaggio.geometry.y + a_attuale / 2 <= Y_GRADINO + 5;
    if (!imparato_doppio_salto && sul_gradino && x > X_INIZIO_ZONA_DOPPIO && x < X_FINE_ZONA_DOPPIO) {
        if (salti >= 2) {
            imparato_doppio_salto = true;   // ha fatto il doppio salto: ha imparato 做了二段跳：学会了 //
        } else if (salti == 1) {
            mostra_tasto(s, tasto_su, 0, 0);
        } else {
            tasto_e_sprite.visibility.hidden = true;   // qui la E non serve: si vedrebbe sotto ai due ↑ 这里不需要 E：不然会被两个 ↑ 挡住 //
            mostra_tasto(s, tasto_su, -20, 0);
            mostra_tasto(s, tasto_su_2, 20, 0);
        }
    }

}

// Nel tutorial: vite e acqua tornano piene e il personaggio riparte dopo la prima pozza 教学里：血和水回满，角色从第一个水坑后面重新开始 //
function salva_nel_tutorial(s) {
    vite = VITE_MAX;
    aggiorna_barra_vita();
    acqua = ACQUA_MAX;
    aggiorna_barra_acqua();
    tempo_ultimo_danno = PP.timers.get_time(s);   // così non perde subito un'altra vita 这样不会马上又扣一条命 //
    riporta_al_punto(s, PUNTO_DOPO_PRIMA_POZZA);
}

// ===== Fumetti del personaggio vicino alla prima pozza 第一个水坑旁边角色的气泡 =====
// Fanno capire che l'acqua serve, ma fa male. Disegni 64x64, ingranditi 2,5 = 160x160 让玩家明白：水是需要的，但是会伤害自己。64×64 的图，放大 2.5 倍 = 160×160 //
// "debole" = prima di bere (Huh... i feel weak), "male" = subito dopo aver bevuto la prima volta (it hurt...) "debole" 是喝水之前（Huh... i feel weak），"male" 是第一次喝完水之后（it hurt...） //
const SCALA_FUMETTO = 2.5;
const DURATA_FUMETTO_MALE = 2500;   // "it hurt..." resta 2,5 secondi 「it hurt...」显示 2.5 秒 //
let img_fumetto_debole;
let img_fumetto_male;
let fumetto_debole;
let fumetto_male;
let fine_fumetto_male = 0;

function crea_fumetto(s) {
    // Pivot (1, 1) = angolo in basso a destra, dove ci sono i pallini che vanno verso la testa 锚点 (1, 1) = 右下角，那里的小圆点指向头 //
    fumetto_debole = PP.assets.image.add(s, img_fumetto_debole, -500, -500, 1, 1);
    fumetto_male = PP.assets.image.add(s, img_fumetto_male, -500, -500, 1, 1);
    fumetto_debole.geometry.scale_x = SCALA_FUMETTO;
    fumetto_debole.geometry.scale_y = SCALA_FUMETTO;
    fumetto_male.geometry.scale_x = SCALA_FUMETTO;
    fumetto_male.geometry.scale_y = SCALA_FUMETTO;
    mostra_fumetto(false);
    fumetto_male.visibility.hidden = true;
}

function mostra_fumetto(visibile) {
    fumetto_debole.visibility.hidden = !visibile;
}

// Mette un fumetto in alto a sinistra della testa (i pallini toccano la testa) 把气泡放在头的左上方（小圆点碰到头） //
function sposta_fumetto(fumetto) {
    fumetto.geometry.x = personaggio.geometry.x - 10;
    fumetto.geometry.y = personaggio.geometry.y - a_attuale / 2 + 10;
}

// Ogni frame: "it hurt..." si vede per un po' dopo la prima bevuta 每一帧：第一次喝水后「it hurt...」显示一会儿 //
function aggiorna_fumetto_male(s) {
    let visibile = PP.timers.get_time(s) < fine_fumetto_male && stato_dialogo == "libero";
    fumetto_male.visibility.hidden = !visibile;
    if (visibile) {
        sposta_fumetto(fumetto_male);
    }
}

// ===== Cuori che lampeggiano quando si beve l'acqua verde 喝绿水时爱心闪烁 =====
// Così si vede subito che bere fa perdere vita 这样一眼就能看出喝水会掉血 //
let fine_lampeggio_vita = 0;

function fai_lampeggiare_vita(s) {
    fine_lampeggio_vita = PP.timers.get_time(s) + 900;   // per 0,9 secondi 闪 0.9 秒 //
}

function aggiorna_lampeggio_vita(s) {
    let adesso = PP.timers.get_time(s);
    let trasparenza = 1;
    if (adesso < fine_lampeggio_vita && Math.floor(adesso / 120) % 2 == 0) {
        trasparenza = 0.2;   // un momento quasi invisibile, un momento normale 一会儿几乎看不见，一会儿正常 //
    }
    for (let i = 0; i < cuori_vita.length; i++) {
        cuori_vita[i].pieno.visibility.alpha = trasparenza;
        cuori_vita[i].mezzo.visibility.alpha = trasparenza;
    }
}

// ===== Lampadine dei punti di ripartenza 复活点的灯泡 =====

function crea_lampade_rinascita(s) {
    for (let i = 0; i < PUNTI_RIPARTENZA.length; i++) {
        let punto = PUNTI_RIPARTENZA[i];
        if (punto.colonna == undefined) {
            continue;   // l'inizio del livello non ha la lampadina 关卡开头没有灯 //
        }
        // Due disegni uno sopra l'altro: spento (visibile) e acceso (nascosto). Disegno 32x32 x 3,75 = un quadrato 两张图叠在一起：灭的（显示）和亮的（隐藏）。32×32 × 3.75 = 一格 //
        punto.spento = PP.assets.image.add(s, img_rinascita_spento, punto.colonna * QUADRATO, punto.riga * QUADRATO, 0, 0);
        punto.acceso = PP.assets.image.add(s, img_rinascita_acceso, punto.colonna * QUADRATO, punto.riga * QUADRATO, 0, 0);
        punto.spento.geometry.scale_x = SCALA_PIXEL;
        punto.spento.geometry.scale_y = SCALA_PIXEL;
        punto.acceso.geometry.scale_x = SCALA_PIXEL;
        punto.acceso.geometry.scale_y = SCALA_PIXEL;
        punto.acceso.visibility.hidden = true;
        punto.raggiunto = false;
    }
}

// Ogni frame: quando il personaggio arriva a un punto di ripartenza, la sua lampadina si accende 每一帧：角色走到复活点时，它的灯泡亮起来 //
function aggiorna_lampade_rinascita() {
    for (let i = 0; i < PUNTI_RIPARTENZA.length; i++) {
        let punto = PUNTI_RIPARTENZA[i];
        if (punto.colonna == undefined || punto.raggiunto) {
            continue;
        }
        if (personaggio.geometry.x >= punto.colonna * QUADRATO) {
            punto.raggiunto = true;
            punto.spento.visibility.hidden = true;
            punto.acceso.visibility.hidden = false;
        }
    }
}

// ===== Messaggio (popup) 提示框 =====

// Riquadro nero in alto, fermo sullo schermo. Da x 320 a 1180, così non copre le barre a sinistra 上方的黑色框，固定在屏幕上。从 x 320 到 1180，不会挡住左边的血量条和水量条 //
function crea_popup(s) {
    let sfondo = PP.shapes.rectangle_add(s, 750, 80, 860, 110, "0x000000", 0.85);
    testo_popup = PP.shapes.text_styled_add(s, 750, 80, "", 24, "monospace", "normal", "0xFFFFFF", null, 0.5, 0.5);
    elementi_popup = [sfondo, testo_popup];
    for (let i = 0; i < elementi_popup.length; i++) {
        elementi_popup[i].tile_geometry.scroll_factor_x = 0;
        elementi_popup[i].tile_geometry.scroll_factor_y = 0;
        elementi_popup[i].visibility.hidden = true;
    }
}

// Mostra un messaggio per "durata" millisecondi 显示一条提示，持续 durata 毫秒 //
function mostra_popup(s, testo, durata) {
    PP.shapes.text_change(testo_popup, testo);
    for (let i = 0; i < elementi_popup.length; i++) {
        elementi_popup[i].visibility.hidden = false;
    }
    tempo_fine_popup = PP.timers.get_time(s) + durata;
}

function nascondi_popup() {
    for (let i = 0; i < elementi_popup.length; i++) {
        elementi_popup[i].visibility.hidden = true;
    }
}

// Ogni frame: quando il tempo è finito il messaggio sparisce 每一帧：时间到了提示就消失 //
function aggiorna_popup(s) {
    if (PP.timers.get_time(s) > tempo_fine_popup) {
        nascondi_popup();
    }
}

// ===== Game over 游戏结束 =====

// Crea la schermata nera con le scritte bianche (nascosta) 创建黑色背景、白色文字的画面（先隐藏） //
function crea_game_over(s) {
    // Rettangolo nero grande come lo schermo (1280 x 720), il centro è al centro dello schermo 和屏幕一样大的黑色矩形（1280×720），中心在屏幕中心 //
    let sfondo = PP.shapes.rectangle_add(s, 640, 360, 1280, 720, "0x000000", 1);
    let scritta = PP.shapes.text_styled_add(s, 640, 330, "GAME OVER", 72, "monospace", "bold", "0xFFFFFF", null, 0.5, 0.5);
    let domanda = PP.shapes.text_styled_add(s, 640, 410, "Want to try again?", 28, "monospace", "normal", "0xFFFFFF", null, 0.5, 0.5);
    let tasto = PP.shapes.text_styled_add(s, 640, 455, "Press E to restart", 22, "monospace", "normal", "0xAAAAAA", null, 0.5, 0.5);
    elementi_game_over = [sfondo, scritta, domanda, tasto];
    for (let i = 0; i < elementi_game_over.length; i++) {
        // fermi sullo schermo, non si muovono con la camera 固定在屏幕上，不跟着镜头动 //
        elementi_game_over[i].tile_geometry.scroll_factor_x = 0;
        elementi_game_over[i].tile_geometry.scroll_factor_y = 0;
        elementi_game_over[i].visibility.hidden = true;
    }
}

function mostra_game_over(visibile) {
    for (let i = 0; i < elementi_game_over.length; i++) {
        elementi_game_over[i].visibility.hidden = !visibile;
    }
}

// Le vite o l'acqua sono finite: prima la camera si avvicina al personaggio, che resta fermo, poi GAME OVER per sempre 血或水没了：先让镜头拉近角色，角色停住不动，然后一直显示 GAME OVER //
function inizia_game_over(s) {
    game_over = true;
    nascondi_popup();
    fase_game_over = "focus";
    tempo_game_over = PP.timers.get_time(s);
    PP.physics.set_velocity_x(personaggio, 0);
    PP.physics.set_velocity_y(personaggio, 0);
    PP.physics.set_allow_gravity(personaggio, false);   // resta sospeso dove è morto (anche se cade nel vuoto) 停在死掉的地方（就算是掉进空洞） //
    fondo_camera_morte = PP.camera.get_scroll_y(s) + 720;   // bordo alto + altezza dello schermo 画面上边 + 屏幕高度 //
    mostra_barre(false);   // con lo zoom le barre uscirebbero dallo schermo 放大时血量条和水量条会跑出屏幕 //
    tasto_e_sprite.visibility.hidden = true;
    tasto_e_npc.visibility.hidden = true;
    // Qui in futuro si può far partire l'animazione di morte dello sprite 以后可以在这里播放角色的死亡动画 //
    s.cameras.main.zoomTo(ZOOM_MORTE, 600);   // zoom di Phaser, 0,6 secondi Phaser 的缩放，0.6 秒 //
}

function gestisci_game_over(s) {
    PP.physics.set_velocity_x(personaggio, 0);   // il personaggio resta fermo 角色保持不动 //
    PP.physics.set_velocity_y(personaggio, 0);

    if (fase_game_over == "focus") {
        // Dopo 1,5 secondi: schermata nera con GAME OVER 1.5 秒后：黑屏显示 GAME OVER //
        if (PP.timers.get_time(s) - tempo_game_over > DURATA_FOCUS) {
            fase_game_over = "schermo";
            s.cameras.main.setZoom(1);   // subito normale, così la schermata nera e la scritta sono della misura giusta 马上恢复正常，黑屏和文字才是正确的大小 //
            mostra_game_over(true);
        }
    }
    else if (fase_game_over == "schermo") {
        // Premendo E (o Invio, Spazio) si ricomincia tutto dall'inizio: ricarichiamo la pagina del gioco 按 E（或回车、空格）从头重新开始：重新加载游戏网页 //
        // (è il modo più sicuro: tutto torna come all'apertura, anche piattaforme, NPC e suggerimenti) （这是最保险的办法：所有东西都回到刚打开时的样子，平台、NPC、提示都一样） //
        if (premuto_avanti(s)) {
            window.location.reload();   // funzione del browser, non di PoliPhaser 浏览器自带的功能，不是 PoliPhaser 的 //
        }
    }
}

function update(s) {
    // Durante il game over non si può fare niente: aspettiamo che finisca 游戏结束画面时什么都不能做，等它结束 //
    if (game_over) {
        nascondi_suggerimenti();
        mostra_fumetto(false);
        fumetto_male.visibility.hidden = true;
        gestisci_game_over(s);
        aggiorna_camera(s);   // così la camera arriva già al punto di partenza 这样镜头已经移到出发点 //
        aggiorna_sprite_personaggio(s);
        return;
    }
    // Se le vite o l'acqua sono finite: game over 如果血掉光了，或者水喝光了：游戏结束 //
    if (vite <= 0 || acqua <= 0) {
        if (personaggio.geometry.x < X_FINE_TUTORIAL) {
            salva_nel_tutorial(s);   // ancora nel tutorial: si riparte dopo la prima pozza 还在教学里：从第一个水坑后面重新开始 //
        } else {
            inizia_game_over(s);
        }
        return;
    }
    aggiorna_ossa(s);                  // ossa che sprofondano nell'acqua tossica 会沉进毒水的骨头 //
    aggiorna_piattaforme_a_tempo(s);   // piattaforme che sprofondano e spariscono 会下沉、消失的平台 //
    gestisci_dialogo(s);
    // Durante il dialogo il personaggio non si muove 对话时角色不能动 //
    if (stato_dialogo == "libero") {
        gestisci_accovacciamento(s);   // prima di tutto: in piedi o accovacciato? 先决定站着还是蹲着 //
        cammina(s);
        salta(s);
    }
    aggiorna_popup(s);
    gestisci_pozze(s);    // prima le pozze, così la camera sa se il personaggio è in acqua 先检查水，镜头才知道角色在不在水里 //
    gestisci_caduta_vuoto(s);
    aggiorna_camera(s); 
    aggiorna_sprite_personaggio(s);   // per ultimo: il disegno va dove è finito il personaggio 最后：画面跟到角色最后的位置 //
    aggiorna_suggerimenti(s);         // i tasti seguono la testa del personaggio 方向键跟着角色的头 //
    aggiorna_lampeggio_vita(s);
    aggiorna_luce_acqua(s);
    aggiorna_fumetto_male(s);
    aggiorna_lampade_rinascita();
}

function destroy(s) {}

PP.scenes.add(
    "gioco",
    preload,
    create,
    update,
    destroy
);