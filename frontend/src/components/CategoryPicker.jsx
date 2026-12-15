import { categoryPhoto } from '../domain/catalog.js';

export function CategoryPicker({ categories, selected }) {
  if (!categories.length) return null;

  return (
    <div className="category-picker" role="group" aria-label="Categorías del menú">
      <button
        type="button"
        className="category-filter"
        data-action="filter-category"
        data-category=""
        aria-pressed={!selected}
      >
        Todas las categorías
      </button>
      {categories.map(category => {
        const photo = categoryPhoto(category);
        return (
          <button
            type="button"
            className="category-filter"
            data-action="filter-category"
            data-category={category}
            aria-pressed={selected === category}
            key={category}
          >
            {photo && <img src={photo} alt="" />}
            <span>{category}</span>
          </button>
        );
      })}
    </div>
  );
}
