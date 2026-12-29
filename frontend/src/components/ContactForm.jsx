import { useState } from 'react';
import { api } from '../utils/api.js';

const FIELDS = [
  ['name', 'Name'],
  ['email', 'Email'],
  ['msg', 'Message'],
];

export default function ContactForm({ onSubmitted }) {
  const [values, setValues] = useState({ name: '', email: '', msg: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(''); // '', 'sending', 'sent', 'fallback', 'copied', 'nocopy'
  const [serverMsg, setServerMsg] = useState('');
  const [savedText, setSavedText] = useState('');

  const formattedText = `Hello JABAA, I’m ${values.name.trim()} (${values.email.trim()}). ${values.msg.trim()}`;

  const validate = () => {
    const next = {};
    if (!values.name.trim()) next.name = 'Enter your name';
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) next.email = 'Enter a valid email';
    if (values.msg.trim().length < 10) next.msg = 'Write at least 10 characters';
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setStatus('');
      return;
    }

    setStatus('sending');
    setServerMsg('');
    const snapshot = formattedText;
    setSavedText(snapshot);

    try {
      const res = await api.submitContact({
        name: values.name.trim(),
        email: values.email.trim(),
        msg: values.msg.trim(),
      });
      setServerMsg(res.message || 'Your message has been sent and saved for the JABAA team.');
      setSavedText(res.entry?.formattedText || snapshot);
      setStatus('sent');
      onSubmitted?.();
    } catch (err) {
      if (err.errors) {
        setErrors(err.errors);
        setStatus('');
      } else {
        setServerMsg('Could not reach the server right now. Copy the message below and send it to the admin.');
        setStatus('fallback');
      }
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(savedText || formattedText);
      setStatus('copied');
    } catch {
      setStatus('nocopy');
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {FIELDS.map(([key, label]) => (
        <label key={key} className="mb-3 block text-[0.95rem] font-medium">
          <span className="mb-1 block">{label}</span>
          {key === 'msg' ? (
            <textarea
              rows={4}
              value={values[key]}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, [key]: e.target.value }));
                setStatus('');
              }}
              className="w-full rounded-[10px] border border-line bg-surface px-[14px] py-3 text-ink"
            />
          ) : (
            <input
              type={key === 'email' ? 'email' : 'text'}
              value={values[key]}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, [key]: e.target.value }));
                setStatus('');
              }}
              className="w-full rounded-[10px] border border-line bg-surface px-[14px] py-3 text-ink"
            />
          )}
          {errors[key] && (
            <span className="mt-1 block text-[0.9rem] font-semibold text-[#d64533]">
              {errors[key]}
            </span>
          )}
        </label>
      ))}

      <button type="submit" disabled={status === 'sending'} className="btn-pill btn-hot">
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>

      {status && status !== 'sending' && (
        <div
          role="status"
          className="mt-4 rounded-[12px] border border-line bg-canvas p-4 text-[0.95rem]"
        >
          <p className="mb-2 font-medium">{serverMsg}</p>
          <p className="mb-3 text-muted">{savedText}</p>
          <button type="button" onClick={handleCopy} className="btn-pill">
            {status === 'copied' ? 'Copied' : 'Copy message'}
          </button>
          {status === 'nocopy' && (
            <span className="ml-3 text-[0.85rem] text-muted">
              Copying is blocked; select the text above.
            </span>
          )}
        </div>
      )}
    </form>
  );
}
