// src/screens/producto/constantes.js
// Constantes y ayudas compartidas por la pantalla de detalle del producto.

import { Easing, Platform } from 'react-native';
import { COLORES } from '../../config/marca';

export const ES_ANDROID = Platform.OS === 'android';
export const MAX_RELACIONADOS = 10;
export const ALTO_BARRA = 56;
export const PROPORCION_INICIAL = 1.9;
export const PROPORCION_MINIMA = 0.8;
export const SUAVE = Easing.out(Easing.cubic);

export const MARCA_COLOR = COLORES.primario;
export const MARCA_CLARO = COLORES.primarioClaro;
export const MARCA_OSCURO = COLORES.primarioOscuro;

export const QUESO_CLARO = '#FFE3A3';
export const QUESO = '#F5A623';
export const QUESO_OSCURO = '#B86E00';

export const LADO_PIZZA_MIN = 16;
export const PASO_PIZZA = 4;

// Cache de proporciones de foto por URL, para no recalcularla al reabrir
export const proporcionesConocidas = new Map();

export const trazo = (color, grosor = 2.2) => ({
  stroke: color,
  strokeWidth: grosor,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  fill: 'none',
});
