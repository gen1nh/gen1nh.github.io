import { useEffect, useRef } from 'react';

export interface ActiveShot {
  title: string;
  src: string;
  alt: string;
}

interface ShotDialogProps {
  shot: ActiveShot | null;
  onClose: () => void;
}

export function ShotDialog({ shot, onClose }: ShotDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (shot) {
      if (!dialog.open) dialog.showModal();
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
    } else if (dialog.open) {
      dialog.close();
    }
  }, [shot]);

  return (
    <dialog
      ref={dialogRef}
      className="shot-dialog"
      aria-label="Tela ampliada do Gestor"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="shot-dialog-bar">
        <p className="shot-dialog-title">{shot?.title ?? 'Tela do Gestor'}</p>
        <button className="btn shot-dialog-close" type="button" onClick={onClose}>
          Fechar
        </button>
      </div>
      <div className="shot-dialog-scroll" ref={scrollRef}>
        {shot && <img src={shot.src} alt={shot.alt} />}
      </div>
    </dialog>
  );
}
