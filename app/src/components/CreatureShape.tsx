interface CreatureShapeProps {
  typeId: string;
  size: number;
  color: string;
  silhouette?: boolean;
}

export default function CreatureShape({
  typeId,
  size,
  color,
  silhouette = false,
}: CreatureShapeProps) {
  const fill = silhouette ? "rgba(15, 23, 42, 0.7)" : color;
  const w = size;
  const h = size;

  const shapes: Record<string, JSX.Element> = {
    small_fish: (
      <svg width={w} height={h} viewBox="0 0 40 30">
        <ellipse cx="18" cy="15" rx="14" ry="9" fill={fill} />
        <polygon points="32,15 40,6 40,24" fill={fill} />
        <circle cx="10" cy="12" r="2" fill={silhouette ? fill : "white"} />
      </svg>
    ),
    big_fish: (
      <svg width={w} height={h} viewBox="0 0 50 35">
        <ellipse cx="22" cy="17" rx="18" ry="12" fill={fill} />
        <polygon points="40,17 50,5 50,29" fill={fill} />
        <polygon points="15,5 20,12 10,12" fill={fill} />
        <circle cx="12" cy="14" r="2.5" fill={silhouette ? fill : "white"} />
      </svg>
    ),
    shrimp: (
      <svg width={w} height={h} viewBox="0 0 35 25">
        <path
          d="M5,18 Q10,5 20,8 Q30,10 32,15 Q30,18 25,18 Q15,20 5,18Z"
          fill={fill}
        />
        <line x1="5" y1="18" x2="0" y2="22" stroke={fill} strokeWidth="1.5" />
        <line x1="7" y1="19" x2="3" y2="24" stroke={fill} strokeWidth="1.5" />
      </svg>
    ),
    squid: (
      <svg width={w} height={h} viewBox="0 0 30 45">
        <ellipse cx="15" cy="12" rx="10" ry="12" fill={fill} />
        {[8, 11, 14, 17, 20].map((x, i) => (
          <path
            key={i}
            d={`M${x},24 Q${x + (i % 2 ? 2 : -2)},33 ${x},42`}
            fill="none"
            stroke={fill}
            strokeWidth="2"
            strokeLinecap="round"
          />
        ))}
        <circle cx="11" cy="10" r="2" fill={silhouette ? fill : "white"} />
        <circle cx="19" cy="10" r="2" fill={silhouette ? fill : "white"} />
      </svg>
    ),
    octopus: (
      <svg width={w} height={h} viewBox="0 0 40 45">
        <ellipse cx="20" cy="14" rx="14" ry="14" fill={fill} />
        {[6, 11, 16, 21, 26, 31].map((x, i) => (
          <path
            key={i}
            d={`M${x},26 Q${x + (i % 2 ? 4 : -4)},35 ${x},44`}
            fill="none"
            stroke={fill}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        ))}
        <circle cx="14" cy="12" r="2.5" fill={silhouette ? fill : "white"} />
        <circle cx="26" cy="12" r="2.5" fill={silhouette ? fill : "white"} />
      </svg>
    ),
    jellyfish: (
      <svg width={w} height={h} viewBox="0 0 35 45">
        <path
          d="M2,20 Q2,2 17,2 Q32,2 32,20 Z"
          fill={fill}
          opacity={silhouette ? 1 : 0.85}
        />
        {[8, 13, 18, 23, 28].map((x, i) => (
          <path
            key={i}
            d={`M${x},20 Q${x + (i % 2 ? 3 : -3)},30 ${x},40`}
            fill="none"
            stroke={fill}
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity={silhouette ? 0.7 : 0.6}
          />
        ))}
      </svg>
    ),
  };

  return (
    shapes[typeId] || (
      <svg width={w} height={h} viewBox="0 0 30 30">
        <circle cx="15" cy="15" r="12" fill={fill} />
      </svg>
    )
  );
}
