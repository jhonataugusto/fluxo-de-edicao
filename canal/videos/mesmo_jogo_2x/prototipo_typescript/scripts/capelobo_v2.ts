// Versão 2, trocada com o jogo rodando: agora ele foge do jogador.
interface Bicho { id: number; x: number; z: number }
function pensar(bicho: Bicho, jogadorX: number, jogadorZ: number, dt: number): void {
  const dx: number = bicho.x - jogadorX, dz: number = bicho.z - jogadorZ;
  const d: number = Math.hypot(dx, dz) || 1;
  jogo.andar(bicho.id, (dx / d) * 6 * dt, (dz / d) * 6 * dt);
}
