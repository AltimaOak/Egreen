import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FadeUp from '../components/FadeUp';
import { api } from '../utils/api';

const Contact = () => {
  const [searchParams] = useSearchParams();
  const [formData, setFormData] = useState({
    fullName: '',
    companyName: '',
    phoneNumber: '',
    emailAddress: '',
    productInterest: '',
    message: '',
    website: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  useEffect(() => {
    const productParam = searchParams.get('product');
    if (productParam) {
      setFormData((prev) => ({ ...prev, productInterest: 'Quote for: ' + productParam }));
    }
  }, [searchParams]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitStatus(null);
    setSubmitting(true);

    const productInterest = formData.productInterest.trim();
    const messageBody = productInterest
      ? `Product Interest: ${productInterest}\n\n${formData.message}`
      : formData.message;

    try {
      await api.post('/api/enquiries', {
        name: formData.fullName,
        email: formData.emailAddress,
        phone: formData.phoneNumber || undefined,
        companyName: formData.companyName || undefined,
        message: messageBody,
        website: formData.website || undefined,
      });
      setSubmitStatus({
        type: 'success',
        text: 'Thank you. Our team will contact you shortly.',
      });
      setFormData({
        fullName: '',
        companyName: '',
        phoneNumber: '',
        emailAddress: '',
        productInterest: '',
        message: '',
        website: '',
      });

    } catch (err) {
      const errMsg =
        err?.error?.details?.[0]?.message ||
        err?.error?.message ||
        'Something went wrong. Please try again or contact us on WhatsApp.';
      setSubmitStatus({ type: 'error', text: errMsg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="page-header" style={{ paddingTop: 'calc(var(--nav-height, 80px) + 20px)', paddingBottom: '2rem' }}>
        <FadeUp className="container visible">
          <h1 className="h1">Contact Us</h1>
          <p style={{ fontSize: '1.125rem', maxWidth: '600px', margin: '0 auto' }}>We're here to help you with quotes, bulk orders, and enterprise support.</p>
        </FadeUp>
      </div>

      <div className="contact-section-wrapper">
        <div className="contact-layout">
        <FadeUp>
          <h2 className="h2">Get In Touch</h2>
          <p style={{ marginBottom: '2rem' }}>Reach out to our dedicated support and sales team for immediate assistance.</p>
          
          <div className="contact-info-item">
            <svg className="contact-info-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            <div>
              <h4>Office Address</h4>
              <p>3rd Floor, A-302, Aakar Nirman Sra Co-Op-Hsg Soc<br />Vilgml Road Dindoshi, Goregaon East<br />Mumbai - 400063, Maharashtra, India</p>
            </div>
          </div>

          <div className="contact-info-item">
            <svg className="contact-info-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
            <div>
              <h4>Phone & WhatsApp</h4>
              <p>Contact: <a href="tel:+919867760106" style={{ color: 'inherit', textDecoration: 'none' }}>+91-9867760106</a></p>
              <a href="https://wa.me/919867760106" target="_blank" rel="noopener noreferrer" className="btn btn-outline" style={{ marginTop: '12px', borderColor: '#25D366', color: '#25D366' }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
                Chat on WhatsApp
              </a>
            </div>
          </div>

          <div className="contact-info-item">
            <svg className="contact-info-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
            <div>
              <h4>Email</h4>
              <p><a href="mailto:egreentechnology24@gmail.com" style={{ color: 'inherit', textDecoration: 'none' }}>egreentechnology24@gmail.com</a></p>
            </div>
          </div>
          
          <div className="contact-info-item">
            <svg className="contact-info-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            <div>
              <h4>Business Hours</h4>
              <p>Monday - Saturday: 9:00 AM - 6:00 PM<br />Sunday: Closed</p>
            </div>
          </div>
        </FadeUp>

        <FadeUp>
          <form className="contact-form" onSubmit={handleSubmit}>
            <div style={{ display: 'none', position: 'absolute', left: '-9999px' }} aria-hidden="true">
              <label htmlFor="form_website">Website</label>
              <input
                type="text"
                id="form_website"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={formData.website}
                onChange={handleChange}
              />
            </div>
            <div className="form-group full" style={{ marginBottom: '8px' }}>
              <h3 className="h3">Request a Quote</h3>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="fullName">Full Name</label>
              <input type="text" id="fullName" name="fullName" className="form-control" placeholder="Enter name" required value={formData.fullName} onChange={handleChange} disabled={submitting} />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="companyName">Company Name</label>
              <input type="text" id="companyName" name="companyName" className="form-control" placeholder="Enter Company Name" value={formData.companyName} onChange={handleChange} disabled={submitting} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="phoneNumber">Phone Number</label>
              <input type="tel" id="phoneNumber" name="phoneNumber" className="form-control" placeholder="Enter Phone Number" required value={formData.phoneNumber} onChange={handleChange} disabled={submitting} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="emailAddress">Email Address</label>
              <input type="email" id="emailAddress" name="emailAddress" className="form-control" placeholder="Enter Email Address" required value={formData.emailAddress} onChange={handleChange} disabled={submitting} />
            </div>
            <div className="form-group full">
              <label className="form-label" htmlFor="productInterest">Product Interest</label>
              <input type="text" id="productInterest" name="productInterest" className="form-control" placeholder="Enter Product Name" value={formData.productInterest} onChange={handleChange} disabled={submitting} />
            </div>
            <div className="form-group full">
              <label className="form-label" htmlFor="message">Message</label>
              <textarea id="message" name="message" className="form-control" placeholder="Please describe your requirements..." required value={formData.message} onChange={handleChange} disabled={submitting}></textarea>
            </div>
            {submitStatus && (
              <div
                className="form-group full"
                role="status"
                style={{
                  padding: '10px 14px',
                  borderRadius: 8,
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  background: submitStatus.type === 'success' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                  color: submitStatus.type === 'success' ? '#16a34a' : '#dc2626',
                  border: `1px solid ${submitStatus.type === 'success' ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`,
                }}
              >
                {submitStatus.text}
              </div>
            )}
            <div className="form-group full">
              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
                {submitting ? 'Submitting…' : 'Submit Request'}
              </button>
            </div>
          </form>
        </FadeUp>
      </div>
    </div>
      
    <FadeUp className="container">
        <div className="contact-map-wrapper">
          <iframe src="https://maps.google.com/maps?q=19%C2%B010'22.5%22N+72%C2%B051'27.1%22E&hl=en&z=15&amp;output=embed" width="100%" height="100%" style={{ border: 0 }} allowFullScreen="" loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Google Maps"></iframe>
        </div>
      </FadeUp>
    </>
  );
};

export default Contact;