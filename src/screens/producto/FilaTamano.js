// src/screens/producto/FilaTamano.js
// Una fila (pizza + nombre + precio) del selector de tamaños.

import { useEffect, useRef } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { PizzaDorada } from './iconos';
import { LADO_PIZZA_MIN, PASO_PIZZA } from './constantes';
import { styles } from './estilos';

export default function FilaTamano({
  i, t, activo, primera, onPress, onLayout, tema, bordeSuave,
}) {
  const aparicion = useRef(new Animated.Value(activo ? 1 : 0)).current;
  const lado = LADO_PIZZA_MIN + Math.min(i, 3) * PASO_PIZZA;

  useEffect(() => {
    Animated.spring(aparicion, {
      toValue: activo ? 1 : 0,
      speed: 20,
      bounciness: activo ? 12 : 0,
      useNativeDriver: true,
    }).start();
  }, [activo]);

  const giro = aparicion.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '0deg'] });

  return (
    <Pressable
      onPress={onPress}
      onLayout={onLayout}
      style={({ pressed }) => [
        styles.filaTamano,
        !primera && { borderTopWidth: 1, borderTopColor: bordeSuave },
        pressed && { opacity: 0.8 },
      ]}
      accessibilityRole="radio"
      accessibilityState={{ selected: activo }}
    >
      <View style={styles.tamanoCaja}>
        <Animated.View style={{ opacity: aparicion, transform: [{ scale: aparicion }, { rotate: giro }] }}>
          <PizzaDorada lado={lado} id={`pz${i}`} />
        </Animated.View>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.tamanoNombre, { color: tema.texto }]}>{t.nombre}</Text>
        <Text style={[styles.tamanoRebanadas, { color: tema.textoSecundario }]}>
          {t.rebanadas ? `${t.rebanadas} rebanadas · ` : ''}2 pizzas al 2×1
        </Text>
      </View>
      <Text style={[styles.tamanoPrecio, { color: activo ? tema.precio : tema.texto }]}>
        ${t.precio}
      </Text>
    </Pressable>
  );
}
