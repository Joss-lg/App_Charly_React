// src/components/SkeletonCard.js
// Tarjeta "esqueleto" que pulsa mientras llega el menú de Supabase.
// Se ve como una ProductCard genérica pero sin datos.

import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useTema } from '../context/ThemeContext';

const DIAMETRO = 84;
const MARGEN = 16;

function Linea({ ancho, alto, pulso, color }) {
  return (
    <Animated.View
      style={{
        width: ancho,
        height: alto,
        borderRadius: alto / 2,
        backgroundColor: color,
        opacity: pulso,
        marginVertical: 3,
      }}
    />
  );
}

export default function SkeletonCard() {
  const { modoOscuro, tema } = useTema();
  const pulso = useRef(new Animated.Value(0.35)).current;
  const colorBase = modoOscuro ? '#2E2E2E' : '#E6E6E6';

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulso, { toValue: 0.8, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulso, { toValue: 0.35, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, []);

  return (
    <View style={[styles.sombra, { backgroundColor: tema.card }]}>
      <View style={styles.fila}>
        <Animated.View style={[styles.circulo, { backgroundColor: colorBase, opacity: pulso }]} />
        <View style={styles.info}>
          <Linea ancho={60}  alto={9}  pulso={pulso} color={colorBase} />
          <Linea ancho={180} alto={14} pulso={pulso} color={colorBase} />
          <Linea ancho={220} alto={9}  pulso={pulso} color={colorBase} />
          <View style={styles.filaPrecio}>
            <Linea ancho={70}  alto={16} pulso={pulso} color={colorBase} />
            <Linea ancho={30}  alto={30} pulso={pulso} color={colorBase} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sombra: {
    marginHorizontal: MARGEN,
    marginBottom: 12,
    borderRadius: 22,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  circulo: { width: DIAMETRO, height: DIAMETRO, borderRadius: DIAMETRO / 2 },
  info: { flex: 1, gap: 2 },
  filaPrecio: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
});
