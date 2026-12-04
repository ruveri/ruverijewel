import Image from "next/image";

export const metadata = {
  title: "Jewelry Certificates & Authenticity",
  description:
    "View Ruveri Jewel's jewelry quality, hallmarking, and authenticity certificates.",
  alternates: {
    canonical: "https://ruverijewel.com/certificates",
  },
};

export default function ScreenshotPage() {
  return (
    <main className="w-screen h-screen relative bg-back">
      <h1 className="sr-only">Ruveri Jewel Jewelry Certificates and Authenticity</h1>
      <Image
        src="/certificate.png"
        alt="Ruveri Jewel jewelry authenticity and quality certificate"
        fill
        priority
        className="object-contain"
      />
    </main>
  );
}