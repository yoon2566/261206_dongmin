unitModelRegistry.register('west-german-paratroopers', 811, (ctx, x, y, size, unit) => {
    if (unit.type !== 'nato_de_paratroopers') return false;
    return drawHungarianCapitalGuard(ctx, x, y, size, unit);
});
