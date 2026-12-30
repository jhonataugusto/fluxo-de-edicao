// Versão 1: o Capelobo caça o jogador.
                                                    
const VELOCIDADE         = 4.8;
function pensar(bicho       , jogadorX        , jogadorZ        , dt        )       {
  const dx         = jogadorX - bicho.x, dz         = jogadorZ - bicho.z;
  const d         = Math.hypot(dx, dz) || 1;
  jogo.andar(bicho.id, (dx / d) * VELOCIDADE * dt, (dz / d) * VELOCIDADE * dt);
}
