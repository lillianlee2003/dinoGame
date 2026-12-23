/**
 * 海膽專業術語與常見學名臺灣國語朗讀發音校正表（床前柔和版）
 * 僅於語音合成前轉換朗讀字串，絕不更動畫面顯示與複製原文。
 */
(function (global) {
  "use strict";

  const TERM_RULES = [
    // Taiwan device voice test: 殼體 was read qiào tǐ. Use the ké sound only for playback.
    [/[壳殻]/g, "殼"],
    [/殼長(?=[約為：: 0-9])/g, "殼的長度"],
    // 索引點線與輕柔句讀停頓
    [/\.{3,}/g, "，頁碼 "],
    [/\s*｜\s*/g, "，"],
    [/[（(]([^()（）]{1,28}\d{4}[^()（）]*)[)）]/g, ""], // 床前聽讀時略去純年份文獻括號，避免打斷敘事流暢度
    [/\[待確認[^\]]*\]/g, ""],

    // 易誤讀漢字與專業術語校正（臺灣古生物學慣用讀音）
    [/白堊紀/g, "白厄紀"],
    [/白堊/g, "白厄"],
    [/早坂一郎/g, "早板一郎"],
    [/早坂/g, "早板"],
    [/楯形/g, "盾形"],
    [/楯海膽/g, "盾海膽"],
    [/楯/g, "盾"],
    [/喙燈海膽/g, "惠燈海膽"],
    [/喙狀/g, "惠狀"],
    [/喙/g, "惠"],
    [/殼疣/g, "殼由"],
    [/粟粒殼疣/g, "粟粒殼由"],
    [/窩殼疣/g, "窩殼由"],
    [/一級殼疣/g, "一級殼由"],
    [/二級殼疣/g, "二級殼由"],
    [/粒疣/g, "粒由"],
    [/疣/g, "由"],
    [/殼/g, "咳"],
    [/葉腮/g, "葉鰓"],

    // 單位與縮寫
    [/(\d+)\s*[–-]\s*(\d+)\s*mm\b/gi, "$1 至 $2 毫米"],
    [/(\d+)\s*mm\b/gi, "$1 毫米"],
    [/(\d+)\s*cm\b/gi, "$1 公分"],
    [/\bet\s+al\./gi, "等人"],
    [/\bsp\./g, "未定種"],
    [/\bpp\.\s*/g, "第 "],
    [/\bVol\.\s*/g, "第 "],

    // 羅馬數字圖號與序頁標記
    [/圖\s*1\b/g, "圖一"],
    [/圖\s*2\b/g, "圖二"],
    [/圖\s*3\b/g, "圖三"],
    [/圖\s*4\b/g, "圖四"],
    [/圖\s*5\b/g, "圖五"],
    [/圖\s*6\b/g, "圖六"],
    [/\(I\)/g, "（一）"],
    [/\(II\)/g, "（二）"],
    [/\(III\)/g, "（三）"],
    [/\(IV\)/g, "（四）"],
    [/\(V\)/g, "（五）"],
    [/I\s*[–-]\s*V/g, "一至五"],

    // 標本編號逐碼清晰朗讀（例如 WSJE065 -> 標本編號 W S J E 零六五）
    [
      /\bWSJE\s*(\d{3})\b/gi,
      function (_m, digits) {
        const map = { "0": "零", "1": "一", "2": "二", "3": "三", "4": "四", "5": "五", "6": "六", "7": "七", "8": "八", "9": "九" };
        const spoken = digits.split("").map((d) => map[d] || d).join("");
        return "標本編號 W S J E " + spoken;
      },
    ],
  ];

  function normalizeForSpeech(rawText, applyCorrections) {
    if (!rawText || typeof rawText !== "string") return "";
    let text = rawText.replace(/\r\n/g, "\n").trim();
    if (!text) return "";

    text = text.replace(/\n+/g, "，");

    if (applyCorrections) {
      for (const [pattern, replacement] of TERM_RULES) {
        text = text.replace(pattern, replacement);
      }
    }
    return text
      .replace(/[，]{2,}/g, "，")
      .replace(/\s{2,}/g, " ")
      .replace(/^[，。；、]+/, "")
      .trim();
  }

  function hasReadableText(rawText) {
    if (!rawText || typeof rawText !== "string") return false;
    return rawText.replace(/[\s\u3000]+/g, "").length > 0;
  }

  global.UrchinPronunciation = {
    normalizeForSpeech,
    hasReadableText,
    TERM_RULES,
  };
})(window);
