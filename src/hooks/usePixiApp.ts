import { useEffect, useRef, useState } from 'react';
import { Application } from 'pixi.js';

export const usePixiApp = (width: number = 375, height: number = 667) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [app, setApp] = useState<Application | null>(null);
  const appRef = useRef<Application | null>(null);
  const appCreated = useRef(false);

  useEffect(() => {
    if (!canvasRef.current || appCreated.current) return;

    const initApp = async () => {
      const pixiApp = new Application();
      
      // In usePixiApp-ts, modify the init call:
      await (pixiApp as any).init({
        canvas: canvasRef.current!,
        width,
        height,
        backgroundColor: 0x000000,
        backgroundAlpha: 0, // Make canvas transparent
        antialias: true
      });

      appRef.current = pixiApp;
      appCreated.current = true;
      setApp(pixiApp);
    };

    initApp();

    return () => {
      if (appRef.current) {
        appRef.current.destroy(true, { children: true, texture: false });
        appRef.current = null;
        setApp(null);
      }
      appCreated.current = false;
    };
  }, [width, height]);

  return { app, canvasRef };
};