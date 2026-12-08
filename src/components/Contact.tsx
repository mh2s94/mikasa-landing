import ContactButton from './ContactButton'
import FadeIn from './FadeIn'

export default function Contact() {
  return (
    <section
      id="contact"
      className="bg-[#0C0C0C] px-5 py-24 text-center sm:px-8 md:px-10 md:py-32"
    >
      <FadeIn y={40}>
        <h2
          className="hero-heading font-black uppercase leading-none tracking-tight"
          style={{ fontSize: 'clamp(2.25rem, 8vw, 110px)' }}
        >
          Let&apos;s work together
        </h2>
      </FadeIn>
      <FadeIn y={30} delay={0.1}>
        <p
          className="mx-auto mt-8 max-w-[560px] font-light leading-relaxed text-[#D7E2EA]"
          style={{ fontSize: 'clamp(0.95rem, 1.8vw, 1.25rem)' }}
        >
          Butuh pemasangan atau perawatan jaringan, atau ingin mengirim demo
          untuk diliput di UNDERGROUND? Kirim pesan dan ceritakan kebutuhanmu.
        </p>
      </FadeIn>
      <FadeIn y={30} delay={0.2} className="mt-12 flex justify-center">
        <ContactButton href="mailto:hello@mikasa.me" />
      </FadeIn>
      <p className="mt-20 text-xs uppercase tracking-widest text-[#D7E2EA]/70">
        © 2026 Mauliyadi Hamsa
      </p>
    </section>
  )
}
