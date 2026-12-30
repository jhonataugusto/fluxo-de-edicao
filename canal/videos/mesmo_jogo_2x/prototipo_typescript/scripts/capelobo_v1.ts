// Versão 1: o Capelobo caça o jogador.
interface Bicho { id: number; x: number; z: number }
const VELOCIDADE: number = 4.8;
function pensar(bicho: Bicho, jogadorX: number, jogadorZ: number, dt: number): void {
  const dx: number = jogadorX - bicho.x, dz: number = jogadorZ - bicho.z;
  const d: number = Math.hypot(dx, dz) || 1;
  jogo.andar(bicho.id, (dx / d) * VELOCIDADE * dt, (dz / d) * VELOCIDADE * dt);
}
