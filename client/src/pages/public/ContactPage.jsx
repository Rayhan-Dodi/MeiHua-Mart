import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Mail, Phone, MapPin, MessageCircle, Send } from 'lucide-react';
import toast from 'react-hot-toast';

const OFFICES = [
  { flag:'🇧🇩', city:'Dhaka, Bangladesh', addr:'Gulshan Avenue, Dhaka 1212', phone:'+880 1700-000000' },
  { flag:'🇨🇳', city:'Shenzhen, China',    addr:'Futian District, Shenzhen 518000', phone:'+86 755-0000-0000' },
];

export default function ContactPage() {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    // Simulate submission — wire to a /contact endpoint in production
    await new Promise(r => setTimeout(r, 800));
    toast.success('Message sent! Our team will respond within 24 hours.');
    reset();
    setLoading(false);
  };

  return (
    <div>
      <div className="bg-brand-dark2 border-b border-border py-14 text-center">
        <div className="container max-w-2xl">
          <h1 className="text-3xl font-bold text-[#E6EDF3] mb-3">Contact Us</h1>
          <p className="text-muted">Questions about buying, selling, or partnerships? We're here to help.</p>
        </div>
      </div>

      <div className="section container max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4">
            <h2 className="font-semibold text-[#E6EDF3]">Send a Message</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Name</label>
                <input {...register('name', { required:true })} className={`input ${errors.name?'input-error':''}`}/>
              </div>
              <div>
                <label className="label">Email</label>
                <input {...register('email', { required:true })} type="email" className={`input ${errors.email?'input-error':''}`}/>
              </div>
            </div>
            <div>
              <label className="label">I am a…</label>
              <select {...register('role')} className="input">
                <option value="buyer">Buyer</option>
                <option value="supplier">Supplier</option>
                <option value="partner">Potential Partner</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="label">Subject</label>
              <input {...register('subject', { required:true })} className={`input ${errors.subject?'input-error':''}`}/>
            </div>
            <div>
              <label className="label">Message</label>
              <textarea {...register('message', { required:true })} rows={5} className={`input resize-none ${errors.message?'input-error':''}`}/>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 flex items-center justify-center gap-2">
              {loading ? 'Sending…' : <><Send size={15}/> Send Message</>}
            </button>
          </form>

          {/* Info */}
          <div className="space-y-5">
            <div className="card flex items-start gap-3">
              <Mail size={18} className="text-brand-gold shrink-0 mt-0.5"/>
              <div>
                <p className="text-sm font-semibold text-[#E6EDF3]">Email Support</p>
                <p className="text-sm text-muted">support@meihuamart.com</p>
                <p className="text-xs text-muted mt-0.5">Response within 24 hours</p>
              </div>
            </div>
            <div className="card flex items-start gap-3">
              <MessageCircle size={18} className="text-teal-400 shrink-0 mt-0.5"/>
              <div>
                <p className="text-sm font-semibold text-[#E6EDF3]">Live Chat</p>
                <p className="text-sm text-muted">Available 9am–9pm (GMT+6 / GMT+8)</p>
              </div>
            </div>
            {OFFICES.map(o => (
              <div key={o.city} className="card flex items-start gap-3">
                <MapPin size={18} className="text-blue-400 shrink-0 mt-0.5"/>
                <div>
                  <p className="text-sm font-semibold text-[#E6EDF3]">{o.flag} {o.city}</p>
                  <p className="text-sm text-muted">{o.addr}</p>
                  <p className="text-xs text-muted flex items-center gap-1 mt-0.5"><Phone size={11}/> {o.phone}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
