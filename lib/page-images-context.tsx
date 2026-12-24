"use client";

import { createContext, useContext } from "react";
import { pageImage, type PageImageKey, type PageImages } from "./page-images";

const PageImagesContext = createContext<PageImages>({});

export function PageImagesProvider({ images, children }: { images: PageImages; children: React.ReactNode }) {
  return <PageImagesContext.Provider value={images}>{children}</PageImagesContext.Provider>;
}

export function usePageImage(key: PageImageKey): string {
  return pageImage(useContext(PageImagesContext), key);
}
