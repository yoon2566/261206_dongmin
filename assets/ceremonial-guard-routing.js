// Final explicit route avoids later generic portrait wrappers replacing these two models.
unitModelRegistry.register('ceremonial-guard-personnel',610,function(ctx,cx,cy,size,u){
 if(!['headquarters','defense','multiplayer'].includes(gameMode)||!['wp_hu_capital','wp_ro_guard'].includes(u.type))return false;
 return drawHungarianCapitalGuard(ctx,cx,cy,size,u);
});
