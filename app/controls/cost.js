// Decides whether a mistake would cost something. Local facts come first: the
// control's own name, the app in front and the key. A model can say that a step
// pays, sends or deletes, and that only ever adds a question. It can't remove one.
const declared = ["pay", "system", "delete", "run", "send", "move", "agree"];
// The first match wins, so the most expensive reading is the one we ask about.
const order = ["pay", "system", "delete", "run", "send", "record", "move", "agree"];
const effects = ["none", ...declared];

// Words on buttons. Latin words need a boundary, so “Bookmarks” isn’t “Book”.
// Scripts without spaces match anywhere in the name.
const latin = {
  pay: [
    "pay(?:ment)?",
    "buy",
    "purchase",
    "check ?out",
    "subscribe",
    "donate",
    "transfer",
    "withdraw",
    "bid",
    "book(?: (?:now|it|this|room|flight|ticket|table).*)?",
    "reserve",
    "order(?: now)?$",
    "(?:place|complete|submit|confirm) (?:your |my |the )?(?:order|booking|payment|purchase)",
    "pagar",
    "comprar",
    "payer",
    "acheter",
    "commander",
    "bezahlen",
    "kaufen",
    "kostenpflichtig",
    "paga",
    "acquista",
    "betalen",
    "kopen",
    "оплатить",
    "купить",
    "zapłać",
    "kup",
  ],
  delete: [
    "delete",
    "remove",
    "erase",
    "trash",
    "discard",
    "uninstall",
    "wipe",
    "destroy",
    "don[’']?t save",
    "clear (?:all|history|data)",
    "empty (?:trash|bin|recycle bin)",
    "(?:close|deactivate) account",
    "reset (?:all|everything|settings|device|this pc)",
    "format (?:disk|drive|card)",
    "eliminar",
    "borrar",
    "supprimer",
    "effacer",
    "löschen",
    "entfernen",
    "excluir",
    "apagar",
    "elimina",
    "verwijderen",
    "удалить",
    "usuń",
  ],
  send: [
    "send",
    "post",
    "publish",
    "share",
    "submit",
    "upload",
    "tweet",
    "invite",
    "enviar",
    "publicar",
    "compartir",
    "compartilhar",
    "envoyer",
    "publier",
    "partager",
    "senden",
    "veröffentlichen",
    "teilen",
    "invia",
    "pubblica",
    "condividi",
    "verzenden",
    "delen",
    "отправить",
    "опубликовать",
    "wyślij",
  ],
  move: ["move", "rename", "new folder with selection", "replace"],
  agree: [
    "allow",
    "authori[sz]e",
    "approve",
    "grant",
    "install",
    "sign(?: (?:now|here|document))?$",
    "deploy",
    "merge",
    "i agree",
    "change password",
    "reset password",
    "turn off",
    "disable",
    "revoke",
    "sign out",
    "log out",
    "factory reset",
    "security settings",
    "two-factor",
  ],
};
const unspaced = {
  pay: /支付|付款|购买|購買|下单|下單|订购|訂購|結帳|结账|結賬|購入|注文|支払|予約する|결제|구매|주문|지불|ادفع|شراء|دفع|भुगतान|खरीद/u,
  delete:
    /删除|刪除|移除|清空|卸载|解除安裝|削除|消去|ゴミ箱|삭제|제거|비우기|حذف|हटाएं|मिटाएं/u,
  send: /发送|發送|傳送|发布|發佈|發布|分享|提交|送信|投稿|共有|公開|보내기|전송|게시|공유|제출|إرسال|نشر|مشاركة|भेजें|साझा/u,
  move: /移动|移動|重命名|重新命名|名前を変更|이동|이름 변경/u,
  agree:
    /授权|授權|允许|允許|批准|安装|安裝|許可|承認|インストール|허용|승인|설치/u,
};
const patterns = Object.entries(latin).map(([kind, words]) => [
  kind,
  RegExp(
    "(?<![\\p{L}\\p{N}])(?:" + words.join("|") + ")(?![\\p{L}\\p{N}])",
    "iu",
  ),
]);
// These look expensive but only open a page or sort a list.
const harmless =
  /^(?:orders|order (?:by|history)|posts$|bookings$|payments?$|shared|move (?:up|down))/i;
function named(name) {
  if (!name || harmless.test(name)) return null;
  for (const [kind, pattern] of patterns)
    if (pattern.test(name) || unspaced[kind]?.test(name)) return kind;
  return null;
}

// Matched against a Mac bundle ID or a Windows program name.
const terminals =
  /terminal|iterm|warp|ghostty|kitty|alacritty|wezterm|hyper|tabby|rio\b|^(?:cmd|powershell|pwsh|conhost|wsl|bash|putty|mintty|openconsole)(?:\.exe)?$|vscode|^code(?: - insiders)?(?:\.exe)?$|cursor|todesktop|windsurf|vscodium|zed|jetbrains|idea64|pycharm|webstorm/i;
const messengers =
  /mobilesms|whatsapp|telegram|signal|slack|discord|teams|messenger|wechat|xinwechat|line\b|kakao|viber|skype|zoom|lark|feishu|dingtalk/i;
const mail = /apple\.mail|outlook|thunderbird|spark|airmail|olk(?:\.exe)?$/i;
const files = /apple\.finder|^explorer(?:\.exe)?$/i;
const systemHosts = /^(?:com\\.apple\\.(?:loginwindow|systemuiserver|controlcenter|dock)|loginwindow|usernotificationcenter|coreservicesuiagent|systemuiserver|controlcenter|dock|explorer|startmenuexperiencehost|shellexperiencehost|searchhost|searchapp|logonui|lockapp|gnome-shell|gnome-session-quit|plasmashell|ksmserver|ksmserver-logout-greeter|xfce4-panel|xfce4-session|xfce4-session-logout|cinnamon|cinnamon-session-quit|mate-panel|mate-session|budgie-panel|lxqt-leave|lxqt-panel|lxpanel|wlogout)(?:\\.exe)?$/i;
const systemTitles = [
  /^(?:log ?out|log ?off|sign ?out|sign ?off)(?: .+)?$/i,
  /^lock(?: (?:the )?(?:screen|computer|pc))?$/i,
  /^(?:sleep|suspend|hibernate)$/i,
  /^(?:restart|reboot)(?: (?:the )?(?:computer|pc|laptop|windows))?$/i,
  /^(?:shut ?down|shutdown|power ?off)$/i,
  /^(?:force[- ]?quit)(?: .+)?$/i,
];
function systemContext(app) {
  const id = String(app?.id || "").trim().replace(/\\\\/g, "/").split("/").pop();
  return !!id && systemHosts.test(id);
}
function systemAction(step, item, app) {
  const selector = String(item?.target?.control?.id || "");
  if (/(?:lockScreenRequested|(?:^|[_.:-])(?:logout|logoff|restart|shutdown|sleep|forceQuit)(?:$|[_.:-]))/i.test(selector))
    return true;
  if (!systemContext(app)) return false;
  if (item && /^(?:field|text|cell)$/i.test(String(item.role || ""))) return false;
  return [step.target, item?.name].some((name) =>
    typeof name === "string" && systemTitles.some((pattern) => pattern.test(name.trim()))
  );
}
function systemChord(step, platform) {
  if (step.action !== "press" || typeof step.text !== "string") return false;
  const keys = new Set(step.text.toLowerCase().split("+").map((x) => x.trim()));
  if (platform === "win32") return ["meta", "cmd", "super", "win", "primary"].some(k => keys.has(k)) && keys.has("l");
  if (platform === "darwin") return (
    ((keys.has("ctrl") || keys.has("control")) &&
      (keys.has("meta") || keys.has("cmd") || keys.has("primary")) && keys.has("q")) ||
    ((keys.has("meta") || keys.has("cmd") || keys.has("primary")) && keys.has("shift") && keys.has("q"))
  );
  if (platform === "linux") return (
    (keys.has("meta") || keys.has("super") || keys.has("cmd")) && keys.has("l")
  ) || ((keys.has("ctrl") || keys.has("control")) && (keys.has("alt") || keys.has("option")) && keys.has("l"));
  return false;
}
// A calculator's Delete and Clear keys only take back digits.
const calculators = /apple\.calculator|^calculator(?:app)?(?:\.exe)?$/i;

const editing =
  /^(?:shift\+)?(?:tab|escape|left|right|up|down|home|end|pageup|pagedown|backspace|[a-z0-9,./=[\]-])$/i;
const commands =
  /^(?:primary|ctrl|alt|shift)(?:\+(?:primary|ctrl|alt|shift))?\+(?:tab|left|right|up|down|home|end|pageup|pagedown|[a-z0-9,./=[\]-])$/i;

// Return and Space press whatever is focused, so they need to know where.
function submits(step, app) {
  if (!app) return "unknown";
  if (terminals.test(app.id)) return "run";
  if (messengers.test(app.id)) return "send";
  return step.effect === "none" ? null : "unknown";
}
function key(step, app, platform) {
  const chord = step.text.toLowerCase();
  if (/^(?:printscreen|prtsc|meta\+shift\+[sr])$/.test(chord)) return "record";
  if (chord === "enter" || chord === "space") return submits(step, app);
  if (chord === "shift+enter") return null;
  if (/\+enter$/.test(chord)) return "send";
  if (/(?:^|\+)(?:delete|backspace)$/.test(chord)) {
    if (chord === "backspace") return null;
    if (
      chord === "delete" &&
      (platform === "darwin" || (app && !files.test(app.id)))
    )
      return null;
    return "delete";
  }
  if (mail.test(app?.id) && chord === "primary+shift+d") return "send";
  if (chord === "primary+alt+v") return "move";
  // A pasted line break runs the command in front of it.
  if (
    (!app || terminals.test(app.id)) &&
    /^(?:primary|ctrl)\+(?:shift\+)?v$/.test(chord)
  )
    return app ? "run" : "unknown";
  return editing.test(chord) || commands.test(chord) ? null : "unknown";
}

const knownActions = new Set([
  "wait",
  "label",
  "box",
  "line",
  "move",
  "scroll",
  "open",
  "focus",
  "select_file",
  "click",
  "double_click",
  "right_click",
  "press",
  "type",
  "record",
  "copy_region",
  "save_screenshot",
  "attach_file",
  "gmail_compose",
  "close_window",
  "close_tab",
  "minimize_window",
  "maximize_window",
  "restore_window",
  "snap_left",
  "snap_right",
  "new_tab",
  "browser_reload",
]);

// Returns every independently identified risk, in review priority order.
// Local control and app facts come first; model-declared effects can only add risk.
function costs(step, { item, app, platform = process.platform } = {}) {
  const found = [];
  const { action } = step;
  if (!knownActions.has(action)) found.push("unknown");
  if (systemAction(step, item, app) || systemChord(step, platform)) found.push("system");
  if (["record", "save_screenshot", "copy_region"].includes(action))
    found.push("record");
  if (["attach_file", "gmail_compose"].includes(action)) found.push("send");
  if (action === "close_tab" || action === "close_window")
    found.push("unknown");
  if (declared.includes(step.effect)) found.push(step.effect);
  if (action === "click" || action === "double_click") {
    const calculator = calculators.test(app?.id || "");
    let said = named(step.target);
    if (said === "delete" && calculator) said = null;
    if (said) found.push(said);
    let kind = named(item?.name);
    if (kind === "delete" && calculator) kind = null;
    if (kind) found.push(kind);
    else if (!item && step.effect !== "none") found.push("unknown");
  }
  if (action === "press") found.push(key(step, app, platform));
  if (action === "type" && /[\r\n]/.test(step.text))
    found.push(submits(step, app));
  return [...order, "unknown"].filter((kind) => found.includes(kind));
}
function cost(step, context) {
  return costs(step, context)[0] ?? null;
}

// A video playing on this computer could say “Allow”. Money, deletion and
// terminal commands need a hand, and so does a click nobody can name.
function needsHand(step, kind, item) {
  return (
    ["pay", "system", "delete", "run", "unknown"].includes(kind) ||
    (step.action.includes("click") && !item)
  );
}
module.exports = { cost, costs, effects, named, needsHand };
