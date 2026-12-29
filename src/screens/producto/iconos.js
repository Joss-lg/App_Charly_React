// src/screens/producto/iconos.js
// Iconos SVG y pequeñas decoraciones del detalle del producto.

import { View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Circle, Defs, Stop, LinearGradient as SvgGradiente } from 'react-native-svg';
import { useTema } from '../../context/ThemeContext';
import {
  trazo,
  MARCA_COLOR,
  MARCA_CLARO,
  MARCA_OSCURO,
  QUESO_CLARO,
  QUESO,
  QUESO_OSCURO,
} from './constantes';
import { styles } from './estilos';

export function Degradado({ id, colores }) {
  return (
    <Defs>
      <SvgGradiente id={id} x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0" stopColor={colores[0]} />
        <Stop offset="0.5" stopColor={colores[1]} />
        <Stop offset="1" stopColor={colores[2]} />
      </SvgGradiente>
    </Defs>
  );
}

export function IconoAtras({ color, size = 22 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M15 6l-6 6 6 6" {...trazo(color)} />
    </Svg>
  );
}

export function IconoCompartir({ color, size = 20 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 3v12M8 7l4-4 4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7" {...trazo(color, 2)} />
    </Svg>
  );
}

export function IconoLlama({ size = 14 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Degradado id="llama" colores={[QUESO_CLARO, QUESO, QUESO_OSCURO]} />
      <Path d="M12 2c.6 3.2-1.2 4.9-2.7 6.6C7.8 10.3 6.5 12 6.5 14.6A5.5 5.5 0 0 0 12 20.5a5.5 5.5 0 0 0 5.5-5.9c-.2-2.7-1.8-4.3-2.6-6.3-.4 1.4-1.1 2.3-2.1 2.9.4-3.4-.2-6.3-.8-9.2Z" fill="url(#llama)" />
      <Path d="M12 13c.9 1.3 2 2.2 2 3.7a2 2 0 0 1-4 0c0-1.4 1-2.3 2-3.7Z" fill="#FFF3D1" opacity={0.9} />
    </Svg>
  );
}

const RUTAS_CATEGORIA = {
  Pizzas: 'M3.5 7C9 4 15 4 20.5 7L12 21ZM5.6 10.2c4.2-2 8.6-2 12.8 0',
  Paquetes: 'M4 8l8-4 8 4v8l-8 4-8-4ZM4 8l8 4 8-4M12 12v8',
  Snacks: 'M4 11C4 7 7.6 5 12 5s8 2 8 6ZM3.5 14.5h17M5 17.5h14v.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z',
  Bebidas: 'M6 8h12l-1.3 12H7.3ZM5 8h14M12 8l2-5h3',
};
const RUTA_ESTRELLA = 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9Z';

export function IconoCategoria({ tipo, size = 13, grosor = 2, subcategoria = false }) {
  const d = subcategoria ? RUTA_ESTRELLA : RUTAS_CATEGORIA[tipo];
  if (!d) return null;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={d} {...trazo(MARCA_COLOR, grosor)} />
    </Svg>
  );
}

export function PizzaDorada({ lado, id = 'pz' }) {
  return (
    <Svg width={lado} height={lado} viewBox="0 0 24 24">
      <Degradado id={id} colores={[QUESO_CLARO, QUESO, QUESO_OSCURO]} />
      <Circle cx="12" cy="12" r="10.5" fill={`url(#${id})`} stroke={QUESO_OSCURO} strokeWidth={1.2} />
      <Path d="M12 2.5v19M2.5 12h19M5.3 5.3l13.4 13.4M18.7 5.3L5.3 18.7" stroke="rgba(90,50,0,0.35)" strokeWidth={0.9} />
      <Circle cx="8.5" cy="9" r="1.5" fill="#B3261E" />
      <Circle cx="15.5" cy="9.8" r="1.4" fill="#B3261E" />
      <Circle cx="11" cy="15.6" r="1.4" fill="#B3261E" />
      <Circle cx="16" cy="15" r="1" fill="#B3261E" />
    </Svg>
  );
}

export function MedallonInfo({ size = 30 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 30 30">
      <Degradado id="medallon" colores={[MARCA_CLARO, MARCA_COLOR, MARCA_OSCURO]} />
      <Circle cx="15" cy="15" r="14" fill="url(#medallon)" />
      <Circle cx="15" cy="15" r="11.5" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={0.8} />
      <Path d="M15 13.5v7" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" />
      <Circle cx="15" cy="9.8" r="1.4" fill="#FFFFFF" />
    </Svg>
  );
}

// Rebanada que hace de aguja del velocímetro del carrusel
export function PizzaSliceNeedle({ largo, ancho = 22 }) {
  const H = largo;
  const W = ancho;
  const MX = W / 2;
  const CY = Math.round(H * 0.2);
  const sliceD = `M ${MX} ${H} L 1 ${CY + 3} A ${MX - 1} ${CY} 0 0 0 ${W - 1} ${CY + 3} Z`;
  const crustD = `M 1 ${CY + 3} A ${MX - 1} ${CY} 0 0 0 ${W - 1} ${CY + 3}`;
  return (
    <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <Defs>
        <SvgGradiente id="psn" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={QUESO_CLARO} />
          <Stop offset="0.6" stopColor={QUESO} />
          <Stop offset="1" stopColor={QUESO_OSCURO} />
        </SvgGradiente>
      </Defs>
      <Path d={sliceD} fill="url(#psn)" />
      <Path d={crustD} fill="none" stroke={QUESO_OSCURO} strokeWidth={4.5} strokeLinecap="round" />
      <Circle cx={MX} cy={H * 0.52} r={1.9} fill={MARCA_COLOR} opacity={0.9} />
      <Circle cx={MX - 4} cy={H * 0.37} r={1.5} fill={MARCA_COLOR} opacity={0.85} />
      <Circle cx={MX + 4} cy={H * 0.40} r={1.5} fill={MARCA_COLOR} opacity={0.85} />
    </Svg>
  );
}

// Encabezado chico con diamante degradado
export function Etiqueta({ texto, style }) {
  const { tema } = useTema();
  return (
    <View style={[styles.etiquetaFila, style]}>
      <LinearGradient
        colors={[MARCA_CLARO, MARCA_COLOR, MARCA_OSCURO]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.diamante}
      />
      <Text style={[styles.etiqueta, { color: tema.precio }]}>{texto}</Text>
    </View>
  );
}
