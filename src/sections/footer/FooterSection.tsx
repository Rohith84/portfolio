'use client';

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type MouseEvent } from 'react';
import './footer.css';

const email = 'rohith8483@gmail.com';
const socialLinks = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/rohith-m-2723b2326/' },
  { label: 'GitHub', href: 'https://github.com/Rohith84' },
];

const MAX_NAME = 120;
const MIN_NAME = 2;
const MAX_EMAIL = 254;
const MIN_MESSAGE = 10;
const MAX_MESSAGE = 2000;
const EMAIL_PATTERN = /^[^\s@<>()[\]\\.,;:\s@"]+(\.[^\s@<>()[\]\\.,;:\s@"]+)*@[^\s@<>()[\]\\.,;:\s@"]+(\.[^\s@<>()[\]\\.,;:\s@"]+)+$/;

type FormValues = {
  name: string;
  email: string;
  message: string;
  company: string;
};

type FieldErrors = Partial<Record<'name' | 'email' | 'message', string>>;
type FormStatus = 'idle' | 'sending' | 'success' | 'error';

const initialValues: FormValues = {
  name: '',
  email: '',
  message: '',
  company: '',
};

function RolloverLabel({ children }: { children: string }) {
  return (
    <span className="footer-link-mask">
      <span className="footer-link-face">{children}</span>
      <span className="footer-link-face footer-link-face-clone" aria-hidden="true">{children}</span>
    </span>
  );
}

function validateValues(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  const name = values.name.trim();
  const visitorEmail = values.email.trim();
  const message = values.message.trim();

  if (!name || name.length < MIN_NAME) {
    errors.name = `Please enter your name (at least ${MIN_NAME} characters).`;
  } else if (name.length > MAX_NAME) {
    errors.name = `Name must be ${MAX_NAME} characters or fewer.`;
  }

  if (!visitorEmail || visitorEmail.length > MAX_EMAIL || !EMAIL_PATTERN.test(visitorEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!message || message.length < MIN_MESSAGE) {
    errors.message = `Please enter a message (at least ${MIN_MESSAGE} characters).`;
  } else if (message.length > MAX_MESSAGE) {
    errors.message = `Message must be ${MAX_MESSAGE} characters or fewer.`;
  }

  return errors;
}

export default function FooterSection() {
  const [copied, setCopied] = useState(false);
  const [values, setValues] = useState<FormValues>(initialValues);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<FormStatus>('idle');
  const [submitError, setSubmitError] = useState<string>('');
  const submitting = useRef(false);

  useEffect(() => {
    const root = document.getElementById('footer');
    if (!root) return;
    const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('is-visible');
    }), { threshold: 0.1 });
    root.querySelectorAll<HTMLElement>('[data-footer-reveal]').forEach(item => reveal.observe(item));
    return () => reveal.disconnect();
  }, []);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function backToTop(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleChange(field: keyof FormValues) {
    return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const nextValue = event.target.value;
      setValues(current => ({ ...current, [field]: nextValue }));
      if (field !== 'company' && fieldErrors[field]) {
        setFieldErrors(current => {
          const next = { ...current };
          delete next[field];
          return next;
        });
      }
      if (status === 'error' || status === 'success') {
        setStatus('idle');
        setSubmitError('');
      }
    };
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;

    const errors = validateValues(values);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setStatus('error');
      setSubmitError('Please review the highlighted fields before sending.');
      return;
    }

    submitting.current = true;
    setFieldErrors({});
    setSubmitError('');
    setStatus('sending');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: FieldErrors;
      } | null;

      if (!response.ok || !data?.ok) {
        if (data?.fieldErrors) setFieldErrors(data.fieldErrors);
        setStatus('error');
        setSubmitError(data?.error || 'Unable to send your message right now. Please try again.');
        return;
      }

      setValues(initialValues);
      setFieldErrors({});
      setSubmitError('');
      setStatus('success');
    } catch {
      setStatus('error');
      setSubmitError('Network error while sending your message. Please try again.');
    } finally {
      submitting.current = false;
    }
  }

  return (
    <footer id="footer" className="site-footer" data-header-theme="contact-light" aria-labelledby="footer-title">
      <div className="site-footer-inner">
        <div className="footer-intro">
          <div className="footer-intro-copy" data-footer-reveal>
            <p className="footer-kicker">OPEN TO OPPORTUNITIES</p>
            <p className="footer-availability">
              <span className="footer-status" aria-hidden="true" />
              Open to ML and AI engineering roles and internships.
            </p>
            <h2 id="footer-title">LET&apos;S KEEP IN TOUCH.</h2>
          </div>

          <div className="footer-form-wrap" data-footer-reveal>
            <form className="footer-form" onSubmit={handleSubmit} noValidate aria-label="Send a direct message">
              <div className="footer-honeypot" aria-hidden="true">
                <label htmlFor="footer-company">Company</label>
                <input
                  id="footer-company"
                  name="company"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.company}
                  onChange={handleChange('company')}
                />
              </div>

              <div className="footer-form-row">
                <div className={`footer-field${fieldErrors.name ? ' has-error' : ''}`}>
                  <label htmlFor="footer-name">YOUR NAME *</label>
                  <input
                    id="footer-name"
                    name="name"
                    type="text"
                    required
                    maxLength={MAX_NAME}
                    autoComplete="name"
                    placeholder="Ada Lovelace"
                    value={values.name}
                    onChange={handleChange('name')}
                    disabled={status === 'sending'}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? 'footer-name-error' : undefined}
                  />
                  {fieldErrors.name && (
                    <span id="footer-name-error" className="footer-field-error" role="alert">
                      {fieldErrors.name}
                    </span>
                  )}
                </div>

                <div className={`footer-field${fieldErrors.email ? ' has-error' : ''}`}>
                  <label htmlFor="footer-email">EMAIL ADDRESS *</label>
                  <input
                    id="footer-email"
                    name="email"
                    type="email"
                    required
                    maxLength={MAX_EMAIL}
                    autoComplete="email"
                    placeholder="ada@example.com"
                    value={values.email}
                    onChange={handleChange('email')}
                    disabled={status === 'sending'}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? 'footer-email-error' : undefined}
                  />
                  {fieldErrors.email && (
                    <span id="footer-email-error" className="footer-field-error" role="alert">
                      {fieldErrors.email}
                    </span>
                  )}
                </div>
              </div>

              <div className={`footer-field${fieldErrors.message ? ' has-error' : ''}`}>
                <div className="footer-field-head">
                  <label htmlFor="footer-message">YOUR MESSAGE *</label>
                  <span className="footer-char-count" aria-live="off">
                    {values.message.length} / {MAX_MESSAGE}
                  </span>
                </div>
                <textarea
                  id="footer-message"
                  name="message"
                  rows={4}
                  required
                  maxLength={MAX_MESSAGE}
                  placeholder="Share a brief note about the role, project, or timeline..."
                  value={values.message}
                  onChange={handleChange('message')}
                  disabled={status === 'sending'}
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={fieldErrors.message ? 'footer-message-error' : undefined}
                />
                {fieldErrors.message && (
                  <span id="footer-message-error" className="footer-field-error" role="alert">
                    {fieldErrors.message}
                  </span>
                )}
              </div>

              <div className="footer-form-actions">
                <p className="footer-privacy">
                  Your details are used solely to respond to your message.
                </p>
                <button
                  className="footer-submit"
                  type="submit"
                  disabled={status === 'sending'}
                >
                  <RolloverLabel>{status === 'sending' ? 'SENDING...' : 'SEND MESSAGE'}</RolloverLabel>
                  {status !== 'sending' && <span className="footer-arrow" aria-hidden="true">↗</span>}
                </button>
              </div>

              {status === 'success' && (
                <div className="footer-feedback footer-feedback-success" role="status" aria-live="polite">
                  Message sent successfully. Thank you for reaching out.
                </div>
              )}
              {status === 'error' && submitError && (
                <p className="footer-feedback footer-feedback-error" role="alert">
                  {submitError}
                </p>
              )}
            </form>
          </div>
        </div>

        <div className="footer-directory">
          <section className="footer-group" data-footer-reveal aria-labelledby="footer-contact-label">
            <h3 id="footer-contact-label">GET IN TOUCH</h3>
            <div className="footer-email-row">
              <a className="footer-email" href={`mailto:${email}`}>{email}<span className="footer-arrow" aria-hidden="true">↗</span></a>
              <button className="footer-copy" type="button" onClick={copyEmail}>{copied ? 'COPIED' : 'COPY'}</button>
            </div>
          </section>

          <section className="footer-group" data-footer-reveal aria-labelledby="footer-social-label">
            <h3 id="footer-social-label">FIND ME ONLINE</h3>
            <div className="footer-links">
              {socialLinks.map(link => (
                <a className="footer-link" href={link.href} target="_blank" rel="noreferrer" key={link.label}>
                  <RolloverLabel>{link.label}</RolloverLabel>
                  <span className="footer-arrow" aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          </section>

          <section className="footer-group" data-footer-reveal aria-labelledby="footer-location-label">
            <h3 id="footer-location-label">BASED IN</h3>
            <p className="footer-value">Coimbatore, India</p>
          </section>

          <section className="footer-group" data-footer-reveal aria-labelledby="footer-resume-label">
            <h3 id="footer-resume-label">RESUME</h3>
            <a className="footer-link footer-resume" href="/resume/ROHITH-Resume-AI-Engineer.pdf" download>
              <RolloverLabel>Download CV</RolloverLabel>
              <span className="footer-arrow" aria-hidden="true">↗</span>
            </a>
          </section>
        </div>

        <div className="footer-bottom" data-footer-reveal>
          <span>© 2026 ROHITH M</span>
          <a href="#home" onClick={backToTop}>BACK TO TOP <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
}
