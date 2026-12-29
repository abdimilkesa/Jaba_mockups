import { useEffect, useRef } from 'react';

export default function Modal({ onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="border-0 rounded-[16px] p-6 w-[min(560px,92vw)] bg-surface text-ink animate-up"
    >
      {children}
      <div className="flex gap-3 justify-center flex-wrap mt-6">
        <button type="button" className="btn-pill" onClick={() => ref.current?.close()}>
          Close
        </button>
      </div>
    </dialog>
  );
}
