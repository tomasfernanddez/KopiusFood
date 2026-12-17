const { categoryOrder } = require('../frontend/src/domain/catalog.js');
const {
  CATEGORY_PHOTO_MAX_BYTES, CATEGORY_PHOTO_MAX_DIMENSION, CATEGORY_PHOTO_TYPES, CATEGORY_PHOTO_ERROR,
  categoryKey, validateCategoryName, validateOptionGroups
} = require('../frontend/src/domain/menu-configuration.js');
const { HttpError } = require('./http.cjs');

function jpegDimensions(bytes) {
  if (bytes.length < 12 || bytes.readUInt16BE(0) !== 0xffd8 || bytes.readUInt16BE(bytes.length - 2) !== 0xffd9) return [];
  let offset = 2;
  while (offset + 4 < bytes.length && bytes[offset++] === 0xff) {
    while (bytes[offset] === 0xff) offset++;
    const marker = bytes[offset++];
    if (marker === 0xda || marker === 0xd9 || offset + 2 > bytes.length) break;
    const size = bytes.readUInt16BE(offset);
    if (size < 2 || offset + size > bytes.length) break;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker) && size >= 8) {
      return [bytes.readUInt16BE(offset + 5), bytes.readUInt16BE(offset + 3)];
    }
    offset += size;
  }
  return [];
}

function pngDimensions(bytes) {
  if (bytes.length < 33 || bytes.subarray(0, 8).toString('hex') !== '89504e470d0a1a0a' ||
      bytes.readUInt32BE(8) !== 13 || bytes.toString('ascii', 12, 16) !== 'IHDR') return [];
  return [bytes.readUInt32BE(16), bytes.readUInt32BE(20)];
}

function photoSize(value) {
  const match = typeof value === 'string' && value.match(/^data:([^;,]+);base64,([\w+/]+=*)$/);
  if (!match || !CATEGORY_PHOTO_TYPES.includes(match[1]) || match[2].length > Math.ceil(CATEGORY_PHOTO_MAX_BYTES / 3) * 4) {
    throw new Error(CATEGORY_PHOTO_ERROR);
  }
  const bytes = Buffer.from(match[2], 'base64');
  const dimensions = match[1] === 'image/jpeg' ? jpegDimensions(bytes) : pngDimensions(bytes);
  if (bytes.length > CATEGORY_PHOTO_MAX_BYTES || bytes.toString('base64') !== match[2] ||
      dimensions.length !== 2 || dimensions.some(size => size < 1 || size > CATEGORY_PHOTO_MAX_DIMENSION)) {
    throw new Error(CATEGORY_PHOTO_ERROR);
  }
  return bytes.length;
}

function validateMenuConfiguration(state) {
  try {
    for (const dish of state.dishes) {
      if (!dish || typeof dish !== 'object' || Array.isArray(dish)) throw new Error('El menú contiene un plato inválido.');
      if (dish.optionGroups !== undefined) dish.optionGroups = validateOptionGroups(dish.optionGroups);
    }
    if (state.menuCategories === undefined) return;
    if (!Array.isArray(state.menuCategories) || state.menuCategories.length > 40) {
      throw new Error('Podés crear hasta 40 categorías con foto.');
    }
    const sources = new Set();
    for (const entry of state.menuCategories) {
      if (entry?.source === undefined) continue;
      if (!categoryOrder.includes(entry.source) || sources.has(entry.source)) throw new Error('La categoría original no es válida.');
      sources.add(entry.source);
    }
    const names = new Set(categoryOrder.filter(name => !sources.has(name)).map(categoryKey));
    let total = 0;
    state.menuCategories = state.menuCategories.map(category => {
      const name = validateCategoryName(category?.name);
      const key = categoryKey(name);
      if (names.has(key)) throw new Error('Ya existe una categoría con ese nombre.');
      names.add(key);
      if (category.photo !== undefined || !category.source && !state.dishes.some(dish => dish.category === name)) total += photoSize(category.photo);
      if (total > 4 * CATEGORY_PHOTO_MAX_BYTES) throw new Error('Las fotos de las categorías superan los 4 MB en total.');
      return { name, ...(category.photo !== undefined && { photo: category.photo }), ...(category.source && { source: category.source }) };
    });
  } catch (error) {
    throw new HttpError(400, error.message);
  }
}

module.exports = { validateMenuConfiguration };
