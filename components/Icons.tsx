import { StyleSheet, View } from "react-native";

interface IconProps {
  color: string;
  size?: number;
  filled?: boolean;
  cutoutColor?: string;
}

export function HomeIcon({ color, size = 22, filled = false, cutoutColor }: IconProps) {
  const roofBoxW = Math.round(size * 0.9);
  const roofBoxH = Math.round(size * 0.46);
  const diamond = Math.round(size * 0.56);
  const bodyW = Math.round(size * 0.58);
  const bodyH = Math.round(size * 0.38);
  const stroke = 2;

  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: roofBoxW,
          height: roofBoxH,
          overflow: "hidden",
          alignItems: "center",
        }}
      >
        <View
          style={{
            position: "absolute",
            bottom: -Math.round(diamond / 2),
            width: diamond,
            height: diamond,
            borderTopWidth: filled ? 0 : stroke,
            borderLeftWidth: filled ? 0 : stroke,
            borderColor: color,
            backgroundColor: filled ? color : "transparent",
            transform: [{ rotate: "45deg" }],
          }}
        />
      </View>
      <View
        style={{
          width: bodyW,
          height: bodyH,
          borderLeftWidth: stroke,
          borderRightWidth: stroke,
          borderBottomWidth: stroke,
          borderColor: color,
          backgroundColor: filled ? color : "transparent",
          borderBottomLeftRadius: 2,
          borderBottomRightRadius: 2,
          alignItems: "center",
          justifyContent: "flex-end",
        }}
      >
        {filled && cutoutColor ? (
          <View
            style={{
              width: 5,
              height: 5,
              backgroundColor: cutoutColor,
              borderTopLeftRadius: 1,
              borderTopRightRadius: 1,
            }}
          />
        ) : null}
      </View>
    </View>
  );
}

export function CalendarIcon({ color, size = 22, filled = false }: IconProps) {
  const frameW = Math.round(size * 0.78);
  const frameH = Math.round(size * 0.72);
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View style={{ flexDirection: "row", gap: Math.round(frameW * 0.36), marginBottom: -2, zIndex: 1 }}>
        <View style={{ width: 2, height: 5, borderRadius: 1, backgroundColor: color }} />
        <View style={{ width: 2, height: 5, borderRadius: 1, backgroundColor: color }} />
      </View>
      <View
        style={{
          width: frameW,
          height: frameH,
          borderWidth: 2,
          borderColor: color,
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <View style={{ height: 4, backgroundColor: color }} />
        {filled ? (
          <View style={{ flex: 1, flexDirection: "row", flexWrap: "wrap", padding: 2, gap: 2, alignItems: "center", justifyContent: "center" }}>
            <View style={{ width: 3, height: 3, backgroundColor: color, borderRadius: 1 }} />
            <View style={{ width: 3, height: 3, backgroundColor: color, borderRadius: 1 }} />
            <View style={{ width: 3, height: 3, backgroundColor: color, borderRadius: 1 }} />
            <View style={{ width: 3, height: 3, backgroundColor: color, borderRadius: 1 }} />
          </View>
        ) : null}
      </View>
    </View>
  );
}

export function SearchIcon({ color, size = 22 }: IconProps) {
  const lens = Math.round(size * 0.58);
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: lens,
          height: lens,
          borderRadius: lens / 2,
          borderWidth: 2,
          borderColor: color,
          transform: [{ translateX: -2 }, { translateY: -2 }],
        }}
      />
      <View
        style={{
          width: 7,
          height: 2,
          backgroundColor: color,
          borderRadius: 1,
          position: "absolute",
          right: 2,
          bottom: 4,
          transform: [{ rotate: "45deg" }],
        }}
      />
    </View>
  );
}

export function BookmarkIcon({ color, size = 22, filled = false, cutoutColor }: IconProps) {
  const w = Math.round(size * 0.58);
  const h = Math.round(size * 0.72);
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: w,
          height: h,
          borderWidth: 2,
          borderBottomWidth: 0,
          borderColor: color,
          backgroundColor: filled ? color : "transparent",
          borderTopLeftRadius: 3,
          borderTopRightRadius: 3,
          overflow: "hidden",
          justifyContent: "flex-end",
        }}
      >
        {!filled ? (
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <View
              style={{
                width: w / 2,
                height: 2,
                backgroundColor: color,
                transform: [{ rotate: "-32deg" }, { translateY: -1 }],
              }}
            />
            <View
              style={{
                width: w / 2,
                height: 2,
                backgroundColor: color,
                transform: [{ rotate: "32deg" }, { translateY: -1 }],
              }}
            />
          </View>
        ) : (
          <View
            style={{
              alignSelf: "center",
              width: w * 0.68,
              height: w * 0.68,
              backgroundColor: cutoutColor ?? "#030508",
              transform: [{ rotate: "45deg" }, { translateY: w * 0.45 }, { translateX: w * 0.45 }],
            }}
          />
        )}
      </View>
    </View>
  );
}

export function BackArrowIcon({ color, size = 22 }: IconProps) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: 10,
          height: 10,
          borderLeftWidth: 2,
          borderBottomWidth: 2,
          borderColor: color,
          transform: [{ rotate: "45deg" }, { translateX: -2 }],
        }}
      />
      <View
        style={{
          position: "absolute",
          width: 14,
          height: 2,
          borderRadius: 1,
          backgroundColor: color,
          transform: [{ translateX: 1 }],
        }}
      />
    </View>
  );
}

export function GridIcon({ color, size = 22 }: IconProps) {
  const cell = 7;
  return (
    <View style={[styles.center, { width: size, height: size, gap: 3 }]}>
      <View style={{ flexDirection: "row", gap: 3 }}>
        <View style={{ width: cell, height: cell, borderRadius: 1.5, borderWidth: 1.8, borderColor: color }} />
        <View style={{ width: cell, height: cell, borderRadius: 1.5, borderWidth: 1.8, borderColor: color }} />
      </View>
      <View style={{ flexDirection: "row", gap: 3 }}>
        <View style={{ width: cell, height: cell, borderRadius: 1.5, borderWidth: 1.8, borderColor: color }} />
        <View style={{ width: cell, height: cell, borderRadius: 1.5, borderWidth: 1.8, borderColor: color }} />
      </View>
    </View>
  );
}

export function HeartIcon({ color, size = 20, filled = false }: IconProps) {
  const lobe = 9;
  const stroke = 1.8;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: lobe,
          height: lobe,
          marginTop: 3,
          transform: [{ rotate: "-45deg" }],
        }}
      >
        <View
          style={{
            position: "absolute",
            width: lobe,
            height: lobe,
            backgroundColor: filled ? color : "transparent",
            borderBottomWidth: stroke,
            borderLeftWidth: stroke,
            borderColor: color,
          }}
        />
        <View
          style={{
            position: "absolute",
            width: lobe,
            height: lobe,
            borderTopLeftRadius: lobe / 2,
            borderTopRightRadius: lobe / 2,
            backgroundColor: filled ? color : "transparent",
            borderTopWidth: stroke,
            borderLeftWidth: stroke,
            borderRightWidth: stroke,
            borderColor: color,
            top: -(lobe / 2),
            left: 0,
          }}
        />
        <View
          style={{
            position: "absolute",
            width: lobe,
            height: lobe,
            borderTopRightRadius: lobe / 2,
            borderBottomRightRadius: lobe / 2,
            backgroundColor: filled ? color : "transparent",
            borderTopWidth: stroke,
            borderRightWidth: stroke,
            borderBottomWidth: stroke,
            borderColor: color,
            top: 0,
            left: lobe / 2,
          }}
        />
      </View>
    </View>
  );
}

export function ShareIcon({ color, size = 20 }: IconProps) {
  const dot = 5;
  return (
    <View style={{ width: size, height: size, justifyContent: "center", alignItems: "center" }}>
      <View
        style={{
          position: "absolute",
          width: 10,
          height: 1.8,
          backgroundColor: color,
          transform: [{ rotate: "-28deg" }, { translateY: -2 }],
        }}
      />
      <View
        style={{
          position: "absolute",
          width: 10,
          height: 1.8,
          backgroundColor: color,
          transform: [{ rotate: "28deg" }, { translateY: 2 }],
        }}
      />
      <View style={{ position: "absolute", right: 2, top: 2, width: dot, height: dot, borderRadius: dot / 2, backgroundColor: color }} />
      <View style={{ position: "absolute", left: 2, top: size / 2 - dot / 2, width: dot, height: dot, borderRadius: dot / 2, backgroundColor: color }} />
      <View style={{ position: "absolute", right: 2, bottom: 2, width: dot, height: dot, borderRadius: dot / 2, backgroundColor: color }} />
    </View>
  );
}

export function SlidersIcon({ color, size = 20 }: IconProps) {
  return (
    <View style={[styles.center, { width: size, height: size, gap: 4 }]}>
      <View style={{ width: 16, height: 1.8, backgroundColor: color, justifyContent: "center" }}>
        <View style={{ width: 4, height: 6, backgroundColor: color, borderRadius: 1, marginLeft: 3 }} />
      </View>
      <View style={{ width: 16, height: 1.8, backgroundColor: color, justifyContent: "center" }}>
        <View style={{ width: 4, height: 6, backgroundColor: color, borderRadius: 1, marginLeft: 10 }} />
      </View>
      <View style={{ width: 16, height: 1.8, backgroundColor: color, justifyContent: "center" }}>
        <View style={{ width: 4, height: 6, backgroundColor: color, borderRadius: 1, marginLeft: 5 }} />
      </View>
    </View>
  );
}

export function ChevronIcon({
  color,
  direction,
  size = 18,
}: IconProps & { direction: "left" | "right" | "up" | "down" }) {
  const rotation =
    direction === "left"
      ? "45deg"
      : direction === "right"
        ? "-135deg"
        : direction === "up"
          ? "135deg"
          : "-45deg";
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: 8,
          height: 8,
          borderLeftWidth: 2,
          borderBottomWidth: 2,
          borderColor: color,
          transform: [{ rotate: rotation }],
        }}
      />
    </View>
  );
}

export function CloseIcon({ color, size = 20 }: IconProps) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          position: "absolute",
          width: 14,
          height: 2,
          borderRadius: 1,
          backgroundColor: color,
          transform: [{ rotate: "45deg" }],
        }}
      />
      <View
        style={{
          position: "absolute",
          width: 14,
          height: 2,
          borderRadius: 1,
          backgroundColor: color,
          transform: [{ rotate: "-45deg" }],
        }}
      />
    </View>
  );
}

export function FocusIcon({
  color,
  size = 20,
  active = false,
}: IconProps & { active?: boolean }) {
  const box = Math.round(size * 0.8);
  const seg = 5;
  const stroke = 1.8;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View style={{ width: box, height: box, position: "relative", alignItems: "center", justifyContent: "center" }}>
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: seg,
            height: seg,
            borderTopWidth: stroke,
            borderLeftWidth: stroke,
            borderColor: color,
          }}
        />
        <View
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            width: seg,
            height: seg,
            borderTopWidth: stroke,
            borderRightWidth: stroke,
            borderColor: color,
          }}
        />
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            width: seg,
            height: seg,
            borderBottomWidth: stroke,
            borderLeftWidth: stroke,
            borderColor: color,
          }}
        />
        <View
          style={{
            position: "absolute",
            bottom: 0,
            right: 0,
            width: seg,
            height: seg,
            borderBottomWidth: stroke,
            borderRightWidth: stroke,
            borderColor: color,
          }}
        />
        {active ? (
          <View
            style={{
              width: 5,
              height: 5,
              borderRadius: 2.5,
              backgroundColor: color,
            }}
          />
        ) : null}
      </View>
    </View>
  );
}

export function ThemeIcon({
  color,
  size = 20,
  isDark,
  cutoutColor,
}: IconProps & { isDark: boolean }) {
  if (isDark) {
    // Crisp 3-view Sun icon when currently dark (tap to switch to light)
    const halo = Math.round(size * 0.64);
    const core = Math.round(size * 0.46);
    return (
      <View style={[styles.center, { width: size, height: size }]}>
        <View
          style={{
            position: "absolute",
            width: halo,
            height: halo,
            borderWidth: 1.4,
            borderColor: color,
            transform: [{ rotate: "45deg" }],
          }}
        />
        <View
          style={{
            width: core,
            height: core,
            borderRadius: core / 2,
            borderWidth: 1.8,
            borderColor: color,
            backgroundColor: color,
          }}
        />
      </View>
    );
  }
  // Show crisp crescent moon when currently light (tap to switch to dark)
  const moon = Math.round(size * 0.68);
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: moon,
          height: moon,
          borderRadius: moon / 2,
          backgroundColor: color,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            position: "absolute",
            width: moon,
            height: moon,
            borderRadius: moon / 2,
            backgroundColor: cutoutColor ?? "#F6F4EE",
            top: -Math.round(moon * 0.24),
            right: -Math.round(moon * 0.34),
          }}
        />
      </View>
    </View>
  );
}

export function SparkIcon({ color, size = 16 }: IconProps) {
  const outer = Math.round(size * 0.62);
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: outer,
          height: outer,
          borderWidth: 1.6,
          borderColor: color,
          transform: [{ rotate: "45deg" }],
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View style={{ width: 3, height: 3, borderRadius: 1.5, backgroundColor: color }} />
      </View>
    </View>
  );
}

export function CheckIcon({ color, size = 14 }: IconProps) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: Math.round(size * 0.64),
          height: Math.round(size * 0.38),
          borderLeftWidth: 2,
          borderBottomWidth: 2,
          borderColor: color,
          marginTop: -2,
          transform: [{ rotate: "-45deg" }],
        }}
      />
    </View>
  );
}

export function AskIcon({ color, size = 22, filled = false, cutoutColor }: IconProps) {
  const bubbleW = Math.round(size * 0.84);
  const bubbleH = Math.round(size * 0.68);
  const dotColor = filled ? (cutoutColor ?? "#030508") : color;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: bubbleW,
          height: bubbleH,
          marginTop: -2,
          borderWidth: 2,
          borderColor: color,
          backgroundColor: filled ? color : "transparent",
          borderRadius: 6,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 3,
        }}
      >
        <View style={{ width: 2.5, height: 2.5, borderRadius: 1.5, backgroundColor: dotColor }} />
        <View style={{ width: 4, height: 4, backgroundColor: dotColor, transform: [{ rotate: "45deg" }] }} />
        <View style={{ width: 2.5, height: 2.5, borderRadius: 1.5, backgroundColor: dotColor }} />
      </View>
      <View
        style={{
          position: "absolute",
          bottom: 3,
          left: Math.round(size * 0.28),
          width: 6,
          height: 6,
          backgroundColor: filled ? color : "transparent",
          borderBottomWidth: filled ? 0 : 2,
          borderRightWidth: filled ? 0 : 2,
          borderColor: color,
          transform: [{ rotate: "45deg" }],
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
});
