// Este arquivo só compila se somar recusar texto. O compilador confere o @ts-expect-error.
import { somar } from "../../../app/src/placar.ts";

// @ts-expect-error "3" é texto, não número: o TypeScript tem de recusar
somar(["3", 1]);

const total: number = somar([3, 1]);
export { total };
