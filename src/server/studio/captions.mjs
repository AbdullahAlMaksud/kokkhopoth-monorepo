const colors = { orbit: "FC E1 7A", dawn: "8B C6 FF", pulse: "70 ED AE" };

function timestamp(seconds) {
  return (
    "0:" +
    String(Math.floor(seconds / 60)).padStart(2, "0") +
    ":" +
    String(seconds % 60).padStart(2, "0") +
    ".00"
  );
}

// ASS overrides and line-break escapes must never come from the script.
function plain(text) {
  return text.replace(/[{}\\\u0000-\u001F]/gu, " ");
}

export function subtitles(scenes, width, height, theme) {
  const vertical = width < height;
  const accent = colors[theme].replaceAll(" ", "");
  const margin = vertical ? 38 : 85;
  const heading = `[Script Info]
ScriptType: v4.00+
PlayResX: ${width}
PlayResY: ${height}
WrapStyle: 0
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caption,Noto Sans Bengali,${vertical ? 50 : 46},&H00FFFFFF,&H00FFFFFF,&H00150904,&H80000000,-1,0,0,0,100,100,0,0,1,2,1,2,${margin},${margin},${vertical ? 80 : 30},1
Style: Brand,Noto Sans Bengali,40,&H00${accent},&H00FFFFFF,&H00150904,&H00000000,-1,0,0,0,100,100,0,0,1,1,0,7,42,42,36,1
Style: Source,Noto Sans,18,&H00BDBDBD,&H00FFFFFF,&H00150904,&H00000000,-1,0,0,0,100,100,0,0,1,1,0,9,38,38,47,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text`;
  let t = 0;
  return (
    [
      heading,
      ...scenes.flatMap(({ text, seconds, credit }, index) => {
        const start = timestamp(t);
        t += seconds;
        const line = "Dialogue: 0," + start + "," + timestamp(t) + ",";
        return [
          line + "Brand,,0,0,0,,কক্ষপথ   " + (index + 1).toLocaleString("bn"),
          line + "Source,,0,0,0,," + plain(credit),
          line +
            "Caption,,0,0,0,,{\\fad(160,140)}" +
            plain(text).replace(
              /[A-Za-z0-9]+/g,
              "{\\fnNoto Sans}$&{\\fnNoto Sans Bengali}",
            ),
        ];
      }),
    ].join("\n") + "\n"
  );
}
