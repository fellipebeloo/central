import { useState, useRef } from 'react';
import { apiFetch } from '../lib/api';

interface UploadResult {
  assetId: string;
  assetType: 'video' | 'image';
}

interface Props {
  clientId: string;
  accountId: string;
  onUpload: (result: UploadResult) => void;
}

export default function AdDropZone({ clientId: _clientId, accountId, onUpload }: Props) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');
    if (!isVideo && !isImage) { setError('Aceita apenas JPG, PNG ou MP4'); return; }
    if (isImage && file.size > 30 * 1024 * 1024) { setError('Imagem máx 30MB'); return; }

    setPreview(URL.createObjectURL(file));
    setUploading(true);
    setProgress(20);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('assetType', isVideo ? 'video' : 'image');
      formData.append('accountId', accountId);
      setProgress(50);
      const result = await apiFetch<UploadResult>('/api/ads/upload-asset', { method: 'POST', body: formData });
      setProgress(100);
      onUpload(result);
    } catch (e) {
      setError((e as Error).message);
      setPreview(null);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
      onClick={() => inputRef.current?.click()}
      style={{
        border: `2px dashed ${dragging ? 'var(--accent)' : 'var(--border-light)'}`,
        borderRadius: '12px',
        padding: '32px',
        textAlign: 'center',
        cursor: 'pointer',
        background: dragging ? 'var(--accent-dim)' : 'var(--surface)',
        transition: 'all 0.2s',
        minHeight: '160px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
      }}
    >
      <input ref={inputRef} type="file" accept="video/mp4,image/jpeg,image/png" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
      {preview ? (
        <div style={{ fontSize: '13px', color: 'var(--green)', fontFamily: 'var(--sans)' }}>
          {uploading ? `Enviando... ${progress}%` : 'Enviado com sucesso'}
        </div>
      ) : (
        <>
          <div style={{ fontSize: '32px' }}>+</div>
          <div style={{ fontSize: '13px', color: 'var(--text-dim)', fontFamily: 'var(--sans)' }}>
            Arraste um vídeo (MP4) ou imagem (JPG/PNG) aqui
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--sans)' }}>
            ou clique para selecionar · vídeo máx 4GB · imagem máx 30MB
          </div>
        </>
      )}
      {error && <div style={{ fontSize: '12px', color: 'var(--red)', fontFamily: 'var(--sans)' }}>{error}</div>}
    </div>
  );
}
