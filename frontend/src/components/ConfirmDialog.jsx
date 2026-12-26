import { useEffect, useRef } from 'react';

// shown while `request` holds a question; the native <dialog> handles focus and Escape
export default function ConfirmDialog({ request, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    if (request) ref.current.showModal();
    else ref.current.close();
  }, [request]);

  return (
    <dialog ref={ref} className="panel" onClose={onClose}>
      <div className="col">
        <p>{request?.question}</p>
        <div className="row">
          <button
            type="button"
            className="del"
            onClick={() => {
              request.onConfirm();
              onClose();
            }}
          >
            {request?.label}
          </button>
          <button type="button" className="btn2" onClick={onClose}>
            Keep it
          </button>
        </div>
      </div>
    </dialog>
  );
}
