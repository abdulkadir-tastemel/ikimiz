import {
  Coffee,
  Eraser,
  Heart,
  Maximize2,
  Moon,
  Move,
  PenTool,
  Star,
  Trash2,
  Undo2,
  X,
} from 'lucide-react-native';
import React, { useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Path,
  Pattern,
  Rect,
} from 'react-native-svg';
import { useCouple } from '../context/CoupleContext';
import { COLORS, FONTS, INK_COLORS } from '../theme/tokens';
import type {
  CanvasStampItem,
  CanvasStroke,
  CanvasTextItem,
  StampKind,
} from '../types/app';

const CANVAS_W = 380;
const CANVAS_H = 260;
const BRUSH_SIZES = [2, 4, 7, 10] as const;

const STAMP_OPTIONS: Array<{ kind: StampKind; label: string }> = [
  { kind: 'cherry', label: 'Kiraz' },
  { kind: 'avocado', label: 'Avokado' },
  { kind: 'tangerine', label: 'Mandalina' },
  { kind: 'caterpillar', label: 'Tırtıl' },
  { kind: 'heart', label: 'Kalp' },
  { kind: 'star', label: 'Yıldız' },
  { kind: 'coffee', label: 'Kahve' },
  { kind: 'moon', label: 'Ay' },
];

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function pointsToSvgPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} l 0.1 0.1`;
  }
  return points
    .map(
      (pt, i) =>
        `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`
    )
    .join(' ');
}

function renderStampArtwork(
  kind: StampKind,
  cx: number,
  cy: number,
  color: string,
  scale = 1
) {
  switch (kind) {
    case 'heart':
      return (
        <G transform={`translate(${cx}, ${cy}) scale(${scale})`}>
          <Path
            d="M 0 4 C 0 -10, -18 -10, -18 4 C -18 16, 0 24, 0 30 C 0 24, 18 16, 18 4 C 18 -10, 0 -10, 0 4 Z"
            fill="none"
            stroke={color}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </G>
      );
    case 'star': {
      let d = '';
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 15 : 6.5;
        const angle = (Math.PI / 5) * i - Math.PI / 2;
        const px = Math.cos(angle) * r;
        const py = Math.sin(angle) * r;
        d += `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)} `;
      }
      d += 'Z';
      return (
        <G transform={`translate(${cx}, ${cy}) scale(${scale})`}>
          <Path
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={2.2}
            strokeLinejoin="round"
          />
        </G>
      );
    }
    case 'coffee':
      return (
        <G transform={`translate(${cx}, ${cy}) scale(${scale})`}>
          <Rect
            x={-12}
            y={-6}
            width={22}
            height={18}
            rx={4}
            fill="none"
            stroke={color}
            strokeWidth={2.2}
          />
          <Path
            d="M 10 -2 A 5 5 0 0 1 10 8"
            fill="none"
            stroke={color}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          <Path
            d="M -5 -12 L -5 -17 M 3 -12 L 3 -17"
            fill="none"
            stroke={color}
            strokeWidth={2.2}
            strokeLinecap="round"
          />
        </G>
      );
    case 'moon':
      return (
        <G transform={`translate(${cx}, ${cy}) scale(${scale})`}>
          <Path
            d="M 6 -11 A 13 13 0 1 0 6 11 Q -2 0, 6 -11 Z"
            fill="none"
            stroke={color}
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </G>
      );
    case 'cherry':
      return (
        <G transform={`translate(${cx}, ${cy}) scale(${scale})`}>
          {/* Yaprak ve Saplar */}
          <Path
            d="M -8 2 Q -3 -9, 2 -14 Q 6 -7, 8 4"
            fill="none"
            stroke="#2F6B54"
            strokeWidth={2.1}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M 2 -14 Q 10 -18, 13 -12 Q 7 -10, 2 -14 Z"
            fill="#5D7A3A"
            stroke="#2F6B54"
            strokeWidth={1.3}
            strokeLinejoin="round"
          />
          {/* İki Kiraz Meyvesi */}
          <Circle
            cx={-8}
            cy={7}
            r={7.5}
            fill="#A93B42"
            stroke="#732026"
            strokeWidth={1.5}
          />
          <Circle
            cx={8}
            cy={9}
            r={7.5}
            fill="#A93B42"
            stroke="#732026"
            strokeWidth={1.5}
          />
          <Path
            d="M -11 4 A 3 3 0 0 1 -8 2 M 5 6 A 3 3 0 0 1 8 4"
            fill="none"
            stroke="#FAF7F0"
            strokeWidth={1.4}
            strokeLinecap="round"
          />
        </G>
      );
    case 'avocado':
      return (
        <G transform={`translate(${cx}, ${cy}) scale(${scale})`}>
          {/* Dış Kabuk */}
          <Path
            d="M 0 -17 C 7 -17, 13 -5, 13 6 C 13 15, 7 19, 0 19 C -7 19, -13 15, -13 6 C -13 -5, -7 -17, 0 -17 Z"
            fill="#2F6B54"
            stroke="#1F4A39"
            strokeWidth={1.6}
          />
          {/* Açık Yeşil İç Kısım */}
          <Path
            d="M 0 -13 C 5 -13, 9.5 -3, 9.5 6 C 9.5 12, 5.5 15.5, 0 15.5 C -5.5 15.5, -9.5 12, -9.5 6 C -9.5 -3, -5 -13, 0 -13 Z"
            fill="#DCE8C6"
          />
          {/* Çekirdek */}
          <Circle
            cx={0}
            cy={6.5}
            r={5.2}
            fill="#6B4423"
            stroke="#4A2E16"
            strokeWidth={1.2}
          />
          <Path
            d="M -2.2 4.5 A 2.6 2.6 0 0 1 0.5 3.6"
            fill="none"
            stroke="#B58B65"
            strokeWidth={1.3}
            strokeLinecap="round"
          />
        </G>
      );
    case 'tangerine':
      return (
        <G transform={`translate(${cx}, ${cy}) scale(${scale})`}>
          {/* Mandalina Gövde */}
          <Ellipse
            cx={0}
            cy={3}
            rx={13.5}
            ry={11.5}
            fill="#E07B28"
            stroke="#B35912"
            strokeWidth={1.6}
          />
          {/* Parlama ve Dilim Çizgisi */}
          <Path
            d="M -6 -2 A 6 5 0 0 1 1 -5 M -11 5 Q -4 11, 2 10"
            fill="none"
            stroke="#F6C188"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
          {/* Üst Sap ve Yaprak */}
          <Circle cx={0} cy={-8.2} r={1.8} fill="#2F6B54" />
          <Path
            d="M 0 -9 Q 7 -17, 12 -11 Q 6 -7, 0 -9 Z"
            fill="#5D7A3A"
            stroke="#2F6B54"
            strokeWidth={1.3}
            strokeLinejoin="round"
          />
        </G>
      );
    case 'caterpillar':
      return (
        <G transform={`translate(${cx}, ${cy}) scale(${scale})`}>
          {/* Küçük Ayaklar */}
          <Path
            d="M -14 10 L -15 13 M -7 11 L -7 14 M 1 10 L 1 13 M 8 9 L 9 12"
            stroke="#2F6B54"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
          {/* Gövde Halkaları */}
          <Circle cx={-13} cy={5} r={5.4} fill="#789A4C" stroke="#2F6B54" strokeWidth={1.3} />
          <Circle cx={-6} cy={2} r={5.8} fill="#5D7A3A" stroke="#2F6B54" strokeWidth={1.3} />
          <Circle cx={2} cy={4.5} r={6} fill="#789A4C" stroke="#2F6B54" strokeWidth={1.3} />
          {/* Kafa */}
          <Circle cx={10.5} cy={1} r={6.8} fill="#8CAF5E" stroke="#2F6B54" strokeWidth={1.4} />
          {/* Antenler */}
          <Path
            d="M 9 -5.5 Q 7 -11, 5 -11.5 M 13 -5 Q 15 -10.5, 17 -10.5"
            fill="none"
            stroke="#2F6B54"
            strokeWidth={1.4}
            strokeLinecap="round"
          />
          <Circle cx={4.8} cy={-11.6} r={1.3} fill="#C9932E" />
          <Circle cx={17.2} cy={-10.6} r={1.3} fill="#C9932E" />
          {/* Gözler & Yanak */}
          <Circle cx={9} cy={-0.2} r={1.1} fill="#182538" />
          <Circle cx={13.5} cy={-0.2} r={1.1} fill="#182538" />
          <Circle cx={14.5} cy={2.4} r={1.5} fill="#D98A7C" opacity={0.6} />
          <Path
            d="M 9.2 2.8 Q 11.4 4.8 13.6 2.8"
            fill="none"
            stroke="#182538"
            strokeWidth={1.2}
            strokeLinecap="round"
          />
        </G>
      );
  }
}

function StampButtonIcon({ kind }: { kind: StampKind }) {
  const iconProps = { size: 15, color: COLORS.textPrimary, strokeWidth: 1.5 };
  if (kind === 'heart') return <Heart {...iconProps} />;
  if (kind === 'star') return <Star {...iconProps} />;
  if (kind === 'coffee') return <Coffee {...iconProps} />;
  if (kind === 'moon') return <Moon {...iconProps} />;
  return (
    <Svg width={20} height={20} viewBox="0 0 36 36">
      {renderStampArtwork(kind, 18, 18, COLORS.textPrimary, 0.72)}
    </Svg>
  );
}

function DraggableCanvasText({
  item,
  boxSize,
  onCommitPosition,
}: {
  item: CanvasTextItem;
  boxSize: { width: number; height: number };
  onCommitPosition: (id: string, x: number, y: number) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const [delta, setDelta] = useState({ dx: 0, dy: 0 });
  const startRef = useRef({ x: item.x, y: item.y });
  const boxRef = useRef(boxSize);
  boxRef.current = boxSize;
  const itemRef = useRef(item);
  itemRef.current = item;
  const commitRef = useRef(onCommitPosition);
  commitRef.current = onCommitPosition;

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          startRef.current = { x: itemRef.current.x, y: itemRef.current.y };
          setDragging(true);
          setDelta({ dx: 0, dy: 0 });
        },
        onPanResponderMove: (_, g) => {
          const w = Math.max(1, boxRef.current.width);
          const h = Math.max(1, boxRef.current.height);
          const nextX = clamp(
            startRef.current.x + (g.dx / w) * CANVAS_W,
            6,
            CANVAS_W - 64
          );
          const nextY = clamp(
            startRef.current.y + (g.dy / h) * CANVAS_H,
            8,
            CANVAS_H - 28
          );
          setDelta({
            dx: ((nextX - startRef.current.x) / CANVAS_W) * w,
            dy: ((nextY - startRef.current.y) / CANVAS_H) * h,
          });
        },
        onPanResponderRelease: (_, g) => {
          const w = Math.max(1, boxRef.current.width);
          const h = Math.max(1, boxRef.current.height);
          const nextX = clamp(
            startRef.current.x + (g.dx / w) * CANVAS_W,
            6,
            CANVAS_W - 64
          );
          const nextY = clamp(
            startRef.current.y + (g.dy / h) * CANVAS_H,
            8,
            CANVAS_H - 28
          );
          setDragging(false);
          setDelta({ dx: 0, dy: 0 });
          commitRef.current(itemRef.current.id, nextX, nextY);
        },
        onPanResponderTerminate: () => {
          setDragging(false);
          setDelta({ dx: 0, dy: 0 });
        },
      }),
    []
  );

  return (
    <View
      {...pan.panHandlers}
      style={[
        styles.draggableTextWrap,
        dragging && styles.draggableTextActive,
        {
          left: `${(item.x / CANVAS_W) * 100}%`,
          top: `${(item.y / CANVAS_H) * 100}%`,
          transform: [{ translateX: delta.dx }, { translateY: delta.dy }],
        },
      ]}
    >
      <Text
        style={[
          styles.handwrittenOverlay,
          { color: item.color, fontSize: item.size },
        ]}
      >
        {item.text}
      </Text>
    </View>
  );
}

function DraggableCanvasStampHandle({
  stamp,
  boxSize,
  onMovePreview,
  onCommitPosition,
}: {
  stamp: CanvasStampItem;
  boxSize: { width: number; height: number };
  onMovePreview: (id: string, cx: number, cy: number) => void;
  onCommitPosition: (id: string, cx: number, cy: number) => void;
}) {
  const [dragging, setDragging] = useState(false);
  const startRef = useRef({ cx: stamp.cx, cy: stamp.cy });
  const latestPosRef = useRef({ cx: stamp.cx, cy: stamp.cy });
  const boxRef = useRef(boxSize);
  boxRef.current = boxSize;
  const stampRef = useRef(stamp);
  stampRef.current = stamp;
  const previewRef = useRef(onMovePreview);
  previewRef.current = onMovePreview;
  const commitRef = useRef(onCommitPosition);
  commitRef.current = onCommitPosition;

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          startRef.current = { cx: stampRef.current.cx, cy: stampRef.current.cy };
          latestPosRef.current = { ...startRef.current };
          setDragging(true);
        },
        onPanResponderMove: (_, g) => {
          const w = Math.max(1, boxRef.current.width);
          const h = Math.max(1, boxRef.current.height);
          const nextCx = clamp(
            startRef.current.cx + (g.dx / w) * CANVAS_W,
            24,
            CANVAS_W - 24
          );
          const nextCy = clamp(
            startRef.current.cy + (g.dy / h) * CANVAS_H,
            24,
            CANVAS_H - 24
          );
          latestPosRef.current = { cx: nextCx, cy: nextCy };
          previewRef.current(stampRef.current.id, nextCx, nextCy);
        },
        onPanResponderRelease: () => {
          setDragging(false);
          commitRef.current(
            stampRef.current.id,
            latestPosRef.current.cx,
            latestPosRef.current.cy
          );
        },
        onPanResponderTerminate: () => {
          setDragging(false);
          commitRef.current(
            stampRef.current.id,
            latestPosRef.current.cx,
            latestPosRef.current.cy
          );
        },
      }),
    []
  );

  return (
    <View
      {...pan.panHandlers}
      style={[
        styles.stampDragHandle,
        dragging && styles.stampDragHandleActive,
        {
          left: (stamp.cx / CANVAS_W) * boxSize.width - 18,
          top: (stamp.cy / CANVAS_H) * boxSize.height - 18,
        },
      ]}
    />
  );
}

export function TuvalScreen({
  onScrollLockChange,
}: {
  onScrollLockChange?: (locked: boolean) => void;
}) {
  const {
    state,
    addCanvasStroke,
    undoCanvasStroke,
    addCanvasText,
    moveCanvasText,
    addCanvasStamp,
    moveCanvasStamp,
    clearCanvas,
    showToast,
  } = useCouple();

  const insets = useSafeAreaInsets();
  const [studioOpen, setStudioOpen] = useState(false);
  const [inkColor, setInkColor] = useState<string>(INK_COLORS[0].color);
  const [isEraser, setIsEraser] = useState(false);
  const [brushSize, setBrushSize] = useState<number>(4);
  const [noteInput, setNoteInput] = useState('');
  const [activeStroke, setActiveStroke] = useState<CanvasStroke | null>(null);
  const [studioBoxSize, setStudioBoxSize] = useState({
    width: CANVAS_W,
    height: CANVAS_H,
  });

  const studioBoxSizeRef = useRef({ width: CANVAS_W, height: CANVAS_H });
  studioBoxSizeRef.current = studioBoxSize;
  const activeStrokeRef = useRef<CanvasStroke | null>(null);
  const drawCfgRef = useRef({
    inkColor,
    isEraser,
    brushSize,
  });
  drawCfgRef.current = { inkColor, isEraser, brushSize };

  const mapTouchPoint = (locX: number, locY: number) => {
    const w = Math.max(1, studioBoxSizeRef.current.width);
    const h = Math.max(1, studioBoxSizeRef.current.height);
    return {
      x: clamp((locX / w) * CANVAS_W, 0, CANVAS_W),
      y: clamp((locY / h) * CANVAS_H, 0, CANVAS_H),
    };
  };

  const studioPanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          onScrollLockChange?.(true);
          const pt = mapTouchPoint(
            evt.nativeEvent.locationX,
            evt.nativeEvent.locationY
          );
          const cfg = drawCfgRef.current;
          const next: CanvasStroke = {
            id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            points: [pt],
            color: cfg.isEraser ? COLORS.canvasPaper : cfg.inkColor,
            width: cfg.isEraser ? cfg.brushSize * 3.5 : cfg.brushSize,
            isEraser: cfg.isEraser,
          };
          activeStrokeRef.current = next;
          setActiveStroke(next);
        },
        onPanResponderMove: (evt) => {
          if (!activeStrokeRef.current) return;
          const pt = mapTouchPoint(
            evt.nativeEvent.locationX,
            evt.nativeEvent.locationY
          );
          const updated: CanvasStroke = {
            ...activeStrokeRef.current,
            points: [...activeStrokeRef.current.points, pt],
          };
          activeStrokeRef.current = updated;
          setActiveStroke(updated);
        },
        onPanResponderRelease: () => {
          onScrollLockChange?.(false);
          const finished = activeStrokeRef.current;
          if (finished) {
            addCanvasStroke(finished);
          }
          activeStrokeRef.current = null;
          setActiveStroke(null);
        },
        onPanResponderTerminate: () => {
          onScrollLockChange?.(false);
          if (activeStrokeRef.current) {
            addCanvasStroke(activeStrokeRef.current);
          }
          activeStrokeRef.current = null;
          setActiveStroke(null);
        },
      }),
    [addCanvasStroke, onScrollLockChange]
  );

  const handleAddText = () => {
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    const item: CanvasTextItem = {
      id: `t-${Date.now()}`,
      text: trimmed,
      x: 42 + Math.random() * 140,
      y: 44 + Math.random() * 120,
      color: isEraser ? COLORS.textPrimary : inkColor,
      size: 22,
      align: 'left',
    };
    addCanvasText(item);
    setNoteInput('');
  };

  const handleAddStamp = (kind: StampKind) => {
    const item: CanvasStampItem = {
      id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      kind,
      cx: 64 + Math.random() * 252,
      cy: 56 + Math.random() * 148,
      color: isEraser ? COLORS.textPrimary : inkColor,
    };
    addCanvasStamp(item);
  };

  const renderCanvasPaperSvg = (includeActive: boolean) => (
    <Svg width="100%" height="100%" viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}>
      <Defs>
        <Pattern
          id="paper-dots"
          width={16}
          height={16}
          patternUnits="userSpaceOnUse"
        >
          <Rect
            width={1.3}
            height={1.3}
            x={8}
            y={8}
            fill={COLORS.canvasDot}
          />
        </Pattern>
      </Defs>
      <Rect width={CANVAS_W} height={CANVAS_H} fill={COLORS.canvasPaper} />
      <Rect width={CANVAS_W} height={CANVAS_H} fill="url(#paper-dots)" />

      {state.canvasShowInitialArt && (
        <G>
          <Path
            d="M 166 76 C 166 58, 138 58, 138 80 C 138 100, 166 114, 166 128 C 166 114, 194 100, 194 80 C 194 58, 166 58, 166 76"
            fill="none"
            stroke={COLORS.accent}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
          <Path
            d="M 212 86 C 212 68, 186 68, 186 89 C 186 108, 212 120, 212 132 C 212 120, 238 108, 238 89 C 238 68, 212 68, 212 86"
            fill="none"
            stroke={COLORS.honeyMark}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        </G>
      )}

      {state.canvasStrokes.map((s) => (
        <Path
          key={s.id}
          d={pointsToSvgPath(s.points)}
          fill="none"
          stroke={s.color}
          strokeWidth={s.width}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}

      {includeActive && activeStroke && (
        <Path
          d={pointsToSvgPath(activeStroke.points)}
          fill="none"
          stroke={activeStroke.color}
          strokeWidth={activeStroke.width}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {state.canvasStamps.map((stamp) => (
        <G key={stamp.id}>
          {renderStampArtwork(stamp.kind, stamp.cx, stamp.cy, stamp.color, 1)}
        </G>
      ))}
    </Svg>
  );

  return (
    <View style={styles.container}>
      {/* Önizleme Kartı: Dokununca Ekran Kaymasız Tam Ekran Tuval Açılır */}
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <View style={styles.titleCol}>
            <Text style={styles.cardTitle}>Ortak tuval</Text>
            <Text style={styles.cardDesc}>
              Tuvale dokunduğunda tam ekran çizim defteri açılır. Yazıları ve
              figürleri parmağınla kaydırabilirsin.
            </Text>
          </View>
          <Pressable
            onPress={() => setStudioOpen(true)}
            style={({ pressed }) => [
              styles.openStudioBtn,
              pressed && styles.pressedScale,
            ]}
          >
            <Maximize2 size={15} color={COLORS.onAccent} strokeWidth={1.5} />
            <Text style={styles.openStudioBtnText}>Çiz</Text>
          </Pressable>
        </View>

        <Pressable
          onPress={() => setStudioOpen(true)}
          accessibilityLabel="Tam ekran tuval stüdyosunu aç"
          style={styles.previewCanvasFrame}
        >
          {renderCanvasPaperSvg(false)}

          {state.canvasShowInitialArt && (
            <View pointerEvents="none" style={styles.initialCaptionLayer}>
              <Text style={styles.initialNoteTitle}>
                Akşam sahilde el ele yürüyelim mi
              </Text>
              <Text style={styles.initialNoteAuthor}>
                — {state.partner.name} ve {state.me.name}
              </Text>
            </View>
          )}

          {state.canvasTexts.map((item) => (
            <Text
              key={item.id}
              pointerEvents="none"
              style={[
                styles.handwrittenOverlayStatic,
                {
                  left: `${(item.x / CANVAS_W) * 100}%`,
                  top: `${(item.y / CANVAS_H) * 100}%`,
                  color: item.color,
                  fontSize: item.size,
                },
              ]}
            >
              {item.text}
            </Text>
          ))}

          <View pointerEvents="none" style={styles.tapToOpenBadge}>
            <PenTool size={13} color={COLORS.accent} strokeWidth={1.5} />
            <Text style={styles.tapToOpenText}>
              Çizmek ve yazı eklemek için dokun
            </Text>
          </View>
        </Pressable>

        <View style={styles.previewFooter}>
          <Text style={styles.authorHint} numberOfLines={1}>
            {state.drawingAuthor}
          </Text>
          <View style={styles.actionsRow}>
            <Pressable
              onPress={clearCanvas}
              style={({ pressed }) => [
                styles.clearBtn,
                pressed && styles.pressedScale,
              ]}
            >
              <Text style={styles.clearBtnText}>Temizle</Text>
            </Pressable>
            <Pressable
              onPress={() => setStudioOpen(true)}
              style={({ pressed }) => [
                styles.shareBtn,
                pressed && styles.pressedScale,
              ]}
            >
              <Text style={styles.shareBtnText}>Tam ekran aç</Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Tam Ekran, Sıfır Kaydırmalı Çizim Stüdyosu */}
      <Modal
        visible={studioOpen}
        animationType="slide"
        onRequestClose={() => setStudioOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[
            styles.studioRoot,
            { paddingTop: insets.top + 10, paddingBottom: insets.bottom + 12 },
          ]}
        >
          {/* Üst Çubuk */}
          <View style={styles.studioTopBar}>
            <View style={{ flex: 1 }}>
              <Text style={styles.studioTitle}>Ortak defter stüdyosu</Text>
              <View style={styles.moveHintRow}>
                <Move size={12} color={COLORS.textMuted} strokeWidth={1.5} />
                <Text style={styles.moveHintText}>
                  Notları ve figürleri parmağınla sağa sola çek
                </Text>
              </View>
            </View>

            <Pressable
              onPress={undoCanvasStroke}
              accessibilityLabel="Geri al"
              style={styles.studioIconBtn}
            >
              <Undo2 size={16} color={COLORS.textPrimary} strokeWidth={1.5} />
            </Pressable>

            <Pressable
              onPress={clearCanvas}
              accessibilityLabel="Temizle"
              style={styles.studioIconBtn}
            >
              <Trash2 size={16} color={COLORS.textPrimary} strokeWidth={1.5} />
            </Pressable>

            <Pressable
              onPress={() => {
                setStudioOpen(false);
                showToast('send', 'Çizim ve notlar kaydedildi');
              }}
              accessibilityLabel="Kapat"
              style={styles.studioCloseBtn}
            >
              <X size={16} color={COLORS.onAccent} strokeWidth={1.5} />
            </Pressable>
          </View>

          {/* Kalem & Renk Araçları */}
          <View style={styles.toolbar}>
            <View style={styles.swatchGroup}>
              {INK_COLORS.map(({ color, label }) => {
                const selected = !isEraser && inkColor === color;
                return (
                  <Pressable
                    key={color}
                    onPress={() => {
                      setInkColor(color);
                      setIsEraser(false);
                    }}
                    accessibilityLabel={label}
                    style={[
                      styles.swatchOuter,
                      selected && styles.swatchSelected,
                    ]}
                  >
                    <View
                      style={[styles.swatchInner, { backgroundColor: color }]}
                    />
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.toolRightGroup}>
              <Pressable
                onPress={() => setIsEraser(false)}
                style={[
                  styles.toolBtn,
                  !isEraser ? styles.toolBtnActive : styles.toolBtnIdle,
                ]}
              >
                <PenTool
                  size={13}
                  color={!isEraser ? COLORS.onAccent : COLORS.textPrimary}
                  strokeWidth={1.5}
                />
                <Text
                  style={[
                    styles.toolBtnText,
                    { color: !isEraser ? COLORS.onAccent : COLORS.textPrimary },
                  ]}
                >
                  Kalem
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setIsEraser(true)}
                style={[
                  styles.toolBtn,
                  isEraser ? styles.toolBtnActive : styles.toolBtnIdle,
                ]}
              >
                <Eraser
                  size={13}
                  color={isEraser ? COLORS.onAccent : COLORS.textPrimary}
                  strokeWidth={1.5}
                />
                <Text
                  style={[
                    styles.toolBtnText,
                    { color: isEraser ? COLORS.onAccent : COLORS.textPrimary },
                  ]}
                >
                  Silgi
                </Text>
              </Pressable>

              <View style={styles.brushRow}>
                {BRUSH_SIZES.map((sz) => {
                  const active = brushSize === sz;
                  return (
                    <Pressable
                      key={sz}
                      onPress={() => setBrushSize(sz)}
                      style={[
                        styles.brushBtn,
                        active && styles.brushBtnActive,
                      ]}
                    >
                      <View
                        style={{
                          width: sz + 3,
                          height: sz + 3,
                          borderRadius: 99,
                          backgroundColor: active
                            ? COLORS.accent
                            : COLORS.textSecondary,
                        }}
                      />
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>

          {/* Sabit Tam Ekran Tuval Alanı (Ekran Kayması Yok) */}
          <View style={styles.studioCanvasOuter}>
            <View
              style={styles.studioCanvasFrame}
              onLayout={(e) => {
                setStudioBoxSize({
                  width: e.nativeEvent.layout.width,
                  height: e.nativeEvent.layout.height,
                });
              }}
              {...studioPanResponder.panHandlers}
            >
              {renderCanvasPaperSvg(true)}

              {state.canvasShowInitialArt && (
                <View pointerEvents="none" style={styles.initialCaptionLayer}>
                  <Text style={styles.initialNoteTitle}>
                    Akşam sahilde el ele yürüyelim mi
                  </Text>
                  <Text style={styles.initialNoteAuthor}>
                    — {state.partner.name} ve {state.me.name}
                  </Text>
                </View>
              )}

              {state.canvasStamps.map((stamp) => (
                <DraggableCanvasStampHandle
                  key={`handle-${stamp.id}`}
                  stamp={stamp}
                  boxSize={studioBoxSize}
                  onMovePreview={(id, cx, cy) => moveCanvasStamp(id, cx, cy, false)}
                  onCommitPosition={(id, cx, cy) =>
                    moveCanvasStamp(id, cx, cy, true)
                  }
                />
              ))}

              {state.canvasTexts.map((item) => (
                <DraggableCanvasText
                  key={item.id}
                  item={item}
                  boxSize={studioBoxSize}
                  onCommitPosition={(id, x, y) => moveCanvasText(id, x, y)}
                />
              ))}
            </View>
          </View>

          {/* Figür Damgaları (Kiraz, Avokado, Mandalina, Tırtıl + Mevcutlar) */}
          <View style={styles.stampsGrid}>
            {STAMP_OPTIONS.map(({ kind, label }) => (
              <Pressable
                key={kind}
                onPress={() => handleAddStamp(kind)}
                accessibilityLabel={`${label} ekle`}
                style={({ pressed }) => [
                  styles.stampTile,
                  pressed && styles.pressedScale,
                ]}
              >
                <StampButtonIcon kind={kind} />
                <Text style={styles.stampTileLabel}>{label}</Text>
              </Pressable>
            ))}
          </View>

          {/* El Yazısı Not Ekleme */}
          <View style={styles.noteInputRow}>
            <TextInput
              value={noteInput}
              onChangeText={setNoteInput}
              placeholder="El yazısı not yaz ve ekle"
              placeholderTextColor={COLORS.textMuted}
              style={styles.noteInput}
            />
            <Pressable
              onPress={handleAddText}
              style={({ pressed }) => [
                styles.addTextBtn,
                pressed && styles.pressedScale,
              ]}
            >
              <Text style={styles.addTextBtnLabel}>Not ekle</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  card: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 16,
    padding: 20,
    gap: 16,
    shadowColor: '#182538',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  titleCol: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    fontFamily: FONTS.sansMedium,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  cardDesc: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  openStudioBtn: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: COLORS.accent,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  openStudioBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.onAccent,
  },
  previewCanvasFrame: {
    width: '100%',
    aspectRatio: CANVAS_W / CANVAS_H,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    backgroundColor: COLORS.canvasPaper,
    overflow: 'hidden',
    position: 'relative',
  },
  tapToOpenBadge: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(250, 247, 240, 0.94)',
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
  },
  tapToOpenText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11,
    color: COLORS.textPrimary,
  },
  previewFooter: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  authorHint: {
    flex: 1,
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  clearBtn: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textPrimary,
  },
  shareBtn: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.onAccent,
  },
  studioRoot: {
    flex: 1,
    backgroundColor: COLORS.bgPage,
    paddingHorizontal: 14,
    gap: 10,
  },
  studioTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 12,
    padding: 12,
  },
  studioTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  moveHintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  moveHintText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  studioIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  studioCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolbar: {
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.hairline,
    borderRadius: 12,
    padding: 10,
    gap: 10,
  },
  swatchGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  swatchOuter: {
    width: 26,
    height: 26,
    borderRadius: 13,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchSelected: {
    borderWidth: 2,
    borderColor: COLORS.accent,
  },
  swatchInner: {
    width: '100%',
    height: '100%',
    borderRadius: 11,
  },
  toolRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toolBtn: {
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  toolBtnActive: {
    backgroundColor: COLORS.accent,
  },
  toolBtnIdle: {
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
  },
  toolBtnText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
  },
  brushRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 'auto',
  },
  brushBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.bgRaised,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  brushBtnActive: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accentSoft,
  },
  studioCanvasOuter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  studioCanvasFrame: {
    width: '100%',
    aspectRatio: CANVAS_W / CANVAS_H,
    maxHeight: '100%',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    backgroundColor: COLORS.canvasPaper,
    overflow: 'hidden',
    position: 'relative',
  },
  initialCaptionLayer: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 20,
    alignItems: 'center',
    gap: 4,
  },
  initialNoteTitle: {
    fontFamily: FONTS.handSemiBold,
    fontSize: 22,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  initialNoteAuthor: {
    fontFamily: FONTS.handMedium,
    fontSize: 18,
    color: COLORS.accent,
    alignSelf: 'flex-end',
    paddingRight: 16,
  },
  handwrittenOverlayStatic: {
    position: 'absolute',
    fontFamily: FONTS.handSemiBold,
  },
  draggableTextWrap: {
    position: 'absolute',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(43, 84, 138, 0.28)',
    backgroundColor: 'rgba(252, 249, 241, 0.55)',
  },
  draggableTextActive: {
    borderColor: COLORS.accent,
    backgroundColor: 'rgba(250, 247, 240, 0.92)',
  },
  handwrittenOverlay: {
    fontFamily: FONTS.handSemiBold,
  },
  stampDragHandle: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  stampDragHandleActive: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.accent,
    backgroundColor: 'rgba(43, 84, 138, 0.08)',
  },
  stampsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  stampTile: {
    width: '23.5%',
    height: 44,
    borderRadius: 8,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  stampTileLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 10,
    color: COLORS.textSecondary,
  },
  noteInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  noteInput: {
    flex: 1,
    height: 42,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: COLORS.bgCard,
    borderWidth: 1,
    borderColor: COLORS.hairlineStrong,
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  addTextBtn: {
    height: 42,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addTextBtnLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.onAccent,
  },
  pressedScale: {
    transform: [{ scale: 0.97 }],
  },
});
