// Modelo de datos de "Presidente Argentino".
// El contenido (eras, eventos, decisiones) es data pura que cumple estos tipos;
// el motor no conoce ningún evento concreto.

// ─── Indicadores ────────────────────────────────────────────────────────────

export const INDICADORES = [
  'economia',
  'inflacion', // más alto = peor
  'inversion',
  'apoyo',
  'campo',
  'gremios',
  'ffaa',
  'instituciones',
  'deuda', // más alto = peor
] as const;

export type Indicador = (typeof INDICADORES)[number];

/** Todos los valores viven en [0, 100]. El motor clampa después de cada efecto. */
export type Indicadores = Record<Indicador, number>;

/** Indicadores donde subir es malo. Lo usa la UI (color de flechas) y el puntaje. */
export const INDICADORES_INVERSOS: readonly Indicador[] = ['inflacion', 'deuda'];

// ─── Contexto global ────────────────────────────────────────────────────────
// Variables que el jugador no controla y que definen si una política sale bien
// o mal. Es el mecanismo de neutralidad: ninguna decisión es buena "en sí",
// depende del mundo en el que se toma.

export interface ContextoGlobal {
  /** Precio de lo que Argentina exporta (granos, carne, soja). 0-100. */
  commodities: number;
  /** Liquidez/crédito internacional barato. 0-100 (alto = tasas bajas). */
  credito: number;
  /** Apertura del comercio mundial (bajo = proteccionismo, guerra). 0-100. */
  comercio: number;
}

// ─── Condiciones ────────────────────────────────────────────────────────────
// Lenguaje mínimo y serializable para expresar "si pasa X". Se usa en
// requisitos de eventos y en modificadores de efectos.

export type Comparador = '<' | '<=' | '>' | '>=';

export type Condicion =
  | { indicador: Indicador; op: Comparador; valor: number }
  | { contexto: keyof ContextoGlobal; op: Comparador; valor: number }
  | { flag: string; activo?: boolean } // activo por defecto true
  | { todas: Condicion[] }
  | { alguna: Condicion[] };

// ─── Efectos ────────────────────────────────────────────────────────────────

export interface Efecto {
  /** Deltas base por indicador. Ej: { campo: -12, deuda: -5, inflacion: +3 }. */
  base: Partial<Indicadores>;
  /**
   * Amplitud de la variación aleatoria aplicada a cada delta no nulo:
   * delta final = base + rng.int(-varianza, +varianza). Default 2.
   */
  varianza?: number;
  /**
   * Ajustes que se suman si se cumple la condición. Así una apertura comercial
   * rinde con commodities altos y duele con comercio mundial cerrado, y una
   * política expansiva funciona con deuda baja y explota con deuda alta.
   */
  modificadores?: { si: Condicion; delta: Partial<Indicadores>; nota?: string }[];
}

// ─── Decisiones y eventos ───────────────────────────────────────────────────

export interface TapaDiario {
  medio: string; // ficticio: "La Voz del Pueblo", "El Cronista Austral"
  titular: string;
  bajada?: string;
}

export interface Decision {
  id: string;
  /** Texto del botón. Corto, imperativo, voseo: "Subí las retenciones". */
  texto: string;
  efecto: Efecto;
  /** Qué pasó, en la pantalla de consecuencia. < 50 palabras. */
  consecuencia: string;
  tapa?: TapaDiario;
  /** Flags que quedan activos para eventos futuros (ej. "convertibilidad"). */
  activa?: string[];
  desactiva?: string[];
  /** Deja un legado que se aplica al inicio del próximo mandato. */
  legado?: Legado;
  /** Decisión disponible solo si se cumple (ej. "Pedí al FMI" requiere deuda < 80). */
  requiere?: Condicion;
}

export type TipoEvento =
  | 'normal' // sorteado dentro de la era
  | 'global' // año fijo, siempre ocurre (1929, 1939, 1973...)
  | 'protesta' // disparado por Campo/Gremios/Apoyo < 25
  | 'crisis'; // disparado por Economía 0 o Inflación 100

export interface Evento {
  id: string;
  tipo: TipoEvento;
  /** Era a la que pertenece. Los de protesta/crisis pueden ser transversales (null). */
  era: EraId | null;
  /** Año fijo (obligatorio para 'global'). */
  anio?: number;
  /** Si no hay año fijo, rango de años en que puede salir. */
  rango?: [number, number];
  /** Titular estilo diario. < 12 palabras. */
  titular: string;
  /** < 50 palabras. */
  descripcion: string;
  decisiones: Decision[]; // 2 o 3
  requiere?: Condicion;
  /** Peso relativo para el sorteo de eventos 'normal'. Default 1. */
  peso?: number;
  /** Para 'protesta': qué indicador la dispara. */
  disparador?: 'campo' | 'gremios' | 'apoyo';
}

// ─── Eras ───────────────────────────────────────────────────────────────────

export type EraId =
  | 'conservadora' // 1900–1930
  | 'infame' // 1930–1943
  | 'industrializacion' // 1943–1955
  | 'inestabilidad' // 1955–1983
  | 'restauracion' // 1983–2001
  | 'reconstruccion' // 2001–2015
  | 'grietas'; // 2015–2027

export type Sufragio =
  | 'restringido' // hasta 1912: sin elecciones que el jugador pueda perder
  | 'masculino' // 1916+
  | 'universal'; // 1951+

export interface Era {
  id: EraId;
  nombre: string;
  desde: number;
  hasta: number;
  /** 2-3 líneas de contexto para la pantalla de intro. */
  intro: string;
  turnos: { min: number; max: number }; // 3-5
  /** Multiplicador de probabilidad de golpe. ~1.0 en 1930-76, ~0.02 desde 1983. */
  riesgoGolpe: number;
  /**
   * Sufragio vigente al cerrar el mandato. Una era puede cambiarlo a mitad
   * (1912 Sáenz Peña), por eso se evalúa por año y no por era.
   */
  sufragio: { desde: number; tipo: Sufragio }[];
  /** Contexto global al arrancar la era. Los eventos globales lo modifican. */
  contexto: ContextoGlobal;
  /** Deltas de arranque de era (ej. 1983: instituciones +15, ffaa -20). */
  ajusteInicial?: Partial<Indicadores>;
}

// ─── Legados y mandatos ─────────────────────────────────────────────────────

export interface Legado {
  id: string;
  descripcion: string; // "Asumís con la plaza en contra"
  delta: Partial<Indicadores>;
}

export type FinMandato =
  | 'completo' // terminó y ganó (o no había elecciones)
  | 'derrotado' // perdió elecciones
  | 'derrocado' // golpe militar
  | 'colapso'; // crisis terminal (renuncia, helicóptero, etc.)

export interface Mandato {
  era: EraId;
  presidente: string; // nombre ficticio generado con el rng
  desde: number;
  hasta?: number;
  fin?: FinMandato;
  /** Probabilidad de victoria calculada, para mostrar "tenías 38%". */
  chanceEleccion?: number;
}

// ─── Estado de la partida ───────────────────────────────────────────────────

export type Fase =
  | 'inicio'
  | 'introEra'
  | 'turno'
  | 'consecuencia'
  | 'golpe'
  | 'finMandato'
  | 'final';

export interface Snapshot {
  anio: number;
  era: EraId;
  valores: Indicadores;
}

export interface Resultado {
  eventoId: string;
  decisionId: string;
  anio: number;
  /** Deltas efectivamente aplicados (post varianza, modificadores y clamp). */
  deltas: Partial<Indicadores>;
}

export interface EstadoJuego {
  version: 1; // para migrar saves de localStorage
  seed: string;
  /** Estado interno del PRNG (mulberry32): la partida se reanuda idéntica. */
  rngState: number;

  fase: Fase;
  eraIdx: number;
  turnoIdx: number;
  /** Cantidad de turnos sorteada para la era actual. */
  turnosEra: number;
  anio: number;

  indicadores: Indicadores;
  contexto: ContextoGlobal;
  flags: string[];
  legadosPendientes: Legado[];

  /** Evento en pantalla (si fase es 'turno' o 'consecuencia'). */
  eventoActual: string | null;
  /** Cola de eventos forzados (protestas, crisis, globales) antes del sorteo. */
  cola: string[];
  /** Eventos ya jugados: no se repiten. */
  usados: string[];

  mandatos: Mandato[];
  historial: Snapshot[];
  resultados: Resultado[];
  ultimoResultado: Resultado | null;
}

// ─── Final ──────────────────────────────────────────────────────────────────

export interface Balance {
  puntaje: number; // 0-1000
  titulo: string; // "El Estadista", "El que apagó la luz"...
  mandatosCompletos: number;
  golpes: number;
  eleccionesGanadas: number;
  eleccionesPerdidas: number;
  colapsos: number;
  peorCrisis: Snapshot; // menor promedio ponderado
  mejorMomento: Snapshot;
}
