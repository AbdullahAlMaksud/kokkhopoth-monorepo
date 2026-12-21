export const footage = {
  moon: {
    title: "চাঁদ",
    description:
      "চাঁদের কলা, চন্দ্রপৃষ্ঠ, গর্ত, উপগ্রহের আবর্তন, জোয়ার ভাটা। Moon phase, lunar craters and libration.",
    credit: "NASA SVS / Ernie Wright",
    source: "https://svs.gsfc.nasa.gov/5048/",
  },
  earth: {
    title: "পৃথিবী",
    description:
      "পৃথিবীর ঘূর্ণন, নীল গ্রহ, জলবায়ু, সমুদ্র, মহাদেশ, মহাকাশ থেকে দেখা পৃথিবী। Rotating Earth and oceans.",
    credit: "NASA SVS / Adam Martin / Reto Stockli",
    source: "https://svs.gsfc.nasa.gov/3639/",
  },
  sun: {
    title: "সূর্য",
    description:
      "সূর্য, সৌরঝড়, নক্ষত্রের আলো, তাপ, সূর্যোদয়, সৌরশিখা, চৌম্বকক্ষেত্র। Solar flares and stars.",
    credit: "NASA / SDO",
    source: "https://svs.gsfc.nasa.gov/14535/",
  },
};
export type Clip = keyof typeof footage;
export const clips = Object.keys(footage) as Clip[];
