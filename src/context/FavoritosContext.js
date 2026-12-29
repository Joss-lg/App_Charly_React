// src/context/FavoritosContext.js
// Guarda en el teléfono los productos que el usuario marcó como favoritos.

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MARCA } from '../config/marca';

const FavoritosContext = createContext();
const CLAVE_FAVORITOS = `${MARCA.prefijoGuardado}:favoritos`;
const ESPERA_GUARDADO_MS = 300;

export function FavoritosProvider({ children }) {
  const [favoritos, setFavoritos] = useState([]); // lista de id de productos
  const [cargado, setCargado] = useState(false);
  const temporizador = useRef(null);

  // Al abrir la app, lee los favoritos guardados
  useEffect(() => {
    AsyncStorage.getItem(CLAVE_FAVORITOS)
      .then((valor) => {
        if (!valor) return;
        try {
          const lista = JSON.parse(valor);
          if (Array.isArray(lista)) setFavoritos(lista);
        } catch {
          // Storage corrupto: se ignora y se parte de lista vacía
        }
      })
      .catch(() => {})
      .finally(() => setCargado(true));
  }, []);

  // Guarda con un pequeño retraso para no pegarle al disco al tocar varios corazones seguidos
  useEffect(() => {
    if (!cargado) return undefined;
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => {
      AsyncStorage.setItem(CLAVE_FAVORITOS, JSON.stringify(favoritos)).catch(() => {});
    }, ESPERA_GUARDADO_MS);
    return () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    };
  }, [favoritos, cargado]);

  const toggleFavorito = (id) =>
    setFavoritos((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const esFavorito = (id) => favoritos.includes(id);

  return (
    <FavoritosContext.Provider value={{ favoritos, toggleFavorito, esFavorito }}>
      {children}
    </FavoritosContext.Provider>
  );
}

export function useFavoritos() {
  return useContext(FavoritosContext);
}
