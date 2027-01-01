import { forwardRef, useImperativeHandle, useLayoutEffect, useRef, useState, type ImgHTMLAttributes } from 'react';
import { density, drawnWidth, pick, sizesOf } from './photoSource';

type Props = ImgHTMLAttributes<HTMLImageElement> & { src: string };

/** Holds the photograph's place, in its own shape, for the moment before its size is known. */
const place = (w: number | string, h: number | string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'/%3E`;

/**
 * An `<img>` that downloads only as much photograph as its place on the screen
 * needs. Nothing to configure: it measures its own box before the first paint.
 */
export const Photo = forwardRef<HTMLImageElement, Props>(function Photo({ src, onError, ...rest }, outer) {
  const ref = useRef<HTMLImageElement>(null);
  useImperativeHandle(outer, () => ref.current as HTMLImageElement);
  const sized = sizesOf(src);
  const [chosen, setChosen] = useState<{ of: string; url: string } | null>(null);
  const known = chosen?.of === src ? chosen.url : null;

  useLayoutEffect(() => {
    const image = ref.current;
    const options = sizesOf(src);
    if (!image || !options) return;
    let most = 0;
    const choose = () => {
      const box = { width: image.offsetWidth, height: image.offsetHeight };
      const width = drawnWidth(box, options.natural, getComputedStyle(image).objectFit === 'cover') * density();
      if (width <= most) return; // never swap a sharp photograph for a smaller one
      most = width;
      setChosen({ of: src, url: pick(src, options, width) });
    };
    choose();
    window.addEventListener('resize', choose);
    return () => window.removeEventListener('resize', choose);
  }, [src]);

  return (
    <img
      {...rest}
      ref={ref}
      src={sized ? known ?? place(rest.width ?? sized.natural[0], rest.height ?? sized.natural[1]) : src}
      onError={(event) => {
        // A smaller version that fails gives way to the original.
        if (sized && known && known !== src) setChosen({ of: src, url: src });
        else onError?.(event);
      }}
    />
  );
});
