// Versão 2, trocada com o jogo rodando: agora ele foge do jogador.
                                                    
function pensar(bicho       , jogadorX        , jogadorZ        , dt        )       {
  const dx         = bicho.x - jogadorX, dz         = bicho.z - jogadorZ;
  const d         = Math.hypot(dx, dz) || 1;
  jogo.andar(bicho.id, (dx / d) * 6 * dt, (dz / d) * 6 * dt);
}
