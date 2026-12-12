import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type IconName =
  | 'feed'
  | 'calendar'
  | 'plus'
  | 'requests'
  | 'profile'
  | 'check'
  | 'book'
  | 'chat'
  | 'star'
  | 'flag'
  | 'pin'
  | 'pencil'
  | 'clock'
  | 'people'
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-down'
  | 'logout'
  | 'filter';

type IconProps = {
  name: IconName;
  color: string;
  size?: number;
  /** Tür etiketi ikonları kalın ve yuvarlak uçludur (tasarım: stroke 2.4, round). */
  bold?: boolean;
};

/** Uygulama ikonları; çizgiler tasarım dosyasındaki (Demo Tasarımı) SVG yollarıyla aynıdır. */
export default function Icon({ name, color, size = 20, bold = false }: IconProps) {
  const strokeWidth = bold || name === 'plus' ? 2.4 : 2;
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap={bold ? 'round' : undefined}
      strokeLinejoin={bold ? 'round' : undefined}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {name === 'feed' ? <Path d="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4v-9.5Z" /> : null}
      {name === 'calendar' ? (
        <>
          <Rect x="4" y="5" width="16" height="15" rx="2" />
          <Path d="M4 10h16M9 3v4M15 3v4" />
        </>
      ) : null}
      {name === 'plus' ? <Path d="M12 5v14M5 12h14" /> : null}
      {name === 'requests' ? <Path d="M3 13h5l2 3h4l2-3h5M3 13l2.5-8h13L21 13v7H3v-7Z" /> : null}
      {name === 'profile' ? (
        <>
          <Circle cx="12" cy="8" r="4" />
          <Path d="M4 21c1.5-4.5 4.5-7 8-7s6.5 2.5 8 7" />
        </>
      ) : null}
      {name === 'check' ? <Path d="m5 12 5 5 9-10" /> : null}
      {name === 'book' ? <Path d="M6 3h9a4 4 0 0 1 4 4v14H10a4 4 0 0 1-4-4V3Z" /> : null}
      {name === 'chat' ? <Path d="M4 5h16v11H9l-5 4V5Z" /> : null}
      {name === 'star' ? (
        <Path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z" />
      ) : null}
      {name === 'flag' ? <Path d="M5 21V4h11l-2 4 2 4H5" /> : null}
      {name === 'pin' ? (
        <>
          <Path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" />
          <Circle cx="12" cy="9" r="2.5" />
        </>
      ) : null}
      {name === 'pencil' ? <Path d="M4 20h4L20 8l-4-4L4 16z" /> : null}
      {name === 'clock' ? (
        <>
          <Circle cx="12" cy="12" r="9" />
          <Path d="M12 7v5l3 2" />
        </>
      ) : null}
      {name === 'people' ? (
        <>
          <Circle cx="9" cy="8" r="3.5" />
          <Path d="M2.5 20c.8-3.5 3.3-5.5 6.5-5.5s5.7 2 6.5 5.5" />
        </>
      ) : null}
      {name === 'chevron-left' ? <Path d="m15 6-6 6 6 6" /> : null}
      {name === 'chevron-down' ? <Path d="m6 9 6 6 6-6" /> : null}
      {name === 'chevron-right' ? <Path d="m9 6 6 6-6 6" /> : null}
      {name === 'logout' ? <Path d="M15 4h4v16h-4M10 17l5-5-5-5M15 12H4" /> : null}
      {name === 'filter' ? <Path d="M4 6h16M7 12h10M10 18h4" /> : null}
    </Svg>
  );
}
