import { useContext, useLayoutEffect, useRef, useState } from 'react';
import { DialogSubmitContext } from '../../components/dialog-submit-context.js';
import { TextField } from '../../components/form-fields.jsx';
import {
  CATEGORY_PHOTO_MAX_BYTES, CATEGORY_PHOTO_MAX_DIMENSION, CATEGORY_PHOTO_TYPES, CATEGORY_PHOTO_ERROR
} from '../../domain/menu-configuration.js';

export function CategoryForm({ name, currentPhoto } = {}) {
  const setCanSubmit = useContext(DialogSubmitContext);
  const transfer = useRef(0);
  const [preview, setPreview] = useState(null);
  const [photo, setPhoto] = useState('');
  const [error, setError] = useState('');
  const [replacement, setReplacement] = useState(false);

  useLayoutEffect(() => {
    setCanSubmit(Boolean(photo || name && !replacement));
  }, [name, photo, replacement, setCanSubmit]);

  function readFile(event) {
    const id = ++transfer.current;
    const file = event.target.files[0];
    setReplacement(Boolean(file));
    setPhoto('');
    setPreview(null);
    setError('');
    if (!file) return;
    if (!CATEGORY_PHOTO_TYPES.includes(file.type) || file.size > CATEGORY_PHOTO_MAX_BYTES) {
      setError(CATEGORY_PHOTO_ERROR);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (id === transfer.current) setPreview({ id, source: reader.result });
    };
    reader.onerror = () => {
      if (id === transfer.current) setError('No pudimos leer la foto. Volvé a elegir el archivo.');
    };
    reader.readAsDataURL(file);
  }

  function rejectPreview() {
    if (preview?.id !== transfer.current) return;
    setError(CATEGORY_PHOTO_ERROR);
    setPreview(null);
  }

  return <>
    <TextField label="Nombre de la categoría" name="name" value={name} maxLength={80} />
    <label className="field">
      Foto
      <input type="file" name="image" accept={CATEGORY_PHOTO_TYPES.join(',')} onChange={readFile} required={!name} />
      <small>JPG o PNG, hasta 1 MB y 4096 × 4096 píxeles.</small>
    </label>
    <input type="hidden" name="photo" value={photo} />
    {!replacement && currentPhoto && <img className="category-preview" src={currentPhoto} alt="Foto actual de la categoría" />}
    {preview && <img key={preview.id} className="category-preview" src={preview.source}
      alt="Vista previa de la foto de la categoría" onError={rejectPreview} onLoad={event => {
        if (preview.id !== transfer.current) return;
        const { naturalWidth, naturalHeight } = event.currentTarget;
        if (Math.max(naturalWidth, naturalHeight) > CATEGORY_PHOTO_MAX_DIMENSION) rejectPreview();
        else setPhoto(preview.source);
      }} />}
    {error && <p className="form-error" role="alert">{error}</p>}
  </>;
}
