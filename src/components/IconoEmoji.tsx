/**
 * Los datos de los simuladores (misiones, cursos, piezas) guardan un emoji como clave.
 * En pantalla nunca se muestra el emoji: se dibuja el icono de línea que le corresponde.
 */
import {
  MoveHorizontal, MoveVertical, ArrowUpRight, ArrowDownRight, Undo2, Redo2, Timer, AlarmClock, Square, Infinity as Infinito,
  Cog, Zap, Circle, Ban, Sailboat, Scissors, Cross, Sparkles, Heart, Plus, Minus, ArrowUp, CircleDot, AudioWaveform,
  ParkingCircle, Fan, Rainbow, Moon, Thermometer, CloudSun, Wind, Sprout, Banana, SlidersHorizontal, Palette, Gamepad2,
  Target, Dices, Music, Piano, Flag, Trophy, CarFront, Car, Construction, Spline, Turtle, Bird, Eye, Pointer, Hand, Volume2,
  Footprints, Users, PersonStanding, HeartPulse, Lightbulb, MapPin, Ruler, Triangle, TriangleRight, SatelliteDish, Megaphone,
  Package, Repeat, RefreshCw, Battery, Bell, Link, Hash, Type, Bolt, Grid3x3, Map, Smile, Rocket, Ship, TrafficCone, Siren,
  Octagon, LifeBuoy, Shield, Bot, Swords, Drum, Egg, Cpu, FlaskConical, Compass, Calculator, BrickWall, Brush, Menu, Feather,
  Frame, Puzzle, Shapes, type LucideIcon,
} from 'lucide-react'

const ICONOS: Record<string, LucideIcon> = {
  '↔': MoveHorizontal, '↕': MoveVertical, '↗': ArrowUpRight, '↘': ArrowDownRight, '↩': Undo2, '↪': Redo2,
  '⏱': Timer, '⏲': AlarmClock, '▫': Square, '♾': Infinito, '⚙': Cog, '⚡': Zap, '⚪': Circle, '⛔': Ban, '⛵': Sailboat,
  '✂': Scissors, '✝': Cross, '✨': Sparkles, '❤': Heart, '➕': Plus, '➖': Minus, '⬆': ArrowUp, '⬜': Square, '⭕': Circle,
  '〰': AudioWaveform, '🅿': ParkingCircle, '🌀': Fan, '🌈': Rainbow, '🌙': Moon, '🌡': Thermometer, '🌦': CloudSun,
  '🌬': Wind, '🌱': Sprout, '🍌': Banana, '🎚': SlidersHorizontal, '🎨': Palette, '🎮': Gamepad2, '🎯': Target, '🎲': Dices,
  '🎵': Music, '🎹': Piano, '🏁': Flag, '🏆': Trophy, '🏎': CarFront, '🏗': Construction, '🐍': Spline, '🐢': Turtle,
  '🐣': Bird, '👀': Eye, '👁': Eye, '👆': Pointer, '👋': Hand, '👏': Volume2, '👟': Footprints, '👥': Users,
  '💃': PersonStanding, '💓': HeartPulse, '💡': Lightbulb, '📍': MapPin, '📏': Ruler, '📐': TriangleRight, '📡': SatelliteDish,
  '📣': Megaphone, '📦': Package, '🔁': Repeat, '🔃': RefreshCw, '🔋': Battery, '🔔': Bell, '🔗': Link, '🔘': CircleDot,
  '🔢': Hash, '🔤': Type, '🔩': Bolt, '🔲': Frame, '🔳': Grid3x3, '🔺': Triangle, '🗺': Map, '🙂': Smile, '🙋': Hand,
  '🚀': Rocket, '🚗': Car, '🚙': Car, '🚢': Ship, '🚦': TrafficCone, '🚧': Construction, '🚨': Siren, '🚸': Footprints,
  '🛑': Octagon, '🛞': LifeBuoy, '🛡': Shield, '🟠': Circle, '🟥': Square, '🟩': Square, '🤖': Bot, '🤼': Swords,
  '🥁': Drum, '🥋': Swords, '🥚': Egg, '🦅': Bird, '🧠': Cpu, '🧪': FlaskConical, '🧭': Compass, '🧮': Calculator,
  '🧱': BrickWall, '🧹': Brush, '🪜': Menu, '🪶': Feather, '🧩': Puzzle,
}

const clave = (emoji: string) => emoji.replace(/️/g, '')

/** ¿Hay un icono dibujado para este emoji? (lo usan las pruebas) */
export const tieneIcono = (emoji: string) => clave(emoji) in ICONOS

export function IconoEmoji({ emoji, className = 'h-4 w-4' }: { emoji?: string; className?: string }) {
  const Icono = (emoji && ICONOS[clave(emoji)]) || Shapes
  return <Icono className={className} aria-hidden="true" />
}
