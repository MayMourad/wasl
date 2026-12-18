/**
 * Regional photography. Every file was checked on Wikimedia Commons (licence and author read from
 * the file's metadata) and modified only by resizing, cropping, recolouring and WebP compression.
 * CC BY-SA images: attribution + share-alike apply to the derived image files listed here.
 */
export interface Photo {
  id: string;
  src: string;
  srcSet: string;
  width: number;
  height: number;
  titleEn: string;
  titleAr: string;
  author: string;
  licence: string;
  licenceUrl: string;
  sourceUrl: string;
  modified: string;
}

export const PHOTOS = {
  dunes: {
    id: 'IMG-01',
    src: '/images/liwa-dunes-900.webp',
    srcSet: '/images/liwa-dunes-900.webp 900w, /images/liwa-dunes-1600.webp 1600w',
    width: 1600,
    height: 2133,
    titleEn: 'Dunes of the Empty Quarter near Liwa, Al Dhafra',
    titleAr: 'كثبان الربع الخالي قرب ليوا، منطقة الظفرة',
    author: 'Almzo7e',
    licence: 'CC BY-SA 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Empty_Quarter.jpg',
    modified: 'Resized and converted to WebP.',
  },
  fort: {
    id: 'IMG-02',
    src: '/images/liwa-fort-900.webp',
    srcSet: '/images/liwa-fort-900.webp 900w, /images/liwa-fort-1600.webp 1600w',
    width: 1600,
    height: 1067,
    titleEn: 'Liwa Fort, Al Dhafra',
    titleAr: 'حصن ليوا، منطقة الظفرة',
    author: 'Riaksharma',
    licence: 'CC BY-SA 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Liwa_Fort.jpg',
    modified: 'Resized and converted to WebP.',
  },
  satellite: {
    id: 'IMG-03',
    src: '/images/liwa-satellite-960.webp',
    srcSet: '/images/liwa-satellite-960.webp 960w, /images/liwa-satellite-1600.webp 1600w',
    width: 1600,
    height: 593,
    titleEn: 'The Liwa crescent seen from orbit',
    titleAr: 'هلال ليوا كما يُرى من الفضاء',
    author: 'NASA',
    licence: 'Public domain',
    licenceUrl: 'https://commons.wikimedia.org/wiki/File:Liwa_NASA.jpg',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Liwa_NASA.jpg',
    modified: 'Cropped above an overlaid boundary line, recoloured to the WASL palette, converted to WebP.',
  },
} satisfies Record<string, Photo>;
