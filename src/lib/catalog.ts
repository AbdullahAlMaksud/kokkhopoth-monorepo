export const products = [
  {
    image: "astronomy",
    name: "রাতের আকাশের পাঠ",
    type: "ই-বুক",
    description:
      "খালি চোখে নক্ষত্র চেনা, দিক নির্ণয় আর চাঁদের দশা বোঝার জন্য বাংলা সচিত্র নির্দেশিকা।",
  },
  {
    image: "microscope",
    name: "স্টুডেন্ট মাইক্রোস্কোপ",
    type: "বিজ্ঞান সরঞ্জাম",
    description:
      "পাতার কোষ ও তৈরি স্লাইড পর্যবেক্ষণের জন্য শিক্ষার্থীদের উপযোগী অপটিক্যাল অণুবীক্ষণ যন্ত্র।",
  },
  {
    image: "telescope",
    name: "টেবিলটপ টেলিস্কোপ",
    type: "বিজ্ঞান সরঞ্জাম",
    description:
      "চাঁদের গর্ত আর রাতের আকাশ দেখার জন্য ছোট ট্রাইপডসহ টেলিস্কোপ। সরাসরি সূর্যের দিকে তাকাবেন না।",
  },
  {
    image: "botany",
    name: "পাতার ভেতর এক পৃথিবী",
    type: "ই-বুক",
    description:
      "পাতার শিরা, পত্ররন্ধ্র আর সালোকসংশ্লেষণ নিয়ে কৌতূহলী পাঠকদের জন্য ছবিতে সাজানো বাংলা বই।",
  },
];

export type Product = {
  id: string;
  name: string;
  type: "ই-বুক" | "বিজ্ঞান সরঞ্জাম";
  description: string;
  image: string;
  price: number;
  published: boolean;
};

export function priceLabel(price: number) {
  return (
    "৳" + (price / 100).toLocaleString("bn-BD", { maximumFractionDigits: 2 })
  );
}
