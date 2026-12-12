import Image from "next/image";
import ContainerWide from "@/components/ContainerWide";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { NextSeo } from "next-seo";
import { motion } from "framer-motion";
import { GetStaticProps } from "next";
import { readdir } from "fs/promises";
import path from "path";
import { useState, useEffect, useRef } from "react";
import Masonry from "react-masonry-css";

const BATCH_SIZE = 12;

const breakpointCols = {
  default: 3,
  1024: 3,
  768: 2,
  640: 1,
};

interface GalleryProps {
  images: string[];
}

export default function Gallery({ images }: GalleryProps) {
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (visibleCount >= images.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, images.length));
        }
      },
      { rootMargin: "400px" }
    );

    const sentinel = sentinelRef.current;
    if (sentinel) observer.observe(sentinel);

    return () => observer.disconnect();
  }, [visibleCount, images.length]);

  const visibleImages = images.slice(0, visibleCount);

  return (
    <div className="relative bg-[#F7F7F2]">
      <NextSeo
        title="Gallery"
        description="Photography and visual moments captured by Armaan Gupta"
      />
      <Navbar activeLink="gallery" />
      <ContainerWide className="pt-8 pb-[50px] sm:pb-[200px] md:pt-12">
        <Masonry
          breakpointCols={breakpointCols}
          className="my-masonry-grid"
          columnClassName="my-masonry-grid_column"
        >
          {visibleImages.map((image, index) => (
            <motion.div
              key={image}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: (index % BATCH_SIZE) * 0.05 }}
            >
              <div className="relative overflow-hidden rounded-lg shadow-xl hover:shadow-xl transition-all duration-300 hover:scale-[1.02] group">
                <Image
                  src={`/images/gallery/${image}`}
                  alt=""
                  width={800}
                  height={600}
                  className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  priority={index < 4}
                  placeholder="blur"
                  blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
                />
              </div>
            </motion.div>
          ))}
        </Masonry>
        <div ref={sentinelRef} />
      </ContainerWide>
      <Footer />
    </div>
  );
}

export const getStaticProps: GetStaticProps = async () => {
  try {
    const galleryDir = path.join(process.cwd(), "public", "images", "gallery");
    const files = await readdir(galleryDir);

    const images = files
      .filter((file) => /\.(jpg|jpeg|png|webp|avif)$/i.test(file))
      .sort();

    return {
      props: {
        images,
      },
      revalidate: 60,
    };
  } catch (error) {
    return {
      props: {
        images: [],
      },
      revalidate: 60,
    };
  }
};
