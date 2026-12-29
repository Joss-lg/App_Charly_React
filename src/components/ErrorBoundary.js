// src/components/ErrorBoundary.js
// Red de seguridad: si cualquier pantalla lanza un error no capturado,
// en vez de pantalla en blanco se muestra un aviso amigable con botón de reintentar.
// En modo desarrollo también se ve el mensaje técnico para depurar.

import { Component } from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORES, MARCA } from '../config/marca';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // En consola queda el stack completo; útil tanto en dev como en builds con logs
    console.error('❌ Error no manejado:', error, info?.componentStack);
  }

  reintentar = () => {
    this.setState({ error: null });
  };

  render() {
    if (!this.state.error) return this.props.children;

    const mensaje = this.state.error?.message ?? String(this.state.error);

    return (
      <View style={styles.contenedor}>
        <View style={styles.circulo}>
          <Ionicons name="alert-circle" size={44} color={COLORES.primario} />
        </View>
        <Text style={styles.titulo}>Ups, algo salió mal</Text>
        <Text style={styles.texto}>
          La app tuvo un problema. Puedes intentar de nuevo.
          Si el problema sigue, cierra y vuelve a abrir {MARCA.nombre}.
        </Text>

        <Pressable
          onPress={this.reintentar}
          style={({ pressed }) => [styles.boton, pressed && { opacity: 0.85 }]}
        >
          <Text style={styles.botonTexto}>Reintentar</Text>
        </Pressable>

        {__DEV__ && (
          <ScrollView style={styles.detalleDev} contentContainerStyle={{ paddingBottom: 16 }}>
            <Text style={styles.detalleTitulo}>Detalle técnico (solo en desarrollo)</Text>
            <Text style={styles.detalleTexto}>{mensaje}</Text>
          </ScrollView>
        )}
      </View>
    );
  }
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 48,
  },
  circulo: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: 'rgba(227,30,36,0.1)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 18,
  },
  titulo: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 20,
    color: '#1A1A1A',
    textAlign: 'center',
    marginBottom: 8,
  },
  texto: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 14,
    lineHeight: 20,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 24,
  },
  boton: {
    backgroundColor: COLORES.primario,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 24,
  },
  botonTexto: {
    color: COLORES.textoSobrePrimario,
    fontFamily: 'Poppins_700Bold',
    fontSize: 14,
  },
  detalleDev: {
    marginTop: 28,
    maxHeight: 200,
    width: '100%',
    backgroundColor: '#F6F6F6',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  detalleTitulo: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 11,
    color: '#888',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  detalleTexto: {
    fontFamily: 'Poppins_400Regular',
    fontSize: 11,
    color: '#444',
    lineHeight: 15,
  },
});
