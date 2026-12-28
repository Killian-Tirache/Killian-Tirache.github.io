import { useLayoutEffect } from 'react';
import { type Palette, peindre } from '../data/mondes';

/** Donne à la page les couleurs d'un monde. */
export default function usePalette(palette: Palette) {
  useLayoutEffect(() => { peindre({ ...palette, bas: palette.basPage ?? palette.bas }); }, [palette]);
}
