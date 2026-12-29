// src/screens/producto/CarruselGiratorio.js
// Abanico de pizzas relacionadas con movimiento de ruleta y aguja/velocímetro.

import { useEffect, useRef, useState } from 'react';
import {
  Animated, PanResponder, Pressable, StyleSheet, Text, View, useWindowDimensions,
} from 'react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import Svg, { Path } from 'react-native-svg';
import { PizzaSliceNeedle } from './iconos';
import { MARCA_COLOR, QUESO, QUESO_OSCURO } from './constantes';
import { styles } from './estilos';

export default function CarruselGiratorio({ pizzas, onPresionar }) {
  const { width } = useWindowDimensions();
  const N = Math.max(pizzas.length, 1);

  // dragAnim: valor continuo sin clamp (puede ser negativo o >N para wrapping)
  const dragAnim = useRef(new Animated.Value(0)).current;
  const rawRef = useRef(0);
  const startRef = useRef(0);
  const snapRef = useRef(0);
  const springRef = useRef(null);
  const autoRef = useRef(null);
  const [snapIdx, setSnapIdx] = useState(0);

  useEffect(() => {
    const id = dragAnim.addListener(({ value }) => { rawRef.current = value; });
    return () => dragAnim.removeListener(id);
  }, []);

  // ── Layout del abanico ──
  const ANCHO = width - 72;
  const CX = ANCHO / 2;
  const R_ARC = 148;
  const STEP_DEG = 26;
  const BASE_SZ = 90;   // tamaño del slot central
  const NAME_H = 22;
  const SENS = 62;      // píxeles por pizza (más alto = más lento y suave)

  // Keyframes de posición para slots -3..+3
  const d2r = (d) => (d * Math.PI) / 180;
  const SLOTS = [-3, -2, -1, 0, 1, 2, 3];
  const TX_KF = SLOTS.map((s) => R_ARC * Math.cos(d2r(s * STEP_DEG - 90)));
  const TY_KF = SLOTS.map((s) => R_ARC * (1 + Math.sin(d2r(s * STEP_DEG - 90))));
  const SC_KF = SLOTS.map((s) => Math.max(0.3, 1 - Math.abs(s) * 0.21));
  const OP_KF = SLOTS.map((s) => Math.max(0.08, 1 - Math.abs(s) * 0.28));

  // Alto adaptado al número real de pizzas
  const maxAbsSlot = N >= 7 ? 3 : N >= 5 ? 2 : N >= 3 ? 1 : 0;
  const maxKfIdx = 3 + maxAbsSlot;
  const HALF_H = BASE_SZ / 2 + NAME_H / 2;
  const H_ARC = Math.ceil(8 + HALF_H * (1 + SC_KF[maxKfIdx]) + TY_KF[maxKfIdx] + 8);

  // Un nodo Animated por pizza, actualizado a mano con wrapping infinito
  const animsRef = useRef(null);
  if (!animsRef.current || animsRef.current.length !== N) {
    animsRef.current = Array.from({ length: N }, () => ({
      tx: new Animated.Value(TX_KF[3]),
      ty: new Animated.Value(TY_KF[3]),
      sc: new Animated.Value(SC_KF[3]),
      op: new Animated.Value(OP_KF[3]),
    }));
  }

  const updatePositions = (val) => {
    pizzas.forEach((_, i) => {
      let slot = (((i - val) % N) + N) % N;
      if (slot > N / 2) slot -= N;
      const s = Math.max(-3, Math.min(3, slot));

      const interp = (kf) => {
        for (let k = 0; k < SLOTS.length - 1; k++) {
          if (s >= SLOTS[k] && s <= SLOTS[k + 1]) {
            const t = (s - SLOTS[k]) / (SLOTS[k + 1] - SLOTS[k]);
            return kf[k] + (kf[k + 1] - kf[k]) * t;
          }
        }
        return kf[s < SLOTS[0] ? 0 : SLOTS.length - 1];
      };

      const a = animsRef.current[i];
      a.tx.setValue(interp(TX_KF));
      a.ty.setValue(interp(TY_KF));
      a.sc.setValue(interp(SC_KF));
      a.op.setValue(interp(OP_KF));
    });
  };

  // Aguja del velocímetro
  const agujaVal = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    const id = dragAnim.addListener(({ value }) => {
      rawRef.current = value;
      updatePositions(value);
      const frac = N > 1 ? (((value % N) + N) % N) / (N - 1) : 0.5;
      agujaVal.setValue(Math.max(0, Math.min(1, frac)));
    });
    updatePositions(0);
    return () => dragAnim.removeListener(id);
  }, [N, pizzas]);

  const agujaRot = agujaVal.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['-75deg', '0deg', '75deg'],
  });

  // Snap suave con spring lento
  const doSnap = (rawTarget, vel = 0) => {
    const target = Math.round(rawTarget + vel * 0.12);
    snapRef.current = target;
    const idx = ((target % N) + N) % N;
    setSnapIdx(idx);
    Haptics.selectionAsync().catch(() => {});
    if (springRef.current) springRef.current.stop();
    springRef.current = Animated.spring(dragAnim, {
      toValue: target,
      velocity: vel,
      tension: 38,   // bajo = suave y lento
      friction: 13,  // alto = sin rebote
      useNativeDriver: false,
    });
    springRef.current.start();
  };

  // Auto-avance lento
  const resetAuto = () => {
    clearInterval(autoRef.current);
    if (N <= 1) return;
    autoRef.current = setInterval(() => {
      const next = snapRef.current + 1;
      snapRef.current = next;
      setSnapIdx(((next % N) + N) % N);
      if (springRef.current) springRef.current.stop();
      springRef.current = Animated.spring(dragAnim, {
        toValue: next, tension: 30, friction: 14, useNativeDriver: false,
      });
      springRef.current.start();
    }, 3800);
  };

  useEffect(() => {
    resetAuto();
    return () => clearInterval(autoRef.current);
  }, [N]);

  // PanResponder: movimiento de ruleta con el dedo
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (_, gs) =>
      Math.abs(gs.dx) > 6 && Math.abs(gs.dx) > Math.abs(gs.dy) * 1.3,

    onPanResponderGrant: () => {
      clearInterval(autoRef.current);
      if (springRef.current) springRef.current.stop();
      startRef.current = rawRef.current;
    },
    onPanResponderMove: (_, gs) => {
      dragAnim.setValue(startRef.current - gs.dx / SENS);
    },
    onPanResponderRelease: (_, gs) => {
      const raw = startRef.current - gs.dx / SENS;
      const vel = -gs.vx / SENS;
      doSnap(raw, vel);
      resetAuto();
    },
    onPanResponderTerminate: () => {
      doSnap(rawRef.current);
      resetAuto();
    },
  })).current;

  if (pizzas.length === 0) return null;

  // Orden de render: las que están más al fondo primero
  const renderOrder = pizzas
    .map((p, i) => {
      let slot = (((i - snapIdx) % N) + N) % N;
      if (slot > N / 2) slot -= N;
      return { p, i, absSlot: Math.abs(slot) };
    })
    .sort((a, b) => b.absSlot - a.absSlot);

  // Gauge
  const GR = 40;
  const GW = GR * 2 + 22;
  const GH = GR + 10;
  const GCX = GW / 2;
  const GCY = GH;
  const AGJ_L = GR - 4;
  const AGJ_W = 22;
  const toR2 = (d) => (d * Math.PI) / 180;
  const arcD = `M ${GCX - GR} ${GCY} A ${GR} ${GR} 0 0 1 ${GCX + GR} ${GCY}`;
  const sectorD = `M ${GCX} ${GCY} L ${GCX - GR} ${GCY} A ${GR} ${GR} 0 0 1 ${GCX + GR} ${GCY} Z`;
  const TICKS = [180, 210, 240, 270, 300, 330, 360];

  return (
    <View style={{ alignItems: 'center', paddingTop: 6, paddingBottom: 4 }} {...pan.panHandlers}>
      {/* ── ABANICO EN ARCO ── */}
      <View style={{ width: ANCHO, height: H_ARC, overflow: 'hidden' }}>
        {renderOrder.map(({ p: pizza, i }) => {
          const a = animsRef.current[i];
          if (!a) return null;
          let slot = (((i - snapIdx) % N) + N) % N;
          if (slot > N / 2) slot -= N;
          const esFrente = Math.abs(slot) < 0.5;

          return (
            <Animated.View
              key={pizza.id}
              style={{
                position: 'absolute',
                left: CX - BASE_SZ / 2,
                top: 8,
                width: BASE_SZ,
                alignItems: 'center',
                opacity: a.op,
                transform: [{ translateX: a.tx }, { translateY: a.ty }, { scale: a.sc }],
              }}
            >
              <Pressable
                onPress={() => {
                  if (esFrente) {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
                    onPresionar(pizza);
                  } else {
                    const target = snapRef.current + slot;
                    doSnap(target);
                    resetAuto();
                  }
                }}
                style={{ alignItems: 'center' }}
              >
                <View style={{
                  width: BASE_SZ, height: BASE_SZ, borderRadius: BASE_SZ / 2,
                  overflow: 'hidden',
                  borderWidth: esFrente ? 3 : 2,
                  borderColor: esFrente ? MARCA_COLOR : 'rgba(227,30,36,0.25)',
                  shadowColor: MARCA_COLOR,
                  shadowOffset: { width: 0, height: esFrente ? 8 : 2 },
                  shadowOpacity: esFrente ? 0.52 : 0.10,
                  shadowRadius: esFrente ? 12 : 3,
                  elevation: esFrente ? 10 : 2,
                }}>
                  <Image
                    source={{ uri: pizza.imagen }}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                    cachePolicy="memory-disk"
                  />
                </View>

                <Text numberOfLines={1} style={{
                  fontFamily: 'Poppins_600SemiBold',
                  fontSize: esFrente ? 11 : 9,
                  color: esFrente ? '#FFFFFF' : 'rgba(150,150,150,0.85)',
                  marginTop: 5,
                  maxWidth: BASE_SZ + 20,
                  textAlign: 'center',
                }}>
                  {pizza.nombre}
                </Text>
              </Pressable>
            </Animated.View>
          );
        })}
      </View>

      {/* ── VELOCÍMETRO PEQUEÑO — aguja apunta a la pizza activa ── */}
      <View style={{ width: GW, height: GH, marginTop: 12 }}>
        <Svg width={GW} height={GH} viewBox={`0 0 ${GW} ${GH}`}>
          <Path d={sectorD} fill="rgba(227,30,36,0.07)" />
          <Path d={arcD} fill="none" stroke={MARCA_COLOR} strokeWidth={2.4} />
          {TICKS.map((deg) => {
            const rad = toR2(deg);
            const c = deg === 270;
            const r1 = GR - 5;
            const r2 = GR + (c ? 11 : 5);
            return (
              <Path
                key={deg}
                d={`M ${(GCX + r1 * Math.cos(rad)).toFixed(1)} ${(GCY + r1 * Math.sin(rad)).toFixed(1)} L ${(GCX + r2 * Math.cos(rad)).toFixed(1)} ${(GCY + r2 * Math.sin(rad)).toFixed(1)}`}
                stroke={MARCA_COLOR}
                strokeWidth={c ? 2.4 : 1.2}
                opacity={0.9}
              />
            );
          })}
        </Svg>

        {/* Rebanada apunta a la pizza activa */}
        <Animated.View style={{
          position: 'absolute', bottom: 0, left: GCX - AGJ_W / 2,
          width: AGJ_W, height: AGJ_L,
          transform: [
            { translateY: AGJ_L / 2 },
            { rotate: agujaRot },
            { translateY: -(AGJ_L / 2) },
          ],
        }}>
          <PizzaSliceNeedle largo={AGJ_L} ancho={AGJ_W} />
        </Animated.View>

        {/* Pivote dorado */}
        <View style={{
          position: 'absolute', bottom: -5, left: GCX - 5.5,
          width: 11, height: 11, borderRadius: 5.5,
          backgroundColor: QUESO, borderWidth: 2, borderColor: QUESO_OSCURO,
        }} />
      </View>

      {/* Píldora con nombre */}
      <View style={[styles.pillFrontal, { marginTop: 10 }]}>
        <Text numberOfLines={1} style={styles.nombreFrontal}>
          {pizzas[snapIdx]?.nombre}
        </Text>
      </View>
    </View>
  );
}
