// src/screens/ProductoDetalleScreen.js
// Pantalla de detalle de un producto. Compone subcomponentes de ./producto/.

import { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, Animated, Easing,
  Linking, Alert, Share, useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { useTema } from '../context/ThemeContext';
import { useDatos } from '../context/DatosContext';
import BotonFavorito from '../components/BotonFavorito';
import ElegirSucursal from '../components/ElegirSucursal';
import { IconoChat, IconoTelefono } from '../components/IconosUI';
import { MARCA } from '../config/marca';
import {
  IconoAtras, IconoCompartir, IconoLlama, IconoCategoria, MedallonInfo, Etiqueta,
} from './producto/iconos';
import FilaTamano from './producto/FilaTamano';
import CarruselGiratorio from './producto/CarruselGiratorio';
import {
  ES_ANDROID, MAX_RELACIONADOS, ALTO_BARRA, PROPORCION_INICIAL, PROPORCION_MINIMA,
  SUAVE, MARCA_COLOR, MARCA_CLARO, MARCA_OSCURO, proporcionesConocidas,
} from './producto/constantes';
import { styles } from './producto/estilos';

export default function ProductoDetalleScreen({ route, navigation }) {
  const { tema, modoOscuro } = useTema();
  const { productos, sucursales = [], tamanos = [] } = useDatos();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const producto = productos.find((p) => p.id === route.params?.id);

  const [tamanoSel, setTamanoSel] = useState(null);
  const [mostrarRelacionados, setMostrarRelacionados] = useState(false);
  const [posiciones, setPosiciones] = useState({});
  const [proporcion, setProporcion] = useState(
    () => (producto && proporcionesConocidas.get(producto.imagen)) ?? PROPORCION_INICIAL
  );
  const [pendiente, setPendiente] = useState(null);

  const scrollY = useRef(new Animated.Value(0)).current;
  const entrada = useRef(new Animated.Value(0)).current;
  const precioEscala = useRef(new Animated.Value(1)).current;
  const relAparicion = useRef(new Animated.Value(0)).current;
  const destelloFoto = useRef(new Animated.Value(0)).current;
  const brilloBoton = useRef(new Animated.Value(0)).current;
  const indicadorY = useRef(new Animated.Value(0)).current;
  const indicadorOp = useRef(new Animated.Value(0)).current;
  const indicadorListo = useRef(false);

  useEffect(() => {
    Animated.timing(entrada, { toValue: 1, duration: 1100, easing: SUAVE, useNativeDriver: true }).start();
    const destellos = Animated.sequence([
      Animated.delay(700),
      Animated.loop(Animated.sequence([
        Animated.timing(destelloFoto, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
        Animated.delay(3800),
      ])),
    ]);
    const brillos = Animated.sequence([
      Animated.delay(1400),
      Animated.loop(Animated.sequence([
        Animated.timing(brilloBoton, { toValue: 1, duration: 1000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.delay(2600),
      ])),
    ]);
    destellos.start();
    brillos.start();
    return () => { destellos.stop(); brillos.stop(); };
  }, []);

  useEffect(() => {
    const quitar = navigation.addListener('transitionEnd', (e) => {
      if (!e.data?.closing) setMostrarRelacionados(true);
    });
    const t = setTimeout(() => setMostrarRelacionados(true), 700);
    return () => { quitar(); clearTimeout(t); };
  }, [navigation]);

  useEffect(() => {
    if (!mostrarRelacionados) return;
    Animated.timing(relAparicion, { toValue: 1, duration: 900, easing: SUAVE, useNativeDriver: true }).start();
  }, [mostrarRelacionados]);

  useEffect(() => {
    if (tamanoSel === null) return;
    precioEscala.setValue(0.85);
    Animated.spring(precioEscala, { toValue: 1, speed: 20, bounciness: 14, useNativeDriver: true }).start();
  }, [tamanoSel]);

  useEffect(() => {
    if (tamanoSel === null) return;
    const p = posiciones[tamanoSel];
    if (!p) return;
    if (!indicadorListo.current) {
      indicadorY.setValue(p.y);
      indicadorListo.current = true;
      Animated.timing(indicadorOp, { toValue: 1, duration: 250, easing: SUAVE, useNativeDriver: true }).start();
      return;
    }
    Animated.spring(indicadorY, { toValue: p.y, speed: 16, bounciness: 9, useNativeDriver: true }).start();
  }, [tamanoSel, posiciones]);

  if (!producto) {
    return (
      <View style={[styles.noEncontrado, { backgroundColor: tema.fondo }]}>
        <IconoCategoria tipo="Pizzas" size={56} grosor={1.4} />
        <Text style={[styles.noEncontradoTexto, { color: tema.texto }]}>Este producto ya no está disponible</Text>
        <Pressable onPress={() => navigation.goBack()}>
          <Text style={[styles.volverTexto, { color: tema.precio }]}>Volver</Text>
        </Pressable>
      </View>
    );
  }

  const esPizza = producto.categoria === 'Pizzas';
  const listaTamanos = esPizza ? [...tamanos].sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0)) : [];
  const tamano = tamanoSel !== null ? listaTamanos[tamanoSel] || null : null;
  const precioMostrado = tamano ? tamano.precio : producto.precio;
  const mostrarDesde = !tamano && (producto.precioDesde || listaTamanos.length > 0);
  const textoPrecio = `${mostrarDesde ? 'desde ' : ''}$${precioMostrado}`;
  const nombreConTamano = tamano ? `${producto.nombre} (${tamano.nombre})` : producto.nombre;

  const relacionados = productos
    .filter((p) => p.categoria === producto.categoria && p.id !== producto.id)
    .slice(0, MAX_RELACIONADOS);

  const anchoFoto = width - 32;
  const altoFoto = anchoFoto / proporcion;

  const alCargarFoto = (e) => {
    const ancho = e?.source?.width;
    const alto = e?.source?.height;
    if (!ancho || !alto) return;
    const nueva = Math.max(ancho / alto, PROPORCION_MINIMA);
    proporcionesConocidas.set(producto.imagen, nueva);
    setProporcion(nueva);
  };

  const guardarPosicion = (i, layout) =>
    setPosiciones((prev) =>
      prev[i] && prev[i].y === layout.y && prev[i].height === layout.height
        ? prev
        : { ...prev, [i]: { y: layout.y, height: layout.height } }
    );

  const fotoEscalaScroll = scrollY.interpolate({ inputRange: [-200, 0, altoFoto], outputRange: [1.12, 1, 0.9], extrapolate: 'clamp' });
  const fotoOpacidadScroll = scrollY.interpolate({ inputRange: [0, altoFoto], outputRange: [1, 0.25], extrapolate: 'clamp' });
  const barraFondo = scrollY.interpolate({ inputRange: [0, altoFoto * 0.6], outputRange: [0, 1], extrapolate: 'clamp' });
  const tituloOpacidad = scrollY.interpolate({ inputRange: [altoFoto + 20, altoFoto + 70], outputRange: [0, 1], extrapolate: 'clamp' });
  const tituloY = scrollY.interpolate({ inputRange: [altoFoto + 20, altoFoto + 70], outputRange: [8, 0], extrapolate: 'clamp' });

  const aparecer = (i) => {
    const ini = i * 0.08;
    return {
      opacity: entrada.interpolate({ inputRange: [ini, ini + 0.4], outputRange: [0, 1], extrapolate: 'clamp' }),
      transform: [{ translateY: entrada.interpolate({ inputRange: [ini, ini + 0.5], outputRange: [24, 0], extrapolate: 'clamp' }) }],
    };
  };
  const fotoEntradaEscala = entrada.interpolate({ inputRange: [0, 0.5], outputRange: [0.94, 1], extrapolate: 'clamp' });
  const fotoEntradaOpacidad = entrada.interpolate({ inputRange: [0, 0.3], outputRange: [0, 1], extrapolate: 'clamp' });
  const footerY = entrada.interpolate({ inputRange: [0.15, 0.6], outputRange: [120, 0], extrapolate: 'clamp' });
  const destelloX = destelloFoto.interpolate({ inputRange: [0, 1], outputRange: [-180, anchoFoto + 80] });
  const brilloBotonX = brilloBoton.interpolate({ inputRange: [0, 1], outputRange: [-120, width] });

  const elegirTamano = (i) => {
    if (i === tamanoSel) return;
    Haptics.selectionAsync().catch(() => {});
    setTamanoSel(i);
  };

  const conSucursal = (titulo, hacer) => {
    if (sucursales.length <= 1) { hacer(sucursales[0]); return; }
    setPendiente({ titulo, hacer });
  };

  const abrirWhatsApp = async (sucursal) => {
    if (!sucursal?.whatsapp) { Alert.alert('Ups', 'Esta sucursal no tiene WhatsApp registrado.'); return; }
    const mensaje = `${MARCA.saludoWhatsApp} Quiero información sobre "${nombreConTamano}" (${textoPrecio}).`;
    try { await Linking.openURL(`https://wa.me/${sucursal.whatsapp}?text=${encodeURIComponent(mensaje)}`); }
    catch { Alert.alert('Ups', 'No se pudo abrir WhatsApp.'); }
  };

  const abrirLlamada = async (sucursal) => {
    if (!sucursal?.telefono) { Alert.alert('Ups', 'Esta sucursal no tiene teléfono registrado.'); return; }
    try { await Linking.openURL(`tel:${sucursal.telefono}`); }
    catch { Alert.alert('Ups', 'No se pudo abrir el marcador.'); }
  };

  const preguntar = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    conSucursal('¿A qué sucursal le escribimos?', abrirWhatsApp);
  };

  const llamar = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    conSucursal('¿A qué sucursal llamamos?', abrirLlamada);
  };

  const compartir = () => {
    const unica = sucursales.length === 1 ? sucursales[0] : null;
    const comoPedir = unica
      ? `Pide al ${unica.telefonoFormato || unica.telefono}`
      : `Pide en tu sucursal ${MARCA.nombre} más cercana`;
    Share.share({
      message: `${nombreConTamano} en ${MARCA.nombre}, ${textoPrecio}\n${producto.descripcion}\n\n${comoPedir}`,
    }).catch(() => {});
  };

  const bordeSuave = modoOscuro ? '#2C2C2C' : '#EEEEEE';
  const fondoAviso = modoOscuro ? '#2A1A1A' : '#FDECEC';
  const colorAvisoTexto = modoOscuro ? '#F2A5A5' : '#9B1C1C';
  const fondoChip = modoOscuro ? '#242424' : '#F4F4F4';
  const fondoFooter = modoOscuro ? '#1A1A1A' : '#FFFFFF';
  const posActual = tamanoSel !== null ? posiciones[tamanoSel] : null;

  return (
    <View style={[styles.contenedor, { backgroundColor: tema.fondo }]}>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        contentContainerStyle={{ paddingTop: insets.top + ALTO_BARRA + 4, paddingBottom: insets.bottom + 110 }}
      >
        <Animated.View style={[styles.fotoTarjeta, {
          width: anchoFoto, height: altoFoto,
          opacity: Animated.multiply(fotoEntradaOpacidad, fotoOpacidadScroll),
          transform: [{ scale: Animated.multiply(fotoEntradaEscala, fotoEscalaScroll) }],
        }]}>
          <Image source={{ uri: producto.imagen }} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} cachePolicy="memory-disk" onLoad={alCargarFoto} />
          <Animated.View pointerEvents="none" style={[styles.destello, { transform: [{ translateX: destelloX }, { rotate: '18deg' }] }]}>
            <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.22)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
          </Animated.View>
          <View pointerEvents="none" style={styles.fotoBorde} />
        </Animated.View>

        <View style={styles.info}>
          <Animated.View style={[styles.etiquetasFila, aparecer(1)]}>
            <View style={[styles.chip, { backgroundColor: fondoChip }]}>
              <IconoCategoria tipo={producto.categoria} />
              <Text style={[styles.chipTexto, { color: tema.texto }]}>{producto.categoria}</Text>
            </View>
            {producto.subcategoria ? (
              <View style={[styles.chip, { backgroundColor: fondoChip }]}>
                <IconoCategoria subcategoria />
                <Text style={[styles.chipTexto, { color: tema.texto }]}>{producto.subcategoria}</Text>
              </View>
            ) : null}
            {producto.oferta && (
              <View style={styles.badgeOferta}>
                <IconoLlama />
                <Text style={styles.badgeOfertaTexto}>OFERTA ESPECIAL</Text>
              </View>
            )}
          </Animated.View>

          <Animated.Text style={[styles.nombre, { color: tema.texto }, aparecer(2)]}>{producto.nombre}</Animated.Text>

          <Animated.View style={aparecer(3)}>
            <Animated.View style={[styles.precioRow, { transform: [{ scale: precioEscala }] }]}>
              {mostrarDesde && <Text style={[styles.desde, { color: tema.textoSecundario }]}>Desde</Text>}
              <Text style={[styles.precio, { color: tema.precio }]}>${precioMostrado}</Text>
              <Text style={[styles.moneda, { color: tema.textoSecundario }]}>MXN{tamano ? ` · ${tamano.nombre}` : ''}</Text>
            </Animated.View>
          </Animated.View>

          <Animated.View style={aparecer(4)}>
            <LinearGradient colors={['rgba(227,30,36,0)', 'rgba(227,30,36,0.45)', 'rgba(227,30,36,0)']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.linea} />
            <Etiqueta texto="DESCRIPCIÓN" />
            <Text style={[styles.descripcion, { color: tema.textoSecundario }]}>{producto.descripcion}</Text>
          </Animated.View>

          {listaTamanos.length > 0 && (
            <Animated.View style={aparecer(5)}>
              <Etiqueta texto="TAMAÑOS" style={{ marginTop: 22 }} />
              <View style={styles.banner2x1}>
                <Text style={styles.banner2x1Badge}>2×1</Text>
                <Text style={[styles.banner2x1Texto, { color: tema.texto }]}>
                  Precios de nuestra promo 2×1. Te llevas <Text style={styles.banner2x1Fuerte}>2 pizzas</Text> del mismo tamaño.
                </Text>
              </View>
              <View style={[styles.tabla, { borderColor: bordeSuave, backgroundColor: tema.card }]}>
                {posActual && (
                  <Animated.View pointerEvents="none" style={[styles.indicador, { height: posActual.height, opacity: indicadorOp, transform: [{ translateY: indicadorY }] }]}>
                    <LinearGradient colors={['rgba(227,30,36,0.18)', 'rgba(227,30,36,0.03)']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
                    <LinearGradient colors={[MARCA_CLARO, MARCA_COLOR, MARCA_OSCURO]} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }} style={styles.indicadorBarra} />
                  </Animated.View>
                )}
                {listaTamanos.map((t, i) => (
                  <FilaTamano
                    key={t.id ?? t.nombre}
                    i={i}
                    t={t}
                    activo={i === tamanoSel}
                    primera={i === 0}
                    onPress={() => elegirTamano(i)}
                    onLayout={(e) => guardarPosicion(i, e.nativeEvent.layout)}
                    tema={tema}
                    bordeSuave={bordeSuave}
                  />
                ))}
              </View>
            </Animated.View>
          )}

          <Animated.View style={aparecer(6)}>
            <View style={[styles.aviso, { backgroundColor: fondoAviso }]}>
              <MedallonInfo />
              <Text style={[styles.avisoTexto, { color: colorAvisoTexto }]}>
                Precios informativos. Haz tu pedido directo en sucursal, por teléfono o WhatsApp.
              </Text>
            </View>
          </Animated.View>

          {mostrarRelacionados && relacionados.length > 0 && (
            <Animated.View style={[styles.seccionCarrusel, { opacity: relAparicion }]}>
              <View style={[styles.cajaTambienTeGusta, { backgroundColor: modoOscuro ? '#1A1A1A' : '#FFF5F5' }]}>
                <View style={styles.seccionHeader}>
                  <Text style={[styles.seccionTitulo, { color: modoOscuro ? '#FFFFFF' : tema.texto }]}>TAMBIÉN TE PUEDE GUSTAR</Text>
                  <LinearGradient colors={[MARCA_COLOR, 'rgba(227,30,36,0)']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.lineaMarca} />
                </View>
                <CarruselGiratorio
                  pizzas={relacionados}
                  onPresionar={(p) => navigation.push('ProductoDetalle', { id: p.id })}
                />
              </View>
            </Animated.View>
          )}
        </View>
      </Animated.ScrollView>

      <View style={[styles.barra, { paddingTop: insets.top, height: insets.top + ALTO_BARRA }]} pointerEvents="box-none">
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: barraFondo }]}>
          {ES_ANDROID
            ? <View style={[StyleSheet.absoluteFill, { backgroundColor: tema.header }]} />
            : <BlurView intensity={60} tint={modoOscuro ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />}
          <View style={[styles.barraBorde, { backgroundColor: bordeSuave }]} />
        </Animated.View>
        <View style={styles.barraFila} pointerEvents="box-none">
          <Pressable style={({ pressed }) => [styles.botonCircular, pressed && { opacity: 0.7, transform: [{ scale: 0.92 }] }]} onPress={() => navigation.goBack()}>
            <IconoAtras color="#1A1A1A" />
          </Pressable>
          <Animated.Text numberOfLines={1} style={[styles.barraTitulo, { color: tema.texto, opacity: tituloOpacidad, transform: [{ translateY: tituloY }] }]}>
            {producto.nombre}
          </Animated.Text>
          <View style={styles.botonesDerecha}>
            <BotonFavorito id={producto.id} size={42} />
            <Pressable style={({ pressed }) => [styles.botonCircular, pressed && { opacity: 0.7, transform: [{ scale: 0.92 }] }]} onPress={compartir}>
              <IconoCompartir color="#1A1A1A" />
            </Pressable>
          </View>
        </View>
      </View>

      <Animated.View style={[styles.footer, {
        backgroundColor: fondoFooter,
        paddingBottom: insets.bottom + 12,
        borderTopColor: bordeSuave,
        transform: [{ translateY: footerY }],
      }]}>
        <Pressable style={({ pressed }) => [styles.botonLlamar, { borderColor: modoOscuro ? '#3A3A3A' : '#E0E0E0' }, pressed && { opacity: 0.7, transform: [{ scale: 0.95 }] }]} onPress={llamar}>
          <IconoTelefono color={tema.texto} size={21} />
        </Pressable>
        <Pressable style={({ pressed }) => [styles.botonWhats, pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] }]} onPress={preguntar}>
          <LinearGradient colors={['#2EE070', '#25D366', '#1AAE52']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
          <Animated.View pointerEvents="none" style={[styles.brilloBoton, { transform: [{ translateX: brilloBotonX }, { rotate: '20deg' }] }]}>
            <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.35)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
          </Animated.View>
          <IconoChat color="#FFFFFF" size={20} />
          <Text style={styles.botonWhatsTexto}>Preguntar por WhatsApp</Text>
        </Pressable>
      </Animated.View>

      <ElegirSucursal
        visible={!!pendiente}
        titulo={pendiente?.titulo}
        sucursales={sucursales}
        onCerrar={() => setPendiente(null)}
        onElegir={(s) => { const accion = pendiente; setPendiente(null); accion?.hacer(s); }}
      />
    </View>
  );
}
