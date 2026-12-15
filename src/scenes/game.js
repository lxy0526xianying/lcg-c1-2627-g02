const COLORE_PERSONAGGIO = "0xE44A4A";

const QUADRATO = 120;
const QUADRATINO = 40;   
const L_LIVELLO = 232 * QUADRATO;   
const A_LIVELLO = 12 * QUADRATO;   
const SPAZIO_SOPRA = 600;   

const Y_TERRENO = 600;
const ANTICIPO_CAMERA = 200;

const X_PERSONAGGIO = 180;
const L_PERSONAGGIO = 120;
const A_PERSONAGGIO = 120;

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
const PUNTI_RIPARTENZA = [
    { attiva_da: 0,     x: 180,   y: 540  },   // inizio del livello 关卡开头 //
    { attiva_da: 2400,  x: 2580,  y: 540  },   // dopo la scala, prima della prima pozza lunga 台阶后面、第一个长水坑前 //
    { attiva_da: 4560,  x: 4980,  y: 540  },   // prima delle piattaforme che si rompono 会碎的平台前 //
    { attiva_da: 9720,  x: 10220, y: 1020 },   // inizio del sotterraneo 地下开头 //
    { attiva_da: 18720, x: 19440, y: 300  }    // prima dell'acqua tossica, sul gradino più alto 毒水前，最高的台阶上 //
];
            // elenco di tutte le ossa 所有骨头的清单 //              // elenco delle piattaforme a tempo 所有限时平台的清单 //                         // elenco dei tetti dei tubi 所有管顶的清单 //
const VEL_CORSA = 300;
const ATTRITO = 1200;

// Doppio salto
const SALTI_MAX = 2;
let salti = 0;
const VEL_SALTO = 1000;

// Vite e barra vita a quadratini
const VITE_MAX = 5;
let vite = VITE_MAX;
let cuori_vita = []; 
// 5 quadrati da 40x40 + 4 spazi da 10 = 240, lunga come la barra dell'acqua 5 个 40×40 的正方形 + 4 个 10 宽的空隙 = 240，和水量条一样长 //
const L_QUADRATINO_VITA = 40; 
const A_QUADRATINO_VITA = 40;   // uguale alla larghezza: è un quadrato 和宽一样：是正方形 //
const SPAZIO_VITA = 10;         // spazio tra i quadratini 小方块之间的空隙 //
const Y_BARRA_VITA = 80;   // centro: da 60 a 100, sotto la barra dell'acqua 中心：从 60 到 100，在水量条下面 //      
const COLORE_VITA_ACCESO = "0xFF0000"; 
const X_INIZIO_BARRA_VITA = 20;   // bordo sinistro, come la barra dell'acqua 左边缘，和水量条对齐 //

let tempo_ultimo_danno = 0;

// Tasti
const TASTO_SX = PP.key_codes.LEFT;
const TASTO_DX = PP.key_codes.RIGHT;
const TASTO_SALTO = PP.key_codes.UP;
const TASTO_E = PP.key_codes.E; 
const TASTO_GIU = PP.key_codes.DOWN;   // tasto per accovacciarsi 蹲下的键 //

// Barra dell'acqua
const ACQUA_MAX = 100;
const L_BARRA_ACQUA = 240;   // lunga come la barra della vita 和血量条一样长 //
const A_BARRA_ACQUA = 20;
const X_BARRA_ACQUA = 140;   // centro = bordo sinistro 20 + metà larghezza 120 中心 = 左边缘 20 + 半个宽度 120 //
const Y_BARRA_ACQUA = 40;
const COLORE_ACQUA = "0x4A90E2";
const X_INIZIO_BARRA_ACQUA = 20;

let acqua = ACQUA_MAX;
let barra_acqua;

let personaggio;
let pozze = [];
// La pozza in cui si trova il personaggio adesso (null = in nessuna) 角色现在泡在哪块水里（null = 不在水里） //
let pozza_attuale = null;
let offset_camera_y = 180;

let img_tasto_e;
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
let ha_gia_bevuto = false;   // diventa true dopo la prima bevuta: da lì in poi il tasto E non si mostra più 第一次喝水后变成 true：之后不再显示 E 键提示 //

const X_INIZIO_SOTTERRANEO = 81 * QUADRATO;    
const X_FINE_SOTTERRANEO   = 122 * QUADRATO;   

// Dialogo con il villager 和村民的对话 //
const ZOOM_DIALOGO = 1.4;          // quanto si avvicina la camera durante il dialogo 对话时镜头拉近多少 //
const CENTRO_X = 1280 / 2;         // centro dello schermo 屏幕中心 //
const CENTRO_Y = 720 / 2;
const SCALA_RITRATTO = 3;          // il ritratto 106x126 diventa 318x378 半身像 106×126 放大成 318×378 //
const DISTANZA_DIALOGO = 180;      // quanto deve essere vicino il personaggio al villager 角色要离村民多近才能对话 //
const NOME_VILLAGER = "Villager";
// Testo provvisorio: ogni elemento è una frase, "\n" va a capo 临时文字：每一项是一句话，"\n" 是换行 //
const FRASI_VILLAGER = [
    "Lorem ipsum dolor sit amet, consectetur\nadipiscing elit, sed do eiusmod tempor\nincididunt ut labore et dolore magna.",
    "Ut enim ad minim veniam, quis nostrud\nexercitation ullamco laboris nisi ut\naliquip ex ea commodo consequat.",
    "Duis aute irure dolor in reprehenderit\nin voluptate velit esse cillum dolore."
];
let img_ritratto;
let img_deserto_sopra;
let img_deserto_sopra_sx;
let img_deserto_sopra_dx;
let img_deserto_base;
let img_deserto_sinistra;   // bordo laterale sinistro 左边的侧边 //
let img_deserto_destra;     // bordo laterale destro 右边的侧边 //
let img_deserto_angolo_sx;  // sabbia con l'angolo scuro in alto a sinistra 左上角有深色斜角的沙子 //
let img_deserto_angolo_dx;  // sabbia con l'angolo scuro in alto a destra 右上角有深色斜角的沙子 //
let img_muro_angolo;        // pezzo di muro con la ragnatela, all'uscita del sotterraneo 地下出口那格带蜘蛛网的墙 //

// Sotterraneo: muro, tubi (piattaforme) e ragnatele. Disegni piccoli ingranditi 3,75 volte, come il deserto 地下：墙、水管（平台）和蜘蛛网。小图放大 3.75 倍，和沙漠一样 //
let img_muro_sotterraneo;
let img_tubi = {};      // tubo intero per ogni larghezza (in quadratini): img_tubi[4] = tubo largo 4 quadratini 每种宽度（按小格算）的整根水管：img_tubi[4] = 宽 4 小格的水管 //
let img_tubi_sx = {};   // metà sinistra, per quando si rompe 左半截，碎掉时用 //
let img_tubi_dx = {};   // metà destra 右半截 //
let img_tubo_acqua;     // tubo aperto con l'acqua dentro (la piattaforma con la pozza) 装着水的开口水管（带水洼的平台） //
let img_ragnatele = [];
let villager_npc;                  // lo sprite del villager 村民的精灵 //
let stato_dialogo = "libero";      // "libero" = si può parlare, "aperto" = dialogo in corso, "finito" = già parlato "libero" 可以对话，"aperto" 正在对话，"finito" 已经对话过了 //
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
    // Spritesheet del villager: 2 fotogrammi da 120x120 村民的精灵图：2 帧，每帧 120×120 //
    img_villager = PP.assets.sprite.load_spritesheet(s, "./assets/images/NPC.png", 120, 120);
    img_tubo = PP.assets.image.load_color(s, "0x8EAB4E", 120, 120);
    img_tubo_dentro = PP.assets.image.load_color(s, "0x5E7A33", 120, 120);   // interno del tubo, più scuro 管子里面，颜色深一点 //
    img_edificio = PP.assets.image.load_color(s, "0x968C8C", 120, 120);
    img_acqua_tossica = PP.assets.image.load_color(s, "0x1E3529", 120, 120);  
    img_ossa = PP.assets.image.load_color(s, "0xF2DFB0", 40, 40);  
    img_casa = PP.assets.image.load_color(s, "0xE36BD6", 120, 120);  
    img_oasi = PP.assets.image.load_color(s, "0xA3EAE2", 120, 120);  
    img_tasto_e = PP.assets.image.load(s, "./assets/images/tasto_e.png");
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
    for (let larghezza = 3; larghezza <= 6; larghezza++) {
        img_tubi[larghezza] = PP.assets.image.load(s, "./assets/images/tubo_" + larghezza + ".png");
    }
    // Le due metà servono solo ai tubi che si rompono (larghi 3, 4 o 5) 两半截只有会碎的水管才用得到（宽 3、4、5） //
    for (let larghezza = 3; larghezza <= 5; larghezza++) {
        img_tubi_sx[larghezza] = PP.assets.image.load(s, "./assets/images/tubo_" + larghezza + "_sx.png");
        img_tubi_dx[larghezza] = PP.assets.image.load(s, "./assets/images/tubo_" + larghezza + "_dx.png");
    }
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
    crea_casa(s, 140, 3, 1, 2);   
    crea_casa(s, 141, 2, 4, 3);   
    crea_personaggio(s);
    crea_mappa(s);
    crea_camera(s);
    crea_barra_acqua(s);
    crea_barra_vita(s); 

    // Creazione pulita dello sprite nascosto fuori dallo schermo
    tasto_e_sprite = PP.assets.image.add(s, img_tasto_e, -500, -500, 0.5, 0.5);
    tasto_e_sprite.visibility.hidden = true;     // nascondi 隐藏

    // Tasto E per parlare con il villager (separato da quello dell'acqua) 和村民对话用的 E 键（和喝水的分开） //
    tasto_e_npc = PP.assets.image.add(s, img_tasto_e, -500, -500, 0.5, 0.5);
    tasto_e_npc.visibility.hidden = true;
    crea_dialogo(s);
    crea_game_over(s);   // per ultimo, così sta sopra a tutto (anche al dialogo) 最后创建，这样在所有东西上面（包括对话框） //

    PP.timers.add_timer(
        s,
        2000,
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
    PP.physics.add(s, piattaforma, PP.physics.type.STATIC);
    PP.physics.add_collider(s, personaggio, piattaforma);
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
            // Tubo: le due metà del disegno 水管：用小图的左右两半 //
            p.disegno.visibility.hidden = true;
            let immagine = img_tubi_sx[p.larghezza];
            if (k == 1) {
                immagine = img_tubi_dx[p.larghezza];
            }
            cy = p.disegno.geometry.y + p.disegno.geometry.display_height / 2;   // centro del disegno del tubo 水管图片的中心 //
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

// Ogni frame: le ossa scendono se ci sei sopra, risalgono se scendi 每一帧：站在上面骨头就下沉，离开就浮回来 //
function aggiorna_ossa(s) {
    for (let i = 0; i < ossa_elenco.length; i++) {
        let ossa = ossa_elenco[i];
        let y_massima = ossa.y_iniziale + MAX_AFFONDA_OSSA;   // posizione più bassa 最低位置 //

        if (sta_sopra(ossa)) {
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

function crea_casa(s, colonna, riga, larghezza, altezza) {
    crea_rettangolo(s, img_casa, colonna * QUADRATO, riga * QUADRATO, larghezza * QUADRATO, altezza * QUADRATO);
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

// Muro di mattoni dietro a tutto il sotterraneo: dalla colonna 80 alla 122, dalla riga 4 alla 12 地下全部的砖墙背景：从第 80 列到第 122 列，从第 4 行到第 12 行 //
// Il disegno è 64x32, ingrandito 3,75 volte = 240x120 (2 quadrati x 1) 小图 64×32，放大 3.75 倍 = 240×120（2 格宽 1 格高） //
function crea_muro_sotterraneo(s) {
    for (let x = 80 * QUADRATO; x < 122 * QUADRATO; x += 2 * QUADRATO) {
        for (let y = 4 * QUADRATO; y < 12 * QUADRATO; y += QUADRATO) {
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
}

// Una ragnatela: numero = quale disegno (0-3), x e y = angolo in alto a sinistra, girata = specchiata 一个蜘蛛网：numero 是第几张图（0～3），x、y 是左上角，girata 表示左右翻转 //
function crea_ragnatela(s, numero, x, y, girata) {
    let ragnatela = PP.assets.image.add(s, img_ragnatele[numero], x, y, 0, 0);
    ragnatela.geometry.scale_x = SCALA_PIXEL;
    ragnatela.geometry.scale_y = SCALA_PIXEL;
    ragnatela.geometry.flip_x = girata;
}

// Disegna un tubo largo "larghezza_px" con l'angolo in alto a sinistra in (x, y) 画一根宽 larghezza_px 的水管，左上角在 (x, y) //
// Nel disegno il tubo comincia 2 pixel più in basso (sopra ci sono solo i bordi): lo alziamo di 2 x 3,75, così il tubo è proprio sulla piattaforma
// 小图里水管本体从第 2 行开始（上面只有接口的边）：往上挪 2 × 3.75，这样水管刚好和平台对齐 //
function disegna_tubo(s, immagine, x, y, larghezza_px) {
    let tubo = PP.assets.image.add(s, immagine, x, y - 2 * SCALA_PIXEL, 0, 0);
    tubo.geometry.scale_x = larghezza_px / tubo.geometry.display_width;   // display_width all'inizio = larghezza del disegno 一开始 display_width = 小图的宽 //
    tubo.geometry.scale_y = SCALA_PIXEL;
    return tubo;
}

// Piattaforma fissa a forma di tubo (misure in quadratini, come crea_piattaforma_fissa) 水管样子的固定平台（按小格算，和 crea_piattaforma_fissa 一样） //
function crea_tubo_fisso(s, colonna, riga, larghezza) {
    crea_solido_invisibile(s, colonna, riga, larghezza, 1);   // la parte solida non si vede, si vede il tubo 实心部分看不见，看到的是水管 //
    disegna_tubo(s, img_tubi[larghezza], colonna * QUADRATINO, riga * QUADRATINO, larghezza * QUADRATINO);
}

// Piattaforma che si rompe, a forma di tubo 会碎的水管平台 //
function crea_tubo_a_tempo(s, colonna, riga, larghezza) {
    crea_piattaforma_a_tempo(s, colonna, riga, larghezza);
    let p = piattaforme_a_tempo[piattaforme_a_tempo.length - 1];   // quella appena creata 刚刚创建的那个 //
    p.visibility.hidden = true;
    p.disegno = disegna_tubo(s, img_tubi[larghezza], colonna * QUADRATINO, riga * QUADRATINO, larghezza * QUADRATINO);
    p.larghezza = larghezza;
}

function crea_mappa(s) {
    // Zona del deserto: terreno disegnato con i quadrati del deserto 沙漠区：地面用沙漠地砖画 //
    // gli ultimi due valori: bordo a sinistra? bordo a destra? (dove c'è l'acqua) 最后两个值：左边有边吗？右边有边吗？（挨着水的地方） //
    crea_blocco_deserto(s,         0,  5,  8,  1, false, true);   
    crea_acqua(s,                  8,  5,  2,  1, "verde");   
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
    // Terreno solo da vedere (senza fisica) sotto la casa del villager: con lo zoom del dialogo non si vede il vuoto azzurro 村民房子下面只用来看的地面（没有碰撞）：对话放大镜头时就不会露出下面的蓝色 //
    crea_terreno_deserto(s, 50, 6, 20, 2, false, false, false);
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
    crea_tubo_fisso(s,        261, 24,  4);
    crea_tubo_fisso(s,        276, 26,  6);
    // Piattaforma con la pozza: l'immagine è intera, ma è solida solo ai lati (dove non c'è acqua) 带水洼的平台：图片是完整的，但只有两边（没水的地方）是实心的 //
    disegna_tubo(s, img_tubo_acqua, 297 * QUADRATINO, 29 * QUADRATINO, 12 * QUADRATINO);   // tubo intero con l'acqua dentro 装着水的整根水管 //
    crea_solido_invisibile(s, 297, 29,  2, 1);                   // lato sinistro solido 左边实心 //
    crea_solido_invisibile(s, 307, 29,  2, 1);                   // lato destro solido 右边实心 //
    crea_tubo_fisso(s,        321, 22,  6);
    crea_tubo_fisso(s,        341, 23,  4);

    // Pozza un po' più corta: 8 quadratini, centrata sulla piattaforma 水洼稍微缩短：8 小格，放在平台正中间 //
    crea_acqua_piccola(s, 299, 29,  8, true);   // true: l'acqua verde non si vede, c'è già quella del tubo true：绿色的水不显示，水管里已经画了水 //

    // Prima piattaforma che si rompe: divisa in 3 pezzi, ognuno si rompe da solo. Mentre sei sul secondo vedi rompersi il primo e capisci 第一组会碎的平台：拆成 3 块，每块各自碎。站在第二块上时能看到第一块碎掉，玩家就明白了 //
    // Sfalsate in altezza (basso, alto, basso): il giocatore deve saltare dall'una all'altra 高低错开（低、高、低）：玩家要从一块跳到下一块 //
    crea_piattaforma_a_tempo(s, 129,  9, 5);   // bassa: 240 px sopra il terreno, un salto basta 低：离地 240 像素，跳一次就够 //
    crea_piattaforma_a_tempo(s, 135,  6, 5);   // alta: 120 px più su della prima 高：比第一块高 120 像素 //
    crea_piattaforma_a_tempo(s, 141,  9, 5);   // di nuovo bassa: si scende 又变低：往下跳 //
    crea_tubo_a_tempo(s,        268, 21, 5);
    crea_tubo_a_tempo(s,        288, 23, 4);
    crea_tubo_a_tempo(s,        315, 26, 3);
    crea_tubo_a_tempo(s,        332, 26, 4);
    crea_tubo_a_tempo(s,        333, 18, 4);
    crea_tubo_a_tempo(s,        347, 27, 3);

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

    crea_blocco(s, img_terreno,    156,  4,  5,  1);      
    crea_blocco(s, img_terreno,    158,  3,  5,  1);      
    crea_acqua(s,                  161,  5, 30,  1, "tossica");   // acqua tossica 毒水 //    

    crea_ossa(s,              495, 14, 15);
    crea_ossa(s,              520, 14,  6);
    crea_ossa(s,              532, 14,  3);
    crea_ossa(s,              546, 14,  3);
    crea_ossa(s,              554, 14,  1);
    crea_ossa(s,              564, 14,  7);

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

function crea_barra_acqua(s) {
    barra_acqua = PP.shapes.rectangle_add(s, X_BARRA_ACQUA, Y_BARRA_ACQUA, L_BARRA_ACQUA, A_BARRA_ACQUA, COLORE_ACQUA, 1);
    barra_acqua.tile_geometry.scroll_factor_x = 0;
    barra_acqua.tile_geometry.scroll_factor_y = 0;
}

function crea_barra_vita(s) {
    cuori_vita = [];
    for (let i = 0; i < VITE_MAX; i++) {
        // Il rettangolo si posiziona dal centro: bordo sinistro + metà larghezza 矩形按中心定位：左边缘 + 半个宽度 //
        let x_quadratino = X_INIZIO_BARRA_VITA + L_QUADRATINO_VITA / 2 + i * (L_QUADRATINO_VITA + SPAZIO_VITA);
        let quadratino = PP.shapes.rectangle_add(s, x_quadratino, Y_BARRA_VITA, L_QUADRATINO_VITA, A_QUADRATINO_VITA, COLORE_VITA_ACCESO, 1);
        quadratino.tile_geometry.scroll_factor_x = 0;
        quadratino.tile_geometry.scroll_factor_y = 0;
        cuori_vita.push(quadratino);
    }
}

function aggiorna_barra_vita() {
    for (let i = 0; i < cuori_vita.length; i++) {
        let quadratino = cuori_vita[i];
        // Bordo sinistro di questo quadratino 这个小方块的左边缘 //
        let bordo_sx = X_INIZIO_BARRA_VITA + i * (L_QUADRATINO_VITA + SPAZIO_VITA);

        if (vite >= i + 1) {
            // Vita intera: quadratino pieno 整条命：完整的方块 //
            quadratino.visibility.hidden = false;
            quadratino.geometry.scale_x = 1;
            quadratino.geometry.x = bordo_sx + L_QUADRATINO_VITA / 2;
        } else if (vite >= i + 0.5) {
            // Mezza vita: quadratino largo la metà, attaccato a sinistra 半条命：一半宽的方块，靠左 //
            quadratino.visibility.hidden = false;
            quadratino.geometry.scale_x = 0.5;
            quadratino.geometry.x = bordo_sx + L_QUADRATINO_VITA / 4;
        } else {
            // Vita persa: nascondi 丢掉的命：隐藏 //
            quadratino.visibility.hidden = true;
        }
    }
}

function consuma_acqua(s) {
    if (stato_dialogo == "aperto" || game_over) {
        return;   // mentre si parla o durante il game over l'acqua non scende 对话时或游戏结束画面时水不减少 //
    }
    if (acqua > 0) {
        acqua -= 1;
    }
    aggiorna_barra_acqua();
}

function aggiorna_barra_acqua() {
    let scala = acqua / ACQUA_MAX;
    barra_acqua.geometry.scale_x = scala;
    barra_acqua.geometry.x = X_INIZIO_BARRA_ACQUA + (L_BARRA_ACQUA * scala) / 2;
}

function crea_personaggio(s) {
    personaggio = PP.shapes.rectangle_add(s, X_PERSONAGGIO, Y_TERRENO - A_PERSONAGGIO / 2, L_PERSONAGGIO, A_PERSONAGGIO, COLORE_PERSONAGGIO, 1);
    PP.physics.add(s, personaggio, PP.physics.type.DYNAMIC);
    PP.physics.set_collide_world_bounds(personaggio, true);
    PP.physics.set_drag_x(personaggio, ATTRITO);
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
            if (acqua < ACQUA_MAX) {
                vicino_a_una_pozza = true;
                
                // Il tasto E appare sopra la testa del personaggio E 图标出现在角色头顶 //
                tasto_e_sprite.geometry.x = pers_x;
                tasto_e_sprite.geometry.y = pers_y - a_attuale / 2 - 40;
                // Il suggerimento appare solo finché il giocatore non ha mai bevuto (tutorial) 只在玩家还没喝过水的时候显示提示（相当于教学） //
                if (!ha_gia_bevuto) {
                    tasto_e_sprite.visibility.hidden = false;    // mostra 显示
                }
            }

            // Se il giocatore preme "E", ricarica l'acqua e nasconde subito il tasto
            if (PP.interactive.kb.is_key_just_down(s, TASTO_E) && acqua < ACQUA_MAX) {
                acqua = ACQUA_MAX;
                aggiorna_barra_acqua();
                ha_gia_bevuto = true;   // ha imparato a bere: il suggerimento non serve più 学会喝水了：以后不再需要提示 //
                // Solo l'acqua verde toglie mezza vita; l'oasi no 只有绿水喝了扣半条命，绿洲水不扣 //
                if (pozza.tipo == "verde") {
                    vite = Math.max(0, vite - 0.5);   // senza scendere sotto 0 最少扣到 0 //
                    aggiorna_barra_vita();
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

// Quando le vite finiscono: vite e acqua tornano piene e si riparte dall'ultimo punto 血掉光时：血和水都回满，从最近的复活点重新开始 //
function morte(s) {
    console.log("Hai finito le vite! Ricominci dal punto di ripartenza.");
    vite = VITE_MAX;
    aggiorna_barra_vita();
    acqua = ACQUA_MAX;
    aggiorna_barra_acqua();
    tempo_ultimo_danno = PP.timers.get_time(s);   // così non perde subito un'altra vita 这样不会马上又扣一条命 //
    riporta_al_punto(s);
}

// Sposta il personaggio sull'ultimo punto di ripartenza (senza togliere vite) 把角色送回最近的复活点（不扣命） //
function riporta_al_punto(s) {
    let punto = trova_punto_ripartenza(personaggio.geometry.x);   // in base a dove è morto 根据死掉的位置 //
    if (accovacciato) {
        alzati();   // riappare in piedi 复活时是站着的 //
    }
    personaggio.geometry.x = punto.x;
    personaggio.geometry.y = punto.y;
    PP.physics.set_velocity_x(personaggio, 0);
    PP.physics.set_velocity_y(personaggio, 0);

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

        // Se il personaggio cade troppo in basso rispetto alle piattaforme
        if (y > 1400) {
            // Perde una vita e torna all'ultimo punto di ripartenza 掉一条命，回到最后的复活点 //
            ripartenza(s, "Sei caduto nel vuoto nel sotterraneo!");
        }
    } else {
        // Fuori da questo tratto specifico, riattiva normalmente i confini del mondo
        PP.physics.set_collide_world_bounds(personaggio, true);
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
        return;
    }

    if (stato_dialogo == "aperto") {
        // Camera a metà tra personaggio e villager, un po' più in basso (sopra il riquadro) 镜头放在角色和村民中间，并让他们出现在对话框上面 //
        let x_villager = villager_npc.geometry.x + QUADRATO / 2;
        let obiettivo_x = -(x_villager - x) / 2;
        // i piedi (60 sotto il centro) appaiono a 110 px sotto il centro dello schermo 脚（中心往下 60）出现在屏幕中心往下 110 像素 //
        let obiettivo_y = -A_PERSONAGGIO / 2 + 110 / ZOOM_DIALOGO;
        offset_camera_x = offset_camera_x + (obiettivo_x - offset_camera_x) * 0.1;
        offset_camera_y = offset_camera_y + (obiettivo_y - offset_camera_y) * 0.1;
        PP.camera.set_follow_offset(s, offset_camera_x, offset_camera_y);
        return;
    }
    // Fuori dal dialogo la camera torna piano alla posizione normale 对话结束后镜头慢慢回到原来的位置 //
    offset_camera_x = offset_camera_x + (-ANTICIPO_CAMERA - offset_camera_x) * 0.1;

    if (x > X_INIZIO_SOTTERRANEO && x < X_FINE_SOTTERRANEO) {
        obiettivo = 0;      
    } else {
        obiettivo = 180;    
    }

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

    // Ritratto a sinistra, davanti al riquadro. Il bordo basso va un po' oltre lo schermo (724 > 720), così sotto non resta nessuno spazio 半身像放在左边，挡在框前面。底边稍微超出屏幕（724 > 720），下面就不会留空隙 //
    let ritratto = PP.assets.image.add(s, img_ritratto, ui_x(20), ui_y(724), 0, 1);
    ritratto.geometry.scale_x = SCALA_RITRATTO / ZOOM_DIALOGO;
    ritratto.geometry.scale_y = SCALA_RITRATTO / ZOOM_DIALOGO;
    ritratto.tile_geometry.scroll_factor_x = 0;
    ritratto.tile_geometry.scroll_factor_y = 0;
    elementi_dialogo.push(ritratto);

    // Targhetta con il nome, sopra il bordo del riquadro 名字牌，压在框的上边 //
    rettangolo_ui(s, x_riquadro + 70, 480, 190, 50, "0xC8C8C8");
    rettangolo_ui(s, x_riquadro + 74, 484, 182, 42, "0x000000");
    testo_ui(s, x_riquadro + 165, 490, NOME_VILLAGER, 26, 0.5);

    // Testo della frase 句子的文字 //
    testo_dialogo = testo_ui(s, x_riquadro + 80, 550, FRASI_VILLAGER[0], 28, 0);

    // Freccetta in basso: "premi E per continuare" 下面的小箭头：表示“按 E 继续” //
    freccia_dialogo = testo_ui(s, 1215, 655, "\u25BC", 22, 0.5);

    mostra_dialogo(false);
}

function mostra_dialogo(visibile) {
    for (let i = 0; i < elementi_dialogo.length; i++) {
        elementi_dialogo[i].visibility.hidden = !visibile;
    }
}

// Nasconde o mostra le barre di acqua e vita (con lo zoom uscirebbero dallo schermo) 隐藏或显示水量条和血量条（放大时它们会跑出屏幕） //
function mostra_barre(visibile) {
    barra_acqua.visibility.hidden = !visibile;
    for (let i = 0; i < cuori_vita.length; i++) {
        cuori_vita[i].visibility.hidden = !visibile;
    }
}

function vicino_al_villager() {
    let dx = Math.abs(personaggio.geometry.x - (villager_npc.geometry.x + QUADRATO / 2));
    let dy = Math.abs(personaggio.geometry.y - (villager_npc.geometry.y + QUADRATO / 2));
    return dx < DISTANZA_DIALOGO && dy < QUADRATO && PP.physics.is_on_ground(personaggio) && !accovacciato;
}

function apri_dialogo(s) {
    stato_dialogo = "aperto";
    frase_attuale = 0;
    PP.physics.set_velocity_x(personaggio, 0);   // il personaggio si ferma 角色停下来 //
    tasto_e_npc.visibility.hidden = true;
    mostra_barre(false);
    // PoliPhaser non ha una funzione per lo zoom: usiamo quella di Phaser (0,4 secondi) PoliPhaser 没有缩放镜头的函数，所以直接用 Phaser 的（0.4 秒） //
    s.cameras.main.zoomTo(ZOOM_DIALOGO, 400);
}

function chiudi_dialogo(s) {
    stato_dialogo = "finito";   // non si può più parlare 之后不能再对话 //
    mostra_dialogo(false);
    s.cameras.main.zoomTo(1, 400);   // la camera torna normale 镜头恢复 //
}

function gestisci_dialogo(s) {
    let zoom = s.cameras.main.zoom;

    if (stato_dialogo == "libero") {
        if (vicino_al_villager()) {
            // Tasto E sopra la testa del personaggio 角色头上出现 E 键 //
            tasto_e_npc.geometry.x = personaggio.geometry.x;
            tasto_e_npc.geometry.y = personaggio.geometry.y - a_attuale / 2 - 40;
            tasto_e_npc.visibility.hidden = false;
            if (PP.interactive.kb.is_key_just_down(s, TASTO_E)) {
                apri_dialogo(s);
            }
        } else {
            tasto_e_npc.visibility.hidden = true;
        }
    } else if (stato_dialogo == "aperto") {
        PP.physics.set_velocity_x(personaggio, 0);
        if (testo_dialogo.visibility.hidden) {
            // Il riquadro appare solo quando lo zoom è finito 镜头放大完了，对话框才出现 //
            if (zoom >= ZOOM_DIALOGO - 0.01) {
                PP.shapes.text_change(testo_dialogo, FRASI_VILLAGER[0]);
                mostra_dialogo(true);
            }
        } else {
            // La freccetta lampeggia: mezzo secondo sì, mezzo secondo no 小箭头闪烁：半秒显示、半秒隐藏 //
            freccia_dialogo.visibility.hidden = Math.floor(PP.timers.get_time(s) / 500) % 2 == 0;
            // Ogni E passa alla frase dopo; dopo l'ultima il dialogo si chiude 每按一次 E 到下一句；最后一句之后关闭对话 //
            if (PP.interactive.kb.is_key_just_down(s, TASTO_E)) {
                frase_attuale += 1;
                if (frase_attuale >= FRASI_VILLAGER.length) {
                    chiudi_dialogo(s);
                } else {
                    PP.shapes.text_change(testo_dialogo, FRASI_VILLAGER[frase_attuale]);
                }
            }
        }
    } else if (stato_dialogo == "finito") {
        // Le barre tornano quando lo zoom è di nuovo normale 镜头恢复正常后，血量条和水量条再出现 //
        if (barra_acqua.visibility.hidden && zoom <= 1.01) {
            mostra_barre(true);
        }
    }
}

// ===== Game over 游戏结束 =====

// Crea la schermata nera con le scritte bianche (nascosta) 创建黑色背景、白色文字的画面（先隐藏） //
function crea_game_over(s) {
    // Rettangolo nero grande come lo schermo (1280 x 720), il centro è al centro dello schermo 和屏幕一样大的黑色矩形（1280×720），中心在屏幕中心 //
    let sfondo = PP.shapes.rectangle_add(s, 640, 360, 1280, 720, "0x000000", 1);
    let scritta = PP.shapes.text_styled_add(s, 640, 330, "GAME OVER", 72, "monospace", "bold", "0xFFFFFF", null, 0.5, 0.5);
    let sotto = PP.shapes.text_styled_add(s, 640, 410, "Premi E per riprovare", 24, "monospace", "normal", "0xFFFFFF", null, 0.5, 0.5);
    elementi_game_over = [sfondo, scritta, sotto];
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

// Le vite sono finite: prima la camera si avvicina al personaggio, che resta fermo 血掉光了：先让镜头拉近角色，角色停住不动 //
function inizia_game_over(s) {
    game_over = true;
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
        // Dopo 1,5 secondi: schermata nera. Dietro, il personaggio torna al checkpoint 1.5 秒后：黑屏。黑屏后面，角色回到复活点 //
        if (PP.timers.get_time(s) - tempo_game_over > DURATA_FOCUS) {
            fase_game_over = "schermo";
            s.cameras.main.setZoom(1);   // subito normale, così la schermata nera e le scritte sono della misura giusta 马上恢复正常，黑屏和文字才是正确的大小 //
            morte(s);                    // vite e acqua piene, torna al punto di ripartenza 血和水回满，回到复活点 //
            mostra_game_over(true);
        }
    } else if (fase_game_over == "schermo") {
        // Si riparte solo quando il giocatore preme E 玩家按 E 才重新开始 //
        if (PP.interactive.kb.is_key_just_down(s, TASTO_E)) {
            game_over = false;
            fase_game_over = "";
            mostra_game_over(false);
            mostra_barre(true);
            PP.physics.set_allow_gravity(personaggio, true);
        }
    }
}

function update(s) {
    // Durante il game over non si può fare niente: aspettiamo che finisca 游戏结束画面时什么都不能做，等它结束 //
    if (game_over) {
        gestisci_game_over(s);
        aggiorna_camera(s);   // così la camera arriva già al checkpoint 这样镜头已经移到复活点 //
        return;
    }
    // Se le vite o l'acqua sono finite: game over 如果血掉光了，或者水喝光了：游戏结束 //
    if (vite <= 0 || acqua <= 0) {
        inizia_game_over(s);
        return;
    }
    aggiorna_ossa(s);                  // ossa che sprofondano nell'acqua tossica 会沉进毒水的骨头 //
    aggiorna_piattaforme_a_tempo(s);   // piattaforme che sprofondano e spariscono 会下沉、消失的平台 //
    gestisci_dialogo(s);
    // Durante il dialogo il personaggio non si muove 对话时角色不能动 //
    if (stato_dialogo != "aperto") {
        gestisci_accovacciamento(s);   // prima di tutto: in piedi o accovacciato? 先决定站着还是蹲着 //
        cammina(s);
        salta(s);
    }
    gestisci_pozze(s);    // prima le pozze, così la camera sa se il personaggio è in acqua 先检查水，镜头才知道角色在不在水里 //
    gestisci_caduta_vuoto(s);
    aggiorna_camera(s); 
}

function destroy(s) {}

PP.scenes.add(
    "gioco",
    preload,
    create,
    update,
    destroy
);