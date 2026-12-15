const normalize = v => v.toLocaleLowerCase('es-AR').normalize('NFD').replace(/\p{Diacritic}/gu, '');

export { normalize };
