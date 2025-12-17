import { Entity } from './types';

export const checkCollision = (rect1: Entity, rect2: Entity): boolean => {
  return (
    rect1.x < rect2.x + rect2.width &&
    rect1.x + rect1.width > rect2.x &&
    rect1.y < rect2.y + rect2.height &&
    rect1.y + rect1.height > rect2.y
  );
};

export const loadImages = (urls: string[]): Promise<HTMLImageElement[]> => {
  return Promise.all(
    urls.map(url => {
      return new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.src = url;
        img.onload = () => resolve(img);
        img.onerror = () => {
             // Fallback to a placeholder if load fails (avoids crashing)
             console.warn(`Failed to load image: ${url}`);
             resolve(img); 
        };
      });
    })
  );
};