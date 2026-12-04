"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import Image from "next/image";

export default function Home() {
  return (
    <div className="relative w-full h-[60vh] lg:h-[80vh] overflow-hidden bg-back">
      <motion.div
        className="absolute inset-0"
        initial={{
          opacity: 1,
          scale: 1.03,
        }}
        animate={{
          opacity: 1,
          scale: 1,
        }}
        transition={{
          duration: 0.8,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        <Image
          src="/optimized/h12.webp"
          alt="Ruveri Jewel fine gold and diamond jewelry showcase"
          fill
          priority
          sizes="100vw"
          className="object-cover object-bottom"
        />
      </motion.div>
    </div>
  );
}