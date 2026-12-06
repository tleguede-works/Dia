import type { SVGProps } from "react";
import { ICON_PATHS, type IconName } from "./icon-paths";

export type IconProps = Omit<SVGProps<SVGSVGElement>, "name"> & {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  /** Une icône seule porte un titre (nom accessible) ; à côté d'un texte, elle est masquée aux lecteurs d'écran. */
  title?: string;
};

export const DEFAULT_ICON_SIZE = 20;
export const DEFAULT_ICON_STROKE = 1.75;

export function Icon({
  name,
  size = DEFAULT_ICON_SIZE,
  strokeWidth = DEFAULT_ICON_STROKE,
  title,
  ...rest
}: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      {...rest}
      // Le contenu vient de design/icons/ via icon-paths.ts (généré), jamais d'une saisie.
      dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] }}
    />
  );
}

export type { IconName };
