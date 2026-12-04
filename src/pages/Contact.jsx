import { useState } from 'react'
import { Send, CheckCircle2, ChevronDown } from 'lucide-react'
import { FAQ_ITEMS } from '../data/products'

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    topic: 'General Inquiry',
    message: ''
  })
  const [submitted, setSubmitted] = useState(false)
  const [openFaqIndex, setOpenFaqIndex] = useState(0)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    setTimeout(() => {
      setFormData({ name: '', email: '', topic: 'General Inquiry', message: '' })
    }, 3000)
  }

  return (
    <main className="page-section">
      <div className="container">
        <div className="text-center mx-auto mb-5" style={{ maxWidth: 620 }}>
          <span className="eyebrow-label mb-2">Concierge</span>
          <h1 className="editorial-heading display-6 fw-bold mb-2">Contact Us</h1>
          <p className="text-secondary mb-0">
            Need help choosing a scent or checking an order? Send us a message or browse the FAQ below.
          </p>
        </div>

        <div className="row g-4 align-items-start">
          <div className="col-12 col-lg-6">
            <div className="card p-4">
              <h2 className="h5 fw-bold mb-3">Send a Message</h2>

              {submitted ? (
                <div className="text-center py-4">
                  <CheckCircle2 size={38} className="text-success mb-2" />
                  <h3 className="h5 fw-bold mb-1">Message Sent</h3>
                  <p className="text-secondary small mb-3">
                    Our team will get back to you by email shortly.
                  </p>
                  <button type="button" onClick={() => setSubmitted(false)} className="btn btn-outline-secondary btn-sm">
                    Send Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
                  <div>
                    <label className="form-label fw-semibold small">Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Marcus Vance"
                      className="form-control"
                    />
                  </div>

                  <div>
                    <label className="form-label fw-semibold small">Email</label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="marcus@example.com"
                      className="form-control"
                    />
                  </div>

                  <div>
                    <label className="form-label fw-semibold small">Topic</label>
                    <select
                      value={formData.topic}
                      onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                      className="form-select"
                    >
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Order & Logistics">Order Status</option>
                      <option value="Warranty & Returns">Warranty & Returns</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label fw-semibold small">Message</label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="How can we help?"
                      className="form-control"
                    />
                  </div>

                  <button type="submit" className="btn btn-primary w-100 d-inline-flex align-items-center justify-content-center gap-2">
                    <Send size={15} /> Send Message
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <h2 className="h5 fw-bold mb-3">Frequently Asked Questions</h2>

            <div className="d-flex flex-column gap-2">
              {FAQ_ITEMS.map((faq, index) => {
                const isOpen = openFaqIndex === index
                return (
                  <div key={index} className={`faq-item ${isOpen ? 'open' : ''}`}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                      className="faq-trigger"
                    >
                      <span>{faq.question}</span>
                      <ChevronDown
                        size={16}
                        style={{
                          transform: isOpen ? 'rotate(180deg)' : 'none',
                          transition: 'transform 0.15s ease',
                          flexShrink: 0
                        }}
                      />
                    </button>
                    {isOpen && <div className="faq-answer">{faq.answer}</div>}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default Contact
